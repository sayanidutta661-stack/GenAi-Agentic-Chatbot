import React from 'react';
import { Star } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { db } from '../../services/databaseService';
import { authSessionService } from '../../services/authSessionService';

export const InternsRatingsPage: React.FC = () => {
  const session = authSessionService.getSession();
  const ratings = session.internId ? db.getTasksByIntern(session.internId).filter(task => typeof task.rating === 'number') : [];
  const aggregateScore = ratings.length
    ? (ratings.reduce((total, task) => total + (task.rating ?? 0), 0) / ratings.length).toFixed(2)
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Star className="w-6 h-6 text-purple-400" aria-hidden="true" />
          <span>Mentor Evaluations & Performance Scoring</span>
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Scored weekly across 4 core engineering criteria. A score of 7.5+ is required for certificate qualification.
        </p>
      </div>

      {/* Aggregate Score Card */}
      <Card className="p-6 md:p-8 bg-gradient-to-r from-purple-950/40 via-gray-900 to-[#1f2937] border-purple-800/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="text-xs uppercase font-bold text-purple-400 tracking-wider">
              Your Average Rating
            </div>
            <div className="text-3xl md:text-5xl font-black text-white flex items-baseline gap-2">
              <span>{aggregateScore ?? '—'}</span>
              <span className="text-sm md:text-base font-normal text-gray-400">/ 10.0</span>
            </div>
            <p className="text-xs text-emerald-400 font-semibold pt-1">
              {ratings.length ? `${ratings.length} task rating${ratings.length === 1 ? '' : 's'} recorded` : 'No ratings recorded for your account'}
            </p>
          </div>

          <div className="text-xs text-gray-300 max-w-sm bg-gray-900/60 p-4 rounded-xl border border-gray-800">
            <span className="font-bold text-white block mb-1">Mentor Summary:</span>
            {ratings.length ? 'Feedback below is taken from your rated tasks.' : 'Mentor feedback will appear here when it is added to your tasks.'}
          </div>
        </div>
      </Card>

      {/* Rubric Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {ratings.map(task => (
          <Card key={task.id} className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white">{task.title}</h4>
              <span className="text-sm font-extrabold text-purple-400 bg-purple-950/60 px-2.5 py-0.5 rounded border border-purple-800/50">
                {task.rating} / 10
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-500 to-blue-500 h-full"
                style={{ width: `${Math.min(100, ((task.rating ?? 0) / 10) * 100)}%` }}
              ></div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">{task.feedback || 'No written feedback was provided.'}</p>
          </Card>
        ))}
        {!ratings.length && <Card className="md:col-span-2 p-8 text-center text-sm text-gray-400">No mentor evaluations have been recorded for your account.</Card>}
      </div>
    </div>
  );
};
