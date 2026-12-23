import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  GraduationCap,
  Users,
  CheckCircle,
  Sparkles,
  Award,
  Zap
} from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { Button, getButtonClasses } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { SAMPLE_COMPETITIONS } from '../../data/mockData';
import { CompetitionCard } from '../../components/public/CompetitionCard';
import { apiClient } from '../../services/apiClient';

interface InquiryModalState {
  isOpen: boolean;
  title: string;
  endpoint: string;
  ctaLabel: string;
}

const PartnerInquiryModal: React.FC<{
  state: InquiryModalState;
  onClose: () => void;
}> = ({ state, onClose }) => {
  const [orgName, setOrgName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleClose = () => {
    setError('');
    setSubmitted(false);
    setSubmitting(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    const res = await apiClient.submitInquiry(state.endpoint, {
      requestType: state.title,
      organization: orgName.trim(),
      email: contactEmail.trim(),
      notes: notes.trim()
    });
    setSubmitting(false);
    if (!res.success) {
      setError(res.error || 'Could not submit request right now.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <Modal isOpen={state.isOpen} onClose={handleClose} title={state.title}>
      {submitted ? (
        <div role="status" className="text-center py-6 space-y-3">
          <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" aria-hidden="true" />
          <h4 className="text-lg font-bold text-white">Request Submitted</h4>
          <p className="text-xs text-gray-300">Our partnerships team will contact {contactEmail} shortly.</p>
          <Button variant="dark" size="sm" onClick={handleClose}>Close</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {error && (
            <div role="alert" className="p-3 rounded-lg bg-red-950/70 border border-red-800 text-red-200">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="partner-org" className="block text-gray-300 font-semibold mb-1">Organization / Institution Name</label>
            <input id="partner-org" type="text" required value={orgName} onChange={e => setOrgName(e.target.value)} placeholder="Organization name" className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-blue-500" />
          </div>
          <div>
            <label htmlFor="partner-email" className="block text-gray-300 font-semibold mb-1">Work Email</label>
            <input id="partner-email" type="email" required value={contactEmail} onChange={e => setContactEmail(e.target.value)} placeholder="contact@organization.com" className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-blue-500" />
          </div>
          <div>
            <label htmlFor="partner-notes" className="block text-gray-300 font-semibold mb-1">Requirements / Details</label>
            <textarea id="partner-notes" rows={3} required value={notes} onChange={e => setNotes(e.target.value)} placeholder="Cohort size, timeline, or role requirements..." className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-blue-500 resize-none" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="primary-blue" size="sm" disabled={submitting}>
              {submitting ? 'Submitting...' : state.ctaLabel}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export const ForCollegePage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />
      <main id="main-content" className="flex-1 pt-[65px] pb-16">
        <section className="py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
          <div className="max-w-7xl mx-auto px-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold mb-4">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>COLLEGE & INSTITUTIONAL PARTNERSHIPS</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white">Empowering 8,000+ Colleges Across India</h1>
            <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
              Modernize placement training with industry-standard AI mock interviews, standardized coding tests, and direct employer hiring drives.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button variant="primary-blue" size="lg" isPill onClick={() => setModalOpen(true)}>Request Campus MoU</Button>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <GraduationCap className="w-8 h-8 text-blue-400 mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-white">Placement Infrastructure</h2>
            <p className="text-xs text-gray-300 mt-2">Comprehensive tracking of student mock scores, batch performance, and skill gaps.</p>
          </Card>
          <Card className="p-6">
            <Building2 className="w-8 h-8 text-orange-400 mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-white">Direct Corporate Visits</h2>
            <p className="text-xs text-gray-300 mt-2">Invite partner MNCs and high-growth technology companies to recruit verified candidates.</p>
          </Card>
          <Card className="p-6">
            <Sparkles className="w-8 h-8 text-teal-400 mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-white">AI-Assisted Learning</h2>
            <p className="text-xs text-gray-300 mt-2">Personalized feedback on technical reasoning, communication clarity, and coding efficiency.</p>
          </Card>
        </section>
      </main>
      <PartnerInquiryModal
        state={{ isOpen: modalOpen, title: 'Request Campus MoU Partnership', endpoint: '/api/partners/college-mou', ctaLabel: 'Submit MoU Request' }}
        onClose={() => setModalOpen(false)}
      />
      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};

export const ForCorporatePage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />
      <main id="main-content" className="flex-1 pt-[65px] pb-16">
        <section className="py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
          <div className="max-w-7xl mx-auto px-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold mb-4">
              <Building2 className="w-4 h-4" aria-hidden="true" />
              <span>ENTERPRISE & RECRUITMENT SOLUTIONS</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white">Hire Verified Freshers in Days, Not Months</h1>
            <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
              Eliminate resume screening. Access pre-evaluated candidates benchmarked against live coding questions and AI behavioral tests.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button variant="primary-orange" size="lg" isPill onClick={() => setModalOpen(true)}>Post Free Job Requirement</Button>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <CheckCircle className="w-8 h-8 text-emerald-400 mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-white">Zero Candidate Fraud</h2>
            <p className="text-xs text-gray-300 mt-2">Every assessment is proctored with AI telemetry to verify genuine candidate aptitude.</p>
          </Card>
          <Card className="p-6">
            <Zap className="w-8 h-8 text-orange-400 mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-white">70% Faster Hiring Cycle</h2>
            <p className="text-xs text-gray-300 mt-2">Schedule one final round with pre-vetted shortlists instead of hundreds of phone screens.</p>
          </Card>
          <Card className="p-6">
            <Users className="w-8 h-8 text-blue-400 mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-white">Cohort Workforce Management</h2>
            <p className="text-xs text-gray-300 mt-2">Onboard apprentices and track milestones effortlessly through the integrated Interns OS.</p>
          </Card>
        </section>
      </main>
      <PartnerInquiryModal
        state={{ isOpen: modalOpen, title: 'Post Corporate Job Requirement', endpoint: '/api/partners/job-requirement', ctaLabel: 'Submit Requirement' }}
        onClose={() => setModalOpen(false)}
      />
      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};

export const HireBetterPage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />
      <main id="main-content" className="flex-1 pt-[65px] pb-16">
        <section className="py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-3xl md:text-5xl font-extrabold text-white">Hire Better with UpToSkills</h1>
            <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
              Modern recruitment pipeline with precision talent matching and AI screening diagnostics.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button variant="primary-blue" size="lg" isPill onClick={() => setModalOpen(true)}>Schedule Corporate Demo</Button>
            </div>
          </div>
        </section>
      </main>
      <PartnerInquiryModal
        state={{ isOpen: modalOpen, title: 'Schedule Corporate Recruitment Demo', endpoint: '/api/partners/demo', ctaLabel: 'Request Demo' }}
        onClose={() => setModalOpen(false)}
      />
      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};

export const CampusCollaborationPage: React.FC = () => (
  <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
    <PublicHeader />
    <main id="main-content" className="flex-1 pt-[65px] pb-16">
      <section className="py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white">Campus Collaboration Portal</h1>
          <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
            Connecting student clubs, placement cells, and universities directly with industry tech leaders.
          </p>
        </div>
      </section>
    </main>
    <PublicFooter />
    <PublicAIAssistant />
  </div>
);

export const CollegeServicesPage: React.FC = () => (
  <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
    <PublicHeader />
    <main id="main-content" className="flex-1 pt-[65px] pb-16">
      <section className="py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white">Institutional Placement Services</h1>
          <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
            Custom testing suites, mock drives, faculty dashboards, and accreditation compliance support.
          </p>
        </div>
      </section>
    </main>
    <PublicFooter />
    <PublicAIAssistant />
  </div>
);

export const PartnerWithUsPage: React.FC = () => (
  <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
    <PublicHeader />
    <main id="main-content" className="flex-1 pt-[65px] pb-16">
      <section className="py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white">Partner With Us</h1>
          <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
            Join forces with UpToSkills as a hiring partner, content creator, or campus sponsor.
          </p>
        </div>
      </section>
    </main>
    <PublicFooter />
    <PublicAIAssistant />
  </div>
);

export const CampusAmbassadorPage: React.FC = () => (
  <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
    <PublicHeader />
    <main id="main-content" className="flex-1 pt-[65px] pb-16">
      <section className="py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white">Campus Ambassador Program</h1>
          <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
            Lead technical workshops on your campus, earn exclusive perks, and gain leadership experience.
          </p>
        </div>
      </section>
    </main>
    <PublicFooter />
    <PublicAIAssistant />
  </div>
);

export const ReferAndEarnPage: React.FC = () => (
  <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
    <PublicHeader />
    <main id="main-content" className="flex-1 pt-[65px] pb-16">
      <section className="py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white">Refer & Earn Real Rewards</h1>
          <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
            Invite classmates to take verified assessments and earn up to ₹500 per successful placement.
          </p>
        </div>
      </section>
    </main>
    <PublicFooter />
    <PublicAIAssistant />
  </div>
);

export const SubscriptionPage: React.FC = () => {
  const [upgradeNoticeOpen, setUpgradeNoticeOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />
      <main id="main-content" className="flex-1 pt-[65px] pb-16">
        <section className="py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
          <div className="max-w-7xl mx-auto px-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold mb-4">
              <Award className="w-4 h-4" aria-hidden="true" />
              <span>UPTOSKILLS PRO MEMBERSHIP</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white">Unlock Unlimited Career Preparation</h1>
            <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
              Unlimited AI mock interviews, verified skill credential badges, premium quests, and leaderboard prizes.
            </p>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="p-8 border-gray-700 flex flex-col justify-between">
            <div>
              <div className="text-sm font-bold text-gray-400 uppercase">Starter Plan</div>
              <div className="text-3xl font-extrabold text-white mt-2">Free</div>
              <p className="text-xs text-gray-400 mt-1">Access to public leagues and community arena problems.</p>
              <ul className="space-y-2.5 text-xs text-gray-300 mt-6">
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400" aria-hidden="true" /> Daily coding problem in Arena</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400" aria-hidden="true" /> 1 AI Mock Interview per month</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400" aria-hidden="true" /> Public leaderboard participation</li>
              </ul>
            </div>
            <Link to="/leagues" className={getButtonClasses({ variant: 'dark', size: 'md', fullWidth: true, className: 'mt-8' })}>
              Continue on Free Plan
            </Link>
          </Card>

          <Card className="p-8 border-orange-500/40 relative shadow-2xl bg-gradient-to-b from-gray-900 to-[#1f2937] flex flex-col justify-between">
            <div className="absolute top-4 right-4 bg-orange-500 text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded-full">Popular</div>
            <div>
              <div className="text-sm font-bold text-orange-400 uppercase">Pro Career Pass</div>
              <div className="text-3xl font-extrabold text-white mt-2">₹499 <span className="text-sm font-normal text-gray-400">/ month</span></div>
              <p className="text-xs text-gray-400 mt-1">Full access to AI interview suites, verified test credentials, and cash rewards.</p>
              <ul className="space-y-2.5 text-xs text-gray-300 mt-6">
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-400" aria-hidden="true" /> Unlimited AI Mock Interviews with video analysis</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-400" aria-hidden="true" /> Verified Assessment Score Badge for top recruiters</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-400" aria-hidden="true" /> Eligibility for monthly ₹10,000 cash prizes</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-orange-400" aria-hidden="true" /> Priority fast-track internship reviews</li>
              </ul>
            </div>
            <Button variant="primary-orange" size="md" className="mt-8" fullWidth onClick={() => setUpgradeNoticeOpen(true)}>
              Upgrade to Pro
            </Button>
          </Card>
        </section>
      </main>
      <PartnerInquiryModal
        state={{ isOpen: upgradeNoticeOpen, title: 'Request Pro Career Pass Activation', endpoint: '/api/billing/pro-request', ctaLabel: 'Request Pro Activation' }}
        onClose={() => setUpgradeNoticeOpen(false)}
      />
      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};

export const EventsPage: React.FC = () => (
  <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
    <PublicHeader />
    <main id="main-content" className="flex-1 pt-[65px] pb-16">
      <section className="py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white">Tech Events & Community Webinars</h1>
          <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
            Live technical sessions, career AMAs, and expert panels with senior engineers and architects.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SAMPLE_COMPETITIONS.map(c => (
          <CompetitionCard key={c.id} item={c} />
        ))}
      </section>
    </main>
    <PublicFooter />
    <PublicAIAssistant />
  </div>
);

export const HackathonsPage: React.FC = () => (
  <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
    <PublicHeader />
    <main id="main-content" className="flex-1 pt-[65px] pb-16">
      <section className="py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white">Hackathons & Coding Challenges</h1>
          <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
            Participate in global open innovation challenges, build projects in 48 hours, and win prizes.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SAMPLE_COMPETITIONS.map(c => (
          <CompetitionCard key={c.id} item={c} />
        ))}
      </section>
    </main>
    <PublicFooter />
    <PublicAIAssistant />
  </div>
);

export const AwardsPage: React.FC = () => (
  <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
    <PublicHeader />
    <main id="main-content" className="flex-1 pt-[65px] pb-16">
      <section className="py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white">UpToSkills Annual Awards</h1>
          <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
            Recognizing excellence across student innovators, campus ambassador leaders, and top recruiters.
          </p>
        </div>
      </section>
    </main>
    <PublicFooter />
    <PublicAIAssistant />
  </div>
);

export const ThrillPage: React.FC = () => (
  <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
    <PublicHeader />
    <main id="main-content" className="flex-1 pt-[65px] pb-16">
      <section className="py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white">Thrill — Hackathon Hosting Engine</h1>
          <p className="mt-4 text-gray-300 max-w-2xl mx-auto text-sm md:text-base">
            Host your company or college hackathon with automated submissions, team matching, and rubric grading.
          </p>
        </div>
      </section>
    </main>
    <PublicFooter />
    <PublicAIAssistant />
  </div>
);
