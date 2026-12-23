import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, MapPin, Users, CheckCircle, ExternalLink } from 'lucide-react';
import { JobItem } from '../../types';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';

export interface JobCardProps {
  job: JobItem;
  onApply?: (job: JobItem) => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onApply }) => {
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName || !applicantEmail) return;
    setSubmitted(true);
    if (onApply) onApply(job);
  };

  return (
    <>
      <Card className="flex flex-col justify-between h-full group hover:border-blue-500/50">
        <div>
          {/* Top row: Type chip & Openings */}
          <div className="flex items-center justify-between mb-3">
            <Badge variant={job.type === 'Internship' ? 'orange' : 'blue'}>
              {job.type}
            </Badge>
            <span className="text-xs text-gray-400 flex items-center gap-1 font-medium">
              <Users className="w-3.5 h-3.5 text-gray-400" />
              <span>{job.openings} Openings</span>
            </span>
          </div>

          {/* Job Title & Company */}
          <Link to={`/jobdetail/${encodeURIComponent(job.id)}`} className="group-hover:text-blue-400 transition-colors">
            <h3 className="text-lg font-bold text-white line-clamp-1">{job.title}</h3>
          </Link>
          <div className="text-sm font-medium text-gray-300 mt-1 flex items-center gap-2">
            <Briefcase className="w-3.5 h-3.5 text-gray-400" />
            <span>{job.company}</span>
          </div>

          {/* Location */}
          <div className="text-xs text-gray-400 mt-2 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-gray-400" />
            <span>{job.location}</span>
          </div>

          {/* Skill tags */}
          <div className="flex flex-wrap gap-1.5 mt-4">
            {job.skills.slice(0, 3).map((skill, idx) => (
              <span key={idx} className="text-xs px-2 py-0.5 rounded-md bg-gray-800 text-gray-300 border border-gray-700">
                {skill}
              </span>
            ))}
            {job.skills.length > 3 && (
              <span className="text-xs px-1.5 py-0.5 rounded-md bg-gray-800 text-gray-400 font-semibold">
                +{job.skills.length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Footer: Salary & Action button */}
        <div className="mt-6 pt-4 border-t border-gray-800 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-gray-400 font-medium">Salary / Stipend</div>
            <div className="text-sm font-bold text-orange-400">{job.salary}</div>
          </div>
          <div className="flex items-center gap-2">
            <Link to={`/jobdetail/${encodeURIComponent(job.id)}`} className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800" title="View Details">
              <ExternalLink className="w-4 h-4" />
            </Link>
            <Button
              variant={job.type === 'Internship' ? 'primary-orange' : 'primary-blue'}
              size="sm"
              onClick={() => setApplyModalOpen(true)}
            >
              Apply
            </Button>
          </div>
        </div>
      </Card>

      {/* Apply Modal */}
      <Modal
        isOpen={applyModalOpen}
        onClose={() => {
          setApplyModalOpen(false);
          setSubmitted(false);
        }}
        title={`Apply for ${job.title}`}
      >
        {submitted ? (
          <div className="text-center py-6 space-y-3">
            <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
            <h4 className="text-lg font-bold text-white">Application Received!</h4>
            <p className="text-sm text-gray-300">
              Your prototype application for <strong className="text-white">{job.company}</strong> has been saved locally.
            </p>
            <Button variant="dark" size="sm" onClick={() => setApplyModalOpen(false)}>
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={handleApplySubmit} className="space-y-4">
            <div className="text-xs text-gray-400">
              Role: <span className="text-white font-medium">{job.title}</span> at <span className="text-white font-medium">{job.company}</span> ({job.location})
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Your Full Name</label>
              <input
                type="text"
                required
                placeholder="Enter full name"
                value={applicantName}
                onChange={e => setApplicantName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Email Address</label>
              <input
                type="email"
                required
                placeholder="name@college.edu"
                value={applicantEmail}
                onChange={e => setApplicantEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">GitHub / Portfolio URL</label>
              <input
                type="url"
                placeholder="https://github.com/username"
                className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="pt-2 flex justify-end gap-3">
              <Button type="button" variant="ghost" size="sm" onClick={() => setApplyModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary-blue" size="sm">
                Submit Application
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
};
