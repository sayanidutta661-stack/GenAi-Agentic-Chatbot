export interface JobItem {
  id: string;
  title: string;
  company: string;
  type: 'Job' | 'Internship';
  location: string;
  openings: number;
  skills: string[];
  salary: string;
  description?: string;
  requirements?: string[];
  postedDate?: string;
  experience?: string;
}

export interface CompetitionItem {
  id: string;
  title: string;
  host: string;
  status: 'Live' | 'Ongoing' | 'Expired';
  mode: string;
  date: string;
  registered: string;
  teamSize?: string;
  tags?: string[];
  description?: string;
  prize?: string;
}

export interface LeagueItem {
  id: string;
  title: string;
  author: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  enrolled: string;
  missions: number;
  quests: number;
  skills?: string[];
}

export interface ArenaProblem {
  id: string;
  title: string;
  slug: string;
  filename: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  xp: number;
  aura: number;
  tags: string[];
  initialCode: string;
  description: string;
  timeRemaining?: string;
}

export interface LeaderboardUser {
  rank: number;
  name: string;
  initials: string;
  xp: string;
  avatarColor?: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
}

export interface InternTask {
  id: string;
  title: string;
  description: string;
  category: string;
  deadline: string;
  status: 'Pending' | 'In Progress' | 'Under Review' | 'Completed' | 'Revision Requested';
  xp: number;
  proofUrl?: string;
  proofNotes?: string;
  submittedAt?: string;
  feedback?: string;
  score?: number;
}

export interface AttendanceRecord {
  date: string;
  checkInTime: string;
  checkOutTime?: string;
  status: 'Present' | 'Absent' | 'Leave Approved' | 'Holiday';
  durationHours: number;
}

export interface RatingCategory {
  criterion: string;
  score: number;
  maxScore: number;
  notes: string;
}

export interface InternCertificate {
  id: string;
  certificateNumber: string;
  title: string;
  domain: string;
  issueDate: string;
  verificationToken: string;
  status: 'Issued' | 'Pending Verification';
  grade: string;
}

export interface NoticeItem {
  id: string;
  title: string;
  content: string;
  category: 'Urgent' | 'General' | 'Event' | 'Policy';
  date: string;
  author: string;
  isRead?: boolean;
}

export interface RagDocument {
  id: string;
  title: string;
  category: string;
  content: string;
  sourceUrl: string;
  audience: 'public' | 'interns_os';
  tags: string[];
}

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface RagCitation {
  title: string;
  sourceUrl: string;
  excerpt: string;
  /** Human-readable section heading when the evidence came from a chunked document. */
  section?: string;
  docId?: string;
  chunkId?: string;
  /** Hybrid retrieval score for diagnostics; not shown as a confidence claim. */
  score?: number;
}

export interface RagProviderInfo {
  id: string;
  name: string;
  mode: 'cloud' | 'local';
}

export interface RagResponse {
  answer: string;
  citations: RagCitation[];
  confidence: number;
  grounded: boolean;
  blocked?: boolean;
  sourceType?: 'conversational' | 'general-knowledge' | 'uptoskills-verified' | 'workflow-guide' | 'policy-clarification';
  suggestedFollowUps?: string[];
  /** The provider that actually produced the final answer, when known. */
  provider?: RagProviderInfo;
  model?: string;
  fallbackUsed?: boolean;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
  latencyMs?: number;
}
