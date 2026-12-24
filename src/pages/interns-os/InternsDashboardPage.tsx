import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  BriefcaseBusiness,
  CalendarDays,
  CheckSquare,
  ExternalLink,
  MessageSquare,
  Newspaper,
  Star,
  Video
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { OfficialResourcesSection } from '../../components/common/OfficialResourcesSection';
import { TaskCard } from '../../components/interns-os/TaskCard';
import { ProofSubmissionModal } from '../../components/interns-os/ProofSubmissionModal';
import { SAMPLE_LEAGUES } from '../../data/mockData';
import { InternTask } from '../../types';
import { db } from '../../services/databaseService';
import { authSessionService } from '../../services/authSessionService';
import { apiClient } from '../../services/apiClient';
import { summarizeTaskRatings } from '../../services/internsOSDashboardMetrics';

const loadUserTasks = (): InternTask[] => {
  const session = authSessionService.getSession();
  if (!session.internId) return [];
  return db.getTasksByIntern(session.internId).map(task => ({
    id: task.id,
    title: task.title,
    description: task.description,
    category: task.domain,
    deadline: task.deadline,
    status: task.status === 'approved' ? 'Completed' : task.status === 'submitted' ? 'Under Review' : task.status === 'in_progress' ? 'In Progress' : 'Pending',
    xp: 0,
    proofUrl: task.proofUrl,
    proofNotes: task.proofNotes,
    submittedAt: task.submittedAt,
    feedback: task.feedback,
    score: task.rating
  }));
};

const getGreeting = (hour: number): string => {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export const InternsDashboardPage: React.FC = () => {
  const session = useMemo(() => authSessionService.getSession(), []);
  const [tasks, setTasks] = useState<InternTask[]>(loadUserTasks);
  const [selectedTask, setSelectedTask] = useState<InternTask | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let current = true;
    apiClient.getTasksForCurrentUser().then(userTasks => {
      if (!current) return;
      userTasks.forEach(task => db.assignTask(task));
      setTasks(loadUserTasks());
    }).catch(() => {
      // Keep the account-scoped local tasks visible if the API is unavailable.
    });
    return () => { current = false; };
  }, []);

  const activeTasks = useMemo(
    () => tasks.filter(task => task.status === 'In Progress' || task.status === 'Pending'),
    [tasks]
  );
  const ratingSummary = useMemo(() => summarizeTaskRatings(tasks), [tasks]);
  const currentDate = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
  const greeting = getGreeting(new Date().getHours());
  const leagues = SAMPLE_LEAGUES.slice(0, 4);
  const latestFeedback = tasks.find(task => task.feedback?.trim());

  const handleSubmitProof = async (taskId: string, proofUrl: string, notes: string) => {
    const result = await apiClient.submitTaskProofForCurrentUser(taskId, proofUrl, notes);
    if (result.success) setTasks(loadUserTasks());
    return { success: result.success, error: result.error };
  };

  const quickActions = [
    { label: 'My tasks', detail: 'Review assigned work', to: '/interns-os/tasks', icon: CheckSquare, color: 'text-blue-300' },
    { label: 'Meetings', detail: 'Open team meetings', to: '/interns-os/meetings', icon: Video, color: 'text-teal-300' },
    { label: 'My requests', detail: 'Leave and support requests', to: '/interns-os/requests', icon: MessageSquare, color: 'text-orange-300' },
    { label: 'AI Assistant', detail: 'Ask about intern workflows', to: '/interns-os/assistant', icon: Bot, color: 'text-purple-300' }
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="rounded-md border border-[#30343a] bg-[#090909] p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-400">
            <Award className="w-3.5 h-3.5" /> SKILL LEAGUES
          </span>
          <span className="max-w-full truncate rounded border border-[#34383e] bg-[#111111] px-3 py-2 text-xs text-gray-300">
            Domain: Skill tracks for learning and practice
          </span>
          <Link to="/leagues/how-it-works" className="ml-auto inline-flex items-center gap-2 rounded border border-[#34383e] bg-[#1a1a1a] px-3 py-2 text-xs text-gray-200 hover:border-teal-400/50">
            <BookOpen className="w-3.5 h-3.5 text-amber-300" /> How it works
          </Link>
          <Link to="/leagues" className="inline-flex items-center gap-2 rounded border border-[#34383e] bg-[#1a1a1a] px-3 py-2 text-xs text-gray-200 hover:border-teal-400/50">
            <ExternalLink className="w-3.5 h-3.5 text-teal-300" /> All {SAMPLE_LEAGUES.length} tracks
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {leagues.map((league, index) => (
            <article key={league.id} className="flex min-w-0 flex-col rounded border border-[#30343a] bg-[#0b0b0b] p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded border border-[#383838] bg-[#181818] px-1.5 py-1 text-[10px] font-bold text-gray-300">TRACK #{index + 1}</span>
                <span className="rounded border border-emerald-700/50 bg-emerald-950/50 px-1.5 py-1 text-[10px] font-semibold text-emerald-300">{league.level}</span>
              </div>
              <h2 className="mt-2 truncate text-sm font-bold text-white" title={league.title}>{league.title}</h2>
              <p className="mt-1 line-clamp-1 text-xs text-blue-300">{league.skills?.slice(0, 2).join(' · ') || league.level}</p>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#252525] pt-2.5">
                <span className="text-[11px] text-gray-400">{league.missions} missions</span>
                <Link to="/leagues" className="inline-flex items-center gap-1 rounded bg-amber-400 px-3 py-2 text-xs font-bold text-black hover:bg-amber-300">
                  Explore <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Link to="/interns-os/news" className="flex min-w-0 items-center gap-2 rounded border border-[#30343a] bg-[#090909] px-3.5 py-2.5 text-xs hover:border-teal-400/40">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded bg-teal-950/70 px-2 py-1 font-bold text-teal-300"><Newspaper className="w-3 h-3" /> Tech News</span>
        <span className="truncate font-semibold text-white">Browse technology updates and community posts</span>
        <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-teal-300">Open feed <ArrowRight className="w-3 h-3" /></span>
      </Link>

      <section className="rounded-md border border-[#30343a] bg-[#090909] p-4 sm:p-5">
        <div className="inline-flex flex-wrap items-center gap-2 rounded border border-[#373737] bg-[#111111] px-3 py-1.5 text-xs">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="font-bold text-white">{greeting}</span>
          <span className="text-gray-500">•</span>
          <span className="font-semibold text-teal-300">Intern Dashboard</span>
          <span className="text-gray-500">•</span>
          <time className="text-gray-300">{currentDate}</time>
        </div>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Welcome, <span className="text-teal-300">{session.name}</span>
        </h1>
        <p className="mt-1 text-sm text-gray-300">Track your attendance, ratings, tasks, and important shortcuts from one place.</p>
      </section>

      <section id="impact" aria-label="Your intern metrics" className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
        <MetricCard icon={CalendarDays} tone="teal" value="—" label="Present this month" detail="Attendance records will appear here when available." />
        <MetricCard icon={Star} tone="amber" value={ratingSummary.average === null ? '—' : ratingSummary.average.toFixed(1)} label="My average rating" detail={ratingSummary.total ? `Out of 10 · ${ratingSummary.total} rated task${ratingSummary.total === 1 ? '' : 's'}` : 'No mentor ratings recorded yet.'} />
        <MetricCard icon={Award} tone="blue" value={String(ratingSummary.total)} label="Total ratings" detail="Based on ratings recorded on your tasks." />
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-md border border-[#30343a] bg-[#090909] p-4">
          <div className="flex items-center justify-between border-b border-[#252525] pb-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-white"><CalendarDays className="w-4 h-4 text-teal-300" /> This month's attendance</h2>
              <p className="mt-1 text-xs text-gray-400">Attendance records for the current month.</p>
            </div>
            <Link to="/interns-os/attendance" className="text-xs font-semibold text-teal-300 hover:underline">View all</Link>
          </div>
          <div className="mt-3 rounded border border-[#252525] bg-[#101010] p-4 text-sm text-gray-400">
            No attendance records are available for your account yet.
          </div>
        </div>

        <div className="rounded-md border border-[#30343a] bg-[#090909] p-4">
          <div className="border-b border-[#252525] pb-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-white"><BriefcaseBusiness className="w-4 h-4 text-teal-300" /> Quick actions</h2>
            <p className="mt-1 text-xs text-gray-400">Quickly access your daily Interns OS tools.</p>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {quickActions.map(action => {
              const Icon = action.icon;
              return (
                <Link key={action.to} to={action.to} className="flex items-center gap-3 rounded border border-[#2e2e2e] bg-[#101010] p-3 hover:border-teal-400/50">
                  <Icon className={`w-4 h-4 shrink-0 ${action.color}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-white">{action.label}</span>
                    <span className="block truncate text-[10px] text-gray-400">{action.detail}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 text-gray-500" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(260px,1fr)]">
        <div className="rounded-md border border-[#30343a] bg-[#090909] p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-white"><CheckSquare className="w-4 h-4 text-amber-300" /> Priority tasks</h2>
            <Link to="/interns-os/tasks" className="text-xs text-teal-300 hover:underline">All tasks ({tasks.length})</Link>
          </div>
          {activeTasks.length ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {activeTasks.slice(0, 2).map(task => (
                <TaskCard key={task.id} task={task} onSubmitProof={selected => { setSelectedTask(selected); setModalOpen(true); }} />
              ))}
            </div>
          ) : (
            <p className="rounded border border-[#252525] bg-[#101010] p-4 text-sm text-gray-400">No active tasks are assigned to your account.</p>
          )}
        </div>

        <div className="rounded-md border border-[#30343a] bg-[#090909] p-4">
          <div className="flex items-center justify-between border-b border-[#252525] pb-3">
            <h2 className="text-base font-bold text-white">Latest feedback</h2>
            <Link to="/interns-os/ratings" className="text-xs text-teal-300 hover:underline">My ratings</Link>
          </div>
          {latestFeedback ? (
            <div className="mt-3 rounded border border-[#252525] bg-[#101010] p-3">
              <p className="text-xs leading-relaxed text-gray-300">“{latestFeedback.feedback}”</p>
              <p className="mt-2 text-[11px] text-gray-500">{latestFeedback.title}</p>
            </div>
          ) : (
            <p className="mt-3 rounded border border-[#252525] bg-[#101010] p-3 text-sm text-gray-400">Mentor feedback will appear here when it is recorded on your tasks.</p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/interns-os/meetings" className="text-xs text-gray-300 hover:text-white">Meetings</Link>
            <span className="text-gray-600">·</span>
            <Link to="/interns-os/knowledge" className="text-xs text-gray-300 hover:text-white">Knowledge Base</Link>
            <span className="text-gray-600">·</span>
            <Link to="/interns-os/certificates" className="text-xs text-gray-300 hover:text-white">My Certificates</Link>
          </div>
        </div>
      </section>

      <OfficialResourcesSection variant="interns" />

      <ProofSubmissionModal task={selectedTask} isOpen={modalOpen} onClose={() => setModalOpen(false)} onSubmit={handleSubmitProof} />
    </div>
  );
};

interface MetricCardProps {
  icon: React.ComponentType<{ className?: string }>;
  tone: 'teal' | 'amber' | 'blue';
  value: string;
  label: string;
  detail: string;
}

const metricToneStyles = {
  teal: 'border-l-teal-400 text-teal-300',
  amber: 'border-l-amber-400 text-amber-300',
  blue: 'border-l-blue-400 text-blue-300'
} as const;

const MetricCard: React.FC<MetricCardProps> = ({ icon: Icon, tone, value, label, detail }) => (
  <Card className={`flex min-h-24 items-start justify-between gap-4 rounded-md border border-[#30343a] border-l-4 bg-[#090909] p-3.5 ${metricToneStyles[tone].split(' ')[0]}`}>
    <div className="min-w-0">
      <div className="text-2xl font-extrabold leading-none text-white">{value}</div>
      <div className={`mt-1 text-xs font-semibold ${metricToneStyles[tone].split(' ')[1]}`}>{label}</div>
      <p className="mt-1 text-[10px] leading-relaxed text-gray-400">{detail}</p>
    </div>
    <div className={`rounded border border-[#30343a] bg-[#111111] p-2 ${metricToneStyles[tone].split(' ')[1]}`}><Icon className="h-4 w-4" /></div>
  </Card>
);
