'use client';

import React, { useState, useEffect } from 'react';
import { CathedralHeader } from '@/components/layout/CathedralHeader';
import { CathedralFooter } from '@/components/home/CathedralFooter';
import { ParishionerAccessCard } from '@/components/meu-espaco/ParishionerAccessCard';
import { MyParishDashboard } from '@/components/meu-espaco/MyParishDashboard';
import { ParishionerSession } from '@/types/parishioner';
import { getStoredParishionerSession } from '@/lib/parishioner-auth';

export default function MeuEspacoPage() {
  const [session, setSession] = useState<ParishionerSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const syncSession = () => {
      const saved = getStoredParishionerSession();
      setSession(saved);
      setLoading(false);
    };

    syncSession();

    window.addEventListener('storage', syncSession);
    return () => window.removeEventListener('storage', syncSession);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--dash-bg)] text-[var(--dash-text-primary)] transition-colors duration-200">
      <CathedralHeader />

      <main className="flex-1 py-10 sm:py-14">
        <div className="container mx-auto px-4 max-w-5xl">
          {loading ? (
            <div className="w-full max-w-lg mx-auto p-6 sm:p-8 rounded-3xl bg-[var(--dash-surface)] border border-[var(--dash-border)] space-y-5 animate-pulse">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--dash-surface-secondary)]" />
              <div className="h-5 w-48 mx-auto rounded-lg bg-[var(--dash-surface-secondary)]" />
              <div className="h-3 w-64 mx-auto rounded-lg bg-[var(--dash-surface-secondary)]" />
              <div className="h-11 w-full rounded-xl bg-[var(--dash-surface-secondary)]" />
              <div className="h-11 w-full rounded-xl bg-[var(--dash-surface-secondary)]" />
              <div className="h-11 w-full rounded-xl bg-[var(--dash-surface-secondary)]" />
            </div>
          ) : session ? (
            <MyParishDashboard session={session} onLogout={() => setSession(null)} />
          ) : (
            <ParishionerAccessCard onSuccess={(newSession) => setSession(newSession)} />
          )}
        </div>
      </main>

      <CathedralFooter />
    </div>
  );
}

