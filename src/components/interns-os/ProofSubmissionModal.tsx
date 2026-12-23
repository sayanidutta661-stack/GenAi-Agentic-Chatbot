import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Upload,
  Link as LinkIcon,
  ShieldCheck,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { InternTask } from '../../types';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { sanitizeHttpUrl } from '../../services/runtimeConfig';

export interface ProofSubmissionModalProps {
  task: InternTask | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (taskId: string, proofUrl: string, notes: string) => Promise<{ success: boolean; error?: string }> | void;
}

const getDeliverableHostLabel = (url: string): string | null => {
  const clean = sanitizeHttpUrl(url);
  if (!clean) return null;
  try {
    const hostname = new URL(clean).hostname.toLowerCase();
    if (hostname === 'github.com' || hostname.endsWith('.github.com')) return 'GitHub repository / PR detected';
    if (hostname === 'figma.com' || hostname.endsWith('.figma.com')) return 'Figma design link detected';
    if (hostname === 'drive.google.com' || hostname === 'docs.google.com') return 'Google Workspace link detected';
    if (hostname.endsWith('.vercel.app') || hostname.endsWith('.netlify.app')) return 'Live deployment URL detected';
    return 'Valid HTTPS deliverable link';
  } catch {
    return null;
  }
};

export const ProofSubmissionModal: React.FC<ProofSubmissionModalProps> = ({
  task,
  isOpen,
  onClose,
  onSubmit
}) => {
  const [proofUrl, setProofUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [urlTouched, setUrlTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && task) {
      setProofUrl(task.proofUrl ?? '');
      setNotes(task.proofNotes ?? '');
      setUrlTouched(false);
      setSubmitted(false);
      setSubmitting(false);
      setError('');
    } else if (!isOpen) {
      setUrlTouched(false);
      setSubmitted(false);
      setSubmitting(false);
      setError('');
    }
  }, [task?.id, task?.proofUrl, task?.proofNotes, isOpen]);

  if (!task) return null;

  const trimmedUrl = proofUrl.trim();
  const validatedUrl = sanitizeHttpUrl(trimmedUrl);
  const hostLabel = getDeliverableHostLabel(trimmedUrl);
  const showInlineUrlError = urlTouched && trimmedUrl.length > 0 && !validatedUrl;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setUrlTouched(true);

    const cleanUrl = sanitizeHttpUrl(proofUrl);
    if (!cleanUrl) {
      setError('Please enter a valid http:// or https:// deliverable URL (e.g., https://github.com/...).');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const outcome = await onSubmit(task.id, cleanUrl, notes.trim());
      if (outcome && outcome.success === false) {
        setError(outcome.error || 'Could not submit task proof.');
        setSubmitting(false);
        return;
      }
      setSubmitting(false);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 1400);
    } catch (err) {
      setSubmitting(false);
      setError(err instanceof Error ? err.message : 'Unable to submit proof right now.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Submit Proof: ${task.title}`} maxWidth="md">
      {submitted ? (
        <div role="status" className="text-center py-6 space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" aria-hidden="true" />
          <h4 className="text-lg font-bold text-white">Proof Submitted Successfully!</h4>
          <p className="text-xs text-gray-300">
            Task status updated to <strong className="text-blue-400">Under Review</strong>. Your Team Lead will review and assign your rating.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 text-xs text-gray-300 space-y-1">
            <div className="text-white font-bold">{task.title}</div>
            <div className="text-gray-400">{task.description}</div>
            <div className="text-orange-400 font-semibold pt-1">Milestone Award: +{task.xp} XP</div>
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-lg bg-red-950/70 border border-red-800 text-xs text-red-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="proof-url-input" className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
                <span>Deliverable Link (GitHub PR / Figma / Cloud URL)</span>
              </label>
              {validatedUrl && (
                <a
                  href={validatedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:underline"
                >
                  <span>Preview</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>
            <input
              id="proof-url-input"
              type="url"
              required
              aria-invalid={showInlineUrlError}
              placeholder="https://github.com/my-cohort/task-proof-pr"
              value={proofUrl}
              onBlur={() => setUrlTouched(true)}
              onChange={e => {
                setProofUrl(e.target.value);
                if (error) setError('');
              }}
              className={`w-full px-3 py-2 rounded-lg bg-gray-900 border text-xs text-white placeholder-gray-500 focus:outline-none transition-colors ${
                showInlineUrlError
                  ? 'border-red-500 focus:border-red-400'
                  : validatedUrl
                    ? 'border-emerald-500/70 focus:border-emerald-400'
                    : 'border-gray-700 focus:border-orange-500'
              }`}
            />
            {showInlineUrlError && (
              <p className="mt-1 text-[11px] text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Include https:// and a valid domain (e.g., https://github.com/username/repo).</span>
              </p>
            )}
            {!showInlineUrlError && hostLabel && (
              <p className="mt-1 text-[11px] text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{hostLabel}</span>
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="proof-notes-input" className="text-xs font-semibold text-gray-300">
                Submission Notes / Verification Steps
              </label>
              <span className="text-[10px] text-gray-500">{notes.length} / 4000</span>
            </div>
            <textarea
              id="proof-notes-input"
              rows={3}
              maxLength={4000}
              placeholder="Summary of implementation, test cases executed, and key outcomes..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 resize-none leading-relaxed"
            />
          </div>

          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-blue-950/40 border border-blue-800/40 text-[11px] text-blue-300">
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
            <span>Your submission will be sent to your cohort evaluation queue.</span>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary-orange"
              size="sm"
              disabled={submitting || !trimmedUrl}
              leftIcon={<Upload className="w-3.5 h-3.5" />}
            >
              {submitting ? 'Submitting...' : 'Submit for Review'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};