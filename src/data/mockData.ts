import {
  JobItem,
  CompetitionItem,
  LeagueItem,
  ArenaProblem,
  LeaderboardUser,
  TestimonialItem,
  InternTask,
  AttendanceRecord,
  RatingCategory,
  InternCertificate,
  NoticeItem,
  RagDocument
} from '../types';

export const SAMPLE_JOBS: JobItem[] = [
  {
    id: 'job-59273745',
    title: 'Data Engineering Intern',
    company: 'UptoSkills',
    type: 'Internship',
    location: 'Remote',
    openings: 14,
    skills: ['SQL', 'Python', 'Data Warehousing Concepts', 'ETL', 'BigQuery'],
    salary: 'Unpaid / Stipend based on milestones',
    description: 'We are seeking a motivated Data Engineering Intern to design and optimize scalable data pipelines, automate ETL workflows, and collaborate with cross-functional analytics teams.',
    requirements: [
      'Proficiency in Python and advanced SQL queries',
      'Understanding of relational databases and data warehouse architecture',
      'Familiarity with cloud data platforms (GCP / BigQuery is a plus)',
      'Eagerness to learn production data orchestration and monitoring'
    ],
    postedDate: '2 days ago',
    experience: 'Fresher / Student'
  },
  {
    id: 'job-101',
    title: 'NAPS Trainee',
    company: 'Adecco India Pvt Ltd',
    type: 'Job',
    location: 'Gurugram, Haryana',
    openings: 3,
    skills: ['Problem-Solving', 'Analytical Skills', 'Teamwork', 'Process Adherence'],
    salary: '₹25,000 - ₹45,000 / month',
    description: 'Adecco is hiring apprentices under the National Apprenticeship Promotion Scheme (NAPS). Trainees will gain hands-on industrial exposure.',
    requirements: [
      'Graduation or Diploma in relevant engineering or business streams',
      'Strong problem-solving mindset and positive attitude',
      'Excellent verbal and written communication'
    ],
    postedDate: '1 day ago',
    experience: '0 - 1 years'
  },
  {
    id: 'job-102',
    title: 'Software Engineer',
    company: 'KLA',
    type: 'Job',
    location: 'Chennai, Tamil Nadu',
    openings: 1,
    skills: ['Machine Learning', 'C++', 'Python', 'Data Structures', 'Linux'],
    salary: '₹60,000 - ₹84,000 / month',
    description: 'Develop high-performance algorithms for semiconductor inspection systems. Work with senior system architects and computer vision researchers.',
    requirements: [
      'B.Tech / M.Tech in Computer Science or Electrical Engineering',
      'Strong proficiency in C++ and Python',
      'Solid foundation in Algorithms and Multithreading'
    ],
    postedDate: '3 days ago',
    experience: '0 - 2 years'
  },
  {
    id: 'job-103',
    title: 'Financial Analyst, GFS FP&A',
    company: 'Amazon',
    type: 'Job',
    location: 'Bengaluru, Karnataka',
    openings: 1,
    skills: ['AWS', 'Excel', 'Data Analysis', 'Financial Modeling', 'SQL'],
    salary: '₹77,500 - ₹1,08,500 / month',
    description: 'Amazon Global Financial Services is seeking a Financial Analyst to drive business planning, controllership, and automation of financial reporting.',
    requirements: [
      'Bachelor’s degree in Finance, Accounting, Economics or related fields',
      'Advanced Excel and analytical skills',
      'Experience with SQL queries and financial dashboards'
    ],
    postedDate: 'Just now',
    experience: '1 - 3 years'
  },
  {
    id: 'job-104',
    title: 'Sales Intern',
    company: 'Savr+',
    type: 'Internship',
    location: 'Remote',
    openings: 5,
    skills: ['Communication & Presentation', 'Sales', 'Lead Generation', 'Client Relations'],
    salary: '₹20,000 - ₹20,001 / month',
    description: 'Drive business development for innovative consumer products. Identify potential leads, conduct demos, and assist in closing partnerships.',
    requirements: [
      'Energetic and self-motivated student or recent graduate',
      'Exceptional presentation and objection handling abilities',
      'Comfortable with cold outreach and relationship building'
    ],
    postedDate: '4 days ago',
    experience: 'Fresher'
  },
  {
    id: 'job-105',
    title: 'Digital Marketing Trainee – Internship',
    company: 'Evolet Infosystem LLP',
    type: 'Internship',
    location: 'Ahmedabad, Gujarat',
    openings: 5,
    skills: ['IT & Software Development', 'SEO', 'Content Strategy', 'Social Media'],
    salary: '₹1,000 - ₹1,500 / month',
    description: 'Learn modern search engine optimization and digital campaign planning in a fast-paced agency setting.',
    requirements: [
      'Basic understanding of digital marketing principles',
      'Keen interest in SEO, keyword research, and copywriting'
    ],
    postedDate: '5 days ago',
    experience: 'Student'
  },
  {
    id: 'job-106',
    title: 'NATS Trainee',
    company: 'Adecco India Pvt Ltd',
    type: 'Job',
    location: 'Bhiwadi, Rajasthan',
    openings: 80,
    skills: ['Basic Chemistry Knowledge', 'Chemical Engineering Principles', 'Printing Technology'],
    salary: '₹21,450 - ₹22,150 / month',
    description: 'Mass apprentice hiring under NATS for chemical and manufacturing processing units.',
    requirements: [
      'Diploma in Chemical / Printing or B.Sc Chemistry'
    ],
    postedDate: '3 days ago',
    experience: 'Fresher'
  }
];

export const SAMPLE_COMPETITIONS: CompetitionItem[] = [
  {
    id: 'comp-01',
    title: 'Orbix — 48-Hour Global Open Innovation Hackathon',
    host: 'By Makers Need More (MnM)',
    status: 'Live',
    mode: 'Online Mode',
    date: '11/21/26',
    registered: '0 Reg',
    teamSize: '1-4 Members',
    prize: '₹50,000 Cash Prize + Incubation',
    tags: ['Web3', 'AI', 'Open Innovation']
  },
  {
    id: 'comp-02',
    title: 'HACKDAY 2.0',
    host: 'By Shree Venkateshwara Hi-tech Engineering College',
    status: 'Ongoing',
    mode: 'Online Mode',
    date: '18/12/26',
    registered: '1-2 Members',
    teamSize: '1-2 Members',
    prize: '₹25,000 Pool',
    tags: ['IoT', 'Software', 'Students']
  },
  {
    id: 'comp-03',
    title: 'Ooty Hacks',
    host: 'By HackHere',
    status: 'Live',
    mode: 'Online Mode',
    date: '12/19/26',
    registered: '0 Reg',
    teamSize: '2-4 Members',
    prize: '₹35,000 Pool',
    tags: ['Mobile', 'Cloud', 'Design']
  },
  {
    id: 'comp-04',
    title: 'Trivora',
    host: 'By HackHere',
    status: 'Live',
    mode: 'Online Mode',
    date: '12/05/26',
    registered: '4/4 Reg',
    teamSize: '4 Members',
    prize: 'Certificate & Goodies',
    tags: ['Algorithms', 'Hackathon']
  },
  {
    id: 'comp-05',
    title: 'Evil Trust CTF',
    host: 'By FerroGlyph',
    status: 'Expired',
    mode: 'Online Mode',
    date: '24/10/26',
    registered: '1-3 Members',
    teamSize: '1-3 Members',
    prize: '₹15,000 Pool',
    tags: ['Cybersecurity', 'CTF', 'Forensics']
  },
  {
    id: 'comp-06',
    title: 'HackUEM 6.0',
    host: 'By UEM Jaipur ACM Student Chapter',
    status: 'Expired',
    mode: 'Online Mode',
    date: '09/11/26',
    registered: '424/700 Reg',
    teamSize: '2-4 Members',
    prize: '₹1,00,000 Pool',
    tags: ['Fullstack', 'Hackathon']
  }
];

export const SAMPLE_LEAGUES: LeagueItem[] = [
  {
    id: 'league-python',
    title: 'Python: The First Steps of a Developer',
    author: 'By UptoSkills Team',
    level: 'Beginner',
    description: 'This course introduces the Python programming language, widely used for web development, automation, and data science.',
    enrolled: '1.1k enrolled',
    missions: 11,
    quests: 89,
    skills: ['Syntax', 'Functions', 'OOP', 'Pipelines']
  },
  {
    id: 'league-dsa',
    title: 'Data Structure and Algorithms',
    author: 'By UptoSkills Team',
    level: 'Intermediate',
    description: 'Efficient problem-solving and optimized code are crucial for high-impact software careers. Master arrays, trees, and dynamic programming.',
    enrolled: '900 enrolled',
    missions: 6,
    quests: 49,
    skills: ['Complexity', 'Trees', 'Graphs', 'DP']
  },
  {
    id: 'league-html',
    title: 'HTML Fundamentals',
    author: 'By UptoSkills Team',
    level: 'Beginner',
    description: 'HTML is the fundamental building block for all web pages. Build clean, accessible semantic structures from scratch.',
    enrolled: '600 enrolled',
    missions: 11,
    quests: 99,
    skills: ['Semantic HTML', 'A11y', 'Forms', 'Media']
  },
  {
    id: 'league-cyber',
    title: 'Red vs Blue: Cyber Defense League',
    author: 'By UptoSkills Team',
    level: 'Beginner',
    description: 'Cyber threats are evolving rapidly, and protecting digital assets is paramount. Learn network defenses and ethical penetration testing.',
    enrolled: '400 enrolled',
    missions: 10,
    quests: 68,
    skills: ['Network Security', 'Firewalls', 'Threat Hunting']
  },
  {
    id: 'league-sql',
    title: 'SQL Commands',
    author: 'By UptoSkills Team, Divy Aakarsh',
    level: 'Beginner',
    description: 'Mastering SQL commands is the foundational skill for data analytics, backend engineering, and database management.',
    enrolled: '400 enrolled',
    missions: 10,
    quests: 93,
    skills: ['Joins', 'Aggregations', 'Indexes', 'Subqueries']
  },
  {
    id: 'league-advanced-ml',
    title: 'Advanced Machine Learning and Deep Learning',
    author: 'By UptoSkills Team',
    level: 'Advanced',
    description: 'This comprehensive league delves into neural networks, transformers, reinforcement learning, and production deployment.',
    enrolled: '200 enrolled',
    missions: 14,
    quests: 107,
    skills: ['PyTorch', 'Transformers', 'Vision', 'NLP']
  }
];

export const ARENA_DAILY_PROBLEM: ArenaProblem = {
  id: 'arena-01',
  title: "Chirpy's Number Sequence",
  slug: 'chirpys-number-sequence',
  filename: 'chirpy_s_number_sequence.py',
  difficulty: 'Easy',
  xp: 10,
  aura: 5,
  tags: ['math', 'loops', 'arrays'],
  timeRemaining: '9h 46m left',
  initialCode: `# Chirpy's Number Sequence
# easy · +10 XP · +5 Aura · math, loops

def chirpy_s_number_sequence(data):
    # hidden tests run your code
    result = []
    for num in data:
        if num % 2 == 0:
            result.append(num * 2)
        else:
            result.append(num + 1)
    return result
`,
  description: "Chirpy loves patterns! Given an array of integers, transform every even number by multiplying it by 2, and every odd number by adding 1. Return the transformed sequence in the same order."
};

export const LEADERBOARD_USERS: LeaderboardUser[] = [
  { rank: 1, name: 'Srihitha Joga', initials: 'SJ', xp: '1,80,833 XP', avatarColor: 'from-amber-500 to-orange-600' },
  { rank: 2, name: 'Sakshi raghav', initials: 'SR', xp: '1,72,880 XP', avatarColor: 'from-blue-500 to-indigo-600' },
  { rank: 3, name: 'Soniya Srivastava', initials: 'SS', xp: '1,72,223 XP', avatarColor: 'from-teal-500 to-emerald-600' },
  { rank: 4, name: 'Harish S', initials: 'HS', xp: '1,68,382 XP', avatarColor: 'from-purple-500 to-pink-600' },
  { rank: 5, name: 'Chetna Sharma', initials: 'CS', xp: '1,54,902 XP', avatarColor: 'from-rose-500 to-red-600' },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't-1',
    quote: "Uptoskills transformed my career! The AI-powered learning and real-world projects helped me land my dream job. Highly recommended!",
    author: "Priya Sharma",
    role: "Software Engineer",
    company: "TCS"
  },
  {
    id: 't-2',
    quote: "The gamified learning experience kept me engaged. Earned certifications and got placed within 3 months! Best decision ever.",
    author: "Rahul Verma",
    role: "Data Analyst",
    company: "Infosys"
  },
  {
    id: 't-3',
    quote: "Best platform for upskilling! The AI interview prep and live projects gave me the confidence I needed to succeed in interviews.",
    author: "Anjali Patel",
    role: "Full Stack Developer",
    company: "Wipro"
  }
];

/* SYNTHETIC INTERNS OS DATA (NO REAL INTERN PII) */

export const SYNTHETIC_INTERN_TASKS: InternTask[] = [
  {
    id: 'TASK-101',
    title: 'Data Ingestion & Cleaning Pipeline',
    description: 'Write a Python script to ingest raw CSV telemetry data, remove duplicate records, and output clean parquet files.',
    category: 'Data Engineering',
    deadline: '2026-11-25',
    status: 'In Progress',
    xp: 250,
  },
  {
    id: 'TASK-102',
    title: 'SQL Aggregations for User Activity',
    description: 'Build 5 analytical queries calculating monthly active users, retention rate, and quest completion ratios.',
    category: 'Analytics',
    deadline: '2026-11-23',
    status: 'Pending',
    xp: 150,
  },
  {
    id: 'TASK-103',
    title: 'Setup BigQuery Dataset & Tables',
    description: 'Configure BigQuery schema, set partitioning on event timestamp, and verify IAM read permissions.',
    category: 'Cloud Infrastructure',
    deadline: '2026-11-20',
    status: 'Completed',
    xp: 300,
    proofUrl: 'https://github.com/uptoskills-intern/bq-schema-v1',
    proofNotes: 'All 4 tables created with clustering on user_id.',
    submittedAt: '2026-11-19 17:30',
    feedback: 'Excellent schema structure! Partitioning matches best practices.',
    score: 98
  },
  {
    id: 'TASK-104',
    title: 'Automated Pipeline Unit Tests',
    description: 'Write pytest tests covering data validation, null checking, and error handling edge cases.',
    category: 'Quality Assurance',
    deadline: '2026-11-27',
    status: 'Pending',
    xp: 200,
  }
];

export const SYNTHETIC_ATTENDANCE: AttendanceRecord[] = [
  { date: '2026-11-21', checkInTime: '09:30 AM', checkOutTime: '06:30 PM', status: 'Present', durationHours: 9.0 },
  { date: '2026-11-20', checkInTime: '09:28 AM', checkOutTime: '06:35 PM', status: 'Present', durationHours: 9.1 },
  { date: '2026-11-19', checkInTime: '09:40 AM', checkOutTime: '06:30 PM', status: 'Present', durationHours: 8.8 },
  { date: '2026-11-18', checkInTime: '09:30 AM', checkOutTime: '06:45 PM', status: 'Present', durationHours: 9.25 },
  { date: '2026-11-17', checkInTime: '09:32 AM', checkOutTime: '06:30 PM', status: 'Present', durationHours: 8.9 },
  { date: '2026-11-16', checkInTime: '-', checkOutTime: '-', status: 'Holiday', durationHours: 0 },
  { date: '2026-11-15', checkInTime: '-', checkOutTime: '-', status: 'Holiday', durationHours: 0 },
];

export const SYNTHETIC_RATINGS: RatingCategory[] = [
  { criterion: 'Technical Code Quality', score: 9.4, maxScore: 10, notes: 'Clean commits, well-structured logic, follows PEP 8 styling.' },
  { criterion: 'Timeliness & Deadlines', score: 9.8, maxScore: 10, notes: 'Submissions delivered ahead of schedule.' },
  { criterion: 'Problem Solving & Initiative', score: 9.0, maxScore: 10, notes: 'Proactively researches solutions before requesting mentor unblock.' },
  { criterion: 'Team Collaboration & Communication', score: 9.2, maxScore: 10, notes: 'Clear status updates in standup and thorough documentation.' }
];

export const SYNTHETIC_CERTIFICATES: InternCertificate[] = [
  {
    id: 'CERT-001',
    certificateNumber: 'UPTO-2026-DE-8921',
    title: 'Data Engineering & Cloud Analytics Internship',
    domain: 'Data Science & Cloud',
    issueDate: '2026-11-21',
    verificationToken: 'v-tok-8921-de-upto',
    status: 'Issued',
    grade: 'Outstanding (A+)'
  }
];

export const SYNTHETIC_NOTICES: NoticeItem[] = [
  {
    id: 'NOT-1',
    title: 'Mid-Term Cohort Review & Town Hall',
    content: 'All interns are requested to attend the virtual town hall this Friday at 4:00 PM IST. We will review task milestones and demo outstanding submissions.',
    category: 'Urgent',
    date: '2026-11-21',
    author: 'UptoSkills Management'
  },
  {
    id: 'NOT-2',
    title: 'Upcoming Hackathon Registration Open for Interns',
    content: 'Interns are invited to participate in the upcoming Orbix 48-hour challenge. XP earned during the event counts directly toward cohort leaderboard rankings.',
    category: 'Event',
    date: '2026-11-20',
    author: 'Internship Coordinator'
  },
  {
    id: 'NOT-3',
    title: 'Updated Daily Check-in Guidelines',
    content: 'Please ensure your daily check-in is submitted by 10:00 AM IST via the Attendance tab to maintain your 100% active streak.',
    category: 'Policy',
    date: '2026-11-18',
    author: 'HR Operations'
  }
];

/* RAG KNOWLEDGE BASES (SEPARATE & GROUNDED) */

export const PUBLIC_RAG_DOCUMENTS: RagDocument[] = [
  {
    id: 'PUB-KB-01',
    title: 'About UpToSkills and Core Mission',
    category: 'General',
    audience: 'public',
    sourceUrl: 'https://uptoskills.com/',
    tags: ['about', 'mission', 'overview'],
    content: 'UpToSkills is an innovative technology platform connecting Colleges, Candidates, and Corporates. Our mission is to make freshers employable through AI mock interviews, verified skill assessments, gamified leagues, and direct hiring workflows.'
  },
  {
    id: 'PUB-KB-02',
    title: 'UpToSkills Pro Subscription & Rewards',
    category: 'Subscription',
    audience: 'public',
    sourceUrl: 'https://uptoskills.com/subscription',
    tags: ['pro', 'subscription', 'rewards', 'pricing'],
    content: 'UpToSkills Pro is an all-in-one AI career ecosystem offering unlimited AI mock interviews, verified skills tests, real-world project portfolios, and up to ₹10,000 in rewards for top leaderboard achievements.'
  },
  {
    id: 'PUB-KB-03',
    title: 'Internships and Job Opportunities',
    category: 'Careers',
    audience: 'public',
    sourceUrl: 'https://uptoskills.com/intern-with-uptoskills',
    tags: ['jobs', 'internships', 'apply', 'fresher'],
    content: 'UpToSkills partners with top companies including Adecco, Amazon, KLA, and high-growth startups to offer verified jobs and internships across IT, Data Engineering, Software Development, Sales, and Finance. Candidates can apply directly with their verified assessment score.'
  },
  {
    id: 'PUB-KB-04',
    title: 'AI Mock Interviews & Assessments',
    category: 'AI Tools',
    audience: 'public',
    sourceUrl: 'https://uptoskills.com/ai-interview',
    tags: ['interview', 'assessment', 'mock', 'ai'],
    content: 'Our AI Interviewer conducts simulated technical and behavioral interviews, provides real-time speech and confidence feedback, and identifies specific areas for improvement before real placement drives.'
  },
  {
    id: 'PUB-KB-05',
    title: 'Gamified Skill Leagues & Arena',
    category: 'Learning',
    audience: 'public',
    sourceUrl: 'https://uptoskills.com/leagues',
    tags: ['leagues', 'arena', 'coding', 'streak'],
    content: 'Learners earn XP and Aura by completing bite-sized programming quests and daily coding challenges in the UptoSkills Arena. Top performers climb the public leaderboard and receive exclusive recruitment fast-tracks.'
  },
  {
    id: 'PUB-KB-06',
    title: 'Campus Ambassador and College Partnerships',
    category: 'Partnerships',
    audience: 'public',
    sourceUrl: 'https://uptoskills.com/forcollege',
    tags: ['colleges', 'campus', 'ambassador', 'partnership'],
    content: 'We collaborate with over 8,000 colleges across India to provide standardized coding assessments, placement training infrastructure, and campus recruitment drives.'
  },
  {
    id: 'PUB-KB-07',
    title: 'UpToSkills Headquarters, Support & Contact',
    category: 'Contact',
    audience: 'public',
    sourceUrl: 'https://uptoskills.com/support',
    tags: ['contact', 'email', 'phone', 'headquarters', 'support', 'office'],
    content: 'UpToSkills is headquartered in Palam, New Delhi, India. You can reach the official support team via email at support@uptoskills.in or info@uptoskills.com, and by phone at +91-9319772294. Verified digital certificates can be validated anytime at https://uptoskills.com/verify.'
  },
  {
    id: 'PUB-KB-08',
    title: 'Virtual Internship Application & Cohort Eligibility',
    category: 'Careers',
    audience: 'public',
    sourceUrl: 'https://uptoskills.com/intern-with-uptoskills',
    tags: ['internship', 'apply', 'eligibility', 'duration', 'remote', 'work-from-home'],
    content: 'UpToSkills virtual internships are 3 to 6 months in duration, conducted 100% work-from-home (remote). Eligible applicants include college students, fresh graduates, and career transitioners. Interns work on live product milestones under dedicated mentor guidance and graduate with an industry-recognized verified certificate.'
  },
  {
    id: 'PUB-KB-09',
    title: 'AI Resume Builder & ATS Optimization',
    category: 'AI Tools',
    audience: 'public',
    sourceUrl: 'https://uptoskills.com/ai-resume-builder',
    tags: ['resume', 'cv', 'builder', 'ats', 'templates'],
    content: 'The UpToSkills AI Resume Builder is a free ATS-friendly tool providing tailored resume templates for freshers and software engineers. It scores your resume against target job descriptions, suggests missing technical keywords, and exports recruiter-ready PDFs.'
  },
  {
    id: 'PUB-KB-10',
    title: 'Startupthon & National Hackathons',
    category: 'Competitions',
    audience: 'public',
    sourceUrl: 'https://uptoskills.com/startupthon',
    tags: ['startupthon', 'hackathon', 'competition', 'prizes'],
    content: 'Startupthon is UpToSkills premier national hackathon uniting student founders, developers, and designers to build transformative MVP products. Participants compete for cash rewards, incubation support, and direct mentorship from experienced tech entrepreneurs.'
  }
];

export const INTERNS_OS_RAG_DOCUMENTS: RagDocument[] = [
  {
    id: 'IOS-KB-01',
    title: 'Interns OS Task Submission Workflow',
    category: 'Workflow',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/tasks',
    tags: ['tasks', 'submission', 'proof', 'deadline'],
    content: 'To submit a task: Navigate to the Tasks tab, select your assigned task, and click "Submit Proof". Enter your GitHub repository link or deploy URL, along with concise verification notes. Submissions are reviewed by your designated Team Lead (TL) within 48 business hours.'
  },
  {
    id: 'IOS-KB-02',
    title: 'Attendance and Active Streak Policy',
    category: 'Attendance',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/attendance',
    tags: ['attendance', 'checkin', 'streak', 'hours', 'leave', 'leaves', 'policy'],
    content: 'Interns must check in daily between 9:00 AM and 10:00 AM IST. Maintaining a consecutive check-in streak unlocks bonus XP and contributes directly to your completion grade. Planned leaves must be requested at least 24 hours in advance via the Leave section.'
  },
  {
    id: 'IOS-KB-03',
    title: 'Evaluation Criteria and Mentor Ratings',
    category: 'Evaluation',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/ratings',
    tags: ['ratings', 'rubric', 'score', 'feedback'],
    content: 'Intern performance is evaluated on a 10-point scale across four pillars: Technical Code Quality (35%), Timeliness & SLA (25%), Problem Solving & Initiative (20%), and Team Collaboration & Communication (20%). An aggregate score of 7.5+ is required for certificate issuance.'
  },
  {
    id: 'IOS-KB-04',
    title: 'Certificate Issuance and Verification',
    category: 'Certificates',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/my-certificates',
    tags: ['certificate', 'verification', 'credentials', 'completion'],
    content: 'Upon satisfactory completion of all milestone tasks and a minimum 85% attendance record, your verified completion certificate is generated under "My Certificates". Each certificate carries a unique tamper-evident verification token shareable on LinkedIn.'
  },
  {
    id: 'IOS-KB-05',
    title: 'Data Privacy and Synthetic Prototype Boundaries',
    category: 'Policy',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/policy',
    tags: ['privacy', 'synthetic', 'security', 'pii'],
    content: 'In accordance with privacy and security mandates, this recreation workspace strictly operates on synthetic test datasets. No real intern personal data, credentials, or proprietary company files are stored or accessed.'
  },
  {
    id: 'IOS-KB-06',
    title: 'Cohort Standups & Meeting Guidelines',
    category: 'Meetings',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/meetings',
    tags: ['meetings', 'standup', 'sync', 'google-meet'],
    content: 'Cohort daily standups take place Monday through Friday at 10:00 AM IST on Google Meet. Standups focus on unblocking PRs, sprint reviews, and technical demos. Attendance is recorded via the Interns OS check-in ledger.'
  },
  {
    id: 'IOS-KB-07',
    title: 'Hardware & Support Ticket Workflow',
    category: 'Requests',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/requests',
    tags: ['requests', 'tickets', 'leave', 'hardware', 'help'],
    content: 'Interns can submit official requests for academic leave, mentor 1:1 sessions, hardware requirements, or letter of recommendation verification under the Requests tab. Tickets are triaged by the Operations desk within 24 hours.'
  }
];
