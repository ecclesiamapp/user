import React from 'react';

export type AdminSkeletonVariant = 'dashboard' | 'cards' | 'list';

interface AdminPageSkeletonProps {
  variant?: AdminSkeletonVariant;
  cardsCount?: number;
  hideHeader?: boolean;
}

/**
 * Skeleton estrutural não-bloqueante para o painel /admin.
 * Mantém AdminSidebar e AdminTopBar visíveis enquanto os dados carregam.
 */
export function AdminPageSkeleton({
  variant = 'cards',
  cardsCount = 6,
  hideHeader = false,
}: AdminPageSkeletonProps) {
  return (
    <div
      className="space-y-8 animate-pulse"
      aria-busy="true"
      aria-label="Carregando conteúdo do painel"
    >
      {/* Cabeçalho da página */}
      {!hideHeader && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2.5">
            <div className="h-7 w-64 sm:w-80 rounded-xl bg-[var(--dash-surface-secondary)]" />
            <div className="h-4 w-72 sm:w-96 rounded-xl bg-[var(--dash-surface-secondary)]/70" />
          </div>
          <div className="h-11 w-44 rounded-xl bg-[var(--dash-surface-secondary)] shrink-0" />
        </div>
      )}

      {variant === 'dashboard' && (
        <>
          {/* Cards de Métricas KPI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="h-3.5 w-28 rounded-lg bg-[var(--dash-surface-secondary)]" />
                  <div className="h-9 w-9 rounded-xl bg-[var(--dash-surface-secondary)]" />
                </div>
                <div className="h-8 w-20 rounded-xl bg-[var(--dash-surface-secondary)]" />
                <div className="h-3 w-36 rounded-lg bg-[var(--dash-surface-secondary)]/70" />
              </div>
            ))}
          </div>

          {/* Blocos principais do Dashboard */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Array.from({ length: 2 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] p-6 space-y-4"
              >
                <div className="h-5 w-48 rounded-lg bg-[var(--dash-surface-secondary)]" />
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((__, row) => (
                    <div
                      key={row}
                      className="h-14 w-full rounded-xl bg-[var(--dash-surface-secondary)]/75"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {variant === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: cardsCount }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="h-5 w-24 rounded-lg bg-[var(--dash-surface-secondary)]" />
                <div className="h-4 w-20 rounded-lg bg-[var(--dash-surface-secondary)]/70" />
              </div>
              <div className="h-5 w-4/5 rounded-lg bg-[var(--dash-surface-secondary)]" />
              <div className="space-y-2">
                <div className="h-3.5 w-full rounded-lg bg-[var(--dash-surface-secondary)]/70" />
                <div className="h-3.5 w-5/6 rounded-lg bg-[var(--dash-surface-secondary)]/70" />
              </div>
              <div className="pt-3 border-t border-[var(--dash-border)] flex items-center justify-between">
                <div className="h-8 w-24 rounded-xl bg-[var(--dash-surface-secondary)]" />
                <div className="h-8 w-20 rounded-xl bg-[var(--dash-surface-secondary)]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {variant === 'list' && (
        <div className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] divide-y divide-[var(--dash-border)] overflow-hidden">
          {Array.from({ length: cardsCount }).map((_, idx) => (
            <div key={idx} className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <div className="h-11 w-11 rounded-xl bg-[var(--dash-surface-secondary)] shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-48 sm:w-64 rounded-lg bg-[var(--dash-surface-secondary)]" />
                  <div className="h-3 w-32 sm:w-44 rounded-lg bg-[var(--dash-surface-secondary)]/70" />
                </div>
              </div>
              <div className="h-9 w-24 rounded-xl bg-[var(--dash-surface-secondary)] shrink-0" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
