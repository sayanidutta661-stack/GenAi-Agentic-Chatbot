import React from 'react';
import { Rocket } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { Button } from '../../components/common/Button';

export const StartupthonPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-[65px] pb-16">
        <section className="py-12 md:py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 text-xs font-bold mb-4">
              <Rocket className="w-4 h-4" />
              <span>STARTUPTHON 2026 EDITION</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
              Build, Launch & Pitch Your <span className="text-purple-400">Startup MVP</span>
            </h1>
            <p className="mt-3 text-sm md:text-base text-gray-300 max-w-2xl mx-auto">
              India's premier 4-week venture sprint for student entrepreneurs. Access ₹5,00,000+ seed pool, cloud credits, and angel investor demos.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 space-y-10">
          {/* Key Milestones Schedule with RESPONSIVE OVERFLOW FIX (overflow-x-auto) */}
          <div className="rounded-xl bg-[#1f2937] border border-gray-800 p-6 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-4">
              Venture Sprint Schedule & Evaluation Stages
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs md:text-sm text-gray-300 border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-gray-700 bg-gray-900/60 text-gray-400 uppercase text-[11px]">
                    <th className="py-3 px-4">Stage</th>
                    <th className="py-3 px-4">Phase Focus</th>
                    <th className="py-3 px-4">Key Deliverables</th>
                    <th className="py-3 px-4">Timeline</th>
                    <th className="py-3 px-4">Grant / Award</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-white">Stage 1</td>
                    <td className="py-3.5 px-4 text-purple-400 font-semibold">Idea & Problem Validation</td>
                    <td className="py-3.5 px-4">Problem statement, market size calculation, 20 customer interviews</td>
                    <td className="py-3.5 px-4">Week 1</td>
                    <td className="py-3.5 px-4 text-emerald-400 font-bold">AWS Cloud Credits ($1k)</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-white">Stage 2</td>
                    <td className="py-3.5 px-4 text-blue-400 font-semibold">Rapid Prototype & MVP</td>
                    <td className="py-3.5 px-4">Working clickable MVP, database schema, landing page live</td>
                    <td className="py-3.5 px-4">Week 2</td>
                    <td className="py-3.5 px-4 text-emerald-400 font-bold">Mentorship Fast-Track</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-white">Stage 3</td>
                    <td className="py-3.5 px-4 text-orange-400 font-semibold">Traction & Pilot Users</td>
                    <td className="py-3.5 px-4">First 50 registered pilot users, feedback log, retention telemetry</td>
                    <td className="py-3.5 px-4">Week 3</td>
                    <td className="py-3.5 px-4 text-emerald-400 font-bold">₹50,000 Milestone Grant</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-white">Stage 4</td>
                    <td className="py-3.5 px-4 text-teal-400 font-semibold">Grand Finale & Investor Demo</td>
                    <td className="py-3.5 px-4">Live 5-minute pitch to venture partners and angel syndicates</td>
                    <td className="py-3.5 px-4">Week 4</td>
                    <td className="py-3.5 px-4 text-emerald-400 font-bold">₹5,00,000 Seed Pool</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Registration CTA */}
          <div className="text-center p-8 rounded-2xl bg-gradient-to-r from-purple-950/40 via-gray-900 to-blue-950/40 border border-purple-800/40">
            <h3 className="text-2xl font-bold text-white">Ready to Pitch Your Vision?</h3>
            <p className="text-sm text-gray-300 mt-2 max-w-xl mx-auto">
              Applications are reviewed on a rolling basis. Free entry for student founder teams.
            </p>
            <div className="mt-6 flex justify-center gap-4">
              <Button variant="primary-orange" size="lg" isPill>
                Apply for Startupthon 2026
              </Button>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};
