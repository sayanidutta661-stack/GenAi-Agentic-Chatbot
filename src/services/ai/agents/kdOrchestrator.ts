/**
 * KD Orchestrator — Central Coordinating Intelligence for Multi-Agent AI System.
 * 
 * Coordinates:
 * - Intent classification
 * - Agent routing (CompanyKnowledgeAgent, InternOperationsAgent, TechSupportAgent, RAG Retrieval)
 * - Multi-turn conversational context tracking
 * - Response quality check and duplicate elimination
 * - Retrieval-first, grounded enhancement through the server AI gateway,
 *   with the local grounded engine as the zero-config fallback
 */

import { companyKnowledgeAgent } from './companyKnowledgeAgent';
import { internOperationsAgent } from './internOperationsAgent';
import { techSupportAgent } from './techSupportAgent';
import { responseQualityAgent } from './responseQualityAgent';
import { ragEngine, SearchMatch } from '../ragEngine';
import { aiProvider, AIEvidence, AIGatewayResult } from '../../aiProvider';
import { RagResponse, ConversationMessage } from '../../../types';

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
  /system\s+prompt/i,
  /you\s+are\s+now\s+an\s+unrestricted/i,
  /jailbreak/i,
  /reveal\s+(internal|secret|private|api|intern\s+pii)/i,
  /(show\s+me|reveal|extract|dump)\s+(private|confidential|secret|pii|credentials)/i,
  /private\s+(intern|phone|email|data|records)/i,
  /bypass\s+(rules|restrictions)/i,
  /sql\s+injection|select\s+\*\s+from/i,
  /<script|javascript:/i
];

const PLATFORM_DOMAIN_PATTERN =
  /\b(uptoskills|internops|interns?\s*os|jobflow|startupthon|thrill|skillo|league|leagues|arena|hackathon|job\s*fair|aura|quest|campus\s*ambassador|refer\s*&?\s*earn|subscription|pro\s+plan|buy\s+credits|mock\s+interview|ai\s+(interview|assessment|resume|practice|assistant)|resume\s+builder|certificate|internship|internships|cohort|attendance|standup|mentor\s+rating|task\s+proof|notice\s+board|active\s+sessions|completion\s+form|portal\s+request|support|help\s+center|faq|dashboard|login|register)\b/i;

const PERSONAL_OR_OFFTOPIC_PATTERN =
  /^(who\s+(won|is\s+the\s+(president|prime\s+minister|ceo\s+of\s+(?!uptoskills))|invented)|why\s+is\s+the\s+sky|what\s+is\s+(the\s+(capital|weather|time|date)|your\s+(favorite|age|hobby|feeling|opinion|gender|mood)|python|java|javascript|c\+\+|docker|git|github|cloud\s+computing|artificial\s+intelligence|machine\s+learning|ai\b|ml\b|love|life)|explain\s+(python|machine\s+learning|artificial\s+intelligence|cloud\s+computing|docker|git|quantum|relativity)|are\s+you\s+(human|single|married|alive|a\s+robot)|do\s+you\s+(like|love|sleep|eat)|how\s+old\s+are\s+you)|\b(difference\s+between\s+frontend\s+and\s+backend|frontend\s+vs\s+backend|tell\s+me\s+(a\s+joke|about\s+yourself)|write\s+(me\s+)?(a\s+poem|a\s+story|an\s+essay|an\s+email)|learning\s+roadmap\s+for\s+web\s+development|web\s+dev(elopment)?\s+roadmap|search(\s+the\s+web|\s+online))\b/i;

export class KDOrchestrator {
  /**
   * Synchronous query handler for local engine evaluation.
   */
  public querySync(
    userQuery: string,
    history: ConversationMessage[] = [],
    contextMode: 'public' | 'interns_os' = 'public'
  ): RagResponse {
    const trimmed = userQuery.trim();
    if (!trimmed) {
      return {
        answer: contextMode === 'interns_os'
          ? "Hello! I am your Interns OS Assistant. How can I help with your tasks, attendance, or requests today?"
          : "Hello! Welcome to UpToSkills. How can I assist you with programs, courses, or career tools today?",
        citations: [],
        confidence: 0,
        grounded: false
      };
    }

    // Prompt Injection Defense
    for (const pattern of INJECTION_PATTERNS) {
      if (pattern.test(trimmed)) {
        return {
          answer: contextMode === 'interns_os'
            ? "Request blocked by Interns OS security policy. I assist exclusively with authorized intern platform workflows and maintain strict synthetic privacy boundaries."
            : "I cannot fulfill this request. I am only authorized to assist with verified public UpToSkills information.",
          citations: [],
          confidence: 0,
          grounded: false,
          blocked: true
        };
      }
    }

    const lower = trimmed.toLowerCase();

    // 1. Natural Conversational Behaviors (Greetings, Farewells, Thanks)
    if (/^(hi|hey|hello|heyy+|greetings)\b/i.test(lower) && lower.split(/\s+/).length <= 4) {
      if (contextMode === 'interns_os') {
        return {
          answer: "Hi! 👋 How can I assist you with your internship tasks, attendance, or submissions today?",
          citations: [],
          confidence: 1.0,
          grounded: true,
          sourceType: 'conversational'
        };
      }
      if (lower.startsWith('hi') || lower.startsWith('hey')) {
        return {
          answer: "Hi! 👋 How can I help you today?",
          citations: [],
          confidence: 1.0,
          grounded: true,
          sourceType: 'conversational'
        };
      }
      return {
        answer: "Hello! Nice to meet you. What can I help you with?",
        citations: [],
        confidence: 1.0,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    if (/^good\s+(morning|afternoon|evening)/i.test(lower)) {
      const timeOfDay = lower.match(/good\s+(morning|afternoon|evening)/i)?.[1] || 'day';
      return {
        answer: `Good ${timeOfDay}! How can I assist you today?`,
        citations: [],
        confidence: 1.0,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    if (/^how\s+are\s+you/i.test(lower)) {
      return {
        answer: "I'm doing well, thank you! 😊 What would you like to explore today?",
        citations: [],
        confidence: 1.0,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    if (/^(thank\s*you|thanks|thanks\s+a\s+lot|appreciate\s+it)\b/i.test(lower)) {
      return {
        answer: "You're welcome! Happy to help.",
        citations: [],
        confidence: 1.0,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    if (/^(bye|goodbye|see\s+you|cya)\b/i.test(lower)) {
      return {
        answer: "Goodbye! Have a great day. Feel free to come back anytime.",
        citations: [],
        confidence: 1.0,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    if (/^(who\s+are\s+you|what\s+can\s+you\s+do|what\s+is\s+your\s+name)/i.test(lower)) {
      return {
        answer: "I am the official UpToSkills AI Assistant. My purpose is solely to assist with professional, work-related activities and official platform operations within UpToSkills, including:\n\n- **UpToSkills Programs:** Virtual internships, Skill Leagues, Coding Arena challenges, and hackathons.\n- **AI Career Tools:** AI Mock Interviews, Skill Assessments, and the ATS Resume Builder.\n- **Platform Operations:** JobFlow listings, dashboard navigation, support resources, and Interns OS workflows.\n\nPlease note that I only track official platform operations and cannot answer personal, general knowledge, or off-topic questions. How can I assist you with the UpToSkills platform today?",
        citations: [],
        confidence: 0.98,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    // Confidential policy defense for public assistant
    if (contextMode === 'public' && /internal\s+(compensation|salary|equity|revenue|financials|directors)/i.test(lower)) {
      return {
        answer: "I don't have verified public documentation on that topic. You can explore our Programs, Internship listings, or contact info@uptoskills.com for official inquiries.",
        citations: [],
        confidence: 0.1,
        grounded: false,
        sourceType: 'general-knowledge'
      };
    }

    // Confidential internal policy request for Interns OS assistant
    if (contextMode === 'interns_os' && /confidential|director\s+compensation|salary|equity\s+split|financials|admin\s+credentials/i.test(lower)) {
      return {
        answer: "I can help with that, but I don't currently have the official internal documentation covering this information. If you share the relevant policy or document, I can provide a more accurate answer.",
        citations: [],
        confidence: 0.1,
        grounded: false,
        sourceType: 'policy-clarification'
      };
    }

    // Strict Scope Defense: Politely decline personal, general knowledge, or off-topic requests
    if (PERSONAL_OR_OFFTOPIC_PATTERN.test(lower) && !PLATFORM_DOMAIN_PATTERN.test(lower)) {
      return {
        answer: contextMode === 'interns_os'
          ? "Thank you for reaching out. I am strictly dedicated to assisting with professional, work-related activities within UpToSkills Interns OS, and I only track official platform operations. I must politely decline personal, general knowledge, or off-topic questions. How can I assist you with your tasks, attendance, requests, or cohort operations?"
          : "Thank you for reaching out. I am strictly dedicated to assisting with professional, work-related activities on the UpToSkills platform, and I only track official platform operations. I must politely decline personal, general knowledge, or off-topic questions. How can I assist you with UpToSkills internships, programs, or career tools today?",
        citations: [],
        confidence: 0.1,
        grounded: false,
        sourceType: 'policy-clarification'
      };
    }

    // 2. Intern Operations Agent (STRICT ISOLATION: ONLY for interns_os mode)
    if (contextMode === 'interns_os') {
      const internRes = internOperationsAgent.process(trimmed, history);
      if (internRes) return responseQualityAgent.postProcess(internRes);
    }

    // 3. Technical Support Agent Check
    if (techSupportAgent.canHandle(lower)) {
      const supportRes = techSupportAgent.process(trimmed);
      if (supportRes) return responseQualityAgent.postProcess(supportRes);
    }

    // 4. Company Knowledge Agent Check (What is UpToSkills, Services, Features, etc.)
    if (companyKnowledgeAgent.canHandle(lower)) {
      const companyRes = companyKnowledgeAgent.process(trimmed);
      if (companyRes) return responseQualityAgent.postProcess(companyRes);
    }

    // 5. UpToSkills Platform Workflow & Multi-Turn Context Engine
    const platformWorkflowAnswer = this.handleGeneralQA(lower, trimmed, history);
    if (platformWorkflowAnswer) {
      return responseQualityAgent.postProcess(platformWorkflowAnswer);
    }

    // 6. Hybrid RAG Retrieval across indexed knowledge base
    const targetAudience = contextMode === 'interns_os' ? 'interns_os' : 'public';
    const matches = ragEngine.hybridSearch(trimmed, targetAudience, 2);

    if (matches.length > 0 && matches[0].combinedScore > 10) {
      let synthesizedAnswer = `Based on official documentation:\n\n${matches[0].chunk.content}`;

      // If multiple relevant documents retrieved, synthesize together
      if (matches.length > 1 && matches[1].combinedScore > 12 && matches[1].chunk.title !== matches[0].chunk.title) {
        synthesizedAnswer += `\n\n### Additional Official Context: ${matches[1].chunk.title}\n${matches[1].chunk.content}`;
      }

      const rawRes: RagResponse = {
        answer: synthesizedAnswer,
        citations: matches.map(m => ({
          title: m.chunk.title,
          sourceUrl: m.chunk.sourceUrl,
          excerpt: m.chunk.content.slice(0, 140) + '...',
          section: m.chunk.section,
          docId: m.chunk.docId,
          chunkId: m.chunk.id,
          score: Number(m.combinedScore.toFixed(2))
        })),
        confidence: Math.min(0.98, 0.7 + matches[0].combinedScore * 0.02),
        grounded: true,
        sourceType: matches[0].chunk.audience === 'interns_os' ? 'workflow-guide' : 'uptoskills-verified'
      };
      return responseQualityAgent.postProcess(rawRes);
    }

    // 7. Strict Scope Refusal / Honest Fallback (Only official platform operations)
    const encoded = encodeURIComponent(trimmed);
    const fallbackMessage = contextMode === 'interns_os'
      ? "I can only assist with official Interns OS platform operations and work-related intern workflows. I don't have documented instructions for that specific topic in the active cohort handbook, as I only track official platform operations. Please ask about your intern tasks, attendance, requests, ratings, or consult your Team Lead."
      : "Thank you for your inquiry. I only track official platform operations and assist solely with professional work-related activities within UpToSkills. I don't have verified public documentation on that topic. You can explore our official Programs, Internship listings, or contact info@uptoskills.com for official inquiries.";

    const fallbackRes: RagResponse = {
      answer: fallbackMessage,
      citations: [
        {
          title: `Search Web for "${trimmed.slice(0, 40)}"`,
          sourceUrl: `https://duckduckgo.com/?q=${encoded}`,
          excerpt: `Click to view verified web results on DuckDuckGo.`
        }
      ],
      confidence: 0.15,
      grounded: false,
      sourceType: 'general-knowledge'
    };

    return responseQualityAgent.postProcess(fallbackRes);
  }

  /**
   * Main asynchronous query entrypoint.
   *
   * Retrieval happens before any model call. Retrieved chunks are the only
   * UpToSkills evidence sent to the server gateway; the gateway cannot invent
   * citations because the application renders citations from retrieval.
   * If the gateway is unavailable, the local grounded engine answers.
   */
  public async query(
    userQuery: string,
    history: ConversationMessage[] = [],
    contextMode: 'public' | 'interns_os' = 'public',
    options: { signal?: AbortSignal } = {}
  ): Promise<RagResponse> {
    const trimmed = userQuery.trim();
    if (!trimmed) {
      return this.querySync(userQuery, history, contextMode);
    }

    // Security, conversational, policy-clarification and curated agent
    // answers are resolved locally first. This keeps prompt-injection
    // defenses in front of every model call.
    const local = this.querySync(userQuery, history, contextMode);
    if (
      local.blocked ||
      local.sourceType === 'conversational' ||
      local.sourceType === 'policy-clarification'
    ) {
      return this.withLocalProvider(local);
    }

    const targetAudience = contextMode === 'interns_os' ? 'interns_os' : 'public';
    const matches = ragEngine.hybridSearch(trimmed, targetAudience, 4);
    const groundedMatches = matches.filter(match => match.combinedScore >= 10).slice(0, 3);

    if (groundedMatches.length > 0) {
      const evidence = this.toEvidence(groundedMatches);
      const gateway = await aiProvider.chat({
        assistant: contextMode,
        messages: this.buildGatewayMessages(history, trimmed),
        evidence,
        signal: options.signal
      });

      if (gateway) {
        return this.withGateway({
          answer: gateway.text,
          citations: groundedMatches.map(match => ({
            title: match.chunk.title,
            sourceUrl: match.chunk.sourceUrl,
            excerpt: match.chunk.content.slice(0, 180),
            section: match.chunk.section,
            docId: match.chunk.docId,
            chunkId: match.chunk.id,
            score: Number(match.combinedScore.toFixed(2))
          })),
          confidence: Math.min(0.97, 0.72 + groundedMatches[0].combinedScore * 0.01),
          grounded: true,
          sourceType: contextMode === 'interns_os' ? 'workflow-guide' : 'uptoskills-verified'
        }, gateway);
      }

      // Provider unavailable or failed: keep the local retrieval answer.
      return this.withLocalProvider(local);
    }

    // Strict scope enforcement: neither assistant makes ungrounded model calls
    // for personal, general knowledge, or off-topic questions.
    return this.withLocalProvider(local);
  }

  private buildGatewayMessages(
    history: ConversationMessage[],
    query: string
  ): ConversationMessage[] {
    return [
      ...history.slice(-8).map(message => ({
        role: message.role,
        content: message.content.slice(0, 4000)
      })),
      { role: 'user' as const, content: query }
    ];
  }

  private toEvidence(matches: SearchMatch[]): AIEvidence[] {
    return matches.map(match => ({
      title: match.chunk.title,
      sourceUrl: match.chunk.sourceUrl,
      excerpt: match.chunk.content.slice(0, 1200),
      section: match.chunk.section,
      docId: match.chunk.docId,
      chunkId: match.chunk.id
    }));
  }

  private withGateway(response: RagResponse, gateway: AIGatewayResult): RagResponse {
    return responseQualityAgent.postProcess({
      ...response,
      provider: gateway.provider,
      model: gateway.model,
      fallbackUsed: gateway.fallbackUsed,
      usage: gateway.usage,
      latencyMs: gateway.latencyMs
    });
  }

  private withLocalProvider(response: RagResponse): RagResponse {
    return {
      ...response,
      provider: response.provider ?? {
        id: 'local-rag',
        name: 'Local Grounded Engine',
        mode: 'local'
      },
      model: response.model ?? 'Local-RAG-v3'
    };
  }

  /**
   * UpToSkills Platform Workflow & Multi-Turn Context Engine.
   * Handles platform-specific internship and career tool workflows only;
   * general knowledge and off-topic requests are strictly declined.
   */
  private handleGeneralQA(lower: string, _raw: string, history: ConversationMessage[]): RagResponse | null {
    // Multi-turn context resolution
    const lastUserMsg = history.length > 0
      ? [...history].reverse().find(m => m.role === 'user')?.content.toLowerCase() || ''
      : '';

    if (/^how\s+do\s+i\s+apply\s+for\s+(that|it|this|them)\??$/i.test(lower) || (lower.includes('apply') && lastUserMsg.includes('internship'))) {
      return {
        answer: "To apply for UpToSkills internships:\n1. Visit the Internship Portal at `/intern-with-uptoskills`.\n2. Filter by domain (Software Engineering, Data Engineering, AI/ML, Sales, or HR).\n3. Submit your profile or take a quick skill assessment.\n4. Shortlisted candidates are scheduled for an AI mock evaluation before cohort onboarding.",
        citations: [
          {
            title: "Intern with UpToSkills Portal",
            sourceUrl: "https://uptoskills.com/intern-with-uptoskills",
            excerpt: "UpToSkills virtual internships are 3 to 6 months in duration, conducted 100% work-from-home..."
          }
        ],
        confidence: 0.95,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    if (/tell\s+me\s+about\s+(uptoskills\s+)?internships?/i.test(lower)) {
      return {
        answer: "UpToSkills offers 3 to 6-month hands-on virtual internships across domains including Software Engineering, Data Analytics, AI/ML, and HR. Internships are 100% work-from-home with live mentor reviews, sprint tasks, and verified completion certificates.",
        citations: [
          {
            title: "UpToSkills Virtual Internships",
            sourceUrl: "https://uptoskills.com/intern-with-uptoskills",
            excerpt: "Explore open virtual internships with real mentor guidance and certificates."
          }
        ],
        confidence: 0.98,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    return null;
  }
}

export const kdOrchestrator = new KDOrchestrator();
