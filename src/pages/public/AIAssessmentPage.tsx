import React from 'react';
import { Sparkles, CheckCircle2, ShieldCheck, Trophy } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { InteractiveAssessment } from '../../components/public/InteractiveAssessment';

export const AIAssessmentPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-[65px] pb-16">
        <section className="py-12 md:py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400 text-xs font-bold mb-4">
              <Sparkles className="w-4 h-4" />
              <span>INDUSTRY-BENCHMARKED SKILL TESTING</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
              Verified <span className="text-teal-400">AI Assessments</span>
            </h1>
            <p className="mt-3 text-sm md:text-base text-gray-300 max-w-2xl mx-auto">
              Test your engineering fundamentals, Python, SQL, and problem-solving with proctored, adaptive question suites trusted by over 2,300 corporate partners.
            </p>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <InteractiveAssessment />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 text-center">
            <div className="p-5 rounded-xl bg-[#1f2937] border border-gray-800">
              <ShieldCheck className="w-6 h-6 text-teal-400 mx-auto mb-2" />
              <h4 className="text-base font-bold text-white">AI Proctoring</h4>
              <p className="text-xs text-gray-400 mt-1">Multi-signal integrity check ensures corporate-grade credential credibility.</p>
            </div>
            <div className="p-5 rounded-xl bg-[#1f2937] border border-gray-800">
              <CheckCircle2 className="w-6 h-6 text-blue-400 mx-auto mb-2" />
              <h4 className="text-base font-bold text-white">Instant Diagnostics</h4>
              <p className="text-xs text-gray-400 mt-1">Get granular breakdowns by topic, complexity, and algorithmic efficiency.</p>
            </div>
            <div className="p-5 rounded-xl bg-[#1f2937] border border-gray-800">
              <Trophy className="w-6 h-6 text-orange-400 mx-auto mb-2" />
              <h4 className="text-base font-bold text-white">Fast-Track Hiring</h4>
              <p className="text-xs text-gray-400 mt-1">Score above 85% to receive automated interview invites.</p>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};
