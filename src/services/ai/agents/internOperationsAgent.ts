/**
 * Intern Operations Agent — Specializes in the day-to-day internship workflows
 * on UpToSkills Interns OS: tasks, proof submissions, attendance check-ins,
 * leaves, mentor grading, certificate release, and standups.
 */

import { ragEngine } from '../ragEngine';
import { RagResponse, ConversationMessage } from '../../../types';

export class InternOperationsAgent {
  public canHandle(lowerQuery: string): boolean {
    return (
      /task|proof|submit|deadline|deliverable/i.test(lowerQuery) ||
      /attendance|streak|check-?in|checkin|hours|9\s*am/i.test(lowerQuery) ||
      /leave|sick\s+leave|exam\s+dispensation|vacation/i.test(lowerQuery) ||
      /rating|rubric|score|mentor|evaluation|grade/i.test(lowerQuery) ||
      /certificate|verification|graduation|linkedin\s+credential/i.test(lowerQuery) ||
      /standup|meeting|google\s+meet|sync|call/i.test(lowerQuery) ||
      /request|submit\s+a\s+request|escalate|team\s+lead|tl/i.test(lowerQuery) ||
      /access\s+(my\s+)?dashboard|how\s+do\s+i\s+complete\s+assigned\s+tasks/i.test(lowerQuery) ||
      /what\s+can\s+interns\s+do|process\s+for\s+reporting\s+an\s+issue/i.test(lowerQuery)
    );
  }

  public process(query: string, history: ConversationMessage[] = []): RagResponse | null {
    const lower = query.toLowerCase();

    // 1. How to complete and submit assigned tasks
    if (/how\s+do\s+i\s+complete\s+assigned\s+tasks|how\s+(do\s+i\s+)?(to\s+)?subm[ti]+\s+(task\s+)?proof|task\s+submission/i.test(lower)) {
      return {
        answer: `### Step-by-Step Guide to Completing & Submitting Assigned Tasks:

Navigate to the Tasks tab, select your assigned task, and click "Submit Proof". Enter your GitHub PR or public repository link, along with concise verification notes. Submissions are reviewed by your designated Team Lead (TL) within 48 business hours.`,
        citations: [
          {
            title: "Interns OS Task Submission Workflow",
            sourceUrl: "https://internops.uptoskills.com/tasks",
            excerpt: "To submit a task: Navigate to the Tasks tab, select your assigned task, and click 'Submit Proof'..."
          }
        ],
        confidence: 0.98,
        grounded: true,
        sourceType: 'workflow-guide'
      };
    }

    // 2. Multi-turn or direct question about leaves & attendance requirement
    const lastUserMsg = history.length > 0
      ? [...history].reverse().find(m => m.role === 'user')?.content.toLowerCase() || ''
      : '';

    if (/^(what\s+about\s+leave|how\s+about\s+attendance|can\s+i\s+take\s+leave)\??$/i.test(lower) || (lower.includes('leave') && lastUserMsg.includes('attendance'))) {
      return {
        answer: "Planned leaves must be requested at least 24 hours in advance via the Requests tab (`/interns-os/requests`). Remember that maintaining a cumulative attendance rate of at least 85% is required for graduation certificate issuance.",
        citations: [
          {
            title: "Attendance and Active Streak Policy",
            sourceUrl: "https://internops.uptoskills.com/attendance",
            excerpt: "Planned leaves must be requested at least 24 hours in advance via the Leave section..."
          }
        ],
        confidence: 0.95,
        grounded: true,
        sourceType: 'workflow-guide'
      };
    }

    // 3. How to submit a request / leave policy
    if (/how\s+do\s+i\s+submit\s+(a\s+)?(leave\s+)?request|leave\s+(approval|policy|request)|leev\s+requset|exam\s+dispensation/i.test(lower)) {
      return {
        answer: `### Submitting Leaves & Formal Requests:

1. **Go to Requests:** Open the **Requests** tab (\`/interns-os/requests\`) in your sidebar.
2. **Click "New Request":** Choose between:
   - **Planned Leave:** Must be submitted at least **24 hours in advance**.
   - **Exam Dispensation:** Submit your university datesheet for temporary sprint adjustments.
   - **Technical Assistance:** Request mentor help on blockers.
3. **Attendance Consideration:** Remember that maintaining at least an **85% overall attendance rate** across your cohort is mandatory for graduation certificate release.`,
        citations: [
          {
            title: "Attendance and Active Streak Policy",
            sourceUrl: "https://internops.uptoskills.com/attendance",
            excerpt: "Planned leaves must be requested 24 hours in advance via Requests. 85%+ attendance required."
          }
        ],
        confidence: 0.98,
        grounded: true,
        sourceType: 'workflow-guide'
      };
    }

    // 3. Attendance & Check-In Window
    if (/attendance|check-?in|streak|9\s*am/i.test(lower)) {
      return {
        answer: `### Interns OS Daily Attendance Policy:

- **Check-In Window:** Every morning between **9:00 AM and 10:00 AM IST** from the Attendance page (\`/interns-os/attendance\`).
- **Active Streaks:** Consecutive daily check-ins build an active streak, unlocking bonus XP and improving your weekly collaboration score.
- **Graduation Benchmark:** Maintain **85% or higher** cumulative attendance to qualify for verified certificate issuance.`,
        citations: [
          {
            title: "Daily Attendance and Active Streak Policy",
            sourceUrl: "https://internops.uptoskills.com/attendance",
            excerpt: "Mandatory check-in window between 9:00 AM and 10:00 AM IST daily."
          }
        ],
        confidence: 0.99,
        grounded: true,
        sourceType: 'workflow-guide'
      };
    }

    // 4. Mentor Ratings & Evaluation Rubric (let Detailed Reviews / Weekly Scorecard queries route to RAG)
    if (/rating|rubric|score|mentor|evaluation|grade/i.test(lower) && !/weekly\s+scorecard|detailed\s+reviews|rating\s+history/i.test(lower)) {
      return {
        answer: `### 10-Point Mentor Evaluation Rubric:

Intern deliverables are evaluated weekly on a 10-point scale across four key pillars:
1. **Technical Code Quality & Architecture:** 35% weight
2. **Timeliness & SLA Delivery:** 25% weight
3. **Problem Solving & Initiative:** 20% weight
4. **Team Collaboration & Communication:** 20% weight

*Requirement:* An aggregate score of **7.5 or higher** is required for certificate release and placement referral.`,
        citations: [
          {
            title: "Mentor Ratings and 10-Point Evaluation Rubric",
            sourceUrl: "https://internops.uptoskills.com/ratings",
            excerpt: "Evaluation rubric covers Code Quality (35%), SLA (25%), Problem Solving (20%), Collaboration (20%)."
          }
        ],
        confidence: 0.98,
        grounded: true,
        sourceType: 'workflow-guide'
      };
    }

    // 5. How to access dashboard
    if (/how\s+do\s+i\s+access\s+(my\s+)?dashboard|dashboard\s+access/i.test(lower)) {
      return {
        answer: `### Accessing Your Dashboards:

- **Interns OS Dashboard:** Directly accessible at \`/interns-os/dashboard\` (or via port 3001 locally). Here you can track tasks, attendance, ratings, and notices.
- **Main User Dashboard:** Accessible at \`/dashboard\` (or \`/competitions\`), featuring Registered Competitions, Quick Actions (Refer & Earn, Resume Builder), and career opportunities.`,
        citations: [
          {
            title: "Interns OS Dashboard Overview",
            sourceUrl: "https://internops.uptoskills.com/dashboard",
            excerpt: "Track all milestone tasks, attendance streaks, and mentor ratings in one place."
          }
        ],
        confidence: 0.99,
        grounded: true,
        sourceType: 'workflow-guide'
      };
    }

    // 6. What can interns do on this platform
    if (/what\s+can\s+interns\s+do|(available|main|key)\s+workflows/i.test(lower)) {
      return {
        answer: `### Available Workflows on Interns OS:

1. **Task Delivery:** Pick sprint tasks, build code, and submit public PR links for review.
2. **Daily Check-In:** Log daily attendance between 9:00 AM and 10:00 AM IST to maintain streak bonuses.
3. **Leave Requests:** Request leaves or exam dispensations 24 hours ahead.
4. **Ratings & Feedback:** View mentor reviews and recommendations across 4 evaluation pillars.
5. **Certificates:** Access cryptographically verified graduation credentials with LinkedIn sharing badges.
6. **Meetings:** Join daily standups (Mon-Fri 10:15 AM IST) and bi-weekly sprint demos.`,
        citations: [
          {
            title: "What Interns Can Do on Interns OS",
            sourceUrl: "https://internops.uptoskills.com/dashboard",
            excerpt: "Interns track daily tasks, attendance, submit leave requests, and view ratings."
          }
        ],
        confidence: 0.98,
        grounded: true,
        sourceType: 'workflow-guide'
      };
    }

    // Hybrid search fallback across Interns OS corpus
    const matches = ragEngine.hybridSearch(query, 'interns_os', 2);
    if (matches.length > 0 && matches[0].combinedScore > 10) {
      const top = matches[0].chunk;
      return {
        answer: `Based on Interns OS Guidelines:\n\n${top.content}`,
        citations: matches.map(m => ({
          title: m.chunk.title,
          sourceUrl: m.chunk.sourceUrl,
          excerpt: m.chunk.content.slice(0, 140) + '...'
        })),
        confidence: 0.95,
        grounded: true,
        sourceType: 'workflow-guide'
      };
    }

    return null;
  }
}

export const internOperationsAgent = new InternOperationsAgent();
