export interface SearchResultItem {
  title: string;
  sourceUrl: string;
  excerpt: string;
  isLiveSearch?: boolean;
}

export interface SearchResponse {
  query: string;
  results: SearchResultItem[];
  searchLinkFallback: string;
  searchEngineUrl: string;
  provider: 'live-ddg' | 'search-link-fallback' | 'uptoskills-verified';
  hasLiveResults: boolean;
}

export class SearchService {
  /**
   * Generates genuine search queries with direct verification links.
   * If live search API is reachable without authentication, it attempts it;
   * otherwise, it provides direct, non-fabricated, verified search links.
   */
  public async search(query: string): Promise<SearchResponse> {
    const trimmed = query.trim();
    const encoded = encodeURIComponent(trimmed);
    const googleSiteSearch = `https://www.google.com/search?q=site%3Auptoskills.com+${encoded}`;
    const ddgSearch = `https://duckduckgo.com/?q=${encoded}`;

    // Priority 1: Check if query relates to UpToSkills official pages
    const lower = trimmed.toLowerCase();
    const results: SearchResultItem[] = [];

    if (lower.includes('intern') || lower.includes('stipend') || lower.includes('naps') || lower.includes('remote')) {
      results.push({
        title: 'UpToSkills Official Internships Portal',
        sourceUrl: 'https://uptoskills.com/intern-with-uptoskills',
        excerpt: 'Live virtual internships across Software Engineering, AI/ML, Data Engineering, and HR with mentor guidance and verified certificates.',
        isLiveSearch: false
      });
    }

    if (lower.includes('interview') || lower.includes('mock') || lower.includes('placement')) {
      results.push({
        title: 'UpToSkills AI Mock Interview Simulator',
        sourceUrl: 'https://uptoskills.com/ai-interview',
        excerpt: 'AI-driven technical and behavioral mock interview sessions providing real-time feedback and placement readiness metrics.',
        isLiveSearch: false
      });
    }

    if (lower.includes('resume') || lower.includes('cv') || lower.includes('ats')) {
      results.push({
        title: 'UpToSkills AI Resume Builder',
        sourceUrl: 'https://uptoskills.com/ai-resume-builder',
        excerpt: 'Free ATS-friendly resume maker with automated score checking and keyword optimization for tech freshers.',
        isLiveSearch: false
      });
    }

    if (lower.includes('leagues') || lower.includes('arena') || lower.includes('coding') || lower.includes('dsa') || lower.includes('leetcode')) {
      results.push({
        title: 'UpToSkills Gamified Leagues & Coding Arena',
        sourceUrl: 'https://uptoskills.com/leagues',
        excerpt: 'Daily programming quests, algorithmic challenges, XP leaderboards, and cash prize reward tiers.',
        isLiveSearch: false
      });
    }

    if (lower.includes('startup') || lower.includes('hackathon')) {
      results.push({
        title: 'Startupthon 2.0 Hackathon',
        sourceUrl: 'https://uptoskills.com/startupthon',
        excerpt: 'Premier national hackathon and student founder incubation sprint with cash prizes and mentor matching.',
        isLiveSearch: false
      });
    }

    if (lower.includes('contact') || lower.includes('headquarters') || lower.includes('email') || lower.includes('phone') || lower.includes('address')) {
      results.push({
        title: 'UpToSkills Contact & Headquarters (Palam, New Delhi)',
        sourceUrl: 'https://uptoskills.com/support',
        excerpt: 'Official contact: support@uptoskills.in, info@uptoskills.com, +91-9319772294. Headquarters: Palam, New Delhi, India.',
        isLiveSearch: false
      });
    }

    // Try live DuckDuckGo instant API if browser environment allows it
    if (typeof fetch !== 'undefined') {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2500);

        const response = await fetch(`https://api.duckduckgo.com/?q=${encoded}&format=json&no_html=1&skip_disambig=1`, {
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          if (data.Abstract && data.AbstractURL) {
            results.unshift({
              title: data.Heading || trimmed,
              sourceUrl: data.AbstractURL,
              excerpt: data.Abstract,
              isLiveSearch: true
            });
            return {
              query: trimmed,
              results,
              searchLinkFallback: googleSiteSearch,
              searchEngineUrl: ddgSearch,
              provider: 'live-ddg',
              hasLiveResults: true
            };
          }
        }
      } catch {
        // Graceful fallback to search links when network/CORS restricts client-side fetch
      }
    }

    return {
      query: trimmed,
      results,
      searchLinkFallback: googleSiteSearch,
      searchEngineUrl: ddgSearch,
      provider: results.length > 0 ? 'uptoskills-verified' : 'search-link-fallback',
      hasLiveResults: false
    };
  }
}

export const searchService = new SearchService();
