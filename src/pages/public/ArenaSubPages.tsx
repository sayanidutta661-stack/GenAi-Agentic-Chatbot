import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Card } from '../../components/common/Card';
import { Button, getButtonClasses } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import {
  Code,
  Terminal,
  Play,
  Zap,
  Flame,
  Search,
  ArrowRight,
  Award,
  Sparkles,
  RotateCcw,
  Clock
} from 'lucide-react';

/* -------------------------------------------------------------
   1. ARENA TOPICS (/arena/topics)
------------------------------------------------------------- */
export const ArenaTopicsPage: React.FC = () => {
  const [search, setSearch] = useState('');

  const TOPICS = [
    { slug: 'hash-map-and-hashing', name: 'Hash Map and Hashing', count: 42, difficulty: 'Medium', desc: 'Frequency arrays, two-sum patterns, prefix hash tables, and collision handling.' },
    { slug: 'arrays', name: 'Arrays & Dynamic Vectors', count: 88, difficulty: 'Easy', desc: 'In-place rotations, Kadane’s algorithm, two-pointer techniques, and Dutch National Flag.' },
    { slug: 'beginner-coding-problems', name: 'Beginner Coding Problems', count: 35, difficulty: 'Easy', desc: 'Basic logic, loops, conditionals, string manipulations, and basic recursion.' },
    { slug: 'sql-and-databases', name: 'SQL and Databases', count: 28, difficulty: 'Medium', desc: 'Aggregation functions, JOIN queries, windowing functions, and subquery optimization.' },
    { slug: 'prefix-sums', name: 'Prefix Sums & Difference Arrays', count: 19, difficulty: 'Medium', desc: 'Subarray sum queries, range updates in O(1), and 2D prefix matrices.' },
    { slug: 'graphs-bfs-dfs', name: 'Graphs, BFS and DFS', count: 46, difficulty: 'Hard', desc: 'Connected components, topological sorting, Dijkstra shortest path, and cycle detection.' },
    { slug: 'greedy', name: 'Greedy Algorithms', count: 34, difficulty: 'Medium', desc: 'Interval scheduling, fractional knapsack, Huffman coding, and activity selection.' },
    { slug: 'sliding-window', name: 'Sliding Window & Two Pointers', count: 22, difficulty: 'Medium', desc: 'Variable length windows, longest substring with K distinct characters, and min window.' },
    { slug: 'sorting', name: 'Sorting & Binary Search', count: 31, difficulty: 'Easy', desc: 'Search in rotated sorted arrays, merge sort, quicksort, and lower/upper bound lookups.' }
  ];

  const filtered = TOPICS.filter(t => t.name.toLowerCase().includes(search.toLowerCase()) || t.desc.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 w-full">
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-6">
          <Link to="/" className="hover:text-blue-400">Home</Link>
          <span>/</span>
          <Link to="/arena" className="hover:text-blue-400">Arena</Link>
          <span>/</span>
          <span className="text-white">Topics</span>
        </div>

        <div className="text-center max-w-3xl mx-auto mb-10">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4">
            Coding problems by <span className="text-blue-400">topic</span>
          </h1>
          <p className="text-sm md:text-base text-slate-300">
            Target your DSA weak points with structured topic collections. From fundamentals to advanced algorithmic graph patterns.
          </p>
        </div>

        <div className="max-w-md mx-auto mb-10 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search topic by name or concept..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(t => (
            <Card key={t.slug} className="p-6 bg-slate-900 border border-slate-800 hover:border-blue-500/50 rounded-2xl flex flex-col justify-between group transition-all">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Badge variant={t.difficulty === 'Easy' ? 'success' : t.difficulty === 'Medium' ? 'primary' : 'warning'} className="text-[10px]">
                    {t.difficulty}
                  </Badge>
                  <span className="text-xs text-slate-400 font-mono">{t.count} Problems</span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors mb-2">
                  {t.name}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">{t.desc}</p>
              </div>
              <Link
                to={`/arena/topics/${encodeURIComponent(t.slug)}`}
                className={getButtonClasses({ variant: 'secondary', className: 'w-full text-xs py-2 flex items-center justify-center gap-1.5' })}
              >
                Explore Problems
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
   2. LEETCODE ALTERNATIVE (/arena/leetcode-alternative)
------------------------------------------------------------- */
export const ArenaLeetCodeAlternativePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 w-full">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <Zap className="w-3.5 h-3.5" />
            Learn, Solve & Get Rewarded
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
            A free <span className="text-blue-400">LeetCode</span> and <span className="text-purple-400">HackerRank</span> alternative that pays you back
          </h1>
          <p className="text-sm md:text-base text-slate-300 leading-relaxed">
            Stop solving into a vacuum. On UptoSkills Arena, every daily solve earns verifiable XP, Aura coins for tangible tech goodies, and leaderboard ranks tied to cash prizes.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link
              to="/arena"
              className={getButtonClasses({ variant: 'primary', className: 'text-xs py-2.5 px-6' })}
            >
              Try Today's Problem Free
            </Link>
            <Link
              to="/arena/topics"
              className={getButtonClasses({ variant: 'secondary', className: 'text-xs py-2.5 px-6' })}
            >
              Browse Topics
            </Link>
          </div>
        </div>

        {/* Feature Comparison Grid */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">What you win for solving</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-3">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white mb-1">XP on every first solve</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Stack XP points with every clean test case pass. Automatically feeds your national League rank.
              </p>
            </Card>

            <Card className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-3">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Aura for real goodies</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Exchange earned Aura coins for mechanical keyboard keycaps, tech hoodies, and conference passes.
              </p>
            </Card>

            <Card className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center mb-3">
                <Flame className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white mb-1">A streak that pays</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Daily streak multipliers amplify all points up to 2.5x, giving consistent learners the ultimate edge.
              </p>
            </Card>

            <Card className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Ranks that cut prices</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Top rankers get 100% fee waivers for certification exams and direct fast-track interview referrals.
              </p>
            </Card>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="bg-slate-900/60 p-8 rounded-2xl border border-slate-800 mb-16">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">How the Arena compares</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-800/80 text-white uppercase font-semibold">
                <tr>
                  <th className="p-3">Feature</th>
                  <th className="p-3 text-blue-400">UptoSkills Arena</th>
                  <th className="p-3">LeetCode</th>
                  <th className="p-3">HackerRank</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                <tr>
                  <td className="p-3 font-semibold">Daily Coding Problem</td>
                  <td className="p-3 text-emerald-400">Free with XP + Aura Rewards</td>
                  <td className="p-3">Free with LeetCoins</td>
                  <td className="p-3">Ad-hoc challenges</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold">Monthly Cash Prizes</td>
                  <td className="p-3 text-emerald-400">₹10,000 for Top 3</td>
                  <td className="p-3">None</td>
                  <td className="p-3">Select sponsored hackathons</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold">Physical Certificate & Badges</td>
                  <td className="p-3 text-emerald-400">Yes, delivered to address</td>
                  <td className="p-3">Digital badge only</td>
                  <td className="p-3">Digital badge only</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold">SQL & Relational Challenges</td>
                  <td className="p-3 text-emerald-400">Full in-browser engine</td>
                  <td className="p-3">Premium only for many</td>
                  <td className="p-3">Limited sandbox</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
};

/* -------------------------------------------------------------
   3. DYNAMIC ARENA PROBLEM WORKSPACE (/arena/:slug & /arena/problem/:slug)
------------------------------------------------------------- */
export const ArenaProblemWorkspacePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [language, setLanguage] = useState<'javascript' | 'python' | 'cpp'>('javascript');
  const [code, setCode] = useState(`function countPairs(nums) {
  // Return the count of pairs with equal digit sum
  const sumDigits = (n) => {
    let s = 0;
    while (n > 0) {
      s += n % 10;
      n = Math.floor(n / 10);
    }
    return s;
  };

  const map = new Map();
  let count = 0;

  for (const num of nums) {
    const sum = sumDigits(num);
    if (map.has(sum)) {
      count += map.get(sum);
      map.set(sum, map.get(sum) + 1);
    } else {
      map.set(sum, 1);
    }
  }

  return count;
}`);
  const [output, setOutput] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const problemTitle = slug
    ? slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
    : 'Count Pairs with Equal Digit Sum';

  const handleRun = () => {
    setRunning(true);
    setTimeout(() => {
      setRunning(false);
      setOutput(`[TestCase 1]: nums = [18, 43, 36, 13, 7]
Digit sums: 1+8=9, 4+3=7, 3+6=9, 1+3=4, 7=7
Pairs with equal digit sums: (18, 36) -> sum 9, (43, 7) -> sum 7
Result: 2 pairs found.
Status: PASSED (Execution Time: 12ms, Memory: 32MB)`);
    }, 600);
  };

  const handleSubmit = () => {
    setRunning(true);
    setTimeout(() => {
      setRunning(false);
      setSubmitted(true);
      setOutput(`All 32/32 Test Cases Passed!
Earned: +50 XP and +25 Aura Coins!
Consistency Streak Updated: +1 Day`);
    }, 900);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8 w-full">
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-4">
          <Link to="/arena" className="hover:text-blue-400">Arena</Link>
          <span>/</span>
          <span className="text-white">{problemTitle}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
          {/* Left Column: Problem Description */}
          <div className="space-y-4">
            <Card className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
              <div className="flex items-center justify-between mb-3">
                <Badge variant="primary" className="text-xs">Medium</Badge>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-amber-400 font-mono font-bold flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 fill-amber-400" />
                    +50 XP
                  </span>
                  <span className="text-purple-400 font-mono font-bold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    +25 Aura
                  </span>
                </div>
              </div>

              <h1 className="text-2xl font-extrabold text-white mb-4">{problemTitle}</h1>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                You are given an integer array <code className="bg-slate-800 px-1 py-0.5 rounded text-blue-300 font-mono">nums</code>. Return the total number of pairs <code className="bg-slate-800 px-1 py-0.5 rounded text-blue-300 font-mono">(i, j)</code> such that <code className="bg-slate-800 px-1 py-0.5 rounded text-blue-300 font-mono">0 &lt;= i &lt; j &lt; nums.length</code> and the sum of the digits of <code className="bg-slate-800 px-1 py-0.5 rounded text-blue-300 font-mono">nums[i]</code> equals the sum of the digits of <code className="bg-slate-800 px-1 py-0.5 rounded text-blue-300 font-mono">nums[j]</code>.
              </p>

              <div className="space-y-3 mb-6">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Input Specification</h3>
                  <p className="text-xs text-slate-300">An array of positive integers <code className="text-blue-400 font-mono">nums</code> of length up to 10^5.</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Output Specification</h3>
                  <p className="text-xs text-slate-300">An integer representing the total count of valid pairs.</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Constraints</h3>
                  <ul className="text-xs text-slate-400 list-disc list-inside space-y-0.5 font-mono">
                    <li>1 &lt;= nums.length &lt;= 10^5</li>
                    <li>1 &lt;= nums[i] &lt;= 10^9</li>
                  </ul>
                </div>
              </div>

              {/* Examples */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono mb-4">
                <div className="text-slate-400 font-bold mb-1">Example 1:</div>
                <div className="text-slate-300">Input: nums = [18, 43, 36, 13, 7]</div>
                <div className="text-slate-300">Output: 2</div>
                <div className="text-slate-400 mt-1">Explanation: (18, 36) has digit sum 9. (43, 7) has digit sum 7. Total = 2.</div>
              </div>
            </Card>
          </div>

          {/* Right Column: Code Editor & Console */}
          <div className="flex flex-col space-y-4">
            <Card className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex-1 flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
                <div className="flex items-center gap-2">
                  <Code className="w-4 h-4 text-blue-400" />
                  <span className="text-xs font-bold text-white">Solution Editor</span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={language}
                    onChange={e => setLanguage(e.target.value as any)}
                    className="bg-slate-800 border border-slate-700 text-xs text-white rounded px-2.5 py-1 focus:outline-none"
                  >
                    <option value="javascript">JavaScript (Node.js)</option>
                    <option value="python">Python 3.11</option>
                    <option value="cpp">C++ 20</option>
                  </select>
                  <button
                    onClick={() => setCode(`// Code reset\nfunction countPairs(nums) {\n  return 0;\n}`)}
                    className="p-1 hover:text-white text-slate-400 transition-colors"
                    title="Reset Code"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <textarea
                value={code}
                onChange={e => setCode(e.target.value)}
                className="w-full flex-1 min-h-[300px] p-3 bg-slate-950 text-slate-200 font-mono text-xs rounded-xl border border-slate-800 focus:outline-none focus:border-blue-500 leading-relaxed resize-none"
                spellCheck={false}
              />

              <div className="pt-3 flex items-center justify-between border-t border-slate-800 mt-3">
                <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  Time Limit: 2000ms
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" onClick={handleRun} disabled={running} className="text-xs py-1.5 px-3">
                    <Play className="w-3.5 h-3.5 inline mr-1" />
                    {running ? 'Testing...' : 'Run Code'}
                  </Button>
                  <Button variant="primary" onClick={handleSubmit} disabled={running} className="text-xs py-1.5 px-4">
                    {submitted ? 'Submitted ✓' : 'Submit Solution'}
                  </Button>
                </div>
              </div>
            </Card>

            {/* Console Output */}
            {output && (
              <Card className="p-4 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-emerald-400">
                <div className="flex items-center gap-2 mb-2 text-slate-400 font-bold border-b border-slate-800 pb-1">
                  <Terminal className="w-3.5 h-3.5" />
                  Output Console
                </div>
                <pre className="whitespace-pre-wrap leading-relaxed">{output}</pre>
              </Card>
            )}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};
