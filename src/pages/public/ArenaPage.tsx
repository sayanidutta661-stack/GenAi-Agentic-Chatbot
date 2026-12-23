import React from 'react';
import { Terminal } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { ArenaPreview } from '../../components/public/ArenaPreview';

export const ArenaPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-[65px] pb-16">
        <section className="py-12 md:py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold mb-4">
              <Terminal className="w-4 h-4" />
              <span>UPTOSKILLS ARENA · CODE INTERVIEWS</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
              The Daily <span className="text-orange-500">Coding Arena</span>
            </h1>
            <p className="mt-3 text-sm md:text-base text-gray-300 max-w-2xl mx-auto">
              Test your logic against hidden test cases. Maintain daily solve streaks and earn Aura for real prizes.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <ArenaPreview />
        </section>
      </main>

      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};
