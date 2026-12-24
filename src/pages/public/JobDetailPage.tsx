import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  CheckCircle,
  ArrowLeft,
  Building
} from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { SAMPLE_JOBS } from '../../data/mockData';
import { apiClient } from '../../services/apiClient';
import { sanitizeHttpUrl } from '../../services/runtimeConfig';

export const JobDetailPage: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');

  // Fallback to job-59273745 if id not matched
  const job = SAMPLE_JOBS.find(j => j.id === jobId) || SAMPLE_JOBS[0];

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setApplyError('');

    if (portfolioUrl.trim() && !sanitizeHttpUrl(portfolioUrl)) {
      setApplyError('Portfolio URL must start with http:// or https://.');
      return;
    }

    setSubmitting(true);
    const res = await apiClient.applyToJob(job.id, {
      name: applicantName.trim(),
      email: applicantEmail.trim(),
      note: portfolioUrl.trim() ? `Portfolio: ${portfolioUrl.trim()}` : undefined
    });
    setSubmitting(false);

    if (!res.success) {
      setApplyError(res.error || 'Could not submit application right now.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-[65px] pb-16">
        {/* Breadcrumb banner */}
        <div className="bg-gray-900 border-b border-gray-800 py-3.5 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs text-gray-400">
            <Link to="/homejobs" className="hover:text-white flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Listings</span>
            </Link>
            <span>/</span>
            <span>{job.type}</span>
            <span>/</span>
            <span className="text-white font-medium">{job.title}</span>
          </div>
        </div>

        {/* Header Hero for Job */}
        <div className="bg-[#1f2937]/60 border-b border-gray-800 py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <Badge variant={job.type === 'Internship' ? 'orange' : 'blue'}>{job.type}</Badge>
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-orange-400" />
                  <span>{job.location}</span>
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                {job.title}
              </h1>
              <div className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                <Building className="w-4 h-4 text-blue-400" />
                <span>{job.company}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant={job.type === 'Internship' ? 'primary-orange' : 'primary-blue'}
                size="lg"
                onClick={() => setApplyModalOpen(true)}
              >
                Apply for this Role
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content Layout (68% / 32% grid) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left 68% Column */}
            <div className="lg:col-span-8 space-y-8">
              {/* About Role */}
              <div className="rounded-xl bg-[#1f2937] border border-gray-800 p-6 md:p-8 space-y-4">
                <h2 className="text-xl font-bold text-white border-b border-gray-800 pb-3">
                  About the Role
                </h2>
                <p className="text-sm md:text-base text-gray-300 leading-relaxed">
                  {job.description}
                </p>

                <h3 className="text-base font-bold text-white pt-4">Key Responsibilities</h3>
                <ul className="space-y-2 text-sm text-gray-300 list-disc list-inside">
                  <li>Build, test, and maintain robust data pipelines and analytics storage systems.</li>
                  <li>Collaborate with engineering leads and product teams to refine business requirements.</li>
                  <li>Perform data profiling, quality checks, and performance optimization on SQL schemas.</li>
                  <li>Participate in sprint demos and document technical architecture guides.</li>
                </ul>

                <h3 className="text-base font-bold text-white pt-4">Candidate Requirements</h3>
                <ul className="space-y-2 text-sm text-gray-300">
                  {job.requirements?.map((req, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Skills Card */}
              <div className="rounded-xl bg-[#1f2937] border border-gray-800 p-6 space-y-3">
                <h3 className="text-base font-bold text-white">Required Skills & Technologies</h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-lg bg-gray-900 border border-gray-700 text-xs font-semibold text-gray-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 32% Sidebar */}
            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-xl bg-[#1f2937] border border-gray-800 p-6 space-y-5">
                <h3 className="text-base font-bold text-white border-b border-gray-800 pb-3">
                  Opportunity Snapshot
                </h3>

                <div className="space-y-3.5 text-xs">
                  <div>
                    <div className="text-gray-400">Compensation</div>
                    <div className="text-base font-bold text-orange-400 mt-0.5">{job.salary}</div>
                  </div>
                  <div>
                    <div className="text-gray-400">Location</div>
                    <div className="font-semibold text-white mt-0.5">{job.location}</div>
                  </div>
                  <div>
                    <div className="text-gray-400">Openings</div>
                    <div className="font-semibold text-white mt-0.5">{job.openings} vacancies</div>
                  </div>
                  <div>
                    <div className="text-gray-400">Experience Needed</div>
                    <div className="font-semibold text-white mt-0.5">{job.experience || 'Fresher'}</div>
                  </div>
                  <div>
                    <div className="text-gray-400">Posted</div>
                    <div className="font-semibold text-white mt-0.5">{job.postedDate || 'Recent'}</div>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    variant="primary-blue"
                    size="md"
                    fullWidth
                    onClick={() => setApplyModalOpen(true)}
                  >
                    Apply Now
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Apply Modal */}
      <Modal
        isOpen={applyModalOpen}
        onClose={() => {
          setApplyModalOpen(false);
          setSubmitted(false);
          setApplyError('');
        }}
        title={`Apply for ${job.title}`}
      >
        {submitted ? (
          <div role="status" className="text-center py-6 space-y-3">
            <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" aria-hidden="true" />
            <h4 className="text-lg font-bold text-white">Application Received!</h4>
            <p className="text-sm text-gray-300">
              Your application for <strong className="text-white">{job.company}</strong> has been submitted.
            </p>
            <Button variant="dark" size="sm" onClick={() => setApplyModalOpen(false)}>
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={handleApplySubmit} className="space-y-4">
            {applyError && (
              <div role="alert" className="p-3 rounded-lg bg-red-950/70 border border-red-800 text-xs text-red-200">
                {applyError}
              </div>
            )}
            <div>
              <label htmlFor="apply-full-name" className="block text-xs font-semibold text-gray-300 mb-1">Your Full Name</label>
              <input
                id="apply-full-name"
                type="text"
                required
                placeholder="Enter full name"
                value={applicantName}
                onChange={e => setApplicantName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label htmlFor="apply-email" className="block text-xs font-semibold text-gray-300 mb-1">Email Address</label>
              <input
                id="apply-email"
                type="email"
                required
                placeholder="name@college.edu"
                value={applicantEmail}
                onChange={e => setApplicantEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label htmlFor="apply-portfolio" className="block text-xs font-semibold text-gray-300 mb-1">GitHub / Portfolio URL</label>
              <input
                id="apply-portfolio"
                type="url"
                value={portfolioUrl}
                onChange={e => setPortfolioUrl(e.target.value)}
                placeholder="https://github.com/my-profile"
                className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="pt-2 flex justify-end gap-3">
              <Button type="button" variant="ghost" size="sm" onClick={() => setApplyModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary-blue" size="sm" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Application'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};
