'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Shield } from 'lucide-react';
import { AdminRoleGuard } from '@/components/admin/auth/AdminRoleGuard';
import { BrandStudioPanel } from '@/components/admin/brand';
import { useAdminCommunity } from '@/components/admin/context/AdminCommunityContext';

export default function AdminMarcaPage() {
  const { activeParish } = useAdminCommunity();

  return (
    <AdminRoleGuard allowedRoles={['superadmin']}>
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            <Shield className="w-3.5 h-3.5" />
            <span>Acesso Exclusivo MAIN ADMIN (Superadmin)</span>
          </div>

          <Link
            href="/admin/superadmin"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] hover:bg-[var(--dash-surface-hover)] text-xs font-bold text-[var(--dash-text-primary)] transition-colors min-h-[40px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar ao Hub SaaS Master</span>
          </Link>
        </div>

        <BrandStudioPanel
          parishId={activeParish?.id || 'c0000000-0000-0000-0000-000000000001'}
          parishName={activeParish?.name || 'Catedral do Sagrado Coração de Jesus'}
        />
      </div>
    </AdminRoleGuard>
  );
}
