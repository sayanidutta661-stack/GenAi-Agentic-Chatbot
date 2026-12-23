import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bot } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { BrandLogo } from '../../components/common/BrandLogo';

export const PublicAssistantPage: React.FC = () => (
  <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
    <PublicHeader />
    <main id="main-content" tabIndex={-1} className="flex-1 pt-[65px] px-4 py-16 sm:px-6">
      <div className="max-w-5xl mx-auto min-h-[420px] flex flex-col items-center justify-center text-center">
        <BrandLogo className="w-[200px] mb-8" priority />
        <div className="flex items-center gap-2 text-blue-300 text-sm font-semibold mb-3">
          <Bot className="w-4 h-4" />
          UpToSkills AI Assistant
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white">Your career and learning guide</h1>
        <p className="max-w-2xl mt-4 text-gray-400">
          Ask about official UpToSkills platform operations, internships, Skill Leagues, and AI career tools.
          The assistant is open in the lower corner and ready to help.
        </p>
        <Link to="/dashboard" className="mt-8 inline-flex items-center gap-2 text-sm text-gray-300 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to your dashboard
        </Link>
      </div>
    </main>
    <PublicFooter />
    <PublicAIAssistant initiallyOpen />
  </div>
);