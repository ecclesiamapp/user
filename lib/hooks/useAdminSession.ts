'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';
import type { UserProfile } from '@/types';

export interface AdminSessionData {
  active: boolean;
  id?: string;
  name?: string;
  role?: string;
  community_id?: string | null;
  is_simulating?: boolean;
}

interface CachedSessionState {
  hasSession: boolean;
  user: AdminSessionData | null;
  ts: number;
}

let inflightSessionPromise: Promise<CachedSessionState> | null = null;
let cachedSessionState: CachedSessionState | null = null;
const SESSION_CACHE_TTL_MS = 10_000;

async function fetchDedupedAdminSession(forceRefresh = false): Promise<CachedSessionState> {
  const now = Date.now();
  if (!forceRefresh && cachedSessionState && now - cachedSessionState.ts < SESSION_CACHE_TTL_MS) {
    return cachedSessionState;
  }
  if (!forceRefresh && inflightSessionPromise) {
    return inflightSessionPromise;
  }

  inflightSessionPromise = (async (): Promise<CachedSessionState> => {
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as {
          authenticated?: boolean;
          profile?: UserProfile | null;
        };

        if (data.authenticated && data.profile) {
          const result: CachedSessionState = {
            hasSession: true,
            user: {
              active: true,
              id: data.profile.id,
              name: data.profile.name,
              role: data.profile.role,
              community_id: data.profile.community_id ?? null,
            },
            ts: Date.now(),
          };
          cachedSessionState = result;
          return result;
        }
      }

      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const result: CachedSessionState = {
          hasSession: true,
          user: {
            active: true,
            id: user.id,
            name:
              (user.user_metadata?.name as string | undefined) ||
              user.email?.split('@')[0] ||
              'Usuário Paroquial',
            role: (user.app_metadata?.role as string | undefined) || 'secretaria',
          },
          ts: Date.now(),
        };
        cachedSessionState = result;
        return result;
      }

      localStorage.removeItem('ecclesiam_admin_session');
      const emptyResult: CachedSessionState = { hasSession: false, user: null, ts: Date.now() };
      cachedSessionState = emptyResult;
      return emptyResult;
    } catch {
      return { hasSession: false, user: null, ts: Date.now() };
    } finally {
      inflightSessionPromise = null;
    }
  })();

  return inflightSessionPromise;
}

export function useAdminSession() {
  const [hasAdminSession, setHasAdminSession] = useState<boolean>(false);
  const [adminUser, setAdminUser] = useState<AdminSessionData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const checkSession = useCallback(async (forceRefresh = false) => {
    if (typeof window === 'undefined') return;
    const result = await fetchDedupedAdminSession(forceRefresh);
    setHasAdminSession(result.hasSession);
    setAdminUser(result.user);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    checkSession();

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'ecclesiam_admin_session') {
        cachedSessionState = null;
        checkSession(true);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [checkSession]);

  const clearAdminSession = useCallback(() => {
    if (typeof window !== 'undefined') {
      cachedSessionState = null;
      inflightSessionPromise = null;
      fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
      localStorage.removeItem('ecclesiam_admin_session');
      document.cookie = 'ecclesiam_admin_active=; path=/; max-age=0; SameSite=Lax';
      document.cookie = 'ecclesiam_user_id=; path=/; max-age=0; SameSite=Lax';
      document.cookie = 'ecclesiam_parish_id=; path=/; max-age=0; SameSite=Lax';
      document.cookie = 'ecclesiam_user_role=; path=/; max-age=0; SameSite=Lax';
      setHasAdminSession(false);
      setAdminUser(null);
    }
  }, []);

  return {
    hasAdminSession,
    adminUser,
    isLoading,
    refreshSession: checkSession,
    clearAdminSession,
  };
}
