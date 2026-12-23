import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Home, ShieldAlert } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { getButtonClasses } from '../../components/common/Button';

export const NotFoundPage: React.FC<{ isUnknownProtected?: boolean }> = ({ isUnknownProtected = false }) => {
  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 pt-[65px] flex items-center justify-center p-4 py-20 text-center">
        <div className="max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gray-800 border border-gray-700 flex items-center justify-center text-orange-400 mx-auto shadow-xl">
            {isUnknownProtected ? <ShieldAlert className="w-8 h-8 text-amber-400" /> : <HelpCircle className="w-8 h-8" />}
          </div>

          <h1 className="text-3xl font-black text-white">
            {isUnknownProtected ? 'Access Protected / Route Unknown' : '404 - Page Not Found'}
          </h1>

          <p className="text-xs md:text-sm text-gray-300 leading-relaxed">
            {isUnknownProtected
              ? 'This route requires authenticated credentials or authorized guided access in accordance with audit guidelines. In our local recreation, this surface is kept safely pending.'
              : 'The page you are looking for does not exist or has been moved to a new route in the UpToSkills directory.'}
          </p>

          <div className="pt-4 flex justify-center gap-3">
            <Link to="/" className={getButtonClasses({ variant: 'primary-blue', size: 'md' })}>
              <span className="inline-flex shrink-0"><Home className="w-4 h-4" /></span>
              <span>Return to Homepage</span>
            </Link>
            <Link to="/homejobs" className={getButtonClasses({ variant: 'dark', size: 'md' })}>
              Browse Openings
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};
