'use client';

import React, { useState } from 'react';
import {
  Smartphone,
  Monitor,
  Sun,
  Moon,
  Clock,
  Sparkles,
  Play,
  Cross,
  Menu,
  Radio,
  ExternalLink,
} from 'lucide-react';
import { BrandColors, BrandFonts, BrandLogos } from '@/lib/brand';
import { useLiturgicalContext, getLiturgicalButtonStyle } from '@/components/brand/BrandContext';

interface BrandLivePreviewMockupProps {
  colors: BrandColors;
  fonts: BrandFonts;
  logos: BrandLogos;
  parishName?: string;
  tagline?: string;
}

export function BrandLivePreviewMockup({
  colors,
  fonts,
  logos,
  parishName = 'Catedral',
  tagline = 'Sagrado Coração de Jesus',
}: BrandLivePreviewMockupProps) {
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'mobile'>('desktop');
  const [previewTheme, setPreviewTheme] = useState<'light' | 'dark'>('light');
  const { season, theme: liturgicalTheme } = useLiturgicalContext();

  const isDark = previewTheme === 'dark';
  const pageBg = isDark ? '#0E1012' : colors.background || '#FFFFFF';
  const chromeBg = isDark ? '#16181B' : colors.primary || '#8B1E22';
  const blockBg = isDark ? '#16181B' : colors.surface || '#F6F0E4';
  const blockBorder = isDark ? 'rgba(200, 164, 99, 0.35)' : '#E5D9C3';
  const blockText = isDark ? '#FAF6F0' : '#2B1810';
  const blockMuted = isDark ? '#CBD5E1' : '#5C4438';
  const quickBarBg = isDark ? '#1B1E22' : '#FFFFFF';
  const quickBarBorder = isDark ? '#2E353F' : '#E8DFD3';

  // Evita que cor secundária branca deixe textos dourados apagados
  const rawSecondary = (colors.secondary || '').trim().toUpperCase();
  const accentColor =
    !rawSecondary || rawSecondary === '#FFFFFF' || rawSecondary === '#FFF'
      ? '#FFCC36'
      : colors.secondary;
  const twilightColor = colors.twilight || '#03637A';

  const headerLogo = logos.main_url || logos.negative_url;
  const footerLogo = logos.negative_url || logos.main_url;
  const liturgicalBtnStyle: React.CSSProperties = {
    background: `linear-gradient(135deg, ${colors.primary || '#8B1E22'} 0%, ${colors.primary_hover || '#6E161A'} 100%)`,
    borderColor: 'rgba(200, 164, 99, 0.40)',
    color: '#FAF6F0',
  };

  return (
    <div className="space-y-3">
      {/* Controles do Mockup: Claro/Escuro + Desktop/Mobile + Ver Site */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--dash-text-primary)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#FFA82A]" />
            <span>Mockup Real em Tempo Real</span>
          </h3>
          <p className="text-[11px] text-[var(--dash-text-secondary)]">
            Prévia fiel antes de clicar em <strong>Aplicar ao Site</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Toggle Claro / Escuro */}
          <div className="flex items-center gap-1 bg-[var(--dash-surface-hover)] p-1 rounded-xl border border-[var(--dash-border)]">
            <button
              type="button"
              onClick={() => setPreviewTheme('light')}
              className={`flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-lg font-semibold transition-all cursor-pointer ${
                !isDark
                  ? 'bg-[var(--dash-surface)] text-[var(--dash-text-primary)] shadow-xs'
                  : 'text-[var(--dash-text-secondary)]'
              }`}
            >
              <Sun className="w-3 h-3 text-amber-500" />
              <span>Claro</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewTheme('dark')}
              className={`flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-lg font-semibold transition-all cursor-pointer ${
                isDark
                  ? 'bg-[var(--dash-surface)] text-[var(--dash-text-primary)] shadow-xs'
                  : 'text-[var(--dash-text-secondary)]'
              }`}
            >
              <Moon className="w-3 h-3 text-indigo-400" />
              <span>Escuro</span>
            </button>
          </div>

          {/* Toggle Desktop / Mobile */}
          <div className="flex items-center gap-1 bg-[var(--dash-surface-hover)] p-1 rounded-xl border border-[var(--dash-border)]">
            <button
              type="button"
              onClick={() => setDeviceMode('desktop')}
              className={`flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-lg font-semibold transition-all cursor-pointer ${
                deviceMode === 'desktop'
                  ? 'bg-[#FFA82A] text-[#2D1A16] font-bold shadow-xs'
                  : 'text-[var(--dash-text-secondary)]'
              }`}
            >
              <Monitor className="w-3 h-3" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setDeviceMode('mobile')}
              className={`flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-lg font-semibold transition-all cursor-pointer ${
                deviceMode === 'mobile'
                  ? 'bg-[#FFA82A] text-[#2D1A16] font-bold shadow-xs'
                  : 'text-[var(--dash-text-secondary)]'
              }`}
            >
              <Smartphone className="w-3 h-3" />
              <span>Mobile</span>
            </button>
          </div>

          {/* Link direto para o Site */}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] hover:bg-[var(--dash-surface-hover)] text-[11px] font-bold text-[var(--dash-text-primary)] transition-colors shadow-2xs"
            title="Abrir o portal público em nova aba"
          >
            <ExternalLink className="w-3 h-3 text-[#8B1E22] dark:text-[#FFA82A]" />
            <span>Ver Site</span>
          </a>
        </div>
      </div>

      {/* Palco do Mockup */}
      <div className="w-full rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface-hover)]/40 p-3 sm:p-5 flex justify-center overflow-x-auto">
        <div
          className={`transition-all duration-300 rounded-2xl overflow-hidden border border-[var(--dash-border)] shadow-2xl ${
            deviceMode === 'mobile' ? 'w-[340px] max-w-full' : 'w-full'
          }`}
          style={{
            backgroundColor: pageBg,
            fontFamily: fonts.body ? `'${fonts.body}', sans-serif` : 'sans-serif',
          }}
        >
          {/* Barra Browser / Status */}
          <div className="bg-[#1B1E22] text-[#CBD5E1] text-[10px] px-3 py-1.5 flex items-center justify-between border-b border-white/10">
            <span className="truncate font-mono opacity-80">
              {deviceMode === 'mobile' ? '09:41 • 5G' : 'catedraldecolatina.org.br'}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[var(--dash-surface)]/10 text-[9px] font-semibold">
              {isDark ? 'Tema Escuro' : 'Tema Claro'}
            </span>
          </div>

          {/* 1. MENU PRINCIPAL (VERMELHO INTENSO NO TEMA CLARO) */}
          <header
            className="px-3.5 py-2.5 flex items-center justify-between gap-2 border-b transition-colors"
            style={{
              backgroundColor: chromeBg,
              borderColor: 'rgba(200, 164, 99, 0.35)',
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              {headerLogo ? (
                <img
                  src={headerLogo}
                  alt="Logo"
                  className="w-8 h-8 object-contain shrink-0 rounded-md"
                />
              ) : (
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-[#C8A463]/40"
                  style={{ backgroundColor: 'rgba(0,0,0,0.2)', color: accentColor }}
                >
                  <Cross className="w-4 h-4" />
                </div>
              )}
              <div className="min-w-0">
                <p className="font-cinzel text-[11px] font-bold uppercase tracking-wider text-[#FAF6F0] truncate">
                  {parishName.includes('Catedral') ? 'Catedral' : parishName}
                </p>
                <p className="font-serif text-[10px] italic truncate" style={{ color: accentColor }}>
                  {tagline}
                </p>
              </div>
            </div>

            {deviceMode === 'desktop' ? (
              <div className="flex items-center gap-3 text-[9px] font-bold uppercase tracking-wide text-[#FAF6F0]/90 shrink-0">
                <span>Liturgia ⌄</span>
                <span>Secretaria ⌄</span>
                <span>A Catedral ⌄</span>
                <span>Comunidades</span>
              </div>
            ) : (
              <div className="p-1.5 rounded-lg border border-white/20 text-white shrink-0">
                <Menu className="w-4 h-4" />
              </div>
            )}
          </header>

          {/* 2. HERO FOTOGRÁFICO */}
          <div className="relative px-4 pt-7 pb-10 text-center overflow-hidden bg-[#1D1210]">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-55"
              style={{ backgroundImage: `url('/images/home/catedral-hero-coro.webp')` }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to bottom, rgba(45, 10, 10, 0.45), rgba(30, 8, 8, 0.85))',
              }}
            />
            <div className="relative z-10 space-y-2.5 max-w-md mx-auto">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/55 border border-[#C8A463]/40 text-[8px] font-bold uppercase tracking-widest"
                  style={{ color: accentColor }}
                >
                  Casa de Fé, Oração e Acolhimento
                </span>
              </div>

              <h2 className="font-cinzel text-sm sm:text-base font-bold uppercase tracking-wider text-white leading-snug">
                Bem-vindo à Catedral do{' '}
                <span style={{ color: accentColor }}>Sagrado Coração de Jesus</span>
              </h2>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <span
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[9px] font-extrabold uppercase border"
                  style={liturgicalBtnStyle}
                >
                  <Clock className="w-3 h-3" />
                  Agenda Litúrgica
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase text-white bg-black/65 border border-[#C8A463]/40">
                  <Play className="w-3 h-3" style={{ color: accentColor }} />
                  Assistir Santas Missas
                </span>
              </div>
            </div>
          </div>

          {/* 3. BARRA RÁPIDA SOBREPOSTA + CORPO DO SITE */}
          <div className="px-3.5 sm:px-4 pb-4 space-y-3 transition-colors" style={{ backgroundColor: pageBg }}>
            {/* Card branco de horários sobreposto ao Hero */}
            <div
              className="-mt-5 relative z-20 rounded-xl border p-2.5 shadow-md grid grid-cols-3 gap-2 text-left"
              style={{
                backgroundColor: quickBarBg,
                borderColor: quickBarBorder,
                color: blockText,
              }}
            >
              <div>
                <p className="text-[7px] font-bold uppercase text-[#8B1E22] dark:text-[#FFCC36]">
                  Celebração de Hoje
                </p>
                <p className="font-cinzel text-[11px] font-black mt-0.5">19:00</p>
                <p className="text-[7px] font-bold mt-0.5" style={{ color: isDark ? '#FFCC36' : twilightColor }}>
                  Ver agenda ›
                </p>
              </div>
              <div className="border-l pl-2" style={{ borderColor: quickBarBorder }}>
                <p className="text-[7px] font-bold uppercase text-[#B75319] dark:text-[#FFCC36]">
                  Confissões
                </p>
                <p className="font-cinzel text-[11px] font-black mt-0.5">14:30–16:30</p>
                <p className="text-[7px] font-bold mt-0.5" style={{ color: isDark ? '#FFCC36' : twilightColor }}>
                  Orientações ›
                </p>
              </div>
              <div className="border-l pl-2" style={{ borderColor: quickBarBorder }}>
                <p className="text-[7px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                  Secretaria
                </p>
                <p className="font-cinzel text-[11px] font-black mt-0.5">08:00–18:00</p>
                <p className="text-[7px] font-bold mt-0.5" style={{ color: isDark ? '#FFCC36' : twilightColor }}>
                  Atendimento ›
                </p>
              </div>
            </div>

            {/* Faixa Litúrgica Única de 10px */}
            <div className="relative w-full flex items-center justify-center py-1.5">
              <div
                className="w-full h-[6px] rounded-full"
                style={{
                  background: `linear-gradient(90deg, transparent 0%, ${liturgicalTheme.hex} 18%, ${liturgicalTheme.hexSoft} 50%, ${liturgicalTheme.hex} 82%, transparent 100%)`,
                }}
              />
              <span
                className="absolute px-2.5 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider text-[#FAF6F0] shadow-xs"
                style={{
                  background: `linear-gradient(135deg, ${liturgicalTheme.hex} 0%, ${liturgicalTheme.hexSoft} 100%)`,
                }}
              >
                {season}
              </span>
            </div>

            {/* Bloco de Destaque 1: YouTube / Transmissão (MARFIM NO TEMA CLARO) */}
            <div
              className="rounded-2xl border p-3.5 space-y-2 transition-colors"
              style={{
                backgroundColor: blockBg,
                borderColor: blockBorder,
                color: blockText,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border"
                  style={{
                    borderColor: blockBorder,
                    color: isDark ? '#FFCC36' : colors.primary,
                    backgroundColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.75)',
                  }}
                >
                  <Radio className="w-2.5 h-2.5" />
                  Transmissão YouTube
                </span>
                <span
                  className="px-2 py-1 rounded-lg text-[9px] font-bold uppercase text-white"
                  style={{ backgroundColor: colors.primary }}
                >
                  Modo Teatro
                </span>
              </div>
              <p className="font-cinzel text-xs font-bold uppercase" style={{ color: blockText }}>
                Santa Missa no Altar-Mor
              </p>
              <p className="text-[10px]" style={{ color: blockMuted }}>
                Bloco em {isDark ? 'Tema Escuro' : 'Marfim'} sobre fundo{' '}
                {isDark ? 'Escuro' : 'Branco'}.
              </p>
            </div>

            {/* Bloco de Destaque 2: Portal do Paroquiano / Mini-sites (MARFIM NO TEMA CLARO) */}
            <div
              className="rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-colors"
              style={{
                backgroundColor: blockBg,
                borderColor: blockBorder,
                color: blockText,
              }}
            >
              <div className="min-w-0">
                <p className="text-xs font-bold truncate" style={{ color: blockText }}>
                  Meu Espaço Paroquial & Mini-sites (CEBs)
                </p>
                <p className="text-[10px] truncate" style={{ color: blockMuted }}>
                  Agendamentos, Intenções e Comunidades com a mesma paleta.
                </p>
              </div>
              <span
                className="px-2.5 py-1.5 rounded-xl text-[10px] font-bold uppercase shrink-0 border"
                style={liturgicalBtnStyle}
              >
                Acessar
              </span>
            </div>
          </div>

          {/* 4. RODAPÉ (VERMELHO INTENSO NO TEMA CLARO) */}
          <footer
            className="px-4 py-3.5 border-t-2 transition-colors flex items-center justify-between gap-3"
            style={{
              backgroundColor: chromeBg,
              borderColor: '#C8A463',
              color: '#FAF6F0',
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              {footerLogo ? (
                <img src={footerLogo} alt="Logo Rodapé" className="w-6 h-6 object-contain shrink-0" />
              ) : (
                <Cross className="w-4 h-4 shrink-0" style={{ color: accentColor }} />
              )}
              <div className="min-w-0">
                <p className="font-cinzel text-[10px] font-bold uppercase truncate text-white">
                  Catedral do Sagrado Coração de Jesus
                </p>
                <p className="text-[9px] text-[#F3E6D3] truncate">
                  © 2026 • Diocese de Colatina
                </p>
              </div>
            </div>
            <span className="text-[9px] font-semibold shrink-0" style={{ color: accentColor }}>
              Secretaria • CEBs
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}
