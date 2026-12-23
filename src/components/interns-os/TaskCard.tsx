import React from 'react';
import { Calendar, CheckCircle2, Clock, UploadCloud, AlertCircle } from 'lucide-react';
import { InternTask } from '../../types';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

export interface TaskCardProps {
  task: InternTask;
  onSubmitProof: (task: InternTask) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onSubmitProof }) => {
  const statusConfig = {
    'Completed': { variant: 'green' as const, icon: CheckCircle2 },
    'In Progress': { variant: 'blue' as const, icon: Clock },
    'Pending': { variant: 'gray' as const, icon: Clock },
    'Under Review': { variant: 'purple' as const, icon: AlertCircle },
    'Revision Requested': { variant: 'orange' as const, icon: AlertCircle },
  };

  const currentStatus = statusConfig[task.status] || statusConfig['Pending'];
  const StatusIcon = currentStatus.icon;

  return (
    <Card className="flex flex-col justify-between h-full group hover:border-orange-500/40">
      <div>
        <div className="flex items-center justify-between mb-3">
          <Badge variant={currentStatus.variant}>
            <span className="flex items-center gap-1">
              <StatusIcon className="w-3 h-3" />
              <span>{task.status}</span>
            </span>
          </Badge>
          <span className="text-xs font-bold text-orange-400 bg-orange-950/40 px-2.5 py-0.5 rounded-full border border-orange-800/40">
            +{task.xp} XP
          </span>
        </div>

        <h3 className="text-base font-bold text-white group-hover:text-orange-400 transition-colors">
          {task.title}
        </h3>
        <p className="text-xs text-gray-400 mt-0.5">{task.category}</p>

        <p className="text-xs text-gray-300 mt-3 line-clamp-3 leading-relaxed">
          {task.description}
        </p>

        {task.feedback && (
          <div className="mt-3 p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-xs text-emerald-300">
            <span className="font-bold">Mentor Feedback:</span> {task.feedback}
          </div>
        )}
      </div>

      <div className="mt-5 pt-3 border-t border-gray-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Calendar className="w-3.5 h-3.5 text-gray-500" />
          <span>Due: {task.deadline}</span>
        </div>

        {task.status === 'Completed' ? (
          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" />
            <span>Graded ({task.score}/100)</span>
          </span>
        ) : (
          <Button
            variant={task.status === 'Under Review' ? 'dark' : 'primary-orange'}
            size="sm"
            onClick={() => onSubmitProof(task)}
            leftIcon={<UploadCloud className="w-3.5 h-3.5" />}
          >
            {task.status === 'Under Review' ? 'Update Proof' : 'Submit Proof'}
          </Button>
        )}
      </div>
    </Card>
  );
};
