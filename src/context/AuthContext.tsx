import React, { createContext, useContext, useState, useEffect } from 'react';
import type { AdminRole, AdminUser } from '../types';
import { portalOf, type Portal } from '../lib/access';
import {
  authenticateAdmin,
  getActiveAdmin,
  logAuditEvent,
  seedInitialDataIfEmpty,
} from '../services/db';

interface AuthContextType {
  adminUser: AdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  /** Which portal the signed-in person belongs to (null when signed out) */
  portal: Portal | null;
  loginWithCredentials: (
    username: string,
    password: string,
    portal: Portal,
    /** Position selected before signing in; must match the account */
    position?: AdminRole
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Only the admin's id is kept in the browser; the profile is re-read from the local database. */
const SESSION_KEY = 'apex_manpower_admin_session';

function readSessionUid(): string | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return typeof parsed?.uid === 'string' ? parsed.uid : null;
  } catch {
    return null;
  }
}

function writeSession(uid: string | null) {
  try {
    if (uid) localStorage.setItem(SESSION_KEY, JSON.stringify({ uid }));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage blocked: session lasts for this page only */
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // Creates the local database with sample data on first visit
        await seedInitialDataIfEmpty();
        // Restore a saved session only if that admin still exists and is active
        const uid = readSessionUid();
        if (uid) {
          const admin = await getActiveAdmin(uid);
          if (!cancelled) setAdminUser(admin);
          if (!admin) writeSession(null);
        }
      } catch (e) {
        console.error('Could not start the local database:', e);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const loginWithCredentials = async (
    username: string,
    password: string,
    portal: Portal,
    position?: AdminRole
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const admin = await authenticateAdmin(username, password, portal, position);
      setAdminUser(admin);
      writeSession(admin.uid);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Sign-in failed.' };
    }
  };

  const logout = async () => {
    if (adminUser) {
      await logAuditEvent('ADMIN_LOGIN', adminUser.uid, `Signed out (${adminUser.email})`, adminUser.email);
    }
    writeSession(null);
    setAdminUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        adminUser,
        isAuthenticated: !!adminUser,
        isLoading,
        portal: adminUser ? portalOf(adminUser.role) : null,
        loginWithCredentials,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
