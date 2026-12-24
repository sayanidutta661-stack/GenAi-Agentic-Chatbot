import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Video, MessageSquare } from 'lucide-react';
import { Card } from '../../components/common/Card';

export const InternsTeamPage: React.FC = () => {
  const members = [
    { name: 'Kavita Menon', role: 'Team Lead (TL)', track: 'Data & Backend', email: 'kavita.tl@uptoskills.com', status: 'Online' },
    { name: 'Arjun Das', role: 'Senior TL', track: 'Cloud Architecture', email: 'arjun.srtl@uptoskills.com', status: 'In Meeting' },
    { name: 'Rohan Gupta', role: 'Cohort Captain', track: 'Analytics', email: 'rohan.captain@uptoskills.com', status: 'Online' },
    { name: 'Dev Intern', role: 'Intern (You)', track: 'Data Engineering', email: 'intern.synthetic@uptoskills.com', status: 'Online' },
    { name: 'Meera Nair', role: 'Intern', track: 'Data Engineering', email: 'meera.intern@uptoskills.com', status: 'Online' },
    { name: 'Siddharth Rao', role: 'Intern', track: 'Data Science', email: 'siddharth.intern@uptoskills.com', status: 'Away' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-400" />
            <span>Cohort Team & Standup Roster</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Data Engineering Sprint · Daily standup link: meet.google.com/upto-standup-de
          </p>
        </div>

        <Link
          to="/interns-os/meetings"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white text-xs font-medium px-3 py-1.5 shadow-md shadow-blue-900/30 border border-blue-500/30"
        >
          <Video className="w-4 h-4" />
          <span>Join Daily Standup</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {members.map((m, i) => (
          <Card key={i} className="p-5 flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-white">{m.name}</h4>
                <span className={`w-2 h-2 rounded-full ${m.status === 'Online' ? 'bg-emerald-400' : 'bg-gray-500'}`}></span>
              </div>
              <div className="text-xs text-orange-400 font-semibold">{m.role}</div>
              <div className="text-[11px] text-gray-400">{m.track}</div>
              <div className="text-[11px] text-gray-500 pt-1">{m.email}</div>
            </div>
            <div className="flex gap-1.5 text-gray-400">
              <Link to="/interns-os/discussions" className="p-2 rounded-lg bg-gray-800 hover:text-white" title={`Message ${m.name}`} aria-label={`Message ${m.name}`}>
                <MessageSquare className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
