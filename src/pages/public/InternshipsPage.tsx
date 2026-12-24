import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Briefcase, CheckCircle2 } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { JobCard } from '../../components/public/JobCard';
import { Button, getButtonClasses } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { SAMPLE_JOBS } from '../../data/mockData';

export const InternshipsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [showInfoModal, setShowInfoModal] = useState(false);

  const internships = SAMPLE_JOBS.filter(j => j.type === 'Internship');

  const filtered = internships.filter(j => {
    const matchesSearch = j.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          j.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          j.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesLoc = selectedLocation === 'All' || j.location.includes(selectedLocation);
    return matchesSearch && matchesLoc;
  });

  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-[65px]">
        {/* Top Banner Linking to Interns OS */}
        <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 py-2.5 px-4 text-center text-xs sm:text-sm font-semibold text-white flex items-center justify-center gap-1.5 shadow-md">
          <span>Already an intern?</span>
          <Link to="/interns-os/dashboard" className="underline hover:text-orange-100 flex items-center gap-1 font-bold">
            <span>Click here to go to the Intern Portal</span>
            <span>→</span>
          </Link>
        </div>

        {/* Hero Section matching Live Site */}
        <section className="py-12 md:py-16 bg-gradient-to-b from-gray-950 via-[#111827] to-[#111827] border-b border-gray-800 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column: Headline and Actions */}
              <div className="lg:col-span-7 space-y-6 text-left">
                <div className="inline-block text-xs sm:text-sm font-semibold text-blue-400 tracking-wide">
                  For students and freshers
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
                  Launch your career with <span className="text-white">a real internship.</span>
                </h1>
                <p className="text-base sm:text-lg text-gray-300 max-w-xl leading-relaxed">
                  Work on live projects, learn from people who have shipped products, and come out the other side with real experience, not just a certificate.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="#open-positions"
                    className={getButtonClasses({ variant: 'primary-orange', size: 'lg', className: 'shadow-lg shadow-orange-500/20 font-bold px-7' })}
                  >
                    See Open Positions
                  </a>
                  <Button
                    variant="dark"
                    size="lg"
                    className="border border-gray-700 hover:border-gray-600 px-6"
                    onClick={() => setShowInfoModal(true)}
                  >
                    What It's Like
                  </Button>
                </div>

                <div className="pt-1">
                  <Link
                    to="/interns-os/dashboard"
                    className="text-xs sm:text-sm text-orange-400 hover:text-orange-300 font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Already an intern? Go to the Intern Portal</span>
                    <span>→</span>
                  </Link>
                </div>

                {/* Value Props Row */}
                <div className="pt-6 border-t border-gray-800/80 grid grid-cols-3 gap-4 max-w-md">
                  <div>
                    <div className="text-[11px] text-gray-400 font-medium">Duration</div>
                    <div className="text-sm sm:text-base font-bold text-white mt-0.5">3–6 months</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-gray-400 font-medium">Mode</div>
                    <div className="text-sm sm:text-base font-bold text-white mt-0.5">Work from home</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-gray-400 font-medium">Outcome</div>
                    <div className="text-sm sm:text-base font-bold text-white mt-0.5">Certified</div>
                  </div>
                </div>
              </div>

              {/* Right Column: Hero Visual Illustration (Matching Screenshot 1 & 3) */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="relative w-full max-w-lg flex items-center justify-center">
                  <div className="absolute inset-0 bg-blue-600/15 rounded-full blur-3xl transform -translate-y-4"></div>
                  
                  {/* SVG Illustration of Developer in Blue Hoodie with Laptop & Coffee */}
                  <svg
                    viewBox="0 0 500 420"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-auto max-w-[460px] drop-shadow-2xl relative z-10"
                  >
                    {/* Background Soft Glow circle */}
                    <circle cx="280" cy="200" r="160" fill="url(#bg-glow)" opacity="0.3" />

                    {/* Coffee Cup on the floor */}
                    <g id="coffee-cup">
                      {/* White lid */}
                      <ellipse cx="140" cy="335" rx="16" ry="4" fill="#ffffff" />
                      <rect x="124" y="335" width="32" height="6" rx="2" fill="#e2e8f0" />
                      {/* Cup body */}
                      <path d="M125 340 L130 385 Q130 388 140 388 Q150 388 150 385 L155 340 Z" fill="#ffffff" />
                      {/* Orange sleeve */}
                      <path d="M126.5 350 L129 374 Q139 375 140 375 Q141 375 151 374 L153.5 350 Z" fill="#f97316" />
                      {/* Shadow */}
                      <ellipse cx="140" cy="389" rx="18" ry="4" fill="#030712" opacity="0.4" />
                    </g>

                    {/* Intern sitting cross-legged */}
                    <g id="intern-character">
                      {/* Shadow under seated body */}
                      <ellipse cx="300" cy="390" rx="170" ry="22" fill="#030712" opacity="0.5" />

                      {/* Legs (Cross-legged, dark navy pants #1e293b / #0f172a) */}
                      <path
                        d="M175 365 C175 340, 210 325, 270 330 C330 325, 410 340, 420 370 C420 385, 395 390, 360 388 C320 385, 250 385, 220 388 C185 390, 175 380, 175 365 Z"
                        fill="#1e293b"
                      />
                      {/* Left Leg Knee & Thigh */}
                      <path
                        d="M210 325 C170 340, 160 370, 195 380 C240 385, 280 370, 270 340 Z"
                        fill="#172554"
                      />
                      {/* Right Leg Knee & Thigh */}
                      <path
                        d="M370 325 C410 340, 425 370, 395 380 C350 385, 310 370, 320 340 Z"
                        fill="#1e293b"
                      />

                      {/* Left Sneaker (White with blue stripes) */}
                      <g id="left-shoe">
                        <ellipse cx="190" cy="380" rx="28" ry="12" fill="#ffffff" />
                        <path d="M170 375 Q190 368 210 375" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M172 380 Q190 374 212 380" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M164 382 C164 388, 175 392, 205 392 C215 392, 220 387, 218 382 Z" fill="#e2e8f0" />
                      </g>

                      {/* Right Sneaker (White with blue stripes) */}
                      <g id="right-shoe">
                        <ellipse cx="390" cy="380" rx="28" ry="12" fill="#ffffff" />
                        <path d="M370 375 Q390 368 410 375" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M368 380 Q390 374 412 380" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M364 382 C364 388, 375 392, 405 392 C415 392, 420 387, 418 382 Z" fill="#e2e8f0" />
                      </g>

                      {/* Torso - Blue Hoodie (#2563eb / #1d4ed8) */}
                      <path
                        d="M235 220 C220 230, 210 280, 215 330 C230 335, 350 335, 365 330 C370 280, 360 230, 345 220 C325 210, 255 210, 235 220 Z"
                        fill="url(#hoodie-grad)"
                      />

                      {/* Hoodie White Drawstrings */}
                      <path d="M280 235 L280 275" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
                      <path d="M300 235 L300 275" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />

                      {/* Hoodie Front Pocket */}
                      <path
                        d="M250 290 Q290 300 330 290 L335 325 Q290 330 245 325 Z"
                        fill="#1d4ed8"
                        opacity="0.6"
                      />

                      {/* Arms & Hands */}
                      {/* Left Arm */}
                      <path
                        d="M235 225 C215 245, 195 275, 230 310 C240 310, 260 295, 245 270 Z"
                        fill="#1d4ed8"
                      />
                      {/* Right Arm */}
                      <path
                        d="M345 225 C365 245, 385 275, 350 310 C340 310, 320 295, 335 270 Z"
                        fill="#1e40af"
                      />

                      {/* Hands typing */}
                      <ellipse cx="255" cy="300" rx="10" ry="7" fill="#fbcfe8" />
                      <ellipse cx="325" cy="300" rx="10" ry="7" fill="#fbcfe8" />

                      {/* Laptop (Silver #e2e8f0 / screen #1e293b) */}
                      <g id="laptop">
                        {/* Laptop base */}
                        <path d="M225 305 L355 305 L365 315 L215 315 Z" fill="#94a3b8" />
                        {/* Laptop screen open */}
                        <path d="M240 250 L340 250 L350 305 L230 305 Z" fill="#cbd5e1" />
                        <path d="M245 255 L335 255 L344 300 L236 300 Z" fill="#0f172a" />
                        {/* Apple/Logo dot on back or keyboard glow */}
                        <circle cx="290" cy="275" r="5" fill="#38bdf8" opacity="0.8" />
                      </g>

                      {/* Neck */}
                      <rect x="280" y="195" width="20" height="25" rx="5" fill="#fbcfe8" />

                      {/* Head / Face */}
                      <ellipse cx="290" cy="170" rx="30" ry="34" fill="#fed7aa" />

                      {/* Facial Features */}
                      {/* Eyebrows */}
                      <path d="M272 154 Q278 150 284 154" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M296 154 Q302 150 308 154" stroke="#1f2937" strokeWidth="2.5" strokeLinecap="round" />
                      {/* Eyes (Friendly, focused) */}
                      <circle cx="278" cy="162" r="3.5" fill="#1f2937" />
                      <circle cx="302" cy="162" r="3.5" fill="#1f2937" />
                      {/* Nose */}
                      <path d="M290 162 L288 172 L293 172" stroke="#ea580c" strokeWidth="1.5" strokeLinecap="round" />
                      {/* Smile */}
                      <path d="M282 180 Q290 188 298 180" stroke="#c2410c" strokeWidth="2.5" strokeLinecap="round" fill="none" />

                      {/* Hair (Voluminous, stylish modern dark hair) */}
                      <path
                        d="M260 165 C255 140, 270 125, 290 125 C315 125, 328 135, 325 155 C320 155, 315 150, 305 145 C295 140, 275 145, 268 155 Z"
                        fill="#0f172a"
                      />
                      <path
                        d="M260 160 C252 145, 260 130, 275 125 C265 135, 265 148, 260 160 Z"
                        fill="#1e293b"
                      />
                    </g>

                    {/* Gradients */}
                    <defs>
                      <radialGradient id="bg-glow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id="hoodie-grad" x1="235" y1="220" x2="365" y2="335" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#3b82f6" />
                        <stop offset="1" stopColor="#1d4ed8" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Listings Grid & Filters */}
        <section id="open-positions" className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white">Open Internship Positions</h2>
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                Showing <span className="text-white font-bold">{filtered.length}</span> verified cohort roles
              </p>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex items-center gap-2 bg-[#1f2937] border border-gray-700 rounded-xl px-3.5 py-2 shadow-sm">
                <Search className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search role, skills (e.g. Python, SQL)..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="bg-transparent border-none outline-none text-xs sm:text-sm text-white placeholder-gray-500 w-48 sm:w-64"
                />
              </div>

              <div className="flex items-center gap-2 bg-[#1f2937] border border-gray-700 rounded-xl px-3 py-2">
                <MapPin className="w-4 h-4 text-orange-400 shrink-0" />
                <select
                  value={selectedLocation}
                  onChange={e => setSelectedLocation(e.target.value)}
                  className="bg-transparent border-none outline-none text-xs text-white"
                >
                  <option value="All" className="bg-gray-900">All Locations</option>
                  <option value="Remote" className="bg-gray-900">Remote</option>
                  <option value="Ahmedabad" className="bg-gray-900">Ahmedabad</option>
                  <option value="Bengaluru" className="bg-gray-900">Bengaluru</option>
                </select>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 bg-[#1f2937]/50 rounded-2xl border border-gray-800">
              <Briefcase className="w-12 h-12 text-gray-500 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white">No internships found</h3>
              <p className="text-sm text-gray-400 mt-1">Try clearing your search terms or filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map(job => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* "What It's Like" Modal */}
      {showInfoModal && (
        <Modal isOpen={showInfoModal} onClose={() => setShowInfoModal(false)} title="What It's Like to Intern at UpToSkills">
          <div className="space-y-4 text-xs sm:text-sm text-gray-300">
            <p>
              UpToSkills virtual internships are structured around real agile engineering sprints, not passive video lectures.
            </p>
            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-gray-900 border border-gray-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Daily Standups & Mentor Feedback</div>
                  <div className="text-xs text-gray-400 mt-0.5">Participate in daily sprint syncs and receive code reviews on your GitHub pull requests.</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gray-900 border border-gray-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Production Milestones</div>
                  <div className="text-xs text-gray-400 mt-0.5">Build end-to-end features, data pipelines, or machine learning models deployed live.</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gray-900 border border-gray-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Verified Certificate & Pre-Placement Offers (PPOs)</div>
                  <div className="text-xs text-gray-400 mt-0.5">Graduates receive verifiable digital credentials shareable on LinkedIn and fast-tracked hiring referrals.</div>
                </div>
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <Button variant="primary-orange" size="sm" onClick={() => setShowInfoModal(false)}>
                Got It
              </Button>
            </div>
          </div>
        </Modal>
      )}

      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};
