import React, { useState } from 'react';
import { Target } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { LeagueCard } from '../../components/public/LeagueCard';
import { SAMPLE_LEAGUES } from '../../data/mockData';

export const LeaguesPage: React.FC = () => {
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');

  const filtered = SAMPLE_LEAGUES.filter(l => {
    if (levelFilter === 'All') return true;
    return l.level === levelFilter;
  });

  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-[65px] pb-16">
        <section className="py-12 md:py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400 text-xs font-bold mb-4">
              <Target className="w-4 h-4" />
              <span>GAMIFIED SKILL LEAGUES</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
              Master Practical Skills in <span className="text-teal-400">Competitive Leagues</span>
            </h1>
            <p className="mt-3 text-sm md:text-base text-gray-300 max-w-2xl mx-auto">
              Bite-sized missions, hands-on coding quests, and verified progression tracks. Earn XP, unlock digital badges, and climb the public leaderboard.
            </p>

            <div className="mt-8 flex justify-center gap-2">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map(lvl => (
                <button
                  key={lvl}
                  onClick={() => setLevelFilter(lvl)}
                  className={`text-xs font-semibold px-4 py-2 rounded-xl border transition-all ${
                    levelFilter === lvl
                      ? 'bg-teal-600 text-white border-teal-500'
                      : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(league => (
              <LeagueCard key={league.id} league={league} />
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};
