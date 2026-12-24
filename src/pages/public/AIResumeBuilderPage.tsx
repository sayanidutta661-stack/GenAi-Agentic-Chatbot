import React from 'react';
import { Sparkles, FileText, CheckCircle, Zap } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { InteractiveResumeBuilder } from '../../components/public/InteractiveResumeBuilder';

export const AIResumeBuilderPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-[65px] pb-16">
        <section className="py-12 md:py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold mb-4">
              <Sparkles className="w-4 h-4" />
              <span>ATS-OPTIMIZED RESUME ARCHITECT</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
              Build an ATS-Proof <span className="text-orange-500">Tech Resume</span>
            </h1>
            <p className="mt-3 text-sm md:text-base text-gray-300 max-w-2xl mx-auto">
              Our AI parses your skills, formats bullet points using the Google X-Y-Z formula, and guarantees 95%+ ATS parsing compliance.
            </p>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <InteractiveResumeBuilder />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 text-center">
            <div className="p-5 rounded-xl bg-[#1f2937] border border-gray-800">
              <Zap className="w-6 h-6 text-orange-400 mx-auto mb-2" />
              <h4 className="text-base font-bold text-white">Instant Keyword Match</h4>
              <p className="text-xs text-gray-400 mt-1">Automatically surfaces relevant industry skills based on your target role.</p>
            </div>
            <div className="p-5 rounded-xl bg-[#1f2937] border border-gray-800">
              <FileText className="w-6 h-6 text-blue-400 mx-auto mb-2" />
              <h4 className="text-base font-bold text-white">3 Clean Layouts</h4>
              <p className="text-xs text-gray-400 mt-1">Switch seamlessly between Modern, Executive Minimal, and Bold.</p>
            </div>
            <div className="p-5 rounded-xl bg-[#1f2937] border border-gray-800">
              <CheckCircle className="w-6 h-6 text-teal-400 mx-auto mb-2" />
              <h4 className="text-base font-bold text-white">One-Click Export</h4>
              <p className="text-xs text-gray-400 mt-1">Download or copy formatted plain text ready for corporate job portals.</p>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};
