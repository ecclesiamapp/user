'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, ChevronRight, MessageCircle } from 'lucide-react';
import { useLiturgicalContext, getLiturgicalButtonStyle } from '@/components/brand/BrandContext';

interface PastorSpotlightProps {
  whatsappNumber?: string;
}

export function PastorSpotlight({ whatsappNumber = '552737221234' }: PastorSpotlightProps) {
  const cleanPhone = whatsappNumber.replace(/\D/g, '');
  const { theme: liturgicalTheme } = useLiturgicalContext();

  return (
    <section id="paroco" className="space-y-6 pt-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B1E22]/10 dark:bg-[#F87171]/15 text-[#8B1E22] dark:text-[#F87171] text-xs font-bold uppercase tracking-wider">
            Pastor da Nossa Comunidade
          </span>
          <h2 className="font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[var(--dash-text-primary)] mt-1.5">
            Pároco da <span className="text-[#8B1E22] dark:text-[#F87171]">Catedral</span>
          </h2>
        </div>
        <a 
          href="#comunidades"
          className="text-xs sm:text-sm font-bold text-[var(--brand-twilight)] hover:opacity-80 dark:text-[#38BDF8] dark:hover:text-[#7DD3FC] inline-flex items-center gap-1 transition-colors min-h-[44px]"
        >
          <span>Conhecer nossas 12 comunidades</span>
          <ChevronRight className="w-4 h-4" />
        </a>
      </div>

      <div className="bg-[var(--dash-surface)] rounded-2xl border border-[var(--dash-border)] p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8">
        {/* Retrato Oficial com Moldura Dourada da Catedral */}
        <div className="relative shrink-0">
          <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl bg-gradient-to-br from-[#8B1E22] via-[#211A14] to-[#121314] border-4 border-[#FFA82A] shadow-xl overflow-hidden">
            <img
              src="/images/pastores/pe-irineu-claudino-sales.webp"
              alt="Pe. Irineu Claudino Sales — Pároco e Cura da Catedral"
              loading="lazy"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-[#8B1E22] text-white p-2 rounded-xl border-2 border-white shadow-md">
            <Sparkles className="w-4 h-4 text-[#FFCC36]" />
          </div>
        </div>

        {/* Informações e Saudação Pastoral */}
        <div className="space-y-3 text-center md:text-left flex-grow">
          <div>
            <h3 className="font-cinzel text-xl sm:text-2xl font-bold text-[var(--dash-text-primary)] uppercase tracking-wide">
              Pe. Irineu Claudino Sales
            </h3>
            <p className="text-sm font-semibold text-[#8B1E22] dark:text-[#F87171]">
              Pároco e Cura da Catedral Sagrado Coração de Jesus
            </p>
            <p className="text-xs text-[#B75319] dark:text-[#FBBF24] italic font-medium mt-0.5">
              "Apascenta as minhas ovelhas" (Jo 21, 17)
            </p>
          </div>

          <p className="text-sm text-[var(--dash-text-secondary)] leading-relaxed">
            Seja muito bem-vindo à nossa Catedral! Como pároco, tenho a imensa alegria de acolher cada fiel e visitante que adentra as portas do Sagrado Coração. Esta paróquia é uma família viva, construída pela oração diária, pela dedicação das pastorais e pelo testemunho de fé do povo colatinense. Que o Coração de Jesus derrame bênçãos sobre o seu lar!
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <a
              href={`https://wa.me/${cleanPhone}?text=Olá,%20gostaria%20de%20agendar%20um%20horário%20com%20o%20Pe.%20Irineu%20na%20Catedral.`}
              target="_blank"
              rel="noopener noreferrer"
              style={getLiturgicalButtonStyle(liturgicalTheme)}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border hover:brightness-110 text-xs font-bold transition-all shadow-xs"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Agendar com o Padre</span>
            </a>

            <Link
              href="/mensagens"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[var(--dash-surface-secondary)] hover:bg-[var(--dash-surface-hover)] text-[var(--dash-text-primary)] text-xs font-bold transition-all border border-[var(--dash-border)]"
            >
              <span>Ler Reflexões e Mensagens Pastorais</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#F87171]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
