import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { 
  Calendar, 
  MapPin, 
  CalendarDays, 
  ChevronRight, 
  ArrowRight,
  Church
} from 'lucide-react';
import { createPublicClient } from '@/utils/supabase/server';
import { ParishSpecialEvent } from '@/types';
import { FALLBACK_SPECIAL_EVENTS, formatEventDateRange, getEventTheme } from '@/lib/events';
import { CathedralHeader } from '@/components/layout/CathedralHeader';
import { CathedralFooter } from '@/components/home/CathedralFooter';
import {
  JubileeCornerOrnament,
  JubileeSealBadge,
} from '@/components/jubilee/JubileeBrandElements';

export const metadata: Metadata = {
  title: 'Grandes Festas & Solenidades • Catedral de Colatina',
  description: 'Confira as datas, horários e programações especiais da Festa da Co-Padroeira, Tríduo Pascal e festas das 12 comunidades.',
};

export const revalidate = 60;

export default async function ProgramacoesIndexPage() {
  const supabase = createPublicClient();

  // 1. Buscar paróquia
  const { data: parishesData } = await supabase.from('parishes').select('*').limit(1);
  const parish = parishesData?.[0] || {
    id: 'c0000000-0000-0000-0000-000000000001',
    name: 'Catedral do Sagrado Coração de Jesus',
    diocese: 'Diocese de Colatina',
    address: 'Praça Frei José, Centro - Colatina/ES',
    whatsapp_number: '(27) 3722-1234',
  };

  // 2. Buscar eventos
  let events: ParishSpecialEvent[] = [];
  try {
    const { data, error } = await supabase
      .from('parish_special_events')
      .select('*')
      .eq('parish_id', parish.id)
      .neq('status', 'rascunho')
      .neq('event_type', 'ano_jubilar')
      .order('start_date', { ascending: false });

    if (!error && data && data.length > 0) {
      events = data as ParishSpecialEvent[];
    }
  } catch (err) {
    console.warn('Usando fallback para lista de eventos:', err);
  }

  if (events.length === 0) {
    events = FALLBACK_SPECIAL_EVENTS;
  }

  return (
    <div className="min-h-screen bg-[var(--dash-bg)] text-[var(--dash-text-primary)] flex flex-col justify-between overflow-x-hidden selection:bg-[#FFA82A] selection:text-[#2D1A16]">

      <CathedralHeader
        parishName={parish.name}
        dioceseName={parish.diocese}
        whatsappNumber={parish.whatsapp_number}
      />

      <main className="flex-1 w-full pb-16">
        {/* Hero do Diretório de Festas */}
        <section className="relative w-full bg-gradient-to-b from-[#131418] via-[#181B20] to-[#121417] text-[#EAE3D9] pt-8 pb-12 sm:pb-16 border-b border-[#C8A463]/30">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 space-y-4">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#A39E98]">
              <Link href="/" className="hover:text-[#FFCC36] transition-colors flex items-center gap-1">
                <Church className="w-3.5 h-3.5 text-[#C8A463]" />
                <span>Início</span>
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-[#5C616C]" />
              <span className="text-white font-bold">Festas & Solenidades</span>
            </nav>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[#FFCC36] text-xs font-bold uppercase tracking-wider">
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Calendário Festivo Paroquial</span>
              </div>
              <h1 className="font-cinzel text-2xl sm:text-4xl font-extrabold text-white">
                Grandes Festas, Solenidades & Tríduos
              </h1>
              <p className="text-xs sm:text-sm text-[#B8B2A9] max-w-2xl leading-relaxed">
                Celebre conosco as grandes solenidades da Igreja-Mãe, os tríduos devocionais e as festividades dos padroeiros das 12 Comunidades Eclesiais de Base.
              </p>
            </div>
          </div>
        </section>

        {/* Lista de Festas */}
        <section className="max-w-[1140px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
          {/* Atalho Dedicado para a Programação do Ano Jubilar (2026–2027) */}
          <div className="relative rounded-2xl border-2 border-[#B47F18]/55 bg-[#FBF7EE] dark:bg-[var(--dash-surface)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md overflow-hidden">
            <JubileeCornerOrnament position="top-left" />
            <JubileeCornerOrnament position="top-right" />
            <div className="relative z-10 space-y-2">
              <JubileeSealBadge label="Ano Jubilar • 2026–2027" />
              <h2 className="font-cinzel text-lg sm:text-xl font-bold text-[var(--dash-text-primary)]">
                Programação do Ano Jubilar Paroquial
              </h2>
              <p className="text-xs sm:text-sm text-[var(--dash-text-secondary)]">
                Acesse a linha do tempo completa com os 20 marcos jubilares dos 100 Anos da Paróquia Sagrado Coração de Jesus.
              </p>
            </div>
            <Link
              href="/ano-jubilar"
              className="relative z-10 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#681317] hover:bg-[#8B1E22] text-[#FAF6F0] text-xs sm:text-sm font-bold shadow-sm transition-all min-h-[44px] shrink-0"
            >
              <span>Ver Ano Jubilar</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev) => {
              const formattedDates = formatEventDateRange(ev.start_date, ev.end_date);
              const evTheme = getEventTheme(ev);

              return (
                <div
                  key={ev.id}
                  className="group rounded-3xl border border-[var(--dash-border)] bg-[var(--dash-surface)] hover:border-[#FFA82A]/50 transition-all shadow-md hover:shadow-xl overflow-hidden flex flex-col justify-between"
                >
                  <div
                    className="relative aspect-[16/9] w-full overflow-hidden"
                    style={{ backgroundColor: evTheme.pageBg }}
                  >
                    {ev.banner_url ? (
                      <img
                        src={ev.banner_url}
                        alt={ev.title}
                        className="w-full h-full object-cover object-[50%_15%] group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#1E2127] to-[#121417]">
                        <Church className="w-8 h-8 text-[#FFCC36] mb-2" />
                        <span className="text-xs text-[#A39E98] font-bold">Catedral de Colatina</span>
                      </div>
                    )}
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(to top, rgba(${evTheme.pageBgRgb}, 0.85) 0%, rgba(${evTheme.pageBgRgb}, 0.25) 45%, transparent 100%)`,
                      }}
                    />

                    <div className="absolute bottom-3 left-3 right-3">
                      <div
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border"
                        style={{
                          backgroundColor: `rgba(${evTheme.pageBgRgb}, 0.88)`,
                          color: evTheme.secondary,
                          borderColor: `${evTheme.secondary}55`,
                        }}
                      >
                        <Calendar className="w-3.5 h-3.5" style={{ color: evTheme.secondary }} />
                        <span>{formattedDates}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1 text-xs text-[var(--dash-text-muted)]">
                        <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: evTheme.primary }} />
                        <span className="truncate">{ev.community_name || 'Catedral Sagrado Coração de Jesus'}</span>
                      </div>

                      <h2 className="font-bold text-base sm:text-lg text-[var(--dash-text-primary)] group-hover:text-[#FFA82A] transition-colors leading-tight">
                        {ev.title}
                      </h2>

                      {ev.theme && (
                        <p className="text-xs text-[var(--dash-text-secondary)] italic line-clamp-2">
                          &ldquo;{ev.theme}&rdquo;
                        </p>
                      )}
                    </div>

                    <Link
                      href={`/programacao/${ev.slug}`}
                      className="w-full py-3 px-4 rounded-xl font-extrabold text-xs transition-all hover:brightness-110 shadow-sm flex items-center justify-center gap-2 min-h-[44px]"
                      style={{
                        backgroundColor: evTheme.primary,
                        color: evTheme.accent,
                      }}
                    >
                      <span>Ver Programação Completa</span>
                      <ArrowRight className="w-4 h-4" style={{ color: evTheme.secondary }} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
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
