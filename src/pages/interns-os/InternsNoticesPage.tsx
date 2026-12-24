import React from 'react';
import { Bell } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { SYNTHETIC_NOTICES } from '../../data/mockData';

export const InternsNoticesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Bell className="w-6 h-6 text-orange-400" />
          <span>Announcements & Cohort Notices</span>
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          Official communications, policy updates, and town hall schedules from management.
        </p>
      </div>

      <div className="space-y-4">
        {SYNTHETIC_NOTICES.map(notice => (
          <Card key={notice.id} className="p-6 space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant={notice.category === 'Urgent' ? 'orange' : notice.category === 'Event' ? 'purple' : 'blue'}>
                {notice.category}
              </Badge>
              <span className="text-xs text-gray-400 font-mono">{notice.date}</span>
            </div>

            <h3 className="text-lg font-bold text-white">{notice.title}</h3>
            <p className="text-xs md:text-sm text-gray-300 leading-relaxed">{notice.content}</p>

            <div className="pt-3 border-t border-gray-800 text-[11px] text-gray-400 flex items-center justify-between">
              <span>Author: <strong className="text-gray-300">{notice.author}</strong></span>
              <span className="text-emerald-400 font-semibold">Verified Notice</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
