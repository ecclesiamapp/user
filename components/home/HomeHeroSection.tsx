'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Clock, 
  Radio, 
  HeartHandshake, 
  Sparkles, 
  X, 
  ChevronRight, 
  ShieldCheck, 
  CheckCircle2,
  Play,
  Volume2
} from 'lucide-react';
import { useLiturgicalContext, getLiturgicalButtonStyle } from '@/components/brand/BrandContext';
import { LiturgicalGradientStrip } from '@/components/liturgy/LiturgicalGradientStrip';

interface HomeHeroSectionProps {
  parishName?: string;
  dioceseName?: string;
  isLive?: boolean;
  isLiveModalOpen?: boolean;
  setIsLiveModalOpen?: (open: boolean) => void;
}

export function HomeHeroSection({
  parishName = 'Catedral de Colatina',
  dioceseName = 'Diocese de Colatina',
  isLive = false,
  isLiveModalOpen: externalIsLiveOpen,
  setIsLiveModalOpen: externalSetIsLiveOpen,
}: HomeHeroSectionProps) {
  const [internalLiveModalOpen, setInternalLiveModalOpen] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const { theme: liturgicalTheme } = useLiturgicalContext();

  const isModalOpen = externalIsLiveOpen !== undefined ? externalIsLiveOpen : internalLiveModalOpen;
  const setModalOpen = externalSetIsLiveOpen !== undefined ? externalSetIsLiveOpen : setInternalLiveModalOpen;

  // Transmissão Oficial da Catedral de Colatina (YouTube Live)
  const cathedralLiveEmbedUrl = "https://www.youtube-nocookie.com/embed/live_stream?channel=@catedraldecolatina";
  const cathedralChannelUrl = "https://www.youtube.com/@catedraldecolatina";

  return (
    <div className="relative w-full -mt-20">
      {/* 1. HERO MONUMENTAL IMERSIVO (Catedral de Colatina • Acervo Oficial) */}
      <section className="relative w-full min-h-[580px] sm:min-h-[640px] lg:min-h-[700px] pt-36 pb-28 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center text-center overflow-hidden bg-[var(--brand-contrast-dark)]">
        
        {/* Fotografia Oficial da Catedral de Colatina em Alta Resolução (Interior - Nave Central e Altar) */}
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 scale-105 z-0"
          style={{
            backgroundImage: `url('/images/home/catedral-hero-coro.webp')`,
          }}
        />

        {/* Gradiente Cinematográfico Translúcido (Basalto Catedral #16181B para máxima legibilidade) */}
        <div 
          className="absolute inset-0 pointer-events-none z-2"
          style={{
            background: 'linear-gradient(to bottom, rgba(var(--brand-contrast-dark-rgb), 0.45) 0%, rgba(var(--brand-contrast-dark-rgb), 0.65) 50%, rgba(var(--brand-contrast-dark-rgb), 0.95) 100%)',
          }}
        />

        {/* Conteúdo Centralizado Monumental com Tipografia Sacra Cinzel & Cormorant */}
        <div className="relative z-10 max-w-4xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--brand-contrast-dark)]/85 backdrop-blur-md border border-[#C8A463]/50 text-xs font-bold text-[var(--brand-gold-500)] tracking-[0.18em] uppercase shadow-md font-sans">
              <Sparkles className="w-3.5 h-3.5 text-[var(--brand-gold-500)]" />
              <span>Casa de Fé, Oração e Acolhimento</span>
            </div>
          </div>

          <h1 className="font-cinzel text-3xl sm:text-5xl lg:text-6xl font-bold text-white tracking-[0.08em] uppercase leading-[1.15] drop-shadow-xl">
            Bem-vindo à Catedral do <span className="text-[var(--brand-gold-500)]">Sagrado Coração de Jesus</span>
          </h1>

          <p className="font-serif italic text-base sm:text-xl text-[#F8F7F4]/90 leading-relaxed max-w-2xl mx-auto font-light drop-shadow-md">
            A Casa Mãe da Diocese de Colatina abre seus braços e seu coração para acolher você e sua família em comunidade.
          </p>

          {/* Botões de Ação na Dobra de Destaque */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 sm:gap-4 font-sans">
            <Link
              href="/agenda-liturgica"
              style={getLiturgicalButtonStyle(liturgicalTheme)}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border hover:brightness-110 font-extrabold text-xs sm:text-sm uppercase tracking-wider transition-all cursor-pointer min-h-[44px]"
            >
              <Clock className="w-4 h-4" />
              <span>Agenda Litúrgica</span>
            </Link>

            <button
              onClick={() => setModalOpen(true)}
              type="button"
              className={`inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[var(--brand-contrast-dark)]/90 backdrop-blur-md text-white font-bold text-xs sm:text-sm uppercase tracking-wider border shadow-lg transition-all cursor-pointer group min-h-[44px] ${
                isLive
                  ? 'hover:bg-[#8B1E22]/60 border-[#D32F2F]'
                  : 'hover:bg-[#8B1E22]/40 border-[#C8A463]/50'
              }`}
            >
              {isLive ? (
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D32F2F] opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-[#D32F2F]" />
                </span>
              ) : (
                <Play className="w-4 h-4 text-[var(--brand-gold-500)] shrink-0" />
              )}
              <span>{isLive ? 'Assistir Missa Ao Vivo' : 'Assistir Santas Missas'}</span>
            </button>
          </div>

          {/* Badge Informativo do Vídeo Ambiente Ativo */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-xs text-[#C8A463] font-sans">
            <span className="inline-flex items-center gap-1.5 font-medium tracking-wide">
              {isLive ? (
                <Radio className="w-3.5 h-3.5 shrink-0 text-[#D32F2F] animate-pulse" />
              ) : (
                <Play className="w-3.5 h-3.5 shrink-0 text-[var(--brand-gold-500)]" />
              )}
              <span>
                {isLive ? 'Transmissão Ao Vivo Ativa' : 'Canal Oficial da Catedral'}
              </span>
              <span className="hidden sm:inline" aria-hidden="true">•</span>
            </span>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center px-2 sm:px-0 underline hover:text-white font-bold cursor-pointer transition-colors"
            >
              {isLive ? 'Abrir Transmissão com som' : 'Ver celebrações no YouTube'}
            </button>
          </div>
        </div>
      </section>

      {/* 2. FLOATING SCHEDULE CARD (St. Patrick's "Today's Schedule" — 3 Colunas Alabastro / Modo Escuro Nobre) */}
      <div className="relative z-20 max-w-[1240px] mx-auto px-4 sm:px-6 -mt-16 sm:-mt-20">
        <div
          className="bg-[var(--dash-surface)] rounded-2xl border border-[var(--dash-border)] shadow-xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 divide-y md:divide-y-0 md:divide-x divide-[#E8DFD3] dark:divide-[#2E353F] transition-colors duration-200"
        >
          
          {/* Coluna 1: Celebração de Hoje */}
          <div className="flex flex-col justify-between space-y-3 md:pr-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#8B1E22]/10 text-[#8B1E22] dark:bg-[#8B1E22]/30 dark:text-[#FFCC36] text-[11px] font-bold uppercase tracking-wider border border-[#8B1E22]/20 dark:border-[#FFCC36]/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8B1E22] dark:bg-[#FFCC36]" />
                  Celebração de Hoje
                </span>
                <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                  Confirmada
                </span>
              </div>
              <h3 className="font-cinzel text-lg font-bold text-[var(--dash-text-primary)] uppercase tracking-wide mt-2">
                Santas Missas na Catedral
              </h3>
              <div className="text-2xl sm:text-3xl font-black text-[#8B1E22] dark:text-[#FFA82A] tabular-nums mt-1 font-sans">
                19:00 <span className="text-xs font-semibold text-[var(--dash-text-secondary)] tracking-normal">(Seg a Sáb)</span>
              </div>
              <p className="text-xs text-[var(--dash-text-secondary)] mt-1.5 leading-snug">
                <strong>Domingos:</strong> 07:00 • 09:00 • 19:00
              </p>
              <p className="text-[11px] text-[var(--dash-text-muted)] mt-0.5">
                Sexta-feira também às 12:00 (Missa do Meio-Dia)
              </p>
            </div>

            <Link
              href="/agenda-liturgica"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-twilight)] dark:text-[#FFCC36] hover:text-[#FFA82A] transition-colors pt-2 min-h-[44px]"
            >
              <span>Ver agenda da semana</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Coluna 2: Sacramento do Perdão (Confissões) */}
          <div className="flex flex-col justify-between space-y-3 pt-6 md:pt-0 md:px-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFA82A]/15 text-[#B75319] dark:text-[#FFA82A] text-[11px] font-bold uppercase tracking-wider border border-[#FFA82A]/20 dark:border-[#FFA82A]/30">
                <HeartHandshake className="w-3 h-3 text-[#B75319] dark:text-[#FFA82A]" />
                Sacramento do Perdão
              </span>
              <h3 className="font-cinzel text-lg font-bold text-[var(--dash-text-primary)] uppercase tracking-wide mt-2">
                Confissões & Atendimento
              </h3>
              <div className="text-2xl sm:text-3xl font-extrabold text-[var(--dash-text-primary)] tabular-nums mt-1 font-sans">
                14:30 às 16:30
              </div>
              <p className="text-xs text-[var(--dash-text-secondary)] mt-1 leading-snug">
                Terças e Quintas-feiras com os Padres da Catedral
              </p>
            </div>

            <Link
              href="/agenda-liturgica"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-twilight)] dark:text-[#FFCC36] hover:text-[#FFA82A] transition-colors pt-2 min-h-[44px]"
            >
              <span>Ver horários e orientações</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Coluna 3: Expediente Paroquial */}
          <div className="flex flex-col justify-between space-y-3 pt-6 md:pt-0 md:pl-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#356B58]/10 text-[#356B58] dark:bg-emerald-500/20 dark:text-emerald-300 text-[11px] font-bold uppercase tracking-wider border border-[#356B58]/20 dark:border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3 text-[#356B58] dark:text-emerald-400" />
                Expediente Paroquial
              </span>
              <h3 className="font-cinzel text-lg font-bold text-[var(--dash-text-primary)] uppercase tracking-wide mt-2">
                Secretaria Aberta
              </h3>
              <div className="text-xs text-[var(--dash-text-secondary)] space-y-1 mt-2">
                <p><strong>Segunda a Sexta:</strong> 08:00 às 18:00</p>
                <p><strong>Sábado:</strong> 08:00 às 12:00</p>
              </div>
              <p className="text-xs text-[var(--dash-text-muted)] mt-1">
                Plantão de atendimento presencial e via WhatsApp
              </p>
            </div>

            <a
              href="#secretaria"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-twilight)] dark:text-[#FFCC36] hover:text-[#FFA82A] transition-colors pt-2 min-h-[44px]"
            >
              <span>Pedir certidão ou agendamento</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </div>

        </div>
      </div>

      {/* 2.5 FAIXA LITÚRGICA ÚNICA (10px degradê + Tempo Litúrgico / Santo Mártir ao centro) */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 mt-5">
        <LiturgicalGradientStrip />
      </div>

      {/* 3. MODAL DE TRANSMISSÃO AO VIVO COM VÍDEO OFICIAL DE ST. PATRICK'S */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl bg-[#16181B] rounded-2xl border border-[#C8A463]/50 shadow-2xl overflow-hidden text-white flex flex-col">
            {/* Cabeçalho do Modal */}
            <div className="p-4 sm:p-5 border-b border-[#2B2A28] flex items-center justify-between">
              <div className="flex items-center gap-3">
                {isLive ? (
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D32F2F] opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-[#D32F2F]" />
                  </span>
                ) : (
                  <Play className="w-4 h-4 text-[#FFCC36] shrink-0" />
                )}
                <div>
                  <h4 className="font-cinzel text-base sm:text-lg font-bold text-white uppercase tracking-wider leading-tight">
                    {isLive ? 'Transmissão Ao Vivo • Catedral de Colatina' : 'Santas Missas • Catedral de Colatina'}
                  </h4>
                  <p className="text-xs text-[#C8A463]">
                    Canal Oficial no YouTube: @catedraldecolatina
                  </p>
                </div>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl text-[#A39E98] hover:text-white hover:bg-[var(--dash-surface)]/10 transition-colors cursor-pointer"
                aria-label="Fechar vídeo"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Player do Vídeo do YouTube */}
            <div className="relative w-full aspect-video bg-black">
              <iframe
                src={cathedralLiveEmbedUrl}
                title="Catedral de Colatina • Transmissão Litúrgica Oficial"
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            {/* Rodapé do Modal com Informações Pastorais */}
            <div className="p-4 bg-[#0E1012] border-t border-[#2B2A28] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#A39E98]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#FFA82A]" />
                <span>Transmissão litúrgica oficial da Diocese de Colatina.</span>
              </div>
              <a
                href={cathedralChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#FFCC36] hover:underline"
              >
                Canal Oficial no YouTube →
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
