import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { InternsOSSidebar } from './InternsOSSidebar';
import { InternsOSHeader } from './InternsOSHeader';
import { InternsOSAIAssistant } from '../ai/InternsOSAIAssistant';
import { SkipLink } from '../common/SkipLink';

export const InternsOSLayout: React.FC = () => {
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const isDedicatedAssistantPage = location.pathname === '/interns-os/assistant';

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#080808] text-gray-100">
      <SkipLink />
      {/* Sidebar (Desktop) */}
      <div className="sticky top-0 hidden h-screen shrink-0 lg:block">
        <InternsOSSidebar />
      </div>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button type="button" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} className="absolute inset-0 bg-black/70" />
          <div className="relative h-full shadow-2xl">
            <InternsOSSidebar onNavigate={() => setMobileNavOpen(false)} />
          </div>
        </div>
      )}

      {/* Main stage */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <InternsOSHeader onMenuToggle={() => setMobileNavOpen(true)} />
        <main id="main-content" tabIndex={-1} className="min-w-0 w-full flex-1 p-3 sm:p-4 lg:p-5 focus:outline-none">
          <Outlet />
        </main>
      </div>

      {/* Dedicated Interns OS AI Assistant (suppressed on the full-page assistant view to prevent duplicate triggers) */}
      {!isDedicatedAssistantPage && <InternsOSAIAssistant />}
    </div>
  );
};