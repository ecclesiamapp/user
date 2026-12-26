import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Church, Landmark, Sparkles } from 'lucide-react';
import { createPublicClient } from '@/utils/supabase/server';
import type { ParishSpecialEvent } from '@/types';
import { FALLBACK_JUBILEE_EVENTS, JUBILEE_MOTTO, JUBILEE_SUBTITLE } from '@/lib/jubilee';
import { CathedralHeader } from '@/components/layout/CathedralHeader';
import { CathedralFooter } from '@/components/home/CathedralFooter';
import { JubileeTimelineClient } from '@/components/jubilee/JubileeTimelineClient';
import {
  JubileeCornerOrnament,
  JubileeMottoFooterStrip,
  JubileeSealBadge,
} from '@/components/jubilee/JubileeBrandElements';

export const metadata: Metadata = {
  title: 'Programação do Ano Jubilar (2026–2027) • Catedral de Colatina',
  description:
    'Confira o calendário oficial dos Eventos Jubilares pelos 100 Anos da Paróquia Sagrado Coração de Jesus — Catedral Diocesana de Colatina (ES).',
};

export const revalidate = 60;

export default async function AnoJubilarPage() {
  const supabase = createPublicClient();

  const { data: parishesData } = await supabase.from('parishes').select('*').limit(1);
  const parish = parishesData?.[0] || {
    id: 'c0000000-0000-0000-0000-000000000001',
    name: 'Catedral do Sagrado Coração de Jesus',
    diocese: 'Diocese de Colatina',
    address: 'Praça Frei José, Centro - Colatina/ES',
    whatsapp_number: '(27) 3722-1234',
  };

  let jubileeEvents: ParishSpecialEvent[] = [];
  try {
    const { data, error } = await supabase
      .from('parish_special_events')
      .select('*')
      .eq('parish_id', parish.id)
      .eq('event_type', 'ano_jubilar')
      .neq('status', 'rascunho')
      .order('start_date', { ascending: true });

    if (!error && data && data.length > 0) {
      jubileeEvents = data as ParishSpecialEvent[];
    }
  } catch (err) {
    console.warn('Usando fallback para Programação do Ano Jubilar:', err);
  }

  if (jubileeEvents.length === 0) {
    jubileeEvents = FALLBACK_JUBILEE_EVENTS;
  }

  return (
    <div className="min-h-screen bg-[var(--dash-bg)] text-[var(--dash-text-primary)] flex flex-col justify-between overflow-x-hidden selection:bg-[#FFA82A] selection:text-[#2D1A16]">
      <CathedralHeader
        parishName={parish.name}
        dioceseName={parish.diocese}
        whatsappNumber={parish.whatsapp_number}
      />

      <main className="flex-1 w-full pb-16">
        {/* Hero do Ano Jubilar Paroquial (Identidade Oficial Pergaminho, Vinho & Ouro) */}
        <section className="relative w-full bg-gradient-to-b from-[#3E0B0E] via-[#540F13] to-[#2B080A] text-[#FAF6F0] pt-8 pb-12 sm:pb-14 border-b-2 border-[#C8A463]/60 overflow-hidden">
          <JubileeCornerOrnament position="top-left" />
          <JubileeCornerOrnament position="top-right" />

          {/* Standart 100 Anos estático pendurado no topo direito (Desktop/Tablet) */}
          <div className="hidden md:block absolute inset-x-0 top-0 z-20 pointer-events-none">
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 flex justify-end">
              <img
                src="/images/home/standart-100-anos-jubilar.webp"
                alt="Standart Oficial 100 Anos — Paróquia Sagrado Coração de Jesus"
                width={886}
                height={1000}
                className="w-40 lg:w-48 h-auto drop-shadow-[0_14px_26px_rgba(0,0,0,0.48)] select-none"
              />
            </div>
          </div>

          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 space-y-5 relative z-10">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#FDE68A]/80 md:pr-52">
              <Link href="/" className="hover:text-[#FFCC36] transition-colors flex items-center gap-1 min-h-[44px]">
                <Church className="w-3.5 h-3.5 text-[#C8A463]" />
                <span>Início</span>
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-[#C8A463]/50" />
              <Link href="/historia" className="hover:text-[#FFCC36] transition-colors min-h-[44px] flex items-center">
                História & Centenário
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-[#C8A463]/50" />
              <span className="text-white font-bold">Ano Jubilar (2026–2027)</span>
            </nav>

            <div className="space-y-3 max-w-3xl md:pr-52">
              <JubileeSealBadge />

              <h1 className="font-cinzel text-2xl sm:text-4xl font-extrabold text-[#FAF6F0] leading-tight">
                Programação do Ano Jubilar Paroquial
              </h1>

              <p className="text-sm sm:text-base text-[#FDE68A] italic font-medium">
                &ldquo;{JUBILEE_MOTTO}&rdquo;
              </p>

              <p className="text-xs sm:text-sm text-[#EAE3D9]/85 flex items-center gap-1.5">
                <Landmark className="w-4 h-4 text-[#C8A463] shrink-0" />
                <span>{JUBILEE_SUBTITLE}</span>
              </p>
            </div>
          </div>
        </section>

        {/* Linha do Tempo Oficial dos Eventos Jubilares */}
        <section className="max-w-[1140px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <JubileeTimelineClient events={jubileeEvents} />
        </section>

        <JubileeMottoFooterStrip />
      </main>

      <CathedralFooter
        parishName={parish.name}
        dioceseName={parish.diocese}
        address={parish.address}
        whatsappNumber={parish.whatsapp_number}
      />
    </div>
  );
}
