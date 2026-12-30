'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Church, Menu, X, ArrowLeft, Navigation, ShieldCheck, Home, LayoutGrid } from 'lucide-react';
import { Community } from '@/types';
import { AccessibilityFontScaleControl } from './AccessibilityFontScaleControl';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { useAdminSession } from '@/lib/hooks/useAdminSession';

interface CommunityHeaderProps {
  community: Community;
  googleMapsUrl?: string;
}

export function CommunityHeader({ community, googleMapsUrl }: CommunityHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { hasAdminSession } = useAdminSession();

  const navLinks = [
    { label: 'Horários', href: '#horarios' },
    { label: 'Avisos', href: '#avisos' },
    { label: 'Calendário', href: '#calendario' },
    { label: 'Liderança CPC', href: '#cpc' },
    { label: 'Como Chegar', href: '#localizacao' },
    { label: 'Doações', href: '#doacoes' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full transition-all">
      {/* 1. Top Utility Bar com Rotas Claras de Retorno e Acessibilidade */}
      <div className="w-full bg-[var(--chrome-red)] border-b border-[var(--chrome-red-border)] py-1.5 px-3 sm:px-6 transition-colors duration-200">
        <div className="max-w-[1240px] mx-auto flex items-center justify-between gap-2 text-xs text-[#F6F2EB]">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--dash-surface)]/10 hover:bg-[var(--dash-surface)]/20 border border-[#C8A463]/35 text-[#F6F2EB] hover:text-[#FFA82A] font-semibold transition-colors shrink-0 min-h-[36px]"
              title="Voltar para a página inicial do Portal da Catedral"
            >
              <Home className="w-3.5 h-3.5 text-[#FFA82A] shrink-0" />
              <span>Portal da Catedral</span>
            </Link>

            <span className="text-[#C8A463]/60 hidden md:inline" aria-hidden="true">/</span>

            <Link
              href="/comunidades"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--dash-surface)]/10 hover:bg-[var(--dash-surface)]/20 border border-[#C8A463]/35 text-[#F6F2EB] hover:text-[#FFA82A] font-semibold transition-colors shrink-0 min-h-[36px]"
              title="Ver todas as comunidades da paróquia"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#FFA82A] shrink-0" />
              <span className="hidden sm:inline">Todas as Comunidades</span>
              <span className="sm:hidden">Comunidades</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Controle de Redimensionamento de Fonte (TASK-41B) */}
            <AccessibilityFontScaleControl />

            {/* Alternador Claro / Escuro */}
            <ThemeToggle />

            {/* Atalho ao Painel da Comunidade para Usuário Logado */}
            {hasAdminSession && (
              <Link
                href="/admin/comunidades"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 hover:text-amber-200 border border-amber-500/40 text-xs font-bold transition-colors min-h-[36px]"
                title="Voltar ao Painel da Comunidade"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Painel Admin</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* 2. Floating Navbar Minimalista e Elegante da Comunidade */}
      <div className="max-w-[1240px] mx-auto px-3 sm:px-6 py-2.5">
        <div className="rounded-2xl bg-[var(--dash-surface)]/95 backdrop-blur-md border border-[#DDD3C4] shadow-md shadow-black/5 px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo / Insígnia da Comunidade */}
          <Link
            href={`/comunidades/${community.slug || ''}`}
            className="flex items-center gap-3 min-w-0 group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B1E22] to-[#5E1417] border border-[#FFA82A]/40 text-[#FFA82A] flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
              <Church className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold text-amber-600 tracking-wider block">
                {community.is_headquarters ? 'Catedral Diocesana' : 'Comunidade Eclesial'}
              </span>
              <p className="text-sm font-bold text-[#2D1A16] truncate font-serif">
                {community.name}
              </p>
            </div>
          </Link>

          {/* Links de Âncora Centrais (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#5A483E] hover:text-[#2D1A16] hover:bg-[#F3EFE7] transition-all min-h-[38px] flex items-center"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Ações à Direita */}
          <div className="flex items-center gap-2">
            {googleMapsUrl && (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#2D1A16] font-bold text-xs transition-all shadow-xs min-h-[44px]"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Como Chegar</span>
              </a>
            )}

            {/* Botão Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 rounded-xl bg-[#F3EFE7] text-[#2D1A16] hover:bg-[#EAE4D7] border border-[#DDD3C4] min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
              aria-label="Abrir Menu de Navegação"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Menu Dropdown Mobile */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-2 p-3 rounded-2xl bg-[var(--dash-surface)]/98 backdrop-blur-md border border-[#DDD3C4] shadow-xl space-y-1 animate-in fade-in slide-in-from-top-2">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#2D1A16] hover:bg-[#F3EFE7] transition-colors min-h-[44px] flex items-center"
              >
                {link.label}
              </a>
            ))}

            <div className="pt-2 border-t border-[var(--dash-border)] flex flex-col gap-2">
              <div className="flex items-center justify-between px-3 py-2 bg-[var(--dash-surface-secondary)]/60 rounded-xl">
                <span className="text-xs font-semibold text-[#2D1A16]">Acessibilidade:</span>
                <AccessibilityFontScaleControl />
              </div>

              {googleMapsUrl && (
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-amber-500 text-[#2D1A16] font-bold text-xs min-h-[44px]"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Traçar Rota no Google Maps</span>
                </a>
              )}
              {hasAdminSession && (
                <Link
                  href="/admin/comunidades"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-800 dark:text-amber-300 font-bold text-xs min-h-[44px]"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-500" />
                  <span>Voltar ao Painel da Comunidade</span>
                </Link>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <Link
                  href="/comunidades"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[var(--dash-bg)] border border-[var(--dash-border)] text-xs font-semibold text-[var(--dash-text-primary)] hover:border-[#8B1E22]/50 min-h-[44px]"
                >
                  <LayoutGrid className="w-4 h-4 text-[#8B1E22] dark:text-[#FFA82A]" />
                  <span>Todas as Comunidades</span>
                </Link>

                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#8B1E22] hover:bg-[#6E171B] text-xs font-bold text-white min-h-[44px]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Portal da Catedral</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
