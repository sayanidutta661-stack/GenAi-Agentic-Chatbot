import React, { useState } from 'react';
import { CalendarCheck, CheckCircle2 } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { authSessionService } from '../../services/authSessionService';
import { apiClient } from '../../services/apiClient';

export const InternsAttendancePage: React.FC = () => {
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveDate, setLeaveDate] = useState('');
  const [leaveSuccess, setLeaveSuccess] = useState(false);
  const [requestError, setRequestError] = useState('');

  const closeLeaveModal = () => {
    setLeaveModalOpen(false);
    setLeaveSuccess(false);
    setRequestError('');
  };

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRequestError('');
    const session = authSessionService.getSession();
    const request = session.internId
      ? apiClient.createRequest(session.internId, session.name, 'leave', leaveReason, leaveDate, leaveDate)
      : null;
    if (!request) {
      setRequestError('Unable to submit this request for your account. Please try again or contact support.');
      return;
    }
    setLeaveSuccess(true);
    setLeaveReason('');
    setLeaveDate('');
    setTimeout(() => {
      setLeaveSuccess(false);
      setLeaveModalOpen(false);
    }, 1400);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-teal-400 shrink-0" aria-hidden="true" />
            <span>Attendance & Daily Logs</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Minimum 85% attendance required for internship completion credentialing.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3">
          <Button variant="dark" size="sm" onClick={() => setLeaveModalOpen(true)}>
            Request Leave
          </Button>
        </div>
      </div>

      {/* Attendance Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-xs text-gray-400">Monthly Attendance Rate</div>
          <div className="text-2xl font-extrabold text-teal-400 mt-1">—</div>
          <div className="text-[11px] text-gray-400 mt-0.5">No attendance records yet</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-gray-400">Consecutive Streak</div>
          <div className="text-2xl font-extrabold text-orange-400 mt-1">—</div>
          <div className="text-[11px] text-gray-400 mt-0.5">No streak data yet</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-gray-400">Total Hours Logged</div>
          <div className="text-2xl font-extrabold text-blue-400 mt-1">—</div>
          <div className="text-[11px] text-gray-400 mt-0.5">No hours logged yet</div>
        </Card>
      </div>

      {/* Table of Daily Logs */}
      <div className="rounded-xl bg-[#1f2937] border border-gray-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-gray-800 font-bold text-sm text-white">
          Recent Check-in Records
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-gray-900/60 text-gray-400 uppercase text-[10px] border-b border-gray-800">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Check-In</th>
                <th className="py-3 px-4">Check-Out</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/80">
              <tr><td colSpan={5} className="py-8 px-4 text-center text-gray-400">No attendance has been recorded for your account.</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Leave Modal */}
      <Modal isOpen={leaveModalOpen} onClose={closeLeaveModal} title="Request Planned Leave">
        {leaveSuccess ? (
          <div className="text-center py-6 space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h4 className="text-base font-bold text-white">Leave Request Submitted</h4>
            <p className="text-xs text-gray-300">Your Team Lead will review and record this in your attendance log.</p>
          </div>
        ) : (
          <form onSubmit={handleLeaveSubmit} className="space-y-4 text-xs">
            <div>
              <label htmlFor="leave-date-input" className="block text-gray-300 font-semibold mb-1">Leave Date</label>
              <input id="leave-date-input" type="date" required value={leaveDate} onChange={e => setLeaveDate(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white outline-none focus:border-orange-500" />
            </div>
            {requestError && <p role="alert" className="text-red-300">{requestError}</p>}
            <div>
              <label htmlFor="leave-reason-input" className="block text-gray-300 font-semibold mb-1">Reason for Leave</label>
              <textarea
                id="leave-reason-input"
                required
                rows={3}
                placeholder="College exams, family emergency, etc."
                value={leaveReason}
                onChange={e => setLeaveReason(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white outline-none resize-none focus:border-orange-500"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setLeaveModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary-orange" size="sm">
                Submit Request
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
