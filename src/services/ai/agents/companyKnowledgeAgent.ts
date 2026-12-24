/**
 * Company Knowledge Agent — Specializes in UpToSkills corporate identity,
 * mission ("Let's Make Freshers Employable!"), core services, products,
 * leadership, contact channels, and public programs.
 */

import { ragEngine } from '../ragEngine';
import { RagResponse } from '../../../types';

export class CompanyKnowledgeAgent {
  public canHandle(lowerQuery: string): boolean {
    return (
      /what\s+is\s+uptoskills|about\s+uptoskills|who\s+(created|founded|owns)\s+uptoskills/i.test(lowerQuery) ||
      /what\s+does\s+uptoskills\s+do|services\s+(provided|offered|does\s+uptoskills)/i.test(lowerQuery) ||
      /what\s+are\s+the\s+(main\s+)?features\s+of\s+uptoskills/i.test(lowerQuery) ||
      /where\s+is\s+uptoskills\s+(located|headquarters|office)/i.test(lowerQuery) ||
      /contact\s+uptoskills|helpline|phone\s+number|official\s+email/i.test(lowerQuery) ||
      /uptoskills\s+mission|vision|motto|tagline/i.test(lowerQuery) ||
      /what\s+is\s+uptoskills\s+interns?\s*os/i.test(lowerQuery) ||
      /how\s+do\s+i\s+(get\s+started|register|sign\s*up|create\s+an?\s+account|log\s*in)/i.test(lowerQuery) ||
      /official\s+(resources|links)|dashboard|ai\s+assistant|who\s+can\s+use|how\s+can\s+(students|beginners)\s+benefit/i.test(lowerQuery)
    );
  }

  public process(query: string): RagResponse | null {
    const lower = query.toLowerCase();

    // 1. What is UpToSkills Interns OS (Evaluate before generic UpToSkills)
    if (/interns?\s*os/i.test(lower)) {
      return {
        answer: `**UpToSkills Interns OS** (InternOps) is the dedicated operating portal for active cohort interns.

### Purpose & Architecture:
- **End-to-End Internship Management:** Eliminates scattered spreadsheets by centralizing daily milestone tasks, attendance check-ins, sprint deliverables, and mentor ratings in one place.
- **Verifiable Proof Submissions:** Interns submit public GitHub repository PRs and live deploy links directly to Team Leads for code review.
- **Graduation & Credentials:** Tracks the 85%+ attendance requirement and 10-point mentor evaluation needed for digital certificate release.`,
        citations: [
          {
            title: "What is UpToSkills Interns OS and Its Purpose",
            sourceUrl: "https://internops.uptoskills.com/dashboard",
            excerpt: "Interns OS is the dedicated platform for daily task tracking, attendance, and mentor evaluation..."
          }
        ],
        confidence: 0.99,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    // 2. UpToSkills Pro
    if (/uptoskills\s+pro\b/i.test(lower)) {
      return {
        answer: "UpToSkills Pro is an all-in-one AI career ecosystem designed to help students upskill, compete, and get hired. It combines proctored AI mock interviews, verified skill assessments, ATS-optimized resume building, and direct access to partner hiring drives.",
        citations: [
          {
            title: "UpToSkills Pro AI Career Ecosystem",
            sourceUrl: "https://uptoskills.com/pro",
            excerpt: "UpToSkills Pro is an all-in-one AI career ecosystem to upskill, compete, and get hired with unlimited AI tools and placement assistance."
          }
        ],
        confidence: 0.98,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    // UpToSkills Virtual Internships
    if (/internship/i.test(lower)) {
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

    // 2. Core Mission & About UpToSkills
    if (/what\s+is\s+uptoskills|about\s+uptoskills|uptoskills\s+mission|vision/i.test(lower)) {
      return {
        answer: `**UpToSkills** is an ed-tech and youth-employability platform operating under the banner: **"Let's Make Freshers Employable!"**

### Mission & Core Philosophy:
- **Connecting Colleges, Candidates, and Corporates:** Bridging the gap between theoretical university curriculums and modern corporate engineering requirements.
- **Skill-First Learning:** Replacing rote learning with live virtual internships, hands-on coding arena problems, and AI-driven placement simulators.
- **National Recognition:** All internship programs comply with practical skill development standards including NAPS & NATS frameworks.

Headquarters: **Palam, New Delhi, India** | Official Inquiries: **info@uptoskills.com**`,
        citations: [
          {
            title: "About UpToSkills & Core Mission",
            sourceUrl: "https://uptoskills.com/about",
            excerpt: "UpToSkills connects Colleges, Candidates, and Corporates with practical internships and AI tools..."
          }
        ],
        confidence: 0.99,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    // 2. What Does UpToSkills Do / Services Provided
    if (/what\s+does\s+uptoskills\s+do|services|features\s+of\s+uptoskills/i.test(lower)) {
      return {
        answer: `**UpToSkills** provides a comprehensive AI Career Ecosystem, connecting Colleges, Candidates, and Corporates from skill acquisition to placement:

### Core Services & Offerings:
1. **Virtual Internships:** 3–6 month remote internships with live mentor code reviews, production sprint tasks, and verified completion certificates.
2. **AI Mock Interviews:** Real-time speech and technical simulation with AI feedback on communication, coding logic, and placement readiness.
3. **AI Resume Builder:** 21 ATS-optimized templates with automated keyword scoring and instant PDF generation.
4. **Skill Leagues & Coding Arena:** Gamified algorithmic problem solving, leaderboards, and cash reward tiers.
5. **Startupthon & Hackathons:** Rapid prototyping competitions and student founder pitch events.
6. **JobFlow Recruitment:** Curated placement board connecting freshers directly to partner tech companies.`,
        citations: [
          {
            title: "UpToSkills Services and Key Features",
            sourceUrl: "https://uptoskills.com",
            excerpt: "Our core pillars include Virtual Internships, AI Interview simulators, and Skill Leagues..."
          }
        ],
        confidence: 0.98,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    // Getting started / registration / login
    if (/get\s+started|register|sign\s*up|create\s+an?\s+account|log\s*in/i.test(lower)) {
      return {
        answer: `### Getting Started with UpToSkills:

1. **Visit the official website:** https://uptoskills.com
2. **Register an account:** Use the Register page with your name, email, and password.
3. **Log in:** Use the Login page to access your account.
4. **Explore your dashboard:** After login, open your dashboard to view programs, resources, and official links.
5. **Need help?** Visit /support or email support@uptoskills.in if you cannot log in.

If a feature requires authentication, make sure you are logged in with the correct account role.`,
        citations: [
          {
            title: "UpToSkills Getting Started",
            sourceUrl: "https://uptoskills.com",
            excerpt: "Register, log in, and explore UpToSkills programs and resources."
          }
        ],
        confidence: 0.95,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    // Dashboard guidance (let specific Student Dashboard / sidebar queries route to RAG collection)
    if (/dashboard/i.test(lower) && !/student\s*dashboard|sidebar|menu\s*items/i.test(lower)) {
      return {
        answer: `### Accessing Your UpToSkills Dashboard:

1. Log in to your UpToSkills account.
2. Open the dashboard from the main navigation or your account menu.
3. From the dashboard you can explore programs, internships, learning resources, and official resource links.

If you are an active intern, your Interns OS dashboard is available at https://internops.uptoskills.com/dashboard after logging in.`,
        citations: [
          {
            title: "UpToSkills Dashboard",
            sourceUrl: "https://uptoskills.com",
            excerpt: "Access programs, resources, and official links from your dashboard."
          }
        ],
        confidence: 0.95,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    // Official resources
    if (/official\s+(resources|links)/i.test(lower)) {
      return {
        answer: `### Official UpToSkills Resources:

- **UpToSkills Official Website:** https://uptoskills.com
- **Interns OS Portal:** https://internops.uptoskills.com/
- **Leagues Registration Form:** https://forms.gle/HAtt99ujxEHPcW2V8
- **AI Assessment Form:** https://forms.gle/3F8YNCdVxeRc1AuF6

Use these official links to access programs, portals, and available forms.`,
        citations: [
          {
            title: "Official UpToSkills Resources",
            sourceUrl: "https://uptoskills.com",
            excerpt: "Official website, Interns OS portal, Leagues form, and AI assessment form."
          }
        ],
        confidence: 0.99,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    // AI Assistant capabilities
    if (/ai\s+assistant|assistant\s+help|what\s+can\s+(the\s+)?(assistant|ai)/i.test(lower)) {
      return {
        answer: `### UpToSkills AI Assistant:

The UpToSkills AI Assistant is strictly dedicated to official platform operations and professional, work-related activities within UpToSkills:
- UpToSkills programs such as Virtual Internships, Skill Leagues, Coding Arena, and Hackathons.
- Official AI career tools including AI Mock Interviews, AI Assessments, and the ATS Resume Builder.
- Platform navigation, dashboard workflows, and official support resources.

Please note that the assistant only tracks official platform operations and politely declines personal, general knowledge, or off-topic requests. It does not guarantee jobs, internships, certifications, or placements.`,
        citations: [
          {
            title: "UpToSkills AI Assistant",
            sourceUrl: "https://uptoskills.com",
            excerpt: "Official UpToSkills platform operations, career tools, programs, and navigation."
          }
        ],
        confidence: 0.95,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    // Who can use / benefits / beginners
    if (/who\s+can\s+use|how\s+can\s+(students|beginners)\s+benefit|benefit/i.test(lower)) {
      return {
        answer: `### Who Can Use UpToSkills:

UpToSkills is designed for students, freshers, and learners who want to build practical skills and improve employability.

Students and beginners can benefit by:
- Exploring learning resources and technical topics.
- Practicing interviews and resume building.
- Discovering internship and career opportunities.
- Using the AI Assistant for guidance and platform navigation.

Availability of specific programs may vary; check official UpToSkills pages for current opportunities.`,
        citations: [
          {
            title: "UpToSkills Platform Benefits",
            sourceUrl: "https://uptoskills.com",
            excerpt: "Students and freshers can learn, practice, and explore opportunities."
          }
        ],
        confidence: 0.95,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    // 3. What is UpToSkills Interns OS
    if (/what\s+is\s+uptoskills\s+interns?\s*os|how\s+does\s+the\s+interns?\s*os\s+platform\s+work/i.test(lower)) {
      return {
        answer: `**UpToSkills Interns OS** (InternOps) is the dedicated operating portal for active cohort interns.

### Purpose & Architecture:
- **End-to-End Internship Management:** Eliminates scattered spreadsheets by centralizing daily milestone tasks, attendance check-ins, sprint deliverables, and mentor ratings in one place.
- **Verifiable Proof Submissions:** Interns submit public GitHub repository PRs and live deploy links directly to Team Leads for code review.
- **Graduation & Credentials:** Tracks the 85%+ attendance requirement and 10-point mentor evaluation needed for digital certificate release.`,
        citations: [
          {
            title: "What is UpToSkills Interns OS and Its Purpose",
            sourceUrl: "https://internops.uptoskills.com/dashboard",
            excerpt: "Interns OS is the dedicated platform for daily task tracking, attendance, and mentor evaluation..."
          }
        ],
        confidence: 0.99,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    // 4. Contact & Headquarters
    if (/contact|headquarters|location|office|phone|email/i.test(lower)) {
      return {
        answer: `### Official UpToSkills Contact Channels:
- **Headquarters:** Palam, New Delhi, India
- **General Inquiries:** info@uptoskills.com
- **Candidate & Intern Support:** support@uptoskills.in
- **Helpline Phone:** +91-9319772294
- **Online Support Hub:** Visit \`/support\` to browse guides and submit tickets.`,
        citations: [
          {
            title: "UpToSkills Contact & Support",
            sourceUrl: "https://uptoskills.com/support",
            excerpt: "Official support email: support@uptoskills.in, Phone: +91-9319772294..."
          }
        ],
        confidence: 0.99,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    // Fallback to Hybrid RAG retrieval
    const matches = ragEngine.hybridSearch(query, 'shared', 2);
    if (matches.length > 0 && matches[0].combinedScore > 10) {
      const top = matches[0].chunk;
      return {
        answer: `Based on official UpToSkills documentation:\n\n${top.content}`,
        citations: matches.map(m => ({
          title: m.chunk.title,
          sourceUrl: m.chunk.sourceUrl,
          excerpt: m.chunk.content.slice(0, 140) + '...'
        })),
        confidence: 0.95,
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    return null;
  }
}

export const companyKnowledgeAgent = new CompanyKnowledgeAgent();
