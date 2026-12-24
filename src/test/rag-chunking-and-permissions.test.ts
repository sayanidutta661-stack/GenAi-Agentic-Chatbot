import { afterEach, describe, expect, it } from 'vitest';
import {
  chunkDocumentText,
  cosineSimilarity,
  EMBEDDING_DIMENSIONS,
  embedText,
  ragEngine
} from '../services/ai/ragEngine';
import { db } from '../services/databaseService';

const createdDocIds: string[] = [];

function ingest(doc: Parameters<typeof db.addKnowledgeDoc>[0]): void {
  const created = db.addKnowledgeDoc(doc);
  createdDocIds.push(created.id);
  ragEngine.reindex();
}

afterEach(() => {
  for (const id of createdDocIds.splice(0)) {
    db.deleteKnowledgeDoc(id);
  }
  ragEngine.reindex();
});

describe('section-aware RAG chunking and permissions', () => {
  it('chunks long documents by section with bounded size and monotonic offsets', () => {
    const content = [
      '# Cohort Policy',
      '',
      '## Attendance',
      '',
      'Daily check-in is required between 9:00 AM and 10:00 AM IST. '.repeat(70),
      '',
      '## Leave',
      '',
      'Planned leave requires at least 24 hours notice in the Requests tab. '.repeat(70)
    ].join('\n');

    const chunks = chunkDocumentText(content, { maxChars: 600, overlapChars: 80 });

    expect(chunks.length).toBeGreaterThan(3);
    expect(chunks.some(chunk => chunk.section === 'Attendance')).toBe(true);
    expect(chunks.some(chunk => chunk.section === 'Leave')).toBe(true);
    expect(chunks.every(chunk => chunk.content.length <= 700)).toBe(true);
    expect(chunks.every(chunk => chunk.charStart <= chunk.charEnd)).toBe(true);
  });

  it('produces deterministic, normalized local embeddings without network calls', () => {
    const first = embedText('attendance check-in and leave policy');
    const second = embedText('attendance check-in and leave policy');
    const unrelated = embedText('quantum chromodynamics lattice gauge theory');

    expect(first).toEqual(second);
    expect(first).toHaveLength(EMBEDDING_DIMENSIONS);
    expect(Math.sqrt(first.reduce((sum, value) => sum + value * value, 0))).toBeCloseTo(1, 6);
    expect(cosineSimilarity(first, second)).toBeCloseTo(1, 6);
    expect(cosineSimilarity(first, unrelated)).toBeLessThan(0.5);
  });

  it('returns section metadata for grounded citations', () => {
    ingest({
      title: 'Nebula Cohort Operations Manual',
      category: 'Cohort Operations',
      audience: 'shared',
      content: '# Operations Manual\n\n## Quasar Protocol\n\nThe quasar protocol requires a signed checklist before deployment.',
      tags: ['quasar', 'protocol', 'operations'],
      sourceUrl: 'https://uptoskills.com/cohorts/nebula'
    });

    const matches = ragEngine.hybridSearch('quasar protocol checklist', 'shared', 3);

    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].chunk.title).toBe('Nebula Cohort Operations Manual');
    expect(matches[0].chunk.section).toBe('Quasar Protocol');
    expect(matches[0].chunk.docId).toContain('DYN-');
    expect(matches[0].chunk.chunkIndex).toBeGreaterThanOrEqual(0);
    expect(matches[0].chunk.embeddingModel).toBe('local-hash-v1');
  });

  it('never exposes admin knowledge without an explicit admin opt-in', () => {
    ingest({
      title: 'Zebracorn Restricted Clearance',
      category: 'Admin Only',
      audience: 'admin',
      content: 'The zebracorn clearance code is restricted to authorized administrators.',
      tags: ['zebracorn', 'clearance', 'restricted'],
      sourceUrl: 'https://uptoskills.com/admin/zebracorn'
    });

    expect(ragEngine.hybridSearch('zebracorn clearance', 'public').some(
      match => match.chunk.title === 'Zebracorn Restricted Clearance'
    )).toBe(false);
    expect(ragEngine.hybridSearch('zebracorn clearance', 'interns_os').some(
      match => match.chunk.title === 'Zebracorn Restricted Clearance'
    )).toBe(false);
    expect(ragEngine.hybridSearch('zebracorn clearance', 'all').some(
      match => match.chunk.title === 'Zebracorn Restricted Clearance'
    )).toBe(false);

    const adminMatches = ragEngine.hybridSearch('zebracorn clearance', 'all', 3, { includeAdmin: true });
    expect(adminMatches.some(match => match.chunk.title === 'Zebracorn Restricted Clearance')).toBe(true);
  });

  it('keeps public and Interns OS knowledge isolated during retrieval', () => {
    ingest({
      title: 'Aurora Public Program Brief',
      category: 'Programs',
      audience: 'public',
      content: 'The aurora public program is open to all candidates.',
      tags: ['aurora', 'public', 'program'],
      sourceUrl: 'https://uptoskills.com/programs/aurora'
    });

    expect(ragEngine.hybridSearch('aurora public program', 'public').some(
      match => match.chunk.title === 'Aurora Public Program Brief'
    )).toBe(true);
    expect(ragEngine.hybridSearch('aurora public program', 'interns_os').some(
      match => match.chunk.title === 'Aurora Public Program Brief'
    )).toBe(false);
  });

  it('reports real index diagnostics including documents and embedding model', () => {
    const initial = ragEngine.getIndexStats();
    expect(initial.totalChunks).toBeGreaterThan(0);
    expect(initial.totalDocuments).toBeGreaterThan(0);
    expect(initial.totalChunks).toBeGreaterThanOrEqual(initial.totalDocuments);
    expect(initial.embeddingModel).toBe('local-hash-v1');
    expect(initial.embeddingDimensions).toBe(EMBEDDING_DIMENSIONS);
  });
});
