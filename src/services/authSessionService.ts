import { db } from './databaseService';

export type UserRole = 'candidate' | 'corporate' | 'campus' | 'intern' | 'guest';

export interface UserSession {
  isAuthenticated: boolean;
  role: UserRole;
  name: string;
  email: string;
  avatar?: string;
  internId?: string;
  userId?: string;
  xp?: number;
}

const GUEST_SESSION: UserSession = {
  isAuthenticated: false,
  role: 'guest',
  name: 'Guest Visitor',
  email: ''
};

/** Compatibility adapter for older Interns OS modules; auth is owned by DatabaseService. */
class AuthSessionAdapter {
  public getSession(): UserSession {
    const session = db.getActiveSession();
    if (!session) return { ...GUEST_SESSION };
    return {
      isAuthenticated: true,
      role: session.role as UserRole,
      name: session.name,
      email: session.email,
      avatar: session.avatar,
      internId: session.internId,
      userId: session.userId,
      xp: session.xp
    };
  }

  public logout(): void {
    db.logout();
  }
}

export const authSessionService = new AuthSessionAdapter();
