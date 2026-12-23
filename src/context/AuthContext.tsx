import React, { createContext, useContext, useEffect, useState } from 'react';
import { db, SessionRecord } from '../services/databaseService';
import { apiClient } from '../services/apiClient';

interface AuthContextValue {
  session: SessionRecord | null;
  user: SessionRecord | null;
  isHydrating: boolean;
  isLoading: boolean;
  isAuthenticated: boolean;
  sessionExpiredNotice: boolean;
  clearSessionExpiredNotice: () => void;
  refreshSession: () => Promise<SessionRecord | null>;
  logout: () => void;
  handleUnauthorized: () => void;
  handleForbidden: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<SessionRecord | null>(() => db.getActiveSession());
  const [isHydrating, setIsHydrating] = useState<boolean>(() => typeof window !== 'undefined' && typeof fetch === 'function');
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);

  const refreshSession = async (): Promise<SessionRecord | null> => {
    const hydrated = await apiClient.hydrateSession();
    setSession(hydrated);
    if (!hydrated) {
      setSessionExpiredNotice(true);
    } else {
      setSessionExpiredNotice(false);
    }
    return hydrated;
  };

  const logout = () => {
    void apiClient.logout();
    db.logout(undefined, 'logout');
    setSession(null);
    setSessionExpiredNotice(false);
  };

  const handleUnauthorized = () => {
    db.logout(undefined, 'expired');
    setSession(null);
    setSessionExpiredNotice(true);
  };

  const handleForbidden = () => {
    // Keep session intact; surface is handled by callers/routes.
    setSession(db.getActiveSession());
  };

  useEffect(() => {
    let active = true;

    const unsubscribe = db.subscribe((nextSession, eventType) => {
      if (!active) return;
      setSession(nextSession);
      if (eventType === 'expired') {
        setSessionExpiredNotice(true);
      } else if (eventType === 'login') {
        setSessionExpiredNotice(false);
      } else if (eventType === 'sync') {
        void apiClient.hydrateSession().then(synced => {
          if (active) setSession(synced);
        });
      } else if (eventType === 'logout') {
        setSessionExpiredNotice(false);
      }
    });

    void apiClient.hydrateSession()
      .then(hydrated => {
        if (active) setSession(hydrated);
      })
      .finally(() => {
        if (active) setIsHydrating(false);
      });

    // Periodic expiry guard so idle tabs log out promptly when TTL passes.
    const interval = window.setInterval(() => {
      const current = db.getActiveSession();
      if (!current && session) {
        setSession(null);
      }
    }, 30_000);

    // Re-hydrate when tab becomes visible again to handle revoked sessions/role changes.
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void apiClient.hydrateSession().then(hydrated => {
          if (active) setSession(hydrated);
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // Cross-tab auth change handling already provided by db BroadcastChannel; ensure logout sync.
    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'uptoskills_auth_sync') {
        void apiClient.hydrateSession().then(hydrated => {
          if (active) setSession(hydrated);
        });
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      active = false;
      unsubscribe();
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const value: AuthContextValue = {
    session,
    user: session,
    isHydrating,
    isLoading: isHydrating,
    isAuthenticated: Boolean(session),
    sessionExpiredNotice,
    clearSessionExpiredNotice: () => setSessionExpiredNotice(false),
    refreshSession,
    logout,
    handleUnauthorized,
    handleForbidden
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuthSession(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    const session = db.getActiveSession();
    return {
      session,
      user: session,
      isHydrating: false,
      isLoading: false,
      isAuthenticated: Boolean(session),
      sessionExpiredNotice: false,
      clearSessionExpiredNotice: () => {},
      refreshSession: () => apiClient.hydrateSession(),
      logout: () => db.logout(),
      handleUnauthorized: () => db.logout(undefined, 'expired'),
      handleForbidden: () => {}
    };
  }
  return context;
}

// Convenience alias expected by many consumers.
export const useAuth = useAuthSession;