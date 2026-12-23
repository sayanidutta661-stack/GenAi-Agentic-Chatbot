import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Card } from '../../components/common/Card';
import { Button, getButtonClasses } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Trophy,
  Award,
  Flame,
  Zap,
  CheckCircle,
  Gift,
  ArrowRight,
  Shield,
  Search,
  MessageSquare,
  ThumbsUp,
  Share2
} from 'lucide-react';

/* -------------------------------------------------------------
   1. EXPLORE ALL LEAGUES (/leagues/all)
------------------------------------------------------------- */
export const LeaguesAllPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');

  const LEAGUES_DATA = [
    { id: 'sql-commands', title: 'SQL Commands & Database Architecture', category: 'Data', level: 'Beginner', xp: 500, missions: 8, quests: 24, enrolled: '1,420', desc: 'Master relational schema design, indexing, window functions, and complex joins.' },
    { id: 'data-analytics', title: 'Data Analytics & Business Intelligence', category: 'Data', level: 'Intermediate', xp: 750, missions: 12, quests: 36, enrolled: '2,890', desc: 'Transform raw datasets into executive dashboards using Python, Pandas, and Tableau.' },
    { id: 'debugging-code', title: 'Debugging and Code Optimization', category: 'Web Dev', level: 'Intermediate', xp: 600, missions: 10, quests: 30, enrolled: '1,120', desc: 'Diagnose memory leaks, race conditions, and bottlenecks across real codebases.' },
    { id: 'mern-stack', title: 'MERN Stack Development Mastery', category: 'Web Dev', level: 'Advanced', xp: 1200, missions: 16, quests: 48, enrolled: '4,510', desc: 'Build scalable full-stack applications with React 18, Node.js, Express, and MongoDB.' },
    { id: 'business-analytics', title: 'Business Analytics & Forecasting', category: 'Finance', level: 'Beginner', xp: 450, missions: 6, quests: 18, enrolled: '980', desc: 'Financial modeling, churn prediction, and unit economics for modern companies.' },
    { id: 'performance-marketing', title: 'Performance Marketing & Growth', category: 'Marketing', level: 'Beginner', xp: 400, missions: 6, quests: 18, enrolled: '1,340', desc: 'Master Meta Ads, Google Analytics 4, CAC-LTV optimization, and campaign scaling.' },
    { id: 'finance-fundamentals', title: 'Finance Fundamentals & Equity Valuation', category: 'Finance', level: 'Beginner', xp: 500, missions: 7, quests: 21, enrolled: '860', desc: 'Balance sheet analysis, DCF modeling, and portfolio management techniques.' },
    { id: 'content-marketing', title: 'Content Marketing & Viral SEO', category: 'Marketing', level: 'Beginner', xp: 350, missions: 5, quests: 15, enrolled: '1,670', desc: 'Keyword research, storytelling frameworks, brand building, and conversion copywriting.' },
    { id: 'firebase-app-dev', title: 'Firebase App Development & Cloud Functions', category: 'Cloud', level: 'Intermediate', xp: 800, missions: 11, quests: 33, enrolled: '2,150', desc: 'NoSQL architecture, real-time sync, Cloud Firestore security rules, and serverless triggers.' },
    { id: 'mlops-fundamentals', title: 'MLOps Fundamentals & CI/CD for AI', category: 'AI/ML', level: 'Advanced', xp: 1500, missions: 18, quests: 54, enrolled: '3,200', desc: 'Containerize models with Docker, deploy pipelines with MLflow, and monitor model drift.' }
  ];

  const categories = ['All', 'Web Dev', 'AI/ML', 'Cloud', 'Data', 'Marketing', 'Finance'];

  const filtered = LEAGUES_DATA.filter(l => {
    const matchesCat = selectedCategory === 'All' || l.category === selectedCategory;
    const matchesSearch = l.title.toLowerCase().includes(search.toLowerCase()) || l.desc.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 w-full">
        <div className="mb-4">
          <Link to="/leagues" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium">
            ← Back to Leagues Overview
          </Link>
        </div>

        <div className="text-center max-w-3xl mx-auto mb-10">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4">
            Explore All <span className="text-blue-400">Leagues</span>
          </h1>
          <p className="text-sm md:text-base text-slate-300">
            Master new skills through gamified learning experiences. Complete quests, collect verified certificates, and rank on national leaderboards.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-8">
          <div className="flex gap-2 overflow-x-auto pb-2 w-full sm:w-auto">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search leagues..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Leagues Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(league => (
            <Card key={league.id} className="p-6 bg-slate-900 border border-slate-800 hover:border-blue-500/50 rounded-2xl flex flex-col justify-between group transition-all">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Badge variant={league.level === 'Beginner' ? 'success' : league.level === 'Intermediate' ? 'primary' : 'warning'} className="text-xs">
                    {league.level}
                  </Badge>
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 fill-amber-400" />
                    +{league.xp} XP
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors mb-2">
                  {league.title}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                  {league.desc}
                </p>
                <div className="flex items-center gap-4 text-xs text-slate-400 py-3 border-t border-slate-800/80 mb-4">
                  <span>{league.missions} Missions</span>
                  <span>•</span>
                  <span>{league.quests} Quests</span>
                  <span>•</span>
                  <span>{league.enrolled} Enrolled</span>
                </div>
              </div>
              <Link
                to={`/leagues/${encodeURIComponent(league.id)}/view`}
                className={getButtonClasses({ variant: 'primary', className: 'w-full text-xs py-2.5 flex items-center justify-center gap-2' })}
              >
                Start League
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </Card>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

/* -------------------------------------------------------------
   2. GLOBAL HALL OF FAME (/leagues/hall-of-fame)
------------------------------------------------------------- */
export const LeaguesHallOfFamePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 w-full">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <Trophy className="w-3.5 h-3.5" />
            National Leaderboard
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
            Global <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-200 bg-clip-text text-transparent">Hall of Fame</span>
          </h1>
          <p className="text-sm md:text-base text-slate-300">
            Celebrating the top learners, problem-solvers, and consistency champions across India.
          </p>
        </div>

        {/* Top 3 Podium Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 items-end">
          {/* Rank 2 */}
          <Card className="p-6 bg-slate-900 border border-slate-700/80 rounded-2xl text-center order-2 md:order-1 relative">
            <div className="w-12 h-12 rounded-full bg-slate-800 text-slate-300 font-bold flex items-center justify-center mx-auto mb-3 border-2 border-slate-600 text-lg">
              2
            </div>
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-slate-400 to-slate-200 text-slate-950 font-black text-xl flex items-center justify-center mx-auto mb-3 shadow-lg">
              SJ
            </div>
            <h3 className="text-lg font-bold text-white">Srihitha Joga</h3>
            <p className="text-xs text-slate-400 mb-3">BITS Pilani</p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/10 text-amber-400 font-mono font-bold text-sm">
              <Zap className="w-4 h-4 fill-amber-400" />
              12,450 XP
            </div>
            <p className="text-xs text-slate-400 mt-3">Prize: ₹5,000 + Pro Box</p>
          </Card>

          {/* Rank 1 (Champion) */}
          <Card className="p-8 bg-gradient-to-b from-amber-950/40 via-slate-900 to-slate-900 border-2 border-amber-500/60 rounded-2xl text-center order-1 md:order-2 relative shadow-2xl shadow-amber-500/10 transform md:-translate-y-4">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-amber-500 text-slate-950 text-xs font-black px-4 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
              <Trophy className="w-3.5 h-3.5 fill-slate-950" />
              Current Champion
            </div>
            <div className="w-14 h-14 rounded-full bg-amber-500 text-slate-950 font-black flex items-center justify-center mx-auto mb-3 text-2xl shadow-lg">
              1
            </div>
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-200 text-slate-950 font-black text-2xl flex items-center justify-center mx-auto mb-3 shadow-xl">
              SR
            </div>
            <h3 className="text-xl font-bold text-white">Sakshi raghav</h3>
            <p className="text-xs text-slate-400 mb-3">IIT Delhi</p>
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 font-mono font-extrabold text-base border border-amber-500/30">
              <Zap className="w-5 h-5 fill-amber-400" />
              14,820 XP
            </div>
            <p className="text-xs font-semibold text-amber-400 mt-4">Prize: ₹10,000 Cash + Elite Plaque</p>
          </Card>

          {/* Rank 3 */}
          <Card className="p-6 bg-slate-900 border border-slate-700/80 rounded-2xl text-center order-3 md:order-3 relative">
            <div className="w-12 h-12 rounded-full bg-amber-900 text-amber-300 font-bold flex items-center justify-center mx-auto mb-3 border-2 border-amber-700 text-lg">
              3
            </div>
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-700 to-amber-500 text-white font-black text-xl flex items-center justify-center mx-auto mb-3 shadow-lg">
              SS
            </div>
            <h3 className="text-lg font-bold text-white">Soniya Srivastava</h3>
            <p className="text-xs text-slate-400 mb-3">VIT Vellore</p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/10 text-amber-400 font-mono font-bold text-sm">
              <Zap className="w-4 h-4 fill-amber-400" />
              11,900 XP
            </div>
            <p className="text-xs text-slate-400 mt-3">Prize: ₹2,500 + Pro Box</p>
          </Card>
        </div>

        {/* Master Categories */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <Card className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">XP MASTER</h4>
                <p className="text-xs text-slate-400">Top cumulative XP from lessons & Arena</p>
              </div>
            </div>
            <p className="text-sm font-semibold text-white">Sakshi raghav (14,820 XP)</p>
          </Card>

          <Card className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-lg bg-orange-500/10 text-orange-400">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">STREAK MASTER</h4>
                <p className="text-xs text-slate-400">Longest consecutive active daily solves</p>
              </div>
            </div>
            <p className="text-sm font-semibold text-white">Aditya Kumar (124 Days Streak)</p>
          </Card>

          <Card className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">QUEST MASTER</h4>
                <p className="text-xs text-slate-400">Most verified league project submissions</p>
              </div>
            </div>
            <p className="text-sm font-semibold text-white">Meera Nair (42 Quests Completed)</p>
          </Card>
        </div>

        {/* Archives & Fair Play */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-800">
          <div>
            <h3 className="text-xl font-bold text-white mb-4">LAST 2 MONTHS TOP 3</h3>
            <div className="space-y-4">
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
                <h4 className="text-xs font-bold text-amber-400 uppercase mb-2">OCTOBER 2026</h4>
                <p className="text-sm text-slate-300">1st: Rohan Sen (13,920 XP) • 2nd: Pooja Mehta (12,800 XP) • 3rd: Aman Joshi (11,400 XP)</p>
              </div>
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
                <h4 className="text-xs font-bold text-amber-400 uppercase mb-2">SEPTEMBER 2026</h4>
                <p className="text-sm text-slate-300">1st: Kaviya R (14,100 XP) • 2nd: Tanmay Das (12,150 XP) • 3rd: Nitin Rao (11,200 XP)</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold text-white mb-4">FAIR PLAY POLICY</h3>
            <div className="p-6 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-3 leading-relaxed">
              <p className="flex items-start gap-2">
                <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                All code submissions to the UptoSkills Arena are scanned by automated code similarity and LLM plagiarism detection models.
              </p>
              <p className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                Multi-accounting, script-automated quiz solving, and proxy assessment submissions lead to immediate disqualification and leaderboard bans.
              </p>
              <p className="flex items-start gap-2">
                <Award className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                Prizes are verified against KYC before dispatch to maintain complete transparency.
              </p>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

/* -------------------------------------------------------------
   3. HOW IT WORKS (/leagues/how-it-works)
------------------------------------------------------------- */
export const LeaguesHowItWorksPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 w-full">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
            How to win <span className="text-emerald-400">₹10,000 a month</span>
          </h1>
          <p className="text-sm md:text-base text-slate-300">
            Every rule and every number, in one place. It starts with a single lesson.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Link to="/leagues/all" className={getButtonClasses({ variant: 'primary', className: 'text-xs' })}>
              Start a League
            </Link>
            <Link to="/leagues/hall-of-fame" className={getButtonClasses({ variant: 'secondary', className: 'text-xs' })}>
              Live Leaderboard
            </Link>
          </div>
        </div>

        {/* Where XP comes from */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-white mb-6">Where XP comes from</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="text-2xl font-black text-amber-400 mb-1">+29 XP</div>
              <h3 className="text-sm font-bold text-white mb-2">Per Completed Lesson</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Watch verified micro-videos and complete intermediate concept checks in any enrolled league.
              </p>
            </Card>

            <Card className="p-6 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="text-2xl font-black text-blue-400 mb-1">+50 XP</div>
              <h3 className="text-sm font-bold text-white mb-2">Arena Daily Problem</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Solve the daily coding challenge on your first attempt. Earn additional Aura coins for goodies.
              </p>
            </Card>

            <Card className="p-6 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="text-2xl font-black text-purple-400 mb-1">+100 XP</div>
              <h3 className="text-sm font-bold text-white mb-2">Quest Milestone</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Build and submit a functional mini-project or GitHub repo adhering to the league criteria.
              </p>
            </Card>

            <Card className="p-6 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="text-2xl font-black text-emerald-400 mb-1">Up to 2.5x</div>
              <h3 className="text-sm font-bold text-white mb-2">Streak Multiplier</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Maintain 7, 14, and 30-day active streaks to multiply all XP earned across the entire platform.
              </p>
            </Card>
          </div>
        </section>

        {/* Prizes Section */}
        <section className="mb-16 p-8 bg-slate-900/60 border border-slate-800 rounded-2xl">
          <h2 className="text-2xl font-bold text-white mb-4">The Prizes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-bold text-amber-400 mb-2">Monthly Grand Prizes (Pro Members)</h3>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                  <span><strong>1st Place:</strong> ₹10,000 direct bank transfer + Framed Gold Certificate</span>
                </li>
                <li className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-slate-300 shrink-0" />
                  <span><strong>2nd Place:</strong> ₹5,000 direct bank transfer + Pro Mystery Box</span>
                </li>
                <li className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-600 shrink-0" />
                  <span><strong>3rd Place:</strong> ₹2,500 direct bank transfer + Pro Mystery Box</span>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold text-blue-400 mb-2">Weekly Top 3 Goodies</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Every Sunday at 11:59 PM IST, the weekly top 3 leaderboard locks. Winners receive our curated physical Mystery Goodies Box shipped directly to their college or residence.
              </p>
              <Link to="/leagues/claim" className="text-xs text-emerald-400 hover:underline font-bold flex items-center gap-1">
                Won a prize? Claim it here →
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="text-2xl font-bold text-white mb-6">Frequently Asked Questions</h2>
          <div className="space-y-4 max-w-4xl">
            <Card className="p-5 bg-slate-900 border border-slate-800 rounded-xl">
              <h3 className="text-sm font-bold text-white mb-2">Is learning in the Leagues free?</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Yes! 100% of the lessons, curriculum, and quizzes are freely accessible to all registered learners. Pro membership is only required to claim the monthly cash prizes and order physical certificate delivery.
              </p>
            </Card>

            <Card className="p-5 bg-slate-900 border border-slate-800 rounded-xl">
              <h3 className="text-sm font-bold text-white mb-2">When do monthly leaderboards reset?</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Leaderboards reset at 00:00 UTC on the 1st of every month. Your lifetime XP remains permanently on your profile and Hall of Fame record.
              </p>
            </Card>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
};

/* -------------------------------------------------------------
   4. CLAIM YOUR PRIZE (/leagues/claim)
------------------------------------------------------------- */
export const LeaguesClaimPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [username, setUsername] = useState('');
  const [upi, setUpi] = useState('');
  const [address, setAddress] = useState('');
  const [period, setPeriod] = useState('Weekly Top 3');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-3xl mx-auto px-4 pt-24 pb-12 w-full">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto mb-4 border border-amber-500/20">
            <Gift className="w-7 h-7" />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-3">Claim your prize</h1>
          <p className="text-xs md:text-sm text-slate-300">
            Finished in the top 3 as a Pro member? Add your details here once and our team does the rest. You get an email at every step.
          </p>
        </div>

        <Card className="p-8 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl">
          {submitted ? (
            <div className="text-center py-6">
              <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white mb-2">Claim Successfully Submitted!</h3>
              <p className="text-xs text-slate-300 mb-4">
                Our verification team has received your details. Payment and shipping tracking will be dispatched to your registered email within 48 business hours.
              </p>
              <div className="p-3 bg-slate-800 rounded-lg text-xs font-mono text-emerald-400 border border-slate-700">
                Claim Ref: CLM-{(Math.random() * 800000 + 100000).toFixed(0)}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Winning Category</label>
                <select
                  value={period}
                  onChange={e => setPeriod(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option>Weekly Top 3 (Mystery Box Goodies)</option>
                  <option>Monthly 1st Place (₹10,000 Cash)</option>
                  <option>Monthly 2nd Place (₹5,000 Cash)</option>
                  <option>Monthly 3rd Place (₹2,500 Cash)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">UptoSkills Username / Email</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. sakshi.raghav@gmail.com"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">UPI ID (for Cash Prizes)</label>
                <input
                  type="text"
                  placeholder="e.g. sakshi@oksbi"
                  value={upi}
                  onChange={e => setUpi(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Postal Address (for Goodies)</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Include street, landmark, city, state, and pincode..."
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <Button variant="primary" type="submit" className="w-full text-xs py-2.5">
                Submit Prize Claim
              </Button>
            </form>
          )}
        </Card>
      </main>
      <PublicFooter />
    </div>
  );
};

/* -------------------------------------------------------------
   5. ELITE PRO REWARDS (/leagues/pro-rewards)
------------------------------------------------------------- */
export const LeaguesProRewardsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 w-full">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
            Elite Pro <span className="text-amber-400">Rewards</span>
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Exclusive daily, weekly, and monthly XP leaderboard. XP from lessons, challenges, and Arena coding problems all counts. Build consistency and claim the ultimate rewards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <Card className="p-6 bg-gradient-to-b from-amber-950/30 to-slate-900 border border-amber-500/40 rounded-2xl text-center">
            <div className="text-3xl font-black text-amber-400 mb-2">₹10,000</div>
            <h3 className="text-sm font-bold text-white mb-1">1st Place Monthly Cash</h3>
            <p className="text-xs text-slate-400">Awarded to the #1 learner on the national monthly leaderboard.</p>
          </Card>

          <Card className="p-6 bg-gradient-to-b from-purple-950/30 to-slate-900 border border-purple-500/40 rounded-2xl text-center">
            <div className="text-3xl font-black text-purple-400 mb-2">Mystery Box</div>
            <h3 className="text-sm font-bold text-white mb-1">Weekly Top 3 Goodies</h3>
            <p className="text-xs text-slate-400">Custom mechanical keycaps, hoodies, dev stickers, and hardware tokens.</p>
          </Card>

          <Card className="p-6 bg-gradient-to-b from-blue-950/30 to-slate-900 border border-blue-500/40 rounded-2xl text-center">
            <div className="text-3xl font-black text-blue-400 mb-2">Hardcover</div>
            <h3 className="text-sm font-bold text-white mb-1">Physical Verified Certificates</h3>
            <p className="text-xs text-slate-400">Free delivery of embossed skill credentials with cryptographic QR stamps.</p>
          </Card>
        </div>

        <section className="bg-slate-900/60 p-8 rounded-2xl border border-slate-800">
          <h2 className="text-2xl font-bold text-white mb-6">Hall of Champions (Past Results)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {['October 2026 Results', 'September 2026 Results', 'August 2026 Results', 'July 2026 Results'].map((month, i) => (
              <div key={i} className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
                <h4 className="text-xs font-bold text-white mb-1">{month}</h4>
                <p className="text-[11px] text-slate-400">Archived & Verified by UptoSkills Board</p>
                <div className="mt-2 text-xs text-amber-400 font-semibold">Winner: ₹10,000 Paid</div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
};

/* -------------------------------------------------------------
   6. GLOBAL COMMUNITY (/leagues/community)
------------------------------------------------------------- */
export const LeaguesCommunityPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('All Posts');
  const [likes, setLikes] = useState<Record<string, number>>({ 'p-1': 14, 'p-2': 8, 'p-3': 22 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');

  const POSTS = [
    {
      id: 'p-1',
      author: 'Aarav Gupta',
      avatar: 'AG',
      college: 'IIT Roorkee',
      time: '2 hours ago',
      category: 'General Discussion',
      title: 'Anyone form content creation, who started already?',
      content: 'Just started the viral SEO quest. Would love to collaborate with folks working on developer documentation and technical blogging!'
    },
    {
      id: 'p-2',
      author: 'Pooja Sundaram',
      avatar: 'PS',
      college: 'Anna University',
      time: '5 hours ago',
      category: 'Job Fairs',
      title: 'About Job Fair: Any tips for the Podar fest interviews?',
      content: 'Has anyone gone through the screening round in previous fests? What data structures are most commonly tested?'
    },
    {
      id: 'p-3',
      author: 'Karan Mehra',
      avatar: 'KM',
      college: 'BITS Pilani',
      time: '1 day ago',
      category: 'Leagues',
      title: 'MLOps Fundamentals League review',
      content: 'Finished Quest 4 on Docker containerization today! The automated test feedback is super fast. Recommend everyone to give it a try.'
    }
  ];

  const handleLike = (id: string) => {
    setLikes(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Global Community</h1>
            <p className="text-xs md:text-sm text-slate-400 mt-1">
              Connect with learners from all leagues, share knowledge, and grow together in our vibrant learning community.
            </p>
          </div>
          <Button variant="primary" onClick={() => setIsModalOpen(true)} className="text-xs">
            + New Discussion Post
          </Button>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-6">
          {['All Posts', 'General Discussion', 'Content Creation', 'Job Fairs', 'Leagues', 'Domain Advice'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                activeTab === tab
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Post List */}
        <div className="space-y-4">
          {POSTS.filter(p => activeTab === 'All Posts' || p.category === activeTab).map(post => (
            <Card key={post.id} className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-600/30 text-blue-400 flex items-center justify-center font-bold text-xs border border-blue-500/20">
                    {post.avatar}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{post.author}</h4>
                    <p className="text-[10px] text-slate-400">{post.college} • {post.time}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="text-[10px]">
                  {post.category}
                </Badge>
              </div>

              <h3 className="text-base font-bold text-white mb-2">{post.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">{post.content}</p>

              <div className="flex items-center gap-6 pt-3 border-t border-slate-800 text-xs text-slate-400">
                <button
                  onClick={() => handleLike(post.id)}
                  className="flex items-center gap-1.5 hover:text-blue-400 transition-colors"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>{likes[post.id] || 0} Upvotes</span>
                </button>
                <div className="flex items-center gap-1.5 hover:text-blue-400 cursor-pointer">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Comments</span>
                </div>
                <div className="flex items-center gap-1.5 hover:text-blue-400 cursor-pointer">
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </main>

      {/* New Post Modal */}
      {isModalOpen && (
        <Modal isOpen={true} onClose={() => setIsModalOpen(false)} title="Create New Discussion">
          <form
            onSubmit={e => {
              e.preventDefault();
              setIsModalOpen(false);
              setPostTitle('');
              setPostContent('');
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Topic Title</label>
              <input
                type="text"
                required
                placeholder="What is on your mind?"
                value={postTitle}
                onChange={e => setPostTitle(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Content</label>
              <textarea
                rows={4}
                required
                placeholder="Share your experience, question, or discussion point..."
                value={postContent}
                onChange={e => setPostContent(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="pt-3 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setIsModalOpen(false)} type="button">Cancel</Button>
              <Button variant="primary" type="submit">Publish Post</Button>
            </div>
          </form>
        </Modal>
      )}

      <PublicFooter />
    </div>
  );
};

/* -------------------------------------------------------------
   7. DYNAMIC LEAGUE DETAIL VIEW (/leagues/:leagueId/view)
------------------------------------------------------------- */
export const LeagueDetailViewPage: React.FC = () => {
  const { leagueId } = useParams<{ leagueId: string }>();
  const [enrolled, setEnrolled] = useState(false);

  const title = (leagueId || 'mlops-fundamentals')
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 w-full">
        <div className="mb-4">
          <Link to="/leagues/all" className="text-xs text-blue-400 hover:text-blue-300">
            ← Back to All Leagues
          </Link>
        </div>

        {/* Hero Banner */}
        <div className="p-8 bg-gradient-to-r from-blue-950/60 via-slate-900 to-indigo-950/40 border border-slate-800 rounded-2xl mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="success" className="text-xs">BEGINNER</Badge>
              <Badge variant="primary" className="text-xs">FREE LEARNING</Badge>
              <Badge variant="secondary" className="text-xs">MACHINE LEARNING</Badge>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2">{title}</h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Complete production-grade curriculum designed with industry mentors. Build real projects, earn +500 XP, and receive a verified physical certificate upon completion.
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => setEnrolled(!enrolled)}
            className="py-3 px-6 text-sm shrink-0"
          >
            {enrolled ? 'Enrolled • Continue Quests' : 'Start League for Free'}
          </Button>
        </div>

        {/* Syllabus & Certificate Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xl font-bold text-white mb-2">Curriculum Modules</h2>
            {[
              { mod: 'Module 1', title: 'Architecture Overview & Local Setup', lessons: 4, xp: 120 },
              { mod: 'Module 2', title: 'Data Ingestion & Schema Validation', lessons: 6, xp: 180 },
              { mod: 'Module 3', title: 'Automated Containerization & Dockerfile', lessons: 5, xp: 150 },
              { mod: 'Module 4', title: 'Production Deployment & Monitoring', lessons: 5, xp: 200 }
            ].map((m, i) => (
              <Card key={i} className="p-5 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs text-blue-400 font-semibold">{m.mod}</span>
                  <h3 className="text-sm font-bold text-white mt-0.5">{m.title}</h3>
                  <p className="text-xs text-slate-400 mt-1">{m.lessons} Lessons • Hands-on Lab Included</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-amber-400">+{m.xp} XP</span>
                </div>
              </Card>
            ))}
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-2">Certificate Preview</h2>
            <Card className="p-6 bg-slate-900 border border-slate-800 rounded-2xl text-center">
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 mb-4">
                <div className="text-xs text-amber-400 font-bold uppercase tracking-wider mb-1">UptoSkills Certified</div>
                <h4 className="text-sm font-bold text-white">{title}</h4>
                <div className="text-[10px] text-slate-500 mt-2">Cryptographic Hash: 0x9a8f...21b</div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Earn this credential by completing all quest submissions with a score above 80%.
              </p>
              <div className="text-xs font-semibold text-emerald-400 flex items-center justify-center gap-1">
                <CheckCircle className="w-4 h-4" />
                Valid for LinkedIn Verification
              </div>
            </Card>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};
