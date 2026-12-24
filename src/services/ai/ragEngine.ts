/**
 * Retrieval-Augmented Generation engine.
 *
 * Real pipeline:
 * 1. Section-aware chunking with bounded size and overlap.
 * 2. Deterministic local hash embeddings (no network, no paid embedding API).
 * 3. Hybrid BM25 + cosine retrieval with field boosts and typo tolerance.
 * 4. Audience/permission filtering so admin and Interns OS knowledge cannot
 *    leak into the public assistant.
 * 5. Chunk/section metadata for honest, location-aware citations.
 *
 * The embedding model identifier is stored with every vector. If the model
 * changes, reindexing is required; stored vectors from another model are never
 * silently mixed into the index.
 */

import { db } from '../databaseService';
import { PUBLIC_RAG_DOCUMENTS, INTERNS_OS_RAG_DOCUMENTS } from '../../data/mockData';
import { PLATFORM_COLLECTION_DOCS } from '../../data/platformCollection';

export type RagAudience = 'public' | 'interns_os' | 'shared' | 'admin';
export type KnowledgeSourceKind = 'master' | 'public' | 'interns_os' | 'collection' | 'dynamic';

export interface KnowledgeChunk {
  id: string;
  docId: string;
  title: string;
  category: string;
  audience: RagAudience;
  content: string;
  sourceUrl: string;
  tags: string[];
  section?: string;
  chunkIndex?: number;
  charStart?: number;
  charEnd?: number;
  page?: number;
  embeddingVector?: number[];
  embeddingModel?: string;
  /** Internal provenance, used for index diagnostics. */
  sourceKind?: KnowledgeSourceKind;
}

export interface SearchMatch {
  chunk: KnowledgeChunk;
  bm25Score: number;
  semanticScore: number;
  combinedScore: number;
}

export interface RetrievalOptions {
  /** Admin knowledge is excluded unless a caller explicitly opts in. */
  includeAdmin?: boolean;
  allowedAudiences?: RagAudience[];
  minScore?: number;
  /** Maximum chunks returned per document. Defaults to 1 for concise context. */
  maxPerDocument?: number;
}

export interface TextChunk {
  content: string;
  section?: string;
  charStart: number;
  charEnd: number;
}

export interface ChunkingOptions {
  maxChars?: number;
  overlapChars?: number;
}

export const EMBEDDING_MODEL = 'local-hash-v1';
export const EMBEDDING_DIMENSIONS = 256;

const DEFAULT_MAX_CHARS = 1400;
const DEFAULT_OVERLAP_CHARS = 200;

const STOP_WORDS = new Set([
  'what', 'is', 'the', 'and', 'for', 'with', 'about', 'how', 'do', 'where',
  'are', 'you', 'can', 'our', 'this', 'that', 'from', 'in', 'on', 'at', 'an',
  'a', 'to', 'of', 'be', 'it', 'its', 'me', 'my', 'we', 'i'
]);

const COMMON_TYPOS: Record<string, string> = {
  uptoskill: 'uptoskills',
  whut: 'what',
  wat: 'what',
  wht: 'what',
  servces: 'services',
  servise: 'services',
  submti: 'submit',
  submitt: 'submit',
  atendance: 'attendance',
  attendence: 'attendance',
  checkin: 'check-in',
  leev: 'leave',
  leav: 'leave',
  requset: 'request',
  reqest: 'request',
  certifcate: 'certificate',
  certficate: 'certificate',
  complte: 'complete',
  hakatohn: 'hackathon',
  hackthon: 'hackathon',
  internos: 'interns',
  internops: 'interns'
};

/** Shared tokenizer used by BM25 and local embeddings. */
export function tokenizeText(text: string): string[] {
  return String(text || '')
    .toLowerCase()
    .split(/[^a-z0-9_-]+/)
    .map(word => COMMON_TYPOS[word] || word)
    .filter(word => word.length > 2 && !STOP_WORDS.has(word));
}

function hashToken(token: string, salt = 0): number {
  let hash = (2166136261 ^ salt) >>> 0;
  for (let i = 0; i < token.length; i++) {
    hash ^= token.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash >>> 0;
}

/**
 * Deterministic, privacy-preserving local embedding.
 * Not a neural model, but a stable lexical vector space that supports cosine
 * similarity without network calls, API keys, or paid inference.
 */
export function embedText(text: string): number[] {
  const vector = new Array<number>(EMBEDDING_DIMENSIONS).fill(0);
  const tokens = tokenizeText(text);

  for (const token of tokens) {
    const first = hashToken(token) % EMBEDDING_DIMENSIONS;
    const second = hashToken(token, 0x9e3779b9) % EMBEDDING_DIMENSIONS;
    vector[first] += 1;
    vector[second] += 0.5;
  }

  let magnitude = 0;
  for (const value of vector) magnitude += value * value;
  magnitude = Math.sqrt(magnitude);
  if (magnitude === 0) return vector;
  return vector.map(value => value / magnitude);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a?.length || !b?.length) return 0;
  const length = Math.min(a.length, b.length);
  let dot = 0;
  let aMagnitude = 0;
  let bMagnitude = 0;
  for (let i = 0; i < length; i++) {
    dot += a[i] * b[i];
    aMagnitude += a[i] * a[i];
    bMagnitude += b[i] * b[i];
  }
  if (aMagnitude === 0 || bMagnitude === 0) return 0;
  return dot / (Math.sqrt(aMagnitude) * Math.sqrt(bMagnitude));
}

function splitLongBlock(text: string, maxChars: number): string[] {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const pieces: string[] = [];
  let current = '';

  const push = () => {
    if (current.trim()) pieces.push(current.trim());
    current = '';
  };

  for (const sentence of sentences) {
    if (sentence.length > maxChars) {
      push();
      const words = sentence.split(/\s+/);
      let wordChunk = '';
      for (const word of words) {
        if ((wordChunk + ' ' + word).trim().length > maxChars && wordChunk) {
          pieces.push(wordChunk.trim());
          wordChunk = word;
        } else {
          wordChunk = wordChunk ? `${wordChunk} ${word}` : word;
        }
      }
      if (wordChunk.trim()) pieces.push(wordChunk.trim());
      continue;
    }

    if ((current + ' ' + sentence).trim().length > maxChars && current) {
      push();
    }
    current = current ? `${current} ${sentence}` : sentence;
  }

  push();
  return pieces;
}

/**
 * Splits a document into overlapping chunks while preserving markdown headings
 * and paragraph boundaries. Section names are carried into citation metadata.
 */
export function chunkDocumentText(content: string, options: ChunkingOptions = {}): TextChunk[] {
  const maxChars = Math.max(200, options.maxChars ?? DEFAULT_MAX_CHARS);
  const overlapChars = Math.min(
    Math.max(0, options.overlapChars ?? DEFAULT_OVERLAP_CHARS),
    Math.floor(maxChars / 2)
  );

  const normalized = String(content || '').replace(/\r\n?/g, '\n').trim();
  if (!normalized) return [];

  interface Block { text: string; section?: string; start: number; }
  const blocks: Block[] = [];
  let section: string | undefined;
  let cursor = 0;

  for (const rawParagraph of normalized.split(/\n\s*\n/)) {
    const paragraph = rawParagraph.trim();
    if (!paragraph) continue;

    const located = normalized.indexOf(rawParagraph, cursor);
    const start = located >= 0 ? located : cursor;
    cursor = start + rawParagraph.length;

    const headingMatch = paragraph.match(/^(#{1,6})\s+(.+?)\s*$/m);
    if (headingMatch) {
      section = headingMatch[2].trim();
    }

    if (paragraph.length > maxChars) {
      for (const piece of splitLongBlock(paragraph, maxChars)) {
        blocks.push({ text: piece, section, start });
      }
    } else {
      blocks.push({ text: paragraph, section, start });
    }
  }

  const chunks: TextChunk[] = [];
  let current = '';
  let currentStart = 0;
  let currentSection: string | undefined;

  const flush = () => {
    const text = current.trim();
    if (!text) return;
    chunks.push({
      content: text,
      section: currentSection,
      charStart: currentStart,
      charEnd: currentStart + text.length
    });
  };

  for (const block of blocks) {
    const candidate = current ? `${current}\n\n${block.text}` : block.text;

    if (candidate.length > maxChars && current) {
      flush();
      const overlap = overlapChars > 0 ? current.slice(-overlapChars).trim() : '';
      current = overlap ? `${overlap}\n\n${block.text}` : block.text;
      currentStart = Math.max(0, block.start - overlap.length);
      currentSection = block.section ?? currentSection;
    } else {
      current = candidate;
      if (!current.trim() || current === block.text) {
        currentStart = block.start;
        currentSection = block.section;
      } else if (block.section) {
        currentSection = block.section;
      }
    }
  }

  flush();
  return chunks;
}


// Built-in comprehensive knowledge base
const MASTER_VERIFIED_DOCUMENTS: Omit<KnowledgeChunk, 'id' | 'docId'>[] = [
  // 1. Company Overview
  {
    title: 'About UpToSkills & Core Mission',
    category: 'Company Overview',
    audience: 'shared',
    sourceUrl: 'https://uptoskills.com/about',
    tags: ['about', 'uptoskills', 'mission', 'company', 'what is', 'vision', 'overview'],
    content: `UpToSkills is India's leading youth-enablement and ed-tech ecosystem with the core mission: "Let's Make Freshers Employable!"
Founded to bridge the critical gap between academic college curriculums and corporate hiring requirements, UpToSkills connects Colleges, Candidates, and Corporates on one unified platform.
Headquarters: Palam, New Delhi, India.
Key Contact Details:
- Official Inquiries: info@uptoskills.com
- Candidate & Intern Support: support@uptoskills.in
- Helpline: +91-9319772294
- Operating Model: NAPS & NATS compliant practical apprenticeships, virtual internships, and AI career tools.`
  },
  {
    title: 'UpToSkills Services and Key Features',
    category: 'Platform Services',
    audience: 'shared',
    sourceUrl: 'https://uptoskills.com',
    tags: ['services', 'features', 'products', 'tools', 'offerings', 'what does'],
    content: `UpToSkills provides six core pillars of career and upskilling services:
1. Virtual Internships: 3 to 6-month hands-on internships across Software Development, AI/ML, Data Engineering, HR, and Sales.
2. AI Mock Interview Simulator: Multilingual video and audio technical interview practice with automated trust scoring and feedback.
3. AI Resume Builder: 21 ATS-safe industry templates with keyword scanning and score optimization.
4. Skill Leagues & Coding Arena: Daily algorithmic quests, DSA challenges, live coding playground, and cash prize tiers.
5. Startupthon & Hackathons: National collegiate coding sprints, startup idea incubators, and mentor office hours.
6. JobFlow Recruitment: Streamlined direct placement drives with partner enterprises.`
  },
  {
    title: 'What is UpToSkills Interns OS and Its Purpose',
    category: 'Interns OS',
    audience: 'shared',
    sourceUrl: 'https://internops.uptoskills.com/dashboard',
    tags: ['interns os', 'internship platform', 'purpose', 'how it works', 'what is interns os', 'internops'],
    content: `UpToSkills Interns OS (also known as InternOps) is the specialized operating system and portal dedicated to active interns.
Purpose:
- To streamline the complete daily lifecycle of virtual interns without chaos or miscommunication.
- Centralize daily attendance check-ins, sprint milestone task tracking, verifiable GitHub proof submissions, mentor 10-point evaluation ratings, and automated completion certificate issuance.
- Provide a private, isolated AI Support Assistant to answer cohort guidelines, leave policies, and meeting schedules.`
  },
  {
    title: 'What Interns Can Do on Interns OS',
    category: 'Interns OS Workflows',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/dashboard',
    tags: ['what can interns do', 'features', 'capabilities', 'actions', 'workflows'],
    content: `On the Interns OS platform, active interns can perform the following key workflows:
1. Access Personal Dashboard: View active sprint tasks, current streak, attendance percentage, and mentor rating cards.
2. Complete & Submit Assigned Tasks: Select task, write proof notes, paste public GitHub PR/deploy URLs, and submit for TL review.
3. Daily Attendance Check-In: Check in between 9:00 AM and 10:00 AM IST daily to maintain the active streak and meet the 85%+ graduation requirement.
4. Submit Leave & Dispensation Requests: Request planned sick, personal, or exam leave at least 24 hours in advance under the Requests tab.
5. View Mentor Ratings & Feedback: Access detailed 10-point scorecard breakdowns across code quality, SLA timeliness, and teamwork.
6. Verify & Download Certificates: Access cryptographically signed completion credentials with instant LinkedIn sharing.`
  },
  {
    title: 'How to Submit a Request or Report an Issue',
    category: 'Requests & Support',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/requests',
    tags: ['submit request', 'leave request', 'report issue', 'help', 'contact', 'trouble', 'escalation'],
    content: `To submit a request or report an issue on Interns OS:
1. Navigate to the Requests section in the left sidebar menu (/interns-os/requests).
2. Click "New Request" and choose your request type:
   - Planned Leave: Submit at least 24 hours in advance with start/end date and reason.
   - Exam Dispensation: Attach semester exam schedule for temporary workload adjustment.
   - Technical Support / Blocker: Report portal bugs or GitHub submission errors.
   - Mentorship Escalation: Request guidance on task blockers.
3. Submissions are reviewed by your designated Team Lead (TL) within 24 to 48 business hours.
4. For urgent help, email support@uptoskills.in or message your cohort captain.`
  },
  {
    title: 'Daily Attendance and Active Streak Policy',
    category: 'Attendance & Leaves',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/attendance',
    tags: ['attendance', 'streak', 'checkin', 'hours', 'leave policy', 'leave approval'],
    content: `Interns OS Daily Attendance Guidelines:
- Mandatory daily check-in window: 9:00 AM to 10:00 AM IST via the Attendance page.
- Maintaining consecutive daily check-ins builds an active streak that awards bonus XP and directly boosts your evaluation score.
- Minimum Attendance Requirement: An overall attendance rate of at least 85% across the cohort duration is mandatory to be eligible for certificate generation.
- Leave Approval Policy: Planned leaves must be requested 24 hours in advance in the Requests tab. Emergency sick leaves require notification within 12 hours.`
  },
  {
    title: 'Mentor Ratings and 10-Point Evaluation Rubric',
    category: 'Evaluation & Ratings',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/ratings',
    tags: ['rating', 'rubric', 'score', 'evaluation', 'mentor', 'grading'],
    content: `Intern performance is systematically evaluated on a 10-point scale across four core engineering pillars:
1. Technical Code Quality & Architecture (35% weight)
2. Timeliness & SLA Delivery (25% weight)
3. Problem Solving & Initiative (20% weight)
4. Team Collaboration & Communication (20% weight)
Graduation Benchmark: An aggregate score of 7.5 or higher across all assigned milestones is required for verified certificate release and placement referral consideration.`
  },
  {
    title: 'Cohort Standup Meetings and Communication Cadence',
    category: 'Meetings & Syncs',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/meetings',
    tags: ['meetings', 'standup', 'schedule', 'google meet', 'sync'],
    content: `Cohort Communication & Meeting SOPs:
- Daily Standups: Monday to Friday at 10:15 AM IST via official Google Meet links found in the Meetings tab.
- Sprint Retrospective & Demo: Alternate Saturdays at 4:00 PM IST where interns present completed milestone PRs.
- Standup Format: 3 quick updates — (1) What did you ship yesterday? (2) What are you shipping today? (3) Any blockers?`
  }
];

export class RagEngine {
  private chunks: KnowledgeChunk[] = [];
  private termFrequencies = new Map<string, Map<string, number>>();
  private docLengths = new Map<string, number>();
  private documentFrequency = new Map<string, number>();
  private averageDocLength = 1;

  constructor() {
    this.reindex();
  }

  /**
   * Builds the in-memory retrieval index from:
   * 1. Curated verified platform documents.
   * 2. Public and Interns OS knowledge documents.
   * 3. Dynamically uploaded documents from DatabaseService.
   *
   * Every source document is chunked; every chunk receives a deterministic
   * local embedding and citation metadata.
   */
  public reindex(): void {
    interface SourceDocument {
      docId: string;
      title: string;
      category: string;
      audience: RagAudience;
      content: string;
      tags: string[];
      sourceUrl: string;
      sourceKind: KnowledgeSourceKind;
    }

    const sources: SourceDocument[] = [];

    MASTER_VERIFIED_DOCUMENTS.forEach((document, index) => {
      sources.push({
        docId: `DOC-MASTER-${String(index + 1).padStart(2, '0')}`,
        title: document.title,
        category: document.category,
        audience: document.audience,
        content: document.content,
        tags: document.tags,
        sourceUrl: document.sourceUrl,
        sourceKind: 'master'
      });
    });

    PUBLIC_RAG_DOCUMENTS.forEach(document => {
      sources.push({
        docId: `PUB-${document.id}`,
        title: document.title,
        category: document.category,
        audience: 'public',
        content: document.content,
        tags: document.tags,
        sourceUrl: document.sourceUrl,
        sourceKind: 'public'
      });
    });

    INTERNS_OS_RAG_DOCUMENTS.forEach(document => {
      sources.push({
        docId: `IOS-${document.id}`,
        title: document.title,
        category: document.category,
        audience: 'interns_os',
        content: document.content,
        tags: document.tags,
        sourceUrl: document.sourceUrl,
        sourceKind: 'interns_os'
      });
    });

    PLATFORM_COLLECTION_DOCS.forEach(document => {
      sources.push({
        docId: `COL-${document.id}`,
        title: document.title,
        category: document.category,
        audience: document.audience,
        content: document.content,
        tags: document.tags,
        sourceUrl: document.sourceUrl,
        sourceKind: 'collection'
      });
    });

    try {
      const dynamicDocs = db.getDynamicKnowledgeDocs();
      dynamicDocs.forEach(document => {
        sources.push({
          docId: `DYN-${document.id}`,
          title: document.title,
          category: document.category,
          audience: document.audience,
          content: document.content,
          tags: document.tags,
          sourceUrl: document.sourceUrl,
          sourceKind: 'dynamic'
        });
      });
    } catch {
      // DatabaseService is unavailable outside the browser/test environment.
    }

    const chunks: KnowledgeChunk[] = [];

    for (const source of sources) {
      if (!source.content || !source.content.trim()) continue;
      const parts = chunkDocumentText(source.content);

      parts.forEach((part, index) => {
        chunks.push({
          id: `${source.docId}::c${index + 1}`,
          docId: source.docId,
          title: source.title,
          category: source.category,
          audience: source.audience,
          content: part.content,
          sourceUrl: source.sourceUrl,
          tags: source.tags,
          section: part.section,
          chunkIndex: index,
          charStart: part.charStart,
          charEnd: part.charEnd,
          embeddingVector: embedText(`${source.title}\n${part.section ?? ''}\n${part.content}`),
          embeddingModel: EMBEDDING_MODEL,
          sourceKind: source.sourceKind
        });
      });
    }

    this.chunks = chunks;
    this.buildLexicalIndex();
  }

  private buildLexicalIndex(): void {
    this.termFrequencies.clear();
    this.docLengths.clear();
    this.documentFrequency.clear();

    let totalLength = 0;

    for (const chunk of this.chunks) {
      const tokens = tokenizeText(`${chunk.title} ${chunk.title} ${chunk.tags.join(' ')} ${chunk.content}`);
      const frequencies = new Map<string, number>();

      for (const token of tokens) {
        frequencies.set(token, (frequencies.get(token) || 0) + 1);
      }

      this.termFrequencies.set(chunk.id, frequencies);
      this.docLengths.set(chunk.id, Math.max(1, tokens.length));
      totalLength += Math.max(1, tokens.length);

      for (const token of frequencies.keys()) {
        this.documentFrequency.set(token, (this.documentFrequency.get(token) || 0) + 1);
      }
    }

    this.averageDocLength = this.chunks.length > 0
      ? totalLength / this.chunks.length
      : 1;
  }

  /**
   * Tokenizes text, normalizes common typos, and removes stopwords.
   */
  public tokenize(text: string): string[] {
    return tokenizeText(text);
  }

  private levenshtein(a: string, b: string): number {
    if (a === b) return 0;
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix: number[][] = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    return matrix[b.length][a.length];
  }

  /**
   * Hybrid retrieval: BM25 with title/tag boosts plus local cosine similarity.
   * Permission filtering happens before scoring so restricted chunks never
   * influence results, scores, or citations.
   */
  public hybridSearch(
    query: string,
    targetAudience: 'public' | 'interns_os' | 'shared' | 'all' = 'all',
    topK = 3,
    options: RetrievalOptions = {}
  ): SearchMatch[] {
    const trimmed = String(query || '').trim().toLowerCase();
    const queryTokens = Array.from(new Set(this.tokenize(trimmed)));
    if (queryTokens.length === 0) return [];

    const queryVector = embedText(trimmed);
    const includeAdmin = options.includeAdmin === true;
    const allowedAudiences = options.allowedAudiences;
    const minScore = options.minScore ?? 5;
    const maxPerDocument = Math.max(1, options.maxPerDocument ?? 1);
    const totalChunks = this.chunks.length;
    const k1 = 1.5;
    const b = 0.75;
    const matches: SearchMatch[] = [];

    for (const chunk of this.chunks) {
      // Admin knowledge is never available unless an authorized caller
      // explicitly opts in. Public and Interns OS assistants never do.
      if (!includeAdmin && chunk.audience === 'admin') continue;
      if (allowedAudiences && !allowedAudiences.includes(chunk.audience)) continue;
      if (targetAudience !== 'all' && chunk.audience !== 'shared' && chunk.audience !== targetAudience) {
        continue;
      }

      const titleLower = chunk.title.toLowerCase();
      const tagsLower = chunk.tags.map(tag => tag.toLowerCase());
      const frequencies = this.termFrequencies.get(chunk.id) ?? new Map<string, number>();
      const docLength = this.docLengths.get(chunk.id) ?? 1;

      let bm25Score = 0;

      for (const token of queryTokens) {
        const frequency = frequencies.get(token) ?? 0;
        const documentFrequency = this.documentFrequency.get(token) ?? 0;
        const idf = Math.log(
          1 + (totalChunks - documentFrequency + 0.5) / (documentFrequency + 0.5)
        );

        if (frequency > 0) {
          const denominator = frequency + k1 * (1 - b + b * (docLength / this.averageDocLength));
          bm25Score += idf * ((frequency * (k1 + 1)) / denominator);
        }

        if (titleLower.includes(token)) {
          bm25Score += idf * 0.8;
        }
        if (tagsLower.includes(token)) {
          bm25Score += idf * 0.6;
        } else if (token.length >= 4) {
          const titleWords = titleLower.split(/\s+/);
          if (titleWords.some(word => word.length >= 4 && this.levenshtein(token, word) <= 1)) {
            bm25Score += 1.2;
          }
        }
      }

      if (titleLower.includes(trimmed)) {
        bm25Score += 8;
      }

      const semanticScore = cosineSimilarity(queryVector, chunk.embeddingVector ?? []);
      const combinedScore = bm25Score + semanticScore * 20;

      if (combinedScore > minScore) {
        matches.push({ chunk, bm25Score, semanticScore, combinedScore });
      }
    }

    matches.sort((a, bMatch) => bMatch.combinedScore - a.combinedScore);

    // Deduplicate by document so context stays concise and doesn't repeat the
    // same source. Section-level citations still point at the winning chunk.
    const perDocument = new Map<string, number>();
    const uniqueMatches: SearchMatch[] = [];

    for (const match of matches) {
      const count = perDocument.get(match.chunk.docId) || 0;
      if (count >= maxPerDocument) continue;
      perDocument.set(match.chunk.docId, count + 1);
      uniqueMatches.push(match);
      if (uniqueMatches.length >= topK) break;
    }

    return uniqueMatches;
  }

  public getChunks(): KnowledgeChunk[] {
    return this.chunks;
  }

  public ingestDocument(doc: {
    title: string;
    category: string;
    audience: RagAudience;
    content: string;
    tags: string[];
    sourceUrl?: string;
  }): void {
    db.addKnowledgeDoc({
      title: doc.title,
      category: doc.category,
      audience: doc.audience,
      content: doc.content,
      tags: doc.tags,
      sourceUrl: doc.sourceUrl || 'https://uptoskills.com'
    });
    this.reindex();
  }

  public getIndexStats(): {
    totalChunks: number;
    totalDocuments: number;
    categories: string[];
    customDocsCount: number;
    collectionDocsCount: number;
    embeddingModel: string;
    embeddingDimensions: number;
    audienceCounts: Record<string, number>;
  } {
    const categories = Array.from(new Set(this.chunks.map(chunk => chunk.category)));
    const audienceCounts: Record<string, number> = {};
    for (const chunk of this.chunks) {
      audienceCounts[chunk.audience] = (audienceCounts[chunk.audience] || 0) + 1;
    }

    return {
      totalChunks: this.chunks.length,
      totalDocuments: new Set(this.chunks.map(chunk => chunk.docId)).size,
      categories,
      customDocsCount: this.chunks.filter(chunk => chunk.sourceKind === 'dynamic').length,
      collectionDocsCount: new Set(
        this.chunks
          .filter(chunk => chunk.sourceKind === 'collection')
          .map(chunk => chunk.docId)
      ).size,
      embeddingModel: EMBEDDING_MODEL,
      embeddingDimensions: EMBEDDING_DIMENSIONS,
      audienceCounts
    };
  }
}

export const ragEngine = new RagEngine();
