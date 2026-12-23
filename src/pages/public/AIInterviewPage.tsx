import React from 'react';
import { Sparkles, Mic, Video, Award } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { InteractiveMockInterview } from '../../components/public/InteractiveMockInterview';

export const AIInterviewPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-[65px] pb-16">
        <section className="py-12 md:py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold mb-4">
              <Sparkles className="w-4 h-4" />
              <span>AI-POWERED TECHNICAL & BEHAVIORAL INTERVIEWS</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
              Master Your <span className="text-blue-500">Job Interviews</span> with AI
            </h1>
            <p className="mt-3 text-sm md:text-base text-gray-300 max-w-2xl mx-auto">
              Simulate realistic interviews tailored to Software Engineering, Data Analytics, and Cloud roles. Get instant rubric-based scoring and delivery tips.
            </p>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <InteractiveMockInterview />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 text-center">
            <div className="p-5 rounded-xl bg-[#1f2937] border border-gray-800">
              <Mic className="w-6 h-6 text-orange-400 mx-auto mb-2" />
              <h4 className="text-base font-bold text-white">Voice & Tone Analysis</h4>
              <p className="text-xs text-gray-400 mt-1">Measures pacing, clarity, and structural response coherence.</p>
            </div>
            <div className="p-5 rounded-xl bg-[#1f2937] border border-gray-800">
              <Video className="w-6 h-6 text-blue-400 mx-auto mb-2" />
              <h4 className="text-base font-bold text-white">Role-Specific Question Banks</h4>
              <p className="text-xs text-gray-400 mt-1">Curated from FAANG, tier-1 tech firms, and top MNC hiring drives.</p>
            </div>
            <div className="p-5 rounded-xl bg-[#1f2937] border border-gray-800">
              <Award className="w-6 h-6 text-teal-400 mx-auto mb-2" />
              <h4 className="text-base font-bold text-white">Verified Score Badges</h4>
              <p className="text-xs text-gray-400 mt-1">Attach your verified score directly to applications on UpToSkills.</p>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};
