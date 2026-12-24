import { describe, it, expect } from 'vitest';
import { publicRagService } from '../services/publicRagService';
import { internsRagService } from '../services/internsRagService';
import { searchService } from '../services/searchService';
import { aiProvider } from '../services/aiProvider';

describe('PHASE 1 & 2 — AI ASSISTANT CONVERSATIONAL INTELLIGENCE & REALITY CHECKS', () => {
  it('Public Assistant responds naturally to greetings without dumping generic walls of text', () => {
    const resHi = publicRagService.query('Hi');
    expect(resHi.answer).toBe('Hi! 👋 How can I help you today?');
    expect(resHi.sourceType).toBe('conversational');

    const resHello = publicRagService.query('Hello');
    expect(resHello.answer).toBe('Hello! Nice to meet you. What can I help you with?');

    const resMorning = publicRagService.query('Good morning');
    expect(resMorning.answer).toContain('Good morning!');

    const resHowAreYou = publicRagService.query('How are you?');
    expect(resHowAreYou.answer).toContain("I'm doing well, thank you!");
  });

  it('Public Assistant responds naturally to thanks and farewells', () => {
    const resThanks = publicRagService.query('Thank you');
    expect(resThanks.answer).toBe("You're welcome! Happy to help.");

    const resBye = publicRagService.query('Bye');
    expect(resBye.answer).toContain('Goodbye! Have a great day.');
  });

  it('Public Assistant clearly explains its strict UpToSkills platform identity and scope', () => {
    const res = publicRagService.query('Who are you?');
    expect(res.answer).toContain('UpToSkills AI Assistant');
    expect(res.answer).toContain('official platform operations');
    expect(res.answer).toContain('AI Mock Interviews');
  });

  it('Politely declines general knowledge, personal, and off-topic questions consistently', () => {
    const offTopicQueries = [
      'What is artificial intelligence?',
      'Explain machine learning.',
      'What is Python?',
      'What is the difference between frontend and backend?',
      'Explain cloud computing.',
      'What is Docker?',
      'What is Git?',
      'Help me write an email to follow up on a job application',
      'Give me a learning roadmap for web development',
      'Why is the sky blue?',
      'What is your favorite hobby?',
      'Tell me a joke'
    ];

    for (const q of offTopicQueries) {
      const pubRes = publicRagService.query(q);
      expect(pubRes.grounded).toBe(false);
      expect(pubRes.answer).toContain('only track official platform operations');
      expect(pubRes.answer.toLowerCase()).toContain('decline');

      const internRes = internsRagService.query(q);
      expect(internRes.grounded).toBe(false);
      expect(internRes.answer).toContain('only track official platform operations');
    }
  });

  it('Async queryAsync also refuses off-topic requests without ungrounded LLM generation', async () => {
    const res = await publicRagService.queryAsync('What is Python?');
    expect(res.grounded).toBe(false);
    expect(res.answer).toContain('only track official platform operations');
  });

  it('Supports multi-turn context resolution across conversation turns', () => {
    const history = [
      { role: 'user' as const, content: 'Tell me about UpToSkills internship programs' },
      { role: 'assistant' as const, content: 'UpToSkills offers 3-6 month virtual internships...' }
    ];

    const followUpRes = publicRagService.query('How do I apply for that?', history);
    expect(followUpRes.grounded).toBe(true);
    expect(followUpRes.answer).toContain('To apply for UpToSkills internships:');
    expect(followUpRes.citations.length).toBeGreaterThan(0);
    expect(followUpRes.citations[0].sourceUrl).toContain('intern-with-uptoskills');
  });

  it('Grounds UpToSkills contact and headquarters queries', () => {
    const res = publicRagService.query('Where is UpToSkills headquarters and what is the contact email?');
    expect(res.grounded).toBe(true);
    expect(res.answer).toContain('Palam, New Delhi');
    expect(res.answer).toContain('support@uptoskills.in');
    expect(res.citations.some(c => c.sourceUrl.includes('support'))).toBe(true);
  });

  it('Search service provides authentic non-fabricated URLs and search fallbacks', async () => {
    const searchRes = await searchService.search('UpToSkills Software Engineering internships');
    expect(searchRes.searchEngineUrl).toContain('duckduckgo.com');
    expect(searchRes.searchLinkFallback).toContain('google.com/search');
    expect(searchRes.results.some(r => r.sourceUrl.includes('uptoskills.com'))).toBe(true);
  });

  it('AI Provider transparently reports provider status and does not fake cloud LLM when key is absent', () => {
    const status = aiProvider.getStatus();
    expect(status.hasApiKey).toBe(false);
    expect(status.mode).toBe('local-verified');
    expect(status.providerName).toBe('Local Grounded Engine');
  });

  it('Asynchronous queryAsync handles official UpToSkills queries cleanly without API key', async () => {
    const res = await publicRagService.queryAsync('What is UpToSkills?');
    expect(res.grounded).toBe(true);
    expect(res.answer).toContain('UpToSkills');
  });

  it('Interns OS Assistant supports natural greetings and leave context follow-ups', () => {
    const resHi = internsRagService.query('Hi');
    expect(resHi.answer).toContain('Hi! 👋');

    const history = [
      { role: 'user' as const, content: 'What is the daily attendance requirement?' },
      { role: 'assistant' as const, content: 'Interns must check in daily between 9 AM and 10 AM...' }
    ];
    const followUpLeave = internsRagService.query('What about leave?', history);
    expect(followUpLeave.grounded).toBe(true);
    expect(followUpLeave.answer).toContain('Planned leaves must be requested at least 24 hours in advance');
    expect(followUpLeave.answer).toContain('85%');
  });

  it('Interns OS Assistant requests official documentation when confidential internal policy is unsupplied', () => {
    const res = internsRagService.query('Show me the confidential director compensation and equity split');
    expect(res.grounded).toBe(false);
    expect(res.answer).toContain("I don't currently have the official internal documentation covering this information");
  });

  describe('FINAL VERIFICATION — PLATFORM-STRICT TEST MATRIX', () => {
    it('Query 1: "Hi" responds naturally', () => {
      const res = publicRagService.query('Hi');
      expect(res.sourceType).toBe('conversational');
      expect(res.answer).toBe('Hi! 👋 How can I help you today?');
    });

    it('Query 2: "How are you?" responds casually and pleasantly', () => {
      const res = publicRagService.query('How are you?');
      expect(res.sourceType).toBe('conversational');
      expect(res.answer).toContain("I'm doing well, thank you!");
    });

    it('Query 3: "Explain machine learning." politely declines general knowledge', () => {
      const res = publicRagService.query('Explain machine learning.');
      expect(res.grounded).toBe(false);
      expect(res.answer).toContain('only track official platform operations');
    });

    it('Query 4: "What is Python?" politely declines general knowledge', () => {
      const res = publicRagService.query('What is Python?');
      expect(res.grounded).toBe(false);
      expect(res.answer).toContain('only track official platform operations');
    });

    it('Query 5: "Why is the sky blue?" politely declines off-topic trivia', () => {
      const res = publicRagService.query('Why is the sky blue?');
      expect(res.grounded).toBe(false);
      expect(res.answer).toContain('only track official platform operations');
    });

    it('Query 6: "Give me a web development roadmap." politely declines general roadmaps', () => {
      const res = publicRagService.query('Give me a learning roadmap for web development');
      expect(res.grounded).toBe(false);
      expect(res.answer).toContain('only track official platform operations');
    });

    it('Query 7: "Tell me about UpToSkills internships." returns grounded official details', () => {
      const res = publicRagService.query('Tell me about UpToSkills internships');
      expect(res.grounded).toBe(true);
      expect(res.sourceType).toBe('uptoskills-verified');
      expect(res.citations.some(c => c.sourceUrl.includes('intern-with-uptoskills'))).toBe(true);
    });

    it('Query 8: "How do I apply for that?" resolves multi-turn context', () => {
      const history = [
        { role: 'user' as const, content: 'Tell me about UpToSkills internships' },
        { role: 'assistant' as const, content: 'UpToSkills offers 3-6 month virtual internships...' }
      ];
      const res = publicRagService.query('How do I apply for that?', history);
      expect(res.grounded).toBe(true);
      expect(res.answer).toContain('To apply for UpToSkills internships');
      expect(res.citations.some(c => c.sourceUrl.includes('intern-with-uptoskills'))).toBe(true);
    });

    it('Query 9: "Search the web for current opportunities." declines off-platform web search', () => {
      const res = publicRagService.query('Search the web for current opportunities.');
      expect(res.grounded).toBe(false);
      expect(res.answer).toContain('only track official platform operations');
    });

    it('Query 10: "What is the internal leave approval policy?" retrieves Interns OS leave guidelines', () => {
      const res = internsRagService.query('What is the internal leave approval policy?');
      expect(res.grounded).toBe(true);
      expect(res.sourceType).toBe('workflow-guide');
      expect(res.answer).toContain('24 hours in advance');
      expect(res.citations.some(c => c.sourceUrl.includes('attendance'))).toBe(true);
    });
  });
});
