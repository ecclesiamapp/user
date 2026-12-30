import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Image as ImageIcon } from 'lucide-react';
import { createPublicClient } from '@/utils/supabase/server';
import { Card } from '@/components/ui';
import { Community, MassSchedule, Gallery, ParishSpecialEvent, Announcement } from '@/types';

import { fallbackCommunities } from '@/lib/communities';
import { FALLBACK_SPECIAL_EVENTS } from '@/lib/events';
import { getLiturgicalColorTheme } from '@/lib/liturgy';
import { CommunityJsonLd } from '@/components/comunidades/CommunityJsonLd';
import { CommunityHeader } from '@/components/comunidades/CommunityHeader';
import { CommunityLiturgicalBanner } from '@/components/comunidades/CommunityLiturgicalBanner';
import { CommunityAccessibilityProvider } from '@/components/comunidades/CommunityAccessibilityContext';
import { CommunityHero } from '@/components/comunidades/CommunityHero';
import { CommunitySpecialEventCard } from '@/components/comunidades/CommunitySpecialEventCard';
import { CommunityLiturgyCard } from '@/components/comunidades/CommunityLiturgyCard';
import { CommunityNoticesCard } from '@/components/comunidades/CommunityNoticesCard';
import { CommunityCalendarCard } from '@/components/comunidades/CommunityCalendarCard';
import { CommunityCPCCard } from '@/components/comunidades/CommunityCPCCard';
import { CommunityLocationCard } from '@/components/comunidades/CommunityLocationCard';
import { CommunityPastoralGroupsSection } from '@/components/comunidades/CommunityPastoralGroupsSection';
import { CommunityFooter } from '@/components/comunidades/CommunityFooter';

type Props = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicClient();
  const { data: dbCommunity } = await supabase
    .from('communities')
    .select('name, history, address, image_url')
    .eq('slug', slug)
    .single();

  const fallback = fallbackCommunities[slug];
  const name = dbCommunity?.name || fallback?.name;

  if (!name) {
    return {
      title: 'Comunidade • Catedral de Colatina',
    };
  }

  const title = `${name} • Comunidades da Catedral de Colatina`;
  const description =
    dbCommunity?.history ||
    fallback?.history ||
    `Horários de Santa Missa, endereço e informações pastorais da Comunidade ${name}, vinculada à Catedral do Sagrado Coração de Jesus.`;
  const ogImage = dbCommunity?.image_url || fallback?.image_url || '/images/comunidades/catedral-sede-fachada.webp';

  return {
    title,
    description: description.slice(0, 160),
    alternates: {
      canonical: `/comunidades/${slug}`,
    },
    openGraph: {
      title,
      description: description.slice(0, 160),
      type: 'website',
      images: [{ url: ogImage, alt: name }],
    },
  };
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const slugs = new Set<string>(Object.keys(fallbackCommunities));
  try {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from('communities')
      .select('slug')
      .eq('is_active', true);
    if (data) {
      for (const row of data) {
        if (row.slug) slugs.add(row.slug);
      }
    }
  } catch {
    // Mantém os slugs canônicos de fallback caso o banco esteja indisponível no build
  }
  return Array.from(slugs).map((slug) => ({ slug }));
}

export default async function CommunityDetailPage({ params }: Props) {
  const { slug } = await params;
  const supabase = createPublicClient();

  // 1. Tentar buscar a comunidade pelo slug no banco de dados
  const { data: dbCommunity } = await supabase
    .from('communities')
    .select('*')
    .eq('slug', slug)
    .single();

  const community: Community | undefined = dbCommunity || fallbackCommunities[slug];

  if (!community) {
    notFound();
  }

  // Regra de Escopo Multi-Tenant: a Sede (Catedral/Paróquia Principal) não possui mini-site próprio; retorna ao Portal
  if (community.is_headquarters) {
    redirect('/');
  }

  // 2, 3, 3.1 e 4. Buscar horários, galerias, eventos, paróquia e avisos paroquiais em paralelo
  const [massSchedulesRes, galleriesRes, communityEventsRes, parishesRes, parishNoticesRes] = await Promise.all([
    supabase
      .from('mass_schedules')
      .select('*')
      .eq('community_id', community.id)
      .eq('is_active', true)
      .order('time'),
    supabase
      .from('galleries')
      .select('*')
      .eq('community_id', community.id)
      .eq('is_active', true)
      .order('event_date', { ascending: false }),
    supabase
      .from('parish_special_events')
      .select('*')
      .eq('community_id', community.id)
      .eq('status', 'destaque_ativo')
      .limit(1),
    supabase.from('parishes').select('*').limit(1),
    supabase
      .from('announcements')
      .select('*')
      .eq('parish_id', community.parish_id)
      .is('community_id', null)
      .eq('is_active', true)
      .order('is_urgent', { ascending: false })
      .order('published_at', { ascending: false }),
  ]);

  const schedules: MassSchedule[] = massSchedulesRes.data || [];
  const galleries: Gallery[] = galleriesRes.data || [];
  const parishNotices: Announcement[] = (parishNoticesRes.data as Announcement[]) || [];
  let featuredSpecialEvent: ParishSpecialEvent | undefined = communityEventsRes.data?.[0] as ParishSpecialEvent | undefined;

  // Se a comunidade não tiver festa própria ativa no momento, buscar a festividade geral da catedral/paróquia
  if (!featuredSpecialEvent) {
    const { data: globalEventsData } = await supabase
      .from('parish_special_events')
      .select('*')
      .eq('is_featured_home', true)
      .eq('status', 'destaque_ativo')
      .order('start_date', { ascending: true })
      .limit(1);

    if (globalEventsData && globalEventsData.length > 0) {
      featuredSpecialEvent = globalEventsData[0] as ParishSpecialEvent;
    } else {
      featuredSpecialEvent = FALLBACK_SPECIAL_EVENTS[0];
    }
  }

  const parishesData = parishesRes.data;
  const parish = parishesData?.[0] || {
    name: 'Catedral do Sagrado Coração de Jesus',
    diocese: 'Diocese de Colatina',
    address: 'Praça Frei José, Nº 26 - Centro, Colatina/ES',
    whatsapp_number: '552737221234',
  };

  const destinationQuery = encodeURIComponent(
    `${community.name}, ${community.address || ''}, ${community.neighborhood || ''}, Colatina - ES`
  );

  const googleMapsUrl =
    community.latitude && community.longitude
      ? `https://www.google.com/maps/dir/?api=1&destination=${community.latitude},${community.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${destinationQuery}`;

  const wazeUrl =
    community.latitude && community.longitude
      ? `https://waze.com/ul?ll=${community.latitude},${community.longitude}&navigate=yes`
      : `https://waze.com/ul?q=${destinationQuery}`;

  // 5. Obter Cor e Tempo Litúrgico Canônico do Dia (com timeout de 3s para resiliência total)
  let liturgicalColorName = 'Verde';
  let liturgicalTitle = '';
  let liturgicalDay = '';
  const liturgyController = new AbortController();
  const liturgyTimeoutId = setTimeout(() => liturgyController.abort(), 3000);
  try {
    const liturgyRes = await fetch('https://liturgia.up.railway.app/', {
      signal: liturgyController.signal,
      next: { revalidate: 3600 },
      headers: { 'Accept': 'application/json' },
    });
    if (liturgyRes.ok) {
      const liturgyData = await liturgyRes.json();
      if (liturgyData?.cor) {
        liturgicalColorName = liturgyData.cor;
      }
      if (liturgyData?.liturgia) {
        liturgicalTitle = liturgyData.liturgia;
      }
      if (liturgyData?.dia) {
        liturgicalDay = liturgyData.dia;
      }
    }
  } catch {
    // Fallback silencioso para Verde (Tempo Comum) em caso de timeout ou indisponibilidade externa
  } finally {
    clearTimeout(liturgyTimeoutId);
  }
  const liturgicalTheme = getLiturgicalColorTheme(liturgicalColorName);

  return (
    <CommunityAccessibilityProvider>
      <div className="min-h-screen bg-[var(--dash-bg)] text-[var(--dash-text-primary)] flex flex-col justify-between selection:bg-[#FFA82A] selection:text-[#2D1A16] transition-colors duration-200">
        {/* 0. SEO Estruturado Schema.org */}
        <CommunityJsonLd community={community} parishName={parish?.name} />

        {/* 1. Header Minimalista & Exclusivo da Comunidade */}
        <CommunityHeader community={community} googleMapsUrl={googleMapsUrl} />

      {/* 2. Hero Monumental com Card Flutuante da Próxima Celebração */}
      <CommunityHero
        community={community}
        schedules={schedules}
        googleMapsUrl={googleMapsUrl}
        wazeUrl={wazeUrl}
        liturgicalTheme={liturgicalTheme}
      />

      {/* 2.5 Faixa Litúrgica Única (10px degradê + Tempo Litúrgico / Santo Mártir ao centro) */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 mt-6 w-full">
        <CommunityLiturgicalBanner
          liturgicalTheme={liturgicalTheme}
          celebrationTitle={liturgicalTitle}
          celebrationDay={liturgicalDay}
        />
      </div>

      {/* 3. Grade Principal de 5 Cards Numerados (Diagramação Exata do Mockup) */}
      <main className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 sm:py-14 w-full flex-1">
        {/* Destaque de Festividade Litúrgica Solene (TASK-48) */}
        {featuredSpecialEvent && (
          <CommunitySpecialEventCard community={community} event={featuredSpecialEvent} />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">
          {/* Card 1: Celebrações & Liturgia */}
          <div id="horarios" className="scroll-mt-24 flex flex-col h-full">
            <CommunityLiturgyCard community={community} schedules={schedules} liturgicalTheme={liturgicalTheme} />
          </div>

          {/* Card 2: Mural de Avisos da Comunidade */}
          <div id="avisos" className="scroll-mt-24 flex flex-col h-full">
            <CommunityNoticesCard
              community={community}
              notices={community.notices}
              parishNotices={parishNotices}
              liturgicalTheme={liturgicalTheme}
            />
          </div>

          {/* Card 3: Atividades & Calendário Comunitário */}
          <div id="calendario" className="scroll-mt-24 flex flex-col h-full">
            <CommunityCalendarCard community={community} activities={community.activities} liturgicalTheme={liturgicalTheme} />
          </div>

          {/* Card 4: Conselho Comunitário (CPC) */}
          <div id="cpc" className="scroll-mt-24 flex flex-col h-full">
            <CommunityCPCCard community={community} leaders={community.cpc_leaders} liturgicalTheme={liturgicalTheme} />
          </div>

          {/* Card 5: Como Chegar (Largura Total - Span 2) */}
          <div id="localizacao" className="lg:col-span-2 scroll-mt-24">
            <CommunityLocationCard
              community={community}
              googleMapsUrl={googleMapsUrl}
              wazeUrl={wazeUrl}
              liturgicalTheme={liturgicalTheme}
            />
          </div>
        </div>

        {/* Pastorais e Movimentos Vinculados à Comunidade (TASK-42) */}
        {Array.isArray(community.pastoral_groups) && community.pastoral_groups.length > 0 && (
          <section id="pastorais" className="mt-12 scroll-mt-24">
            <CommunityPastoralGroupsSection
              communityName={community.name}
              groups={community.pastoral_groups}
            />
          </section>
        )}

        {/* Galeria de Fotos da Comunidade (Se houver álbuns) */}
        {galleries.length > 0 && (
          <section id="fotos" className="mt-14 space-y-6 scroll-mt-24">
            <div className="flex items-center gap-2 pb-3 border-b border-[#C8A463]/30">
              <ImageIcon className="w-5 h-5 text-amber-600" />
              <div>
                <h2 className="font-serif text-2xl font-bold tracking-tight text-[var(--dash-text-primary)]">
                  Álbuns & Momentos da Comunidade
                </h2>
                <p className="text-xs text-[var(--dash-text-secondary)]">
                  Registros fotográficos de festas de padroeiros, sacramentos e confraternizações.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {galleries.map((album) => {
                const photos = Array.isArray(album.photos) ? album.photos : [];
                return (
                  <Card key={album.id} className="overflow-hidden p-0 flex flex-col justify-between rounded-2xl surface-ivory-bento bg-[#1D1614] border border-[#C8A463]/30">
                    <div>
                      {album.cover_image_url && (
                        <div className="h-44 w-full bg-[var(--dash-surface-secondary)] overflow-hidden">
                          <img
                            src={album.cover_image_url}
                            alt={album.title}
                            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between text-xs text-amber-400 font-semibold">
                          <span>
                            {album.event_date
                              ? new Date(album.event_date + 'T12:00:00').toLocaleDateString('pt-BR', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })
                              : 'Registro Pastoral'}
                          </span>
                          <span className="text-[11px] text-[#EAE3D9]/60">
                            {photos.length} fotos
                          </span>
                        </div>
                        <h3 className="font-bold text-sm text-white">
                          {album.title}
                        </h3>
                        {album.description && (
                          <p className="text-xs text-[#EAE3D9]/70 line-clamp-2">
                            {album.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {photos.length > 1 && (
                      <div className="px-4 pb-4 pt-1 flex gap-2 overflow-x-auto">
                        {photos.slice(0, 4).map((photoUrl, idx) => (
                          <div
                            key={idx}
                            className="w-12 h-12 rounded-lg bg-[#251B18] overflow-hidden shrink-0 border border-white/10"
                          >
                            <img
                              src={photoUrl}
                              alt={`Foto ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* 4. Rodapé Exclusivo e Dedicado da Comunidade */}
      <CommunityFooter
        community={community}
        parishName={parish?.name}
        dioceseName={parish?.diocese}
      />
      </div>
    </CommunityAccessibilityProvider>
  );
}
