/**
 * Technical Support Agent — Specializes in platform troubleshooting,
 * registration/login debugging, session management, and reporting technical errors.
 */

import { RagResponse } from '../../../types';

export class TechSupportAgent {
  public canHandle(lowerQuery: string): boolean {
    return (
      /can'?t\s+log\s*in|login\s+(problem|error|failed|issue)|unable\s+to\s+sign\s*in/i.test(lowerQuery) ||
      /registration\s+(failed|error|problem)|duplicate\s+email/i.test(lowerQuery) ||
      /forgot\s+password|reset\s+password|password\s+not\s+working/i.test(lowerQuery) ||
      /page\s+not\s+loading|white\s+screen|404|error|bug|broken/i.test(lowerQuery) ||
      /process\s+for\s+reporting\s+an\s+issue|report\s+(a\s+)?bug|technical\s+issue/i.test(lowerQuery) ||
      /who\s+should\s+i\s+contact\s+for\s+help|need\s+help\s+with\s+(login|portal)/i.test(lowerQuery)
    );
  }

  public process(query: string): RagResponse | null {
    const lower = query.toLowerCase();

    // 1. Process for reporting an issue / bug reporting
    if (/process\s+for\s+reporting\s+an\s+issue|report\s+(a\s+)?(bug|problem)|contact\s+for\s+help/i.test(lower)) {
      return {
        answer: `### Official Process for Reporting Issues & Getting Help:

1. **For Interns OS Technical Issues:**
   - Go to the **Requests** tab (\`/interns-os/requests\`) and select **"Technical Support / Blocker"**.
   - Include the error message, page URL, and reproduction steps.
   - Your Team Lead (TL) will respond within 24–48 business hours.
2. **For Public Platform & Candidate Account Issues:**
   - Visit the **Support Page** at \`/support\` or open \`/help/faqs\`.
   - Submit a support ticket or email our dedicated support desk at **support@uptoskills.in**.
3. **Emergency Helpline:** For urgent platform access issues, call **+91-9319772294**.`,
        citations: [
          {
            title: "UpToSkills Help & Support Center",
            sourceUrl: "https://uptoskills.com/support",
            excerpt: "Submit support tickets or contact support@uptoskills.in / +91-9319772294."
          }
        ],
        confidence: 0.98,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    // 2. Login & Authentication Troubleshooting
    if (/login|sign\s*in|password/i.test(lower)) {
      return {
        answer: `### Login & Authentication Troubleshooting Steps:

1. **Check Credentials:** Ensure you are entering the exact email used during registration.
2. **Caps Lock & Whitespace:** Ensure no leading/trailing spaces exist in your email address.
3. **Session Reset:** If your browser is caching an expired session, click the user profile icon and select **Logout**, or clear your browser cache and cookies.
4. If issues persist, raise a ticket via \`/support\` or email **support@uptoskills.in**.`,
        citations: [
          {
            title: "Authentication & Login Guidelines",
            sourceUrl: "https://uptoskills.com/login",
            excerpt: "Troubleshoot credentials, session tokens, and password recovery."
          }
        ],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    // 3. General technical error or bug
    return {
      answer: `### Technical Support Assistance:

If you are experiencing a glitch or broken page:
1. Try performing a hard refresh (\`Ctrl + F5\` or \`Cmd + Shift + R\`).
2. Verify you are using a modern browser (Chrome, Edge, Firefox, or Safari).
3. If an upload or form submission fails, verify your file size is under 5MB.
4. To report persistent bugs, email a screenshot and browser console log to **support@uptoskills.in**.`,
      citations: [
        {
          title: "Technical Support & Troubleshooting",
          sourceUrl: "https://uptoskills.com/support",
          excerpt: "Contact support@uptoskills.in with error screenshots for immediate investigation."
        }
      ],
      confidence: 0.92,
      grounded: true,
      sourceType: 'general-knowledge'
    };
  }
}

export const techSupportAgent = new TechSupportAgent();
