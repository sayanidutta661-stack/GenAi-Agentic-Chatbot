import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LayoutDashboard } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { getButtonClasses } from '../../components/common/Button';

export const AccessDeniedPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />
      <main id="main-content" className="flex-1 pt-[65px] flex items-center justify-center p-4 py-12">
        <div role="alert" className="w-full max-w-md rounded-2xl border border-amber-700/50 bg-[#1f2937] p-6 text-center shadow-2xl space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-white">Access Denied</h1>
          <p className="text-sm text-gray-300">
            You do not have permission to view this page. Please sign in with an authorized account.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-2 pt-2">
            <Link to="/dashboard" className={getButtonClasses({ variant: 'primary-blue', size: 'sm' })}>
              <LayoutDashboard className="w-4 h-4 mr-1.5" aria-hidden="true" />
              My Dashboard
            </Link>
            <Link to="/" className={getButtonClasses({ variant: 'dark', size: 'sm' })}>
              <ArrowLeft className="w-4 h-4 mr-1.5" aria-hidden="true" />
              Return Home
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

export default AccessDeniedPage;