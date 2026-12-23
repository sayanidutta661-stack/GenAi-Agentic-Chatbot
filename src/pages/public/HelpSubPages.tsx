import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Search,
  HelpCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

/* -------------------------------------------------------------
   HELP GUIDES MASTER DATA
------------------------------------------------------------- */
const ALL_GUIDES = [
  {
    id: 'g-1',
    category: 'XP & Levels',
    title: 'The Fastest Ways to Earn XP on UptoSkills',
    readTime: '4 min read',
    excerpt: 'Understand the points economy across lessons, daily code problems, streaks, and community contributions.',
    content: `XP (Experience Points) tracks your mastery and consistency on UptoSkills. Every completed lesson awards +29 XP, solving daily Arena challenges awards +50 XP, and completing full league quests grants up to +100 XP. Maintaining consecutive active daily streaks applies a multiplier up to 2.5x to all earned XP.`
  },
  {
    id: 'g-2',
    category: 'AI Tools',
    title: 'Big XP From AI Interviews and Assessments: How League-Tied Practice Pays',
    readTime: '5 min read',
    excerpt: 'Complete realistic mock interviews and technical tests to earn massive XP boosts for your league ranking.',
    content: `Taking an AI mock interview or technical assessment on UptoSkills awards between +150 to +300 XP depending on your performance percentile and question difficulty. Results are automatically tied to your active leagues to help you level up faster.`
  },
  {
    id: 'g-3',
    category: 'Arena & Coding',
    title: 'SQL and Database Problems in the UptoSkills Arena',
    readTime: '3 min read',
    excerpt: 'How to write, test, and optimize relational SQL queries inside the in-browser Arena execution engine.',
    content: `The UptoSkills Arena provides direct relational sandbox environments supporting PostgreSQL and MySQL syntax. Write DDL and DML queries, test window functions, and inspect execution plans with realistic mock datasets.`
  },
  {
    id: 'g-4',
    category: 'Arena & Coding',
    title: 'UptoSkills Arena: Daily Coding Challenges, XP and Aura',
    readTime: '4 min read',
    excerpt: 'A comprehensive walkthrough of daily problem releases, time limits, test suites, and Aura coin mechanics.',
    content: `Every day at 00:00 UTC, a fresh problem is released. First-time correct submissions award both XP and Aura coins. Accumulated Aura can be redeemed in the Rewards store for physical goodies.`
  },
  {
    id: 'g-5',
    category: 'Rewards & Goodies',
    title: 'How to Rise to the Top of the Hall of Fame',
    readTime: '6 min read',
    excerpt: 'Strategic tips for learners aiming for the top 3 spots to win ₹10,000 monthly cash prizes.',
    content: `Consistency is king. The highest rankers maintain a 100% daily streak, finish all weekly quest assignments, participate in community discussions, and solve both standard and hard Arena challenges.`
  },
  {
    id: 'g-6',
    category: 'Rewards & Goodies',
    title: '🏆 UptoSkills Rewards Guide: Learn. Compete. Rank. Win!',
    readTime: '5 min read',
    excerpt: 'Everything you need to know about claiming cash prizes, physical certificates, and weekly mystery boxes.',
    content: `Monthly cash rewards are processed via UPI or direct bank transfer for verified Pro members. Weekly mystery boxes contain curated developer peripherals, stickers, and apparel shipped directly to your door.`
  },
  {
    id: 'g-7',
    category: 'XP & Levels',
    title: 'XP, Levels, Streaks and Badges: The UptoSkills Progress System',
    readTime: '4 min read',
    excerpt: 'Deep dive into learner tiers from Bronze Novice to Diamond Grandmaster and how unlockables work.',
    content: `Tiers range from Level 1 (Bronze) to Level 50 (Grandmaster). Each level unlocks exclusive league badges, resume verifications, and priority recruiter visibility.`
  }
];

/* -------------------------------------------------------------
   HELP FAQS MASTER DATA
------------------------------------------------------------- */
const ALL_FAQS = [
  {
    q: 'How much XP does an AI interview or AI assessment pay?',
    a: 'Completing an AI interview awards between +150 to +300 XP depending on your performance rating, response quality, and proctoring integrity score.'
  },
  {
    q: 'Is the weekly spin wheel free?',
    a: 'Yes, the weekly spin wheel is 100% free for all active learners who have maintained at least a 3-day streak during the current week.'
  },
  {
    q: 'Can I run my code before submitting in the Arena?',
    a: 'Yes, you can click "Run Code" as many times as you like against sample test cases without any penalty before making your final submission.'
  },
  {
    q: 'Does the Arena support SQL?',
    a: 'Yes, the Arena includes a dedicated SQL execution sandbox where you can practice complex queries, joins, and window functions.'
  },
  {
    q: 'Do I need Pro to use the Arena?',
    a: 'No. All Arena problems, code runner features, and daily challenges are completely free for everyone. Pro membership is only required to claim monthly cash prize transfers.'
  },
  {
    q: 'What happens if I miss an Arena daily problem?',
    a: 'If you miss a daily problem, you can still solve it later in the topic archive for standard XP, but your consecutive streak multiplier will reset unless you use a Streak Freeze.'
  },
  {
    q: 'How much XP and Aura does an Arena problem pay?',
    a: 'Standard problems pay +50 XP and +25 Aura coins on first successful submission. Hard problems pay up to +100 XP and +50 Aura.'
  },
  {
    q: 'What is the UptoSkills Arena?',
    a: 'The UptoSkills Arena is an interactive competitive programming and DSA practice platform with in-browser execution, automated test verification, and real rewards.'
  }
];

/* -------------------------------------------------------------
   1. HELP SEARCH RESULTS (/help/search)
------------------------------------------------------------- */
export const HelpSearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);

  const filteredGuides = ALL_GUIDES.filter(g =>
    query.trim() === '' ||
    g.title.toLowerCase().includes(query.toLowerCase()) ||
    g.excerpt.toLowerCase().includes(query.toLowerCase()) ||
    g.category.toLowerCase().includes(query.toLowerCase())
  );

  const filteredFaqs = ALL_FAQS.filter(f =>
    query.trim() === '' ||
    f.q.toLowerCase().includes(query.toLowerCase()) ||
    f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-5xl mx-auto px-4 pt-24 pb-12 w-full">
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-6">
          <Link to="/" className="hover:text-blue-400">Home</Link>
          <span>/</span>
          <Link to="/help" className="hover:text-blue-400">Help Center</Link>
          <span>/</span>
          <span className="text-white">Search</span>
        </div>

        <h1 className="text-3xl font-extrabold text-white mb-6">Search the help centre</h1>

        <div className="relative mb-8">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
          <input
            type="text"
            placeholder="Type keywords (e.g. XP, Arena, Pro, Certificates)..."
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSearchParams(e.target.value ? { q: e.target.value } : {});
            }}
            className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-lg"
          />
        </div>

        {query.trim() === '' ? (
          <div className="text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800">
            <HelpCircle className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-white mb-1">Type something to search</h2>
            <p className="text-xs text-slate-400">Enter a query above to find guides, tutorials, and frequently asked questions.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Guides Results */}
            <div>
              <h2 className="text-lg font-bold text-white mb-3">Matching Guides ({filteredGuides.length})</h2>
              {filteredGuides.length === 0 ? (
                <p className="text-xs text-slate-400">No matching guides found.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredGuides.map(g => (
                    <Card key={g.id} className="p-5 bg-slate-900 border border-slate-800 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="primary" className="text-[10px]">{g.category}</Badge>
                        <span className="text-[11px] text-slate-500">{g.readTime}</span>
                      </div>
                      <h3 className="text-sm font-bold text-white mb-1">{g.title}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{g.excerpt}</p>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* FAQs Results */}
            <div>
              <h2 className="text-lg font-bold text-white mb-3">Matching FAQs ({filteredFaqs.length})</h2>
              {filteredFaqs.length === 0 ? (
                <p className="text-xs text-slate-400">No matching FAQs found.</p>
              ) : (
                <div className="space-y-3">
                  {filteredFaqs.map((f, i) => (
                    <Card key={i} className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
                      <h4 className="text-xs font-bold text-white mb-1">{f.q}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">{f.a}</p>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
};

/* -------------------------------------------------------------
   2. ALL HELP GUIDES (/help/guides)
------------------------------------------------------------- */
export const HelpGuidesPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeArticle, setActiveArticle] = useState<any | null>(null);

  const categories = ['All', 'XP & Levels', 'Arena & Coding', 'AI Tools', 'Rewards & Goodies'];

  const filtered = ALL_GUIDES.filter(g =>
    selectedCategory === 'All' || g.category === selectedCategory
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 w-full">
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-6">
          <Link to="/" className="hover:text-blue-400">Home</Link>
          <span>/</span>
          <Link to="/help" className="hover:text-blue-400">Help Center</Link>
          <span>/</span>
          <span className="text-white">Guides</span>
        </div>

        <div className="text-center max-w-3xl mx-auto mb-10">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-3">All guides</h1>
          <p className="text-xs md:text-sm text-slate-300">
            Step-by-step tutorials on mastering the UptoSkills platform, scoring top XP, and unlocking rewards.
          </p>
        </div>

        {/* Filter categories */}
        <div className="flex gap-2 overflow-x-auto pb-2 justify-center mb-10">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setSelectedCategory(c)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === c
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Guides Catalog */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(g => (
            <Card
              key={g.id}
              className="p-6 bg-slate-900 border border-slate-800 hover:border-blue-500/50 rounded-2xl flex flex-col justify-between group cursor-pointer transition-all"
              onClick={() => setActiveArticle(g)}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="primary" className="text-[10px]">{g.category}</Badge>
                  <span className="text-[11px] text-slate-500">{g.readTime}</span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors mb-2">
                  {g.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">{g.excerpt}</p>
              </div>
              <div className="text-xs text-blue-400 font-semibold flex items-center gap-1 group-hover:underline">
                Read Guide →
              </div>
            </Card>
          ))}
        </div>
      </main>

      {/* Article Reader Modal */}
      {activeArticle && (
        <Modal isOpen={true} onClose={() => setActiveArticle(null)} title={activeArticle.title}>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge variant="primary" className="text-xs">{activeArticle.category}</Badge>
              <span className="text-xs text-slate-400">{activeArticle.readTime}</span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
              {activeArticle.content}
            </p>
            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <Button variant="secondary" onClick={() => setActiveArticle(null)} className="text-xs">
                Close Guide
              </Button>
            </div>
          </div>
        </Modal>
      )}

      <PublicFooter />
    </div>
  );
};

/* -------------------------------------------------------------
   3. HELP FAQS (/help/faqs)
------------------------------------------------------------- */
export const HelpFaqsPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (i: number) => {
    setOpenIndex(openIndex === i ? null : i);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-4xl mx-auto px-4 pt-24 pb-12 w-full">
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-6">
          <Link to="/" className="hover:text-blue-400">Home</Link>
          <span>/</span>
          <Link to="/help" className="hover:text-blue-400">Help Center</Link>
          <span>/</span>
          <span className="text-white">FAQs</span>
        </div>

        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-3">Frequently asked questions</h1>
          <p className="text-xs md:text-sm text-slate-300">
            Answers to common questions regarding XP, Arena rules, Pro membership, and certificates.
          </p>
        </div>

        <div className="space-y-3">
          {ALL_FAQS.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <Card key={i} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <button
                  onClick={() => toggle(i)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors"
                >
                  <h3 className="text-sm font-bold text-white">{faq.q}</h3>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-blue-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};
