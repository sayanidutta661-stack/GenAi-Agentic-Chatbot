import React, { useState } from 'react';
import { Play, Sparkles, Clock, CheckCircle2 } from 'lucide-react';
import { ARENA_DAILY_PROBLEM } from '../../data/mockData';
import { Button } from '../common/Button';

export const ArenaPreview: React.FC = () => {
  const [code, setCode] = useState(ARENA_DAILY_PROBLEM.initialCode);
  const [isRunning, setIsRunning] = useState(false);
  const [testResult, setTestResult] = useState<{ passed: boolean; output: string } | null>(null);

  const handleRunCode = () => {
    setIsRunning(true);
    setTestResult(null);

    setTimeout(() => {
      setIsRunning(false);
      setTestResult({
        passed: true,
        output: 'Test Case 1: [1, 2, 3, 4] -> [2, 4, 4, 8] (PASSED)\nTest Case 2: [0, 5, 10] -> [0, 6, 20] (PASSED)\nAll 2/2 hidden tests passed! +10 XP and +5 Aura earned.'
      });
    }, 800);
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-gray-900 via-[#1f2937] to-gray-900 border border-gray-700/80 p-6 md:p-8 shadow-2xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Description & Value Props */}
        <div className="lg:col-span-5 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>UPTOSKILLS ARENA · NEW</span>
          </div>

          <h2 className="text-3xl md:text-4xl font-extrabold text-white leading-tight">
            Practise coding the way <span className="text-orange-500">interviews test it</span>
          </h2>

          <p className="text-sm md:text-base text-gray-300 leading-relaxed">
            A new problem every day, a harder set every week and one big challenge every month. Your code runs against hidden tests, and every solve earns XP and Aura (for real goodies) and keeps your streak going.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="bg-gray-800/60 border border-gray-700/60 p-3 rounded-xl text-center">
              <div className="text-xl font-extrabold text-white">Daily</div>
              <div className="text-[11px] text-gray-400">new problem</div>
            </div>
            <div className="bg-gray-800/60 border border-gray-700/60 p-3 rounded-xl text-center">
              <div className="text-xl font-extrabold text-white">14</div>
              <div className="text-[11px] text-gray-400">languages + SQL</div>
            </div>
            <div className="bg-gray-800/60 border border-gray-700/60 p-3 rounded-xl text-center">
              <div className="text-xl font-extrabold text-orange-400">XP+Aura</div>
              <div className="text-[11px] text-gray-400">on every solve</div>
            </div>
          </div>
        </div>

        {/* Right Column: Code Editor Simulator */}
        <div className="lg:col-span-7">
          <div className="rounded-xl bg-[#0b0f17] border border-gray-700 overflow-hidden shadow-2xl">
            {/* Window title bar */}
            <div className="bg-gray-900 px-4 py-3 border-b border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                </div>
                <span className="text-xs font-mono text-gray-300 ml-2 font-semibold">
                  {ARENA_DAILY_PROBLEM.filename}
                </span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-blue-900/60 text-blue-300 border border-blue-700/50">
                  Today
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-orange-400" />
                  <span>{ARENA_DAILY_PROBLEM.timeRemaining}</span>
                </span>
              </div>
            </div>

            {/* Code Textarea */}
            <div className="p-4 bg-[#0d1117] font-mono text-xs text-gray-200">
              <textarea
                value={code}
                onChange={e => setCode(e.target.value)}
                rows={9}
                className="w-full bg-transparent font-mono text-xs text-gray-100 outline-none resize-none leading-relaxed"
                spellCheck={false}
              />
            </div>

            {/* Test Execution Output */}
            {testResult && (
              <div className="p-3 bg-gray-950 border-t border-gray-800 font-mono text-xs text-emerald-400 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <pre className="whitespace-pre-wrap">{testResult.output}</pre>
              </div>
            )}

            {/* Bottom action bar */}
            <div className="bg-gray-900/90 px-4 py-3 border-t border-gray-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-semibold">
                  {ARENA_DAILY_PROBLEM.difficulty}
                </span>
                <span className="text-gray-300 font-medium">
                  +{ARENA_DAILY_PROBLEM.xp} XP · +{ARENA_DAILY_PROBLEM.aura} Aura
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="primary-orange"
                  size="sm"
                  onClick={handleRunCode}
                  disabled={isRunning}
                  leftIcon={<Play className="w-3.5 h-3.5 fill-current" />}
                >
                  {isRunning ? 'Running Tests...' : 'Run & Solve Now'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
