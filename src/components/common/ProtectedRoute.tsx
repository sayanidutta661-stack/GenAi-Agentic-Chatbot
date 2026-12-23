import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LayoutDashboard } from 'lucide-react';
import { UserRole } from '../../services/databaseService';
import { useAuthSession } from '../../context/AuthContext';
import { LoadingFallback } from './LoadingFallback';
import { getButtonClasses } from './Button';

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** UX-side gate only: backend APIs must independently enforce role authorization. */
  requiredRole?: UserRole;
}

export const isSessionAuthorized = (role: UserRole | undefined, requiredRole?: UserRole): boolean => {
  if (!role) return false;
  return !requiredRole || role === requiredRole || role === 'admin';
};

/**
 * Guards a client-side route so only authenticated users with the appropriate
 * role view the page UI. Note: client route guards are UX boundaries only;
 * all privileged data and mutations are enforced server-side.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const location = useLocation();
  const { session, isHydrating, sessionExpiredNotice } = useAuthSession();

  if (isHydrating && !session) {
    return <LoadingFallback label="Verifying authentication session..." />;
  }

  if (!session) {
    return (
      <Navigate
        to="/login"
        state={{ from: location, reason: sessionExpiredNotice ? 'expired' : undefined }}
        replace
      />
    );
  }

  if (!isSessionAuthorized(session.role, requiredRole)) {
    const fallbackDashboard = session.role === 'intern' ? '/interns-os/dashboard' : '/dashboard';
    return (
      <div className="min-h-screen bg-[#111827] text-gray-100 flex items-center justify-center p-6">
        <div role="alert" className="w-full max-w-md rounded-2xl border border-amber-700/50 bg-[#1f2937] p-6 text-center shadow-2xl space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-white">Access Restricted</h1>
          <p className="text-sm text-gray-300">
            Your signed-in account (<span className="font-semibold text-white">{session.role}</span>) does not have permission to view this portal
            {requiredRole ? ` (requires ${requiredRole})` : ''}.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-2 pt-2">
            <Link to={fallbackDashboard} className={getButtonClasses({ variant: 'primary-blue', size: 'sm' })}>
              <LayoutDashboard className="w-4 h-4 mr-1.5" aria-hidden="true" />
              My Dashboard
            </Link>
            <Link to="/" className={getButtonClasses({ variant: 'dark', size: 'sm' })}>
              <ArrowLeft className="w-4 h-4 mr-1.5" aria-hidden="true" />
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
