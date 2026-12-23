import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  UserCheck,
  CheckCircle2,
  FileCheck,
  Building2,
  Briefcase,
  Award
} from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

export const JobFlowPage: React.FC = () => {
  const [activeRole, setActiveRole] = useState<'candidate' | 'recruiter'>('candidate');

  const candidateSteps = [
    {
      step: '01',
      title: 'Profile & Skills Verification',
      desc: 'Build your ATS resume and complete AI skill assessments in Python, SQL, DSA, or Fullstack.',
      icon: UserCheck
    },
    {
      step: '02',
      title: 'AI Mock Interview Practice',
      desc: 'Simulate technical questions and receive real-time confidence scores and recommendations.',
      icon: Sparkles
    },
    {
      step: '03',
      title: 'Automated Shortlist & Fast-Track',
      desc: 'Top recruiters view your verified score badge and bypass initial filtering rounds.',
      icon: FileCheck
    },
    {
      step: '04',
      title: 'Offer & Cohort Onboarding',
      desc: 'Accept your internship or full-time offer and begin structured milestones on Interns OS.',
      icon: Award
    }
  ];

  const recruiterSteps = [
    {
      step: '01',
      title: 'Post Opportunities & Define Rubrics',
      desc: 'Specify target competencies, salary ranges, and required score percentiles.',
      icon: Briefcase
    },
    {
      step: '02',
      title: 'Pre-Screened Talent Pipeline',
      desc: 'Access thousands of verified candidates ranked by actual coding and communication scores.',
      icon: Building2
    },
    {
      step: '03',
      title: 'Automated Interview Scheduling',
      desc: 'Conduct interviews with integrated AI proctoring and standardized scoring rubrics.',
      icon: Sparkles
    },
    {
      step: '04',
      title: 'Direct Hire & Workforce Management',
      desc: 'Manage intern cohorts, attendance, and task reviews directly through Interns OS.',
      icon: CheckCircle2
    }
  ];

  const currentSteps = activeRole === 'candidate' ? candidateSteps : recruiterSteps;

  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-[65px]">
        {/* Hero Section */}
        <section className="py-16 md:py-24 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold mb-4">
              <Sparkles className="w-4 h-4" />
              <span>THE HIRING FLOW REDESIGNED</span>
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight">
              UpToSkills <span className="text-orange-500">JobFlow</span>
            </h1>

            <p className="mt-4 text-base md:text-lg text-gray-300 max-w-2xl mx-auto">
              A transparent, AI-accelerated bridge connecting talent with enterprise hiring managers without resume black holes.
            </p>

            {/* Role Switcher Tabs */}
            <div className="mt-8 inline-flex p-1.5 rounded-xl bg-gray-800 border border-gray-700">
              <button
                onClick={() => setActiveRole('candidate')}
                className={`px-6 py-2.5 rounded-lg text-xs md:text-sm font-bold transition-all ${
                  activeRole === 'candidate'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                For Candidates & Interns
              </button>
              <button
                onClick={() => setActiveRole('recruiter')}
                className={`px-6 py-2.5 rounded-lg text-xs md:text-sm font-bold transition-all ${
                  activeRole === 'recruiter'
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                For Recruiters & Corporates
              </button>
            </div>
          </div>
        </section>

        {/* Steps Grid */}
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {currentSteps.map((s, idx) => {
              const Icon = s.icon;
              return (
                <Card key={idx} className="p-6 relative group flex flex-col justify-between">
                  <div>
                    <div className="text-3xl font-black text-gray-700 group-hover:text-blue-500/40 transition-colors">
                      {s.step}
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-900/40 border border-blue-700/50 flex items-center justify-center text-blue-400 my-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">{s.title}</h3>
                    <p className="text-xs text-gray-300 leading-relaxed">{s.desc}</p>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <Button
              variant={activeRole === 'candidate' ? 'primary-blue' : 'primary-orange'}
              size="lg"
              isPill
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              {activeRole === 'candidate' ? 'Start Candidate Journey' : 'Request Corporate Demo'}
            </Button>
          </div>
        </section>
      </main>

      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};
