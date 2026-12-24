/**
 * Canonical Page Title Registry & Dynamic Resolver
 * Grounded in docs/m0/manifests/public-routes.csv and internops-routes.csv
 */

export const STATIC_ROUTE_TITLES: Record<string, string> = {
  // Public Core (PUB-001 - PUB-045)
  '/': 'Uptoskills - Homepage',
  '/forcorporate': 'Hire Smarter with UptoSkills | AI Hiring Platform for HR and Companies',
  '/forcollege': 'Transform Your College - AI-Powered Education Solutions | Uptoskills',
  '/homejobs': 'Best Jobs & Internships Portal India | Uptoskills Career Hub',
  '/jobflow': 'Find Jobs & Internships | Uptoskills Career Portal',
  '/intern-with-uptoskills': 'Intern with Uptoskills - Launch Your Career | 9300+ Interns Hired',
  '/job-fairs': 'Job Fairs - Connect with Top Employers | Uptoskills',
  '/partner-with-us': 'Partner With Us | UptoSkills - Empowering Communities',
  '/refer-and-earn': 'Refer and Earn - Get Rewards for Sharing | Uptoskills',
  '/campus-ambassador': 'Campus Ambassador Program 2026 | Cash & Rewards | UptoSkills',
  '/leagues': 'UptoSkills Leagues — Free Courses + Free Physical Certificate',
  '/leagues/all': 'All Leagues - Learn & Earn | Uptoskills',
  '/leagues/hall-of-fame': 'Global Hall of Fame - UptoSkills Leaderboard',
  '/leagues/how-it-works': 'How XP, Leaderboards & Cash Prizes Work | UptoSkills Leagues',
  '/leagues/claim': 'Claim your prize | UptoSkills Leagues',
  '/leagues/pro-rewards': 'Elite Pro Rewards & Leaderboard | UptoSkills',
  '/leagues/community': 'Global Community - Connect & Learn Together | Uptoskills',
  '/subscription': 'Premium Plans | Uptoskills',
  '/arena': 'Daily Coding Challenges with Rewards | UptoSkills Arena',
  '/arena/topics': 'Coding Problems by Topic: DSA Practice | UptoSkills Arena',
  '/arena/leetcode-alternative': 'Free LeetCode & HackerRank Alternative with Rewards | UptoSkills',
  '/events': 'Best Hackathons & Tech Events Platform India | Uptoskills',
  '/events/community': 'Event Communities - Connect, Discuss & Network | UptoSkills',
  '/hackathons': 'Orbix — 48-Hour Global Open Innovation Hackathon - Event Details | Uptoskills',
  '/startupthon': "Startupthon 2.0 - India's Premier Startup Hackathon | Uptoskills",
  '/ai-interview': 'Free AI Mock Interview for Campus Placements | Uptoskills',
  '/ai-assessment': 'Free AI Mock Test for Campus Placements | Uptoskills',
  '/ai-resume-builder': 'AI Resume Builder | Free ATS-Friendly Resume Maker | UptoSkills',
  '/thrill': 'Thrill - Best Hackathon Hosting Platform & Event Engine | Uptoskills',
  '/campus-collaboration': 'Campus Collaboration - College Company Partnership Platform | Uptoskills',
  '/hire-better': 'Hire Better - AI-Powered Recruitment Platform | Uptoskills',
  '/college-services': 'Best College Placement & Assessment Platform India | Uptoskills Services',
  '/awards': 'Excellence Awards | UptoSkills',
  '/help': 'Help Center & Support Guides | Uptoskills',
  '/help/search': 'Search Results for  | Help Center | Uptoskills',
  '/help/guides': 'All Help Guides & Tutorials | Uptoskills',
  '/help/faqs': 'FAQs - Frequently Asked Questions | Uptoskills Help Center',
  '/support': 'Support & Help Center | Uptoskills',
  '/blog': 'Blogs - UptoSkills',
  '/blog-shorts': '1794458447648657.mp4 | Uptoskills',
  '/rss': 'RSS Feeds - Subscribe to Uptoskills Updates | Uptoskills',
  '/privacy-policy': 'Privacy Policy - DPDP Act Compliant | UptoSkills',
  '/terms': 'Terms & Conditions - Legal Agreement | UptoSkills',
  '/shipping-policy': 'Shipping Policy - Digital Delivery & Goodie Shipping | UptoSkills',
  '/cancellation-refunds': 'Cancellation & Refunds Policy | UptoSkills',
  '/verify': 'Verify Certificate | UptoSkills',
  '/login': 'Login | Uptoskills',
  '/register': 'Register | Uptoskills',
  '/forgot-password': 'Forgot Password | Uptoskills',
  '/reset-password': 'Reset Password | Uptoskills',
  '/verify-email': 'Verify Email | Uptoskills',
  '/dashboard': 'My Dashboard | Uptoskills',
  '/assistant': 'UpToSkills AI Assistant | Uptoskills',
  '/my-competitions': 'My Competitions | Uptoskills',
  '/competitions': 'My Competitions | Uptoskills',
  '/admin/knowledge-base': 'RAG Knowledge Base & Admin Console | Uptoskills',

  // Interns OS Workspace (Core)
  '/interns-os/dashboard': 'Dashboard | UpToSkills Interns OS',
  '/interns-os/tasks': 'Tasks & Proofs | UpToSkills Interns OS',
  '/interns-os/attendance': 'Attendance & Leave | UpToSkills Interns OS',
  '/interns-os/ratings': 'Mentor Ratings & Rubrics | UpToSkills Interns OS',
  '/interns-os/certificates': 'Verified Certificates | UpToSkills Interns OS',
  '/interns-os/team': 'Cohort Team & Standups | UpToSkills Interns OS',
  '/interns-os/notices': 'Notices & Announcements | UpToSkills Interns OS',
  '/interns-os/profile': 'Intern Profile Settings | UpToSkills Interns OS',
  '/interns-os/assistant': 'Interns OS AI Assistant | UpToSkills',

  // Interns OS Additional Workspace Routes (Supported from manifest)
  '/interns-os/meetings': 'Cohort Meetings & Syncs | UpToSkills Interns OS',
  '/interns-os/requests': 'Intern Requests & Tickets | UpToSkills Interns OS',
  '/interns-os/notifications': 'Notifications Inbox | UpToSkills Interns OS',
  '/interns-os/social': 'Social Hub & Community | UpToSkills Interns OS',
  '/interns-os/knowledge': 'Intern Knowledge Base | UpToSkills Interns OS',
  '/interns-os/discussions': 'Technical Discussions | UpToSkills Interns OS',
  '/interns-os/suggestions': 'Suggestions & Feedback | UpToSkills Interns OS',
  '/interns-os/news': 'InternOps News & Updates | UpToSkills Interns OS',
  '/interns-os/interview': 'Interview Application & Mock Sessions | UpToSkills Interns OS',
  '/interns-os/opportunities': 'Career Opportunities & PPOs | UpToSkills Interns OS',
  '/interns-os/communities': 'Cohort Communities | UpToSkills Interns OS',
  '/interns-os/events': 'Workforce Events | UpToSkills Interns OS',
  '/interns-os/privacy': 'Intern Privacy Policy | UpToSkills Interns OS',
  '/interns-os/terms': 'Intern Terms of Service | UpToSkills Interns OS',
  '/interns-os/contact': 'Intern Support Contact | UpToSkills Interns OS',
  '/interns-os/forgot-password': 'Forgot Password | UpToSkills Interns OS',
  '/interns-os/reset-password': 'Reset Password | UpToSkills Interns OS',
  '/interns-os/verify-email': 'Verify Email | UpToSkills Interns OS',
  '/interns-os/client-error': 'Diagnostic Client Error | UpToSkills Interns OS',

  // Interns OS Staff / Admin Protected Shells
  '/interns-os/intern-data': 'Staff Authorization Required: Intern Data | UpToSkills',
  '/interns-os/smart-import': 'Staff Authorization Required: Smart Import | UpToSkills',
  '/interns-os/registrations': 'Staff Authorization Required: Registrations | UpToSkills',
  '/interns-os/email-integration': 'Staff Authorization Required: Email Integration | UpToSkills',
  '/interns-os/email-categories': 'Staff Authorization Required: Email Categories | UpToSkills',
  '/interns-os/sessions': 'Staff Authorization Required: Sessions | UpToSkills',
  '/interns-os/hr-management': 'Staff Authorization Required: HR Management | UpToSkills',
  '/interns-os/senior-tl/portal': 'Staff Authorization Required: Senior TL Portal | UpToSkills',
  '/interns-os/auth/impersonation/redeem': 'Staff Authorization Required: Impersonation | UpToSkills',
  '/interns-os/feature-flags': 'Staff Authorization Required: Feature Flags | UpToSkills',
  '/interns-os/notices/public': 'Public Notices | UpToSkills Interns OS',

  // Top-Level Protected Boundaries
  '/admin': 'Protected Route - Authorization Required | Uptoskills',
  '/recruiter': 'Protected Route - Authorization Required | Uptoskills',
  '/messages': 'Protected Route - Authorization Required | Uptoskills',
  '/linkedin-callback': 'Authentication Callback | Uptoskills',
};

/**
 * Resolves the canonical document title for any pathname, including dynamic routes.
 */
export function getCanonicalTitle(pathname?: string): string {
  if (!pathname || typeof pathname !== 'string') {
    return '404 - Page Not Found | Uptoskills';
  }

  // Normalize trailing slash (except for root '/')
  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

  // Direct match
  if (STATIC_ROUTE_TITLES[normalized]) {
    return STATIC_ROUTE_TITLES[normalized];
  }

  // Dynamic Route Pattern Resolvers
  if (normalized.startsWith('/jobdetail/')) {
    const id = normalized.replace('/jobdetail/', '');
    return `Job Details - ${id} | Uptoskills`;
  }

  if (normalized.startsWith('/events/')) {
    const id = normalized.replace('/events/', '');
    return `Event Details - ${id} | Uptoskills`;
  }

  if (normalized.startsWith('/leagues/') && normalized.endsWith('/view')) {
    const id = normalized.replace('/leagues/', '').replace('/view', '');
    return `League Details: ${id} | Uptoskills`;
  }

  if (normalized.startsWith('/arena/topics/')) {
    const topic = normalized.replace('/arena/topics/', '').replace(/-/g, ' ');
    return `Topic: ${topic.charAt(0).toUpperCase() + topic.slice(1)} | UptoSkills Arena`;
  }

  if (normalized.startsWith('/arena/problem/')) {
    const slug = normalized.replace('/arena/problem/', '').replace(/-/g, ' ');
    return `Problem: ${slug.charAt(0).toUpperCase() + slug.slice(1)} | UptoSkills Arena`;
  }

  if (normalized.startsWith('/arena/') && !normalized.includes('/topics') && !normalized.includes('/leetcode-alternative')) {
    const slug = normalized.replace('/arena/', '').replace(/-/g, ' ');
    return `Challenge: ${slug.charAt(0).toUpperCase() + slug.slice(1)} | UptoSkills Arena`;
  }

  if (normalized.startsWith('/blog/')) {
    const slug = normalized.replace('/blog/', '').replace(/-/g, ' ');
    return `Blog: ${slug.charAt(0).toUpperCase() + slug.slice(1)} | Uptoskills`;
  }

  if (normalized.startsWith('/blog-shorts/')) {
    const id = normalized.replace('/blog-shorts/', '');
    return `${id}.mp4 | Uptoskills`;
  }

  if (normalized.startsWith('/help/category/')) {
    const cat = normalized.replace('/help/category/', '');
    return `Help Category: ${cat.toUpperCase()} | Uptoskills`;
  }

  if (normalized.startsWith('/verify/certificate/')) {
    const token = normalized.replace('/verify/certificate/', '');
    return `Verify Certificate - ${token} | Uptoskills`;
  }

  if (normalized.startsWith('/profile/')) {
    return 'Protected Profile - Authorization Required | Uptoskills';
  }

  if (normalized.startsWith('/interns-os/social/')) {
    const tab = normalized.replace('/interns-os/social/', '');
    return `Social Hub - ${tab.toUpperCase()} | UpToSkills Interns OS`;
  }

  // Default Fallback
  return '404 - Page Not Found | Uptoskills';
}
