'use client';

import React from 'react';
import Link from 'next/link';
import {
  Church,
  UserCheck,
  Sparkles,
  Calendar,
  ArrowRight,
  ShieldCheck,
  Heart,
} from 'lucide-react';
import { useLiturgicalContext, getLiturgicalButtonStyle } from '@/components/brand/BrandContext';

export function MeuEspacoHomeBanner() {
  const { theme: liturgicalTheme } = useLiturgicalContext();

  return (
    <section
      className="w-full rounded-3xl bg-[var(--surface-ivory)] dark:bg-gradient-to-r dark:from-[var(--brand-contrast-dark)] dark:via-[var(--brand-contrast-dark-deep)] dark:to-[var(--brand-contrast-dark)] border border-[var(--surface-ivory-border)] shadow-xl overflow-hidden p-6 sm:p-8 lg:p-10 text-[var(--surface-ivory-text)] relative transition-colors duration-200"
    >
      {/* Decorative Aura */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-[#8B1E22]/10 via-[#C8A463]/10 to-transparent blur-3xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
        <div className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B1E22]/10 dark:bg-[#C8A463]/15 text-[#8B1E22] dark:text-[#FFCC36] border border-[#8B1E22]/25 dark:border-[#C8A463]/30 text-xs font-bold uppercase tracking-wider font-serif">
            <Sparkles className="w-3.5 h-3.5" />
            Portal do Paroquiano • Catedral de Colatina
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black text-[var(--surface-ivory-text)] tracking-tight leading-tight">
            Meu Espaço Paroquial
          </h2>

          <p className="text-sm sm:text-base text-[var(--surface-ivory-muted)] leading-relaxed font-sans">
            Um ambiente acolhedor e sem senhas difíceis. Acompanhe seus agendamentos com os 4
            padres da Catedral, visualize suas intenções de Santa Missa (Púlpito A4), escolha sua
            Comunidade (CEB) de coração e viva sua fé em comunhão.
          </p>

          {/* Feature Badges */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--dash-surface)]/80 dark:bg-[var(--brand-contrast-dark-deep)] border border-[var(--surface-ivory-border)] text-[var(--surface-ivory-text)]">
              <UserCheck className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#C8A463]" />
              Agendamentos com os Padres
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--dash-surface)]/80 dark:bg-[var(--brand-contrast-dark-deep)] border border-[var(--surface-ivory-border)] text-[var(--surface-ivory-text)]">
              <Sparkles className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#C8A463]" />
              Intenções (Púlpito A4)
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--dash-surface)]/80 dark:bg-[var(--brand-contrast-dark-deep)] border border-[var(--surface-ivory-border)] text-[var(--surface-ivory-text)]">
              <Church className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#C8A463]" />
              Sua Comunidade (CEB)
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--dash-surface)]/80 dark:bg-[var(--brand-contrast-dark-deep)] border border-[var(--surface-ivory-border)] text-[var(--surface-ivory-text)]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Acesso Simples via WhatsApp
            </span>
          </div>
        </div>

        {/* CTA Button */}
        <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-3">
          <Link
            href="/meu-espaco"
            style={getLiturgicalButtonStyle(liturgicalTheme)}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl border hover:brightness-110 font-bold text-xs uppercase tracking-wider transition-all shadow-xl min-h-[48px] cursor-pointer"
          >
            <span>Acessar Meu Espaço</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <span className="text-[11px] text-[var(--surface-ivory-muted)] text-center lg:text-right">
            Disponível para todos os paroquianos
          </span>
        </div>
      </div>
    </section>
  );
}

