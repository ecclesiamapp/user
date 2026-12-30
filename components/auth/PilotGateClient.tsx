'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Church,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

export interface PublicStagingGateView {
  parishName: string;
  primaryColor: string;
  logoUrl: string | null;
  badgeText: string;
  title: string;
  subtitle: string;
  buttonText: string;
  footerText: string;
}

function PilotGateForm({ gate }: { gate: PublicStagingGateView }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/';

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);

  const accentColor = gate.primaryColor || '#6a1216';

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
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 bg-[var(--dash-bg)] text-[var(--dash-text-primary)] overflow-hidden">
      {/* Brilho radial sutil na cor primária da paróquia */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 25%, ${accentColor}14 0%, transparent 60%)`,
        }}
      />

      {/* Padrão diagonal/alternado oficial com Ícone EA Negativo (adaptativo Light/Dark via CSS mask) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[var(--dash-text-primary)] opacity-[0.045]"
        style={{
          WebkitMaskImage: "url('/images/brand/ea-negativo-pattern.webp')",
          maskImage: "url('/images/brand/ea-negativo-pattern.webp')",
          WebkitMaskRepeat: 'repeat',
          maskRepeat: 'repeat',
          WebkitMaskSize: '144px 144px',
          maskSize: '144px 144px',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
        }}
      />

      {/* Card Principal */}
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[var(--dash-surface)]/95 backdrop-blur-sm border border-[var(--dash-border)] shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-3">
          {/* Logo da Paróquia ou fallback */}
          <div
            className="mx-auto w-16 h-16 rounded-2xl flex items-center justify-center overflow-hidden border shadow-xs"
            style={{
              width: 64,
              height: 64,
              backgroundColor: `${accentColor}12`,
              borderColor: `${accentColor}35`,
              color: accentColor,
            }}
          >
            {gate.logoUrl && !logoError ? (
              <img
                src={gate.logoUrl}
                alt={`Brasão de ${gate.parishName}`}
                width={52}
                height={52}
                onError={() => setLogoError(true)}
                style={{ width: 52, height: 52, objectFit: 'contain' }}
                className="w-full h-full object-contain p-1.5"
              />
            ) : (
              <Church className="w-7 h-7" />
            )}
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <Lock className="w-3 h-3" />
            <span>{gate.badgeText}</span>
          </div>

          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--dash-text-primary)]">
            {gate.title}
          </h1>

          <p className="text-sm text-[var(--dash-text-secondary)] leading-relaxed">
            {gate.subtitle}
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
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ backgroundColor: accentColor }}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-slate-50 hover:opacity-90 transition-all shadow-sm cursor-pointer min-h-[44px] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Validando acesso...</span>
              </>
            ) : (
              <>
                <span>{gate.buttonText}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-[var(--dash-border)] flex items-center justify-center gap-2 text-xs text-[var(--dash-text-muted)]">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{gate.footerText}</span>
        </div>
      </div>

      {/* Selo discreto Ecclesiam App fora do card */}
      <div className="relative z-10 mt-5 flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--dash-border)] bg-[var(--dash-surface)]/80 text-xs text-[var(--dash-text-muted)]">
        <span
          aria-hidden="true"
          className="inline-block w-4 h-4 shrink-0"
          style={{
            backgroundColor: accentColor,
            WebkitMaskImage: "url('/images/brand/ea-negativo.webp')",
            maskImage: "url('/images/brand/ea-negativo.webp')",
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
            WebkitMaskSize: 'contain',
            maskSize: 'contain',
            WebkitMaskPosition: 'center',
            maskPosition: 'center',
          }}
        />
        <span>
          Powered by <strong className="font-semibold text-[var(--dash-text-secondary)]">Ecclesiam App</strong>
        </span>
      </div>
    </div>
  );
}

export function PilotGateClient({ initialGate }: { initialGate: PublicStagingGateView }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--dash-bg)] text-[var(--dash-text-secondary)]">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      }
    >
      <PilotGateForm gate={initialGate} />
    </Suspense>
  );
}
