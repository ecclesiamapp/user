'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Clock, 
  Radio, 
  HeartHandshake, 
  Church, 
  X, 
  ChevronRight, 
  ShieldCheck, 
  CheckCircle2,
  Play,
  Volume2
} from 'lucide-react';
import {
  useLiturgicalContext,
} from '@/components/brand/BrandContext';
import {
  HeroJubileeBannerDesktop,
  HeroJubileeBannerMobileBadge,
} from '@/components/home/HeroJubileeBanner';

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
      {/* 1. HERO MONUMENTAL IMERSIVO (Design System Oficial • Vinho Sagrado & Tipografia Editorial) */}
      <section className="relative w-full min-h-[580px] sm:min-h-[640px] lg:min-h-[700px] pt-[218px] md:pt-[248px] lg:pt-[274px] xl:pt-[294px] pb-28 px-4 sm:px-6 lg:px-8 flex flex-col justify-center md:justify-start items-center text-center overflow-hidden bg-[#4A0C0F]">
        {/* Fotografia Oficial da Catedral de Colatina (Presbitério & Crucifixo centralizados) */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 scale-105 z-0"
          style={{
            backgroundImage: `url('/images/home/catedral-hero-coro.webp')`,
          }}
        />

        {/* Color Wash Duotone em Vinho Sagrado (#681317) */}
        <div
          className="absolute inset-0 pointer-events-none z-1 bg-[#681317]/75 mix-blend-multiply"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 pointer-events-none z-2"
          style={{
            background:
              'linear-gradient(180deg, rgba(74, 12, 15, 0.58) 0%, rgba(104, 19, 23, 0.68) 55%, rgba(58, 9, 12, 0.88) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Estandarte Oficial 100 Anos (Desktop/Tablet e Mobile) */}
        <HeroJubileeBannerDesktop />
        <HeroJubileeBannerMobileBadge />

        {/* Conteúdo Centralizado Editorial */}
        <div className="relative z-10 max-w-6xl w-full mx-auto flex flex-col items-center space-y-4 sm:space-y-5">
          <span className="font-cinzel text-sm sm:text-xl font-semibold text-[#FAF6F0]/95 tracking-[0.32em] uppercase drop-shadow-sm">
            Paróquia
          </span>

          <h1 className="font-cinzel text-[clamp(1.65rem,4.3vw,4.25rem)] md:whitespace-nowrap font-bold text-[#FAF6F0] leading-[1.08] tracking-[0.03em] drop-shadow-xl">
            Sagrado Coração de Jesus
          </h1>

          <span className="font-cinzel text-base sm:text-2xl font-semibold text-[#FAF6F0]/95 tracking-[0.36em] uppercase drop-shadow-sm">
            Catedral
          </span>

          <p className="font-sans text-sm sm:text-base text-[#FAF6F0]/90 leading-relaxed max-w-xl mx-auto font-normal pt-1 drop-shadow-md">
            A casa mãe da Diocese de Colatina abre seus braços e seu coração para acolher você e sua família em comunidade!
          </p>

          {/* CTA Principal Pill + Ação Ao Vivo */}
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3 font-sans">
            <a
              href="#horarios-hoje"
              className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-[#FAF6F0] hover:bg-[#F3EADF] text-[#1E1412] font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-xl transition-all hover:scale-[1.02] min-h-[44px]"
            >
              SEJA BEM VINDO!
            </a>

            {isLive && (
              <button
                onClick={() => setModalOpen(true)}
                type="button"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#4A0C0F]/85 hover:bg-[#681317] text-[#FAF6F0] font-bold text-xs uppercase tracking-wider border border-[#FAF6F0]/35 shadow-lg transition-all cursor-pointer min-h-[44px]"
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D32F2F] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#D32F2F]" />
                </span>
                <span>Missa Ao Vivo</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. FLOATING SCHEDULE CARD (St. Patrick's "Today's Schedule" — 3 Colunas Alabastro / Modo Escuro Nobre) */}
      <div id="horarios-hoje" className="relative z-20 max-w-[1240px] mx-auto px-4 sm:px-6 -mt-16 sm:-mt-20">
        <div
          className="bg-[var(--dash-surface)] rounded-2xl border border-[var(--dash-border)] shadow-xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 divide-y md:divide-y-0 md:divide-x divide-[#E8DFD3] dark:divide-[#2E353F] transition-colors duration-200"
        >
          
          {/* Coluna 1: Celebração de Hoje */}
          <div className="flex flex-col justify-between space-y-3 md:pr-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[#8B1E22] dark:text-[#FFCC36] text-xs font-bold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8B1E22] dark:bg-[#FFCC36]" />
                  Celebração de Hoje
                </span>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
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
              <p className="text-xs text-[var(--dash-text-muted)] mt-0.5">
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

          {/* Coluna 2: Sacramento da Reconciliação (Confissões) */}
          <div className="flex flex-col justify-between space-y-3 pt-6 md:pt-0 md:px-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[#B75319] dark:text-[#FFA82A] text-xs font-bold uppercase tracking-wider">
                <HeartHandshake className="w-3 h-3 text-[#B75319] dark:text-[#FFA82A]" />
                Sacramento da Reconciliação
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
              <span className="inline-flex items-center gap-1.5 text-[#356B58] dark:text-emerald-300 text-xs font-bold uppercase tracking-wider">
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
              <span>Solicitar agendamento</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </div>

        </div>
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
