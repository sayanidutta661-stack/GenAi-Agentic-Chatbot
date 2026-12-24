import React, { useState } from 'react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Calendar,
  MapPin,
  Building,
  Users,
  Search,
  CheckCircle,
  Briefcase,
  Award,
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface JobFair {
  id: string;
  title: string;
  organizer: string;
  date: string;
  time: string;
  location: string;
  mode: 'Virtual' | 'In-Person' | 'Hybrid';
  category: 'Technical' | 'Non-Technical' | 'All';
  openings: number;
  companiesCount: number;
  featuredCompanies: string[];
  description: string;
  eligibility: string;
}

const SAMPLE_JOB_FAIRS: JobFair[] = [
  {
    id: 'jf-01',
    title: 'PODAR Internship cum Job Fest 2.0',
    organizer: 'Podar Education Trust & UptoSkills',
    date: 'Dec 15, 2026',
    time: '10:00 AM - 5:00 PM IST',
    location: 'Hybrid (Mumbai Campus & Online)',
    mode: 'Hybrid',
    category: 'Technical',
    openings: 250,
    companiesCount: 45,
    featuredCompanies: ['Amazon', 'KLA', 'Adecco', 'Infosys', 'TCS'],
    description: 'Premier mega recruitment drive for final year graduates, postgraduates, and fresh engineering talent across India. On-the-spot interviews and offer letters.',
    eligibility: 'B.Tech / BCA / MCA / B.Sc (2024-2026 Batches)'
  },
  {
    id: 'jf-02',
    title: 'National Virtual Tech Career Expo 2026',
    organizer: 'UptoSkills Partner Network',
    date: 'Dec 22, 2026',
    time: '11:00 AM - 6:00 PM IST',
    location: '100% Virtual (UptoSkills Portal)',
    mode: 'Virtual',
    category: 'Technical',
    openings: 400,
    companiesCount: 60,
    featuredCompanies: ['Google Cloud Partner', 'Microsoft IDC Partners', 'Wipro', 'Cognizant'],
    description: 'Connect live with leading tech giants, scale-ups, and AI startups from the comfort of your home. Video screening booths and resume clinic included.',
    eligibility: 'All Engineering & Tech Students'
  },
  {
    id: 'jf-03',
    title: 'Business & Management Hiring Summit',
    organizer: 'UptoSkills Corporate Alliance',
    date: 'Jan 05, 2027',
    time: '9:30 AM - 4:30 PM IST',
    location: 'Virtual Event Room',
    mode: 'Virtual',
    category: 'Non-Technical',
    openings: 180,
    companiesCount: 30,
    featuredCompanies: ['Savr+', 'Reliance Retail', 'HDFC Bank Partners', 'Deloitte Digital'],
    description: 'Dedicated recruitment fair for Marketing, Business Development, Operations, HR, and Financial Analyst roles.',
    eligibility: 'BBA / MBA / B.Com / All Graduates'
  },
  {
    id: 'jf-04',
    title: 'Pan-India Startupthon Talent Drive',
    organizer: 'Startupthon 2.0 Ecosystem',
    date: 'Jan 18, 2027',
    time: '10:00 AM - 6:00 PM IST',
    location: 'Bengaluru Innovation Hub & Virtual',
    mode: 'Hybrid',
    category: 'All',
    openings: 320,
    companiesCount: 50,
    featuredCompanies: ['Zomato Fleet', 'Swiggy Instamart Partners', 'CRED Ecosystem', 'Zerodha FinTech'],
    description: 'Direct entry into fast-moving early-stage and Series A/B funded ventures looking for agile engineers, designers, and growth hackers.',
    eligibility: 'Open to All Passionate Learners'
  }
];

export const JobFairsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<string>('All');
  const [selectedFair, setSelectedFair] = useState<JobFair | null>(null);
  const [registeredFairs, setRegisteredFairs] = useState<string[]>([]);
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formCollege, setFormCollege] = useState('');

  const filteredFairs = SAMPLE_JOB_FAIRS.filter(fair => {
    const matchesSearch =
      fair.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fair.organizer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fair.featuredCompanies.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesMode = filterMode === 'All' || fair.mode === filterMode || fair.category === filterMode;
    return matchesSearch && matchesMode;
  });

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFair) return;
    setRegisteredFairs(prev => [...prev, selectedFair.id]);
    setRegisterSuccess(true);
    setTimeout(() => {
      setRegisterSuccess(false);
      setSelectedFair(null);
      setFormName('');
      setFormEmail('');
      setFormCollege('');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-[65px] pb-20">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-blue-950/40 via-slate-900 to-slate-950 border-b border-slate-800/80 py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Verified Hiring Events
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-6">
              Discover <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">Job Fairs</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed mb-10">
              Connect with top employers and explore career opportunities. On-the-spot interviews, direct recruiter networking, and transparent offers.
            </p>

            {/* Search & Filter Bar */}
            <div className="max-w-3xl mx-auto bg-slate-900/90 backdrop-blur-md p-3 rounded-2xl border border-slate-700/80 shadow-2xl flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative flex items-center">
                <Search className="w-5 h-5 text-slate-400 absolute left-4" />
                <input
                  type="text"
                  placeholder="Search by fair name, company or role..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-800/80 rounded-xl text-white placeholder-slate-400 border border-slate-700 focus:outline-none focus:border-blue-500 transition-colors text-sm"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0">
                {['All', 'Virtual', 'Hybrid', 'Technical'].map(opt => (
                  <button
                    key={opt}
                    onClick={() => setFilterMode(opt)}
                    className={`px-4 py-3 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                      filterMode === opt
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Fairs List Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white">Upcoming Job Fairs</h2>
              <p className="text-sm text-slate-400 mt-1">
                Showing {filteredFairs.length} hiring drives available for registration
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredFairs.map(fair => {
              const isRegistered = registeredFairs.includes(fair.id);
              return (
                <Card
                  key={fair.id}
                  className="p-6 bg-slate-900/90 border border-slate-800 hover:border-blue-500/50 transition-all rounded-2xl flex flex-col justify-between group shadow-lg"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="primary" className="text-xs">
                            {fair.mode}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {fair.category}
                          </Badge>
                        </div>
                        <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
                          {fair.title}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                          <Building className="w-3.5 h-3.5 text-slate-500" />
                          {fair.organizer}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-xl font-extrabold text-blue-400">{fair.openings}+</span>
                        <span className="block text-[11px] text-slate-400">Openings</span>
                      </div>
                    </div>

                    <p className="text-sm text-slate-300 line-clamp-2 mb-4 leading-relaxed">
                      {fair.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 py-3 border-y border-slate-800/80 mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-400 shrink-0" />
                        <span>{fair.date} ({fair.time})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-purple-400 shrink-0" />
                        <span className="truncate">{fair.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{fair.companiesCount}+ Companies</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="truncate">{fair.eligibility}</span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <span className="text-xs font-semibold text-slate-400 block mb-2">Featured Recruiters:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {fair.featuredCompanies.map(c => (
                          <span
                            key={c}
                            className="text-xs px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700/60"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center gap-3">
                    <Button
                      variant={isRegistered ? 'secondary' : 'primary'}
                      className="w-full flex items-center justify-center gap-2"
                      onClick={() => setSelectedFair(fair)}
                      disabled={isRegistered}
                    >
                      {isRegistered ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-emerald-400" />
                          Registration Confirmed
                        </>
                      ) : (
                        <>
                          Register Free Pass
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Success Stories Section */}
        <section className="bg-slate-900/40 border-y border-slate-800/80 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white">Success Stories</h2>
              <p className="text-slate-400 text-sm mt-2">
                Real students who cracked top company offers through UptoSkills job fairs
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  name: 'Priya Sharma',
                  role: 'Associate Software Engineer',
                  company: 'Infosys',
                  college: 'Mumbai University',
                  quote: 'Attended the Podar job fest virtually. Got interviewed in the morning and received my offer letter by 6 PM. The mock interview preparation on UptoSkills helped immensely!'
                },
                {
                  name: 'Rahul Verma',
                  role: 'Data Analyst Trainee',
                  company: 'Adecco India',
                  college: 'Delhi Technological University',
                  quote: 'Direct entry without recruiter spam. Verified jobs with transparent salary brackets. Secured a 4.8 LPA offer during the National Tech Career Expo.'
                },
                {
                  name: 'Anjali Patel',
                  role: 'Cloud Operations Intern',
                  company: 'Microsoft IDC Partner',
                  college: 'Pune Institute of Computer Technology',
                  quote: 'The skill badges I earned in UptoSkills Leagues were directly highlighted on my job fair profile. The recruiter specifically mentioned seeing my XP ranking!'
                }
              ].map((story, i) => (
                <Card key={i} className="p-6 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between">
                  <p className="text-sm text-slate-300 italic mb-6 leading-relaxed">
                    "{story.quote}"
                  </p>
                  <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center font-bold text-white text-sm">
                      {story.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{story.name}</h4>
                      <p className="text-xs text-blue-400">{story.role} @ {story.company}</p>
                      <p className="text-[11px] text-slate-500">{story.college}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Why Attend Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white">Why Attend Job Fairs?</h2>
            <p className="text-slate-400 text-sm mt-2">
              Accelerate your placement journey with structured, verifiable hiring events
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Users,
                title: 'Meet Recruiters Directly',
                desc: 'Skip generic email blackholes and pitch your credentials directly to hiring decision-makers.'
              },
              {
                icon: Briefcase,
                title: 'Multiple Opportunities',
                desc: 'Interview with 40+ participating companies in one single day across technical and product domains.'
              },
              {
                icon: Award,
                title: 'Instant Screening',
                desc: 'Get evaluated on your actual problem-solving and projects rather than keyword filtering.'
              },
              {
                icon: Sparkles,
                title: 'Verified Offers',
                desc: 'Every drive is monitored for transparent CTCs, formal stipend structures, and verified offer letters.'
              }
            ].map((f, i) => (
              <Card key={i} className="p-6 bg-slate-900/60 border border-slate-800/80 rounded-2xl text-center">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto mb-4 border border-blue-500/20">
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
              </Card>
            ))}
          </div>
        </section>
      </main>

      {/* Registration Modal */}
      {selectedFair && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedFair(null)}
          title={`Register for ${selectedFair.title}`}
        >
          {registerSuccess ? (
            <div className="text-center py-8">
              <CheckCircle className="w-14 h-14 text-emerald-400 mx-auto mb-4 animate-bounce" />
              <h3 className="text-xl font-bold text-white mb-2">Registration Confirmed!</h3>
              <p className="text-sm text-slate-300">
                Your free entry pass and virtual interview room link have been generated.
              </p>
              <div className="mt-4 p-3 bg-slate-800 rounded-lg text-xs font-mono text-emerald-400 border border-slate-700">
                Pass ID: UPT-JF-{(Math.random() * 900000 + 100000).toFixed(0)}
              </div>
            </div>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="p-3 bg-blue-950/40 rounded-xl border border-blue-800/40 text-xs text-blue-300 mb-4">
                <strong>Event Details:</strong> {selectedFair.date} • {selectedFair.mode} • {selectedFair.openings}+ Openings
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. rahul@example.com"
                  value={formEmail}
                  onChange={e => setFormEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">College / Institution</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Delhi Technological University"
                  value={formCollege}
                  onChange={e => setFormCollege(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
                <Button variant="secondary" onClick={() => setSelectedFair(null)} type="button">
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Confirm Free Pass
                </Button>
              </div>
            </form>
          )}
        </Modal>
      )}

      <PublicFooter />
    </div>
  );
};
