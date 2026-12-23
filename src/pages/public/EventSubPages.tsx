import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Calendar,
  Users,
  Trophy,
  Shield,
  MessageSquare,
  ThumbsUp,
  Share2,
  CheckCircle,
  Clock
} from 'lucide-react';

/* -------------------------------------------------------------
   1. EVENT COMMUNITIES (/events/community)
------------------------------------------------------------- */
export const EventCommunityPage: React.FC = () => {
  const [selectedEvent, setSelectedEvent] = useState('Hack For Green Bharat');
  const [likes, setLikes] = useState<Record<string, number>>({ 'ec-1': 12, 'ec-2': 19, 'ec-3': 7 });

  const ACTIVE_EVENTS = [
    { name: 'Hack For Green Bharat', members: '1,420 members', status: 'Live Now' },
    { name: 'Startupthon 2.0', members: '3,890 members', status: 'Ongoing' },
    { name: 'HACKNOVATE 7.0', members: '850 members', status: 'Upcoming' },
    { name: 'PODAR HACKFEST', members: '2,100 members', status: 'Registration Open' },
    { name: 'Web Clash Code', members: '640 members', status: 'Weekly' },
    { name: 'TechStasy 2.0', members: '1,120 members', status: 'Active' },
    { name: 'UptoHacks 2026', members: '4,500 members', status: 'National' }
  ];

  const DISCUSSIONS = [
    {
      id: 'ec-1',
      author: 'Vikram Seth',
      role: 'Full Stack Dev',
      event: 'Hack For Green Bharat',
      title: 'Looking for a React + Tailwind teammate for the Solar Grid track!',
      content: 'We already have the backend API deployed on Cloud Run with IoT sensors simulator. Need someone to help polish the dashboard UI before submission deadline.',
      time: '3 hours ago'
    },
    {
      id: 'ec-2',
      author: 'Ananya Deshmukh',
      role: 'AI Researcher',
      event: 'Startupthon 2.0',
      title: 'Mentor AMA session with angel investors announced for tomorrow 6 PM IST',
      content: 'Make sure to prepare your 3-minute deck and traction metrics. The top 5 teams will get immediate incubator term sheet reviews!',
      time: '6 hours ago'
    },
    {
      id: 'ec-3',
      author: 'Rohit Bal',
      role: 'Security Engineer',
      event: 'HACKNOVATE 7.0',
      title: 'CTF Challenge 2 hint: Inspect the JWT signing header carefully',
      content: 'Great challenge by the organizers. Remember to check algorithmic confusion vulnerabilities on the authentication endpoint.',
      time: '1 day ago'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 w-full">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4">
            Event <span className="text-blue-400">Communities</span>
          </h1>
          <p className="text-sm md:text-base text-slate-300">
            Join discussions, share insights, find teammates, and connect with fellow participants across India's largest hackathons.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar: Active Event Rooms */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Most Active Events</h2>
            {ACTIVE_EVENTS.map(evt => (
              <button
                key={evt.name}
                onClick={() => setSelectedEvent(evt.name)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                  selectedEvent === evt.name
                    ? 'bg-blue-600/20 border-blue-500 text-white shadow-md'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-xs font-bold truncate">{evt.name}</h3>
                  <Badge variant="success" className="text-[9px] py-0 px-1.5">{evt.status}</Badge>
                </div>
                <p className="text-[11px] text-slate-400">{evt.members}</p>
              </button>
            ))}
          </div>

          {/* Main Feed */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Discussions in #{selectedEvent}</h3>
              <Button variant="primary" className="text-xs py-1.5">
                + Post to Room
              </Button>
            </div>

            {DISCUSSIONS.map(d => (
              <Card key={d.id} className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-600/20 text-blue-400 font-bold text-xs flex items-center justify-center border border-blue-500/20">
                      {d.author.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{d.author}</h4>
                      <p className="text-[10px] text-slate-400">{d.role} • {d.time}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">{d.event}</Badge>
                </div>

                <h3 className="text-sm font-bold text-white mb-2">{d.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">{d.content}</p>

                <div className="flex items-center gap-6 pt-3 border-t border-slate-800 text-xs text-slate-400">
                  <button
                    onClick={() => setLikes(p => ({ ...p, [d.id]: (p[d.id] || 0) + 1 }))}
                    className="flex items-center gap-1.5 hover:text-blue-400 transition-colors"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{likes[d.id] || 0} Upvotes</span>
                  </button>
                  <div className="flex items-center gap-1.5 hover:text-blue-400 cursor-pointer">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Reply</span>
                  </div>
                  <div className="flex items-center gap-1.5 hover:text-blue-400 cursor-pointer">
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

/* -------------------------------------------------------------
   2. DYNAMIC EVENT DETAIL PAGE (/events/:id)
------------------------------------------------------------- */
export const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [modalOpen, setModalOpen] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [leadName, setLeadName] = useState('');

  const eventTitle = id
    ? id.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
    : 'HackFest';

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-10 w-full">
        <div className="mb-4">
          <Link to="/events" className="text-xs text-blue-400 hover:text-blue-300">
            ← Back to All Events
          </Link>
        </div>

        {/* Hero Header */}
        <div className="p-8 bg-gradient-to-r from-blue-950/60 via-slate-900 to-indigo-950/50 border border-slate-800 rounded-2xl mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="primary" className="text-xs">Online</Badge>
              <Badge variant="success" className="text-xs">Team: 1-3</Badge>
              <Badge variant="warning" className="text-xs">₹50,000 Prize Pool</Badge>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-2">{eventTitle}</h1>
            <p className="text-xs md:text-sm text-slate-300">by uptoskills • 48-Hour Open Innovation Hackathon</p>
          </div>
          <Button
            variant="primary"
            onClick={() => setModalOpen(true)}
            className="py-3 px-6 text-sm shrink-0"
          >
            {registered ? 'Registered ✓' : 'Register Your Team'}
          </Button>
        </div>

        {/* Competition Content & Challenges */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <section>
              <h2 className="text-xl font-bold text-white mb-3">About the Competition</h2>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                HackFest is an intensive problem-solving hackathon focused on building resilient web systems, AI security filters, and cloud architectures. Teams collaborate virtually to build functional prototypes evaluated by industry technical architects.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4">Competition Tracks & Challenges</h2>
              <div className="space-y-4">
                {[
                  { title: 'Challenge 1: Web Application Security Challenge', desc: 'Identify and patch CSRF, SSRF, and SQL injection flaws in a simulated ecommerce backend.' },
                  { title: 'Challenge 2: Capture the Flag (CTF)', desc: 'Solve reverse-engineering and cryptography puzzles to extract hidden flags across multi-tier networks.' },
                  { title: 'Challenge 3: Incident Response & Threat Analysis', desc: 'Inspect live server logs and memory dumps to trace root cause intrusion vectors.' },
                  { title: 'Challenge 4: AI-Powered Threat Detection', desc: 'Train lightweight transformer or classification models to detect phishing and bot activity.' },
                  { title: 'Challenge 5: Cloud Security & Misconfiguration Hunt', desc: 'Audit AWS/GCP Terraform infrastructure code for open S3 buckets and excessive IAM roles.' }
                ].map((c, i) => (
                  <Card key={i} className="p-5 bg-slate-900 border border-slate-800 rounded-xl">
                    <h3 className="text-sm font-bold text-white mb-1.5 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-blue-400 shrink-0" />
                      {c.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{c.desc}</p>
                  </Card>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Key Details */}
          <div className="space-y-6">
            <Card className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
                Event Overview
              </h3>
              <div className="space-y-3 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>Timeline: Dec 20 - Dec 22, 2026</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>Duration: 48 Hours Non-stop</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Team Size: 1 to 3 Members</span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Grand Prize: ₹50,000 + Incubation</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Registration Modal */}
      {modalOpen && (
        <Modal isOpen={true} onClose={() => setModalOpen(false)} title={`Register Team for ${eventTitle}`}>
          {registered ? (
            <div className="text-center py-6">
              <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white mb-1">Registration Confirmed!</h3>
              <p className="text-xs text-slate-300">Team {teamName} has been enrolled in the hackathon portal.</p>
            </div>
          ) : (
            <form
              onSubmit={e => {
                e.preventDefault();
                setRegistered(true);
                setTimeout(() => setModalOpen(false), 1500);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Team Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ByteBusters"
                  value={teamName}
                  onChange={e => setTeamName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Team Leader Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priyanshu Roy"
                  value={leadName}
                  onChange={e => setLeadName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setModalOpen(false)} type="button">Cancel</Button>
                <Button variant="primary" type="submit">Submit Registration</Button>
              </div>
            </form>
          )}
        </Modal>
      )}

      <PublicFooter />
    </div>
  );
};
