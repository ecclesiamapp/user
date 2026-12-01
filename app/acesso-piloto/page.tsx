'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Church, Lock, Eye, EyeOff, Loader2, ShieldCheck, ArrowRight } from 'lucide-react';

function PilotGateForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/';

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Digite a senha de acesso.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/pilot-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, next: nextPath }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || 'Senha inválida. Verifique com a equipe pastoral.');
        return;
      }

      router.replace(data.redirectTo || '/');
      router.refresh();
    } catch {
      setError('Falha de conexão ao validar o acesso. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--dash-bg)] text-[var(--dash-text-primary)] overflow-x-hidden">
      <div className="w-full max-w-md rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] shadow-2xl p-6 sm:p-8 space-y-6">
        {/* Cabeçalho White-Label da Catedral */}
        <div className="text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[var(--primary)]/10 border border-[var(--primary)]/30 flex items-center justify-center text-[var(--primary)]">
            <Church className="w-7 h-7" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <Lock className="w-3 h-3" />
            <span>Ambiente de Homologação</span>
          </div>

          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--dash-text-primary)]">
            Catedral do Sagrado Coração de Jesus
          </h1>
          <p className="text-sm text-[var(--dash-text-secondary)] leading-relaxed">
            Novo portal em fase final de implantação para a Solenidade do Natal 2026. Acesso restrito à equipe pastoral e comunicação.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs font-semibold text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="pilot-password"
              className="block text-xs font-bold uppercase tracking-wider text-[var(--dash-text-secondary)] mb-1.5"
            >
              Senha de Acesso
            </label>
            <div className="relative flex items-center rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] focus-within:border-[var(--primary)]">
              <input
                id="pilot-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite a senha de homologação"
                autoComplete="current-password"
                autoFocus
                className="w-full px-4 py-3 pr-12 bg-transparent text-sm text-[var(--dash-text-primary)] outline-hidden min-h-[44px]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-1.5 p-2 rounded-lg text-[var(--dash-text-muted)] hover:text-[var(--dash-text-primary)] hover:bg-[var(--dash-surface-hover)] transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 transition-all shadow-sm cursor-pointer min-h-[44px] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Validando acesso...</span>
              </>
            ) : (
              <>
                <span>Acessar Portal Piloto</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-[var(--dash-border)] flex items-center justify-center gap-2 text-xs text-[var(--dash-text-muted)]">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>Diocese de Colatina • Acesso protegido</span>
        </div>
      </div>
    </div>
  );
}

export default function AcessoPilotoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--dash-bg)] text-[var(--dash-text-secondary)]">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      }
    >
      <PilotGateForm />
    </Suspense>
  );
}
