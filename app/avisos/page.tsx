import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Bell } from 'lucide-react';
import { createPublicClient } from '@/utils/supabase/server';
import { MarqueeAvisos } from '@/components/layout/MarqueeAvisos';
import { CathedralFooter } from '@/components/home/CathedralFooter';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { AvisosBoardClient, PublicNoticeItem } from '@/components/avisos/AvisosBoardClient';
import { isAnnouncementCurrentlyValid } from '@/lib/announcements/validity';
import { Announcement, CommunityNotice, Parish } from '@/types';

export const metadata: Metadata = {
  title: 'Avisos da Catedral • Catedral do Sagrado Coração de Jesus • Colatina/ES',
  description:
    'Consulte os avisos paroquiais vigentes lidos no Púlpito após a Santa Missa na Catedral de Colatina e nas 12 Comunidades (CEBs).',
};

export const revalidate = 60;

export default async function AvisosPage() {
  const supabase = createPublicClient();

  const { data: parishesData } = await supabase.from('parishes').select('*').limit(1);
  const parish: Parish = parishesData?.[0] || {
    id: 'c0000000-0000-0000-0000-000000000001',
    name: 'Catedral do Sagrado Coração de Jesus',
    diocese: 'Diocese de Colatina',
    slug: 'catedral-colatina',
    city: 'Colatina',
    state: 'ES',
    address: 'Praça da Catedral, s/n - Centro, Colatina/ES',
    whatsapp_number: '552737221234',
    pix_key: 'secretaria@catedraldecolatina.org.br',
    pix_key_type: 'email',
    primary_color: '#8B1E22',
    created_at: new Date().toISOString(),
  };

  const items: PublicNoticeItem[] = [];

  try {
    const [{ data: dbAnnouncements }, { data: dbCommunities }] = await Promise.all([
      supabase
        .from('announcements')
        .select('*')
        .eq('parish_id', parish.id)
        .eq('is_active', true)
        .order('is_urgent', { ascending: false })
        .order('published_at', { ascending: false }),
      supabase
        .from('communities')
        .select('id, name, slug, notices')
        .eq('parish_id', parish.id)
        .eq('is_active', true),
    ]);

    const communityMap = new Map<string, { name: string; slug: string }>();
    for (const c of (dbCommunities || []) as {
      id: string;
      name: string;
      slug: string;
      notices?: CommunityNotice[];
    }[]) {
      communityMap.set(c.id, { name: c.name, slug: c.slug });

      if (Array.isArray(c.notices)) {
        for (const n of c.notices) {
          if (
            isAnnouncementCurrentlyValid({
              is_active: true,
              starts_at: n.starts_at,
              expires_at: n.expires_at,
            })
          ) {
            items.push({
              id: `ceb-${c.id}-${n.id}`,
              title: n.title,
              content: n.content,
              sourceLabel: c.name,
              communitySlug: c.slug,
              isUrgent: n.priority === 'alta',
              publishedAt: n.date,
              expiresAt: n.expires_at ?? null,
            });
          }
        }
      }
    }

    for (const a of (dbAnnouncements || []) as Announcement[]) {
      if (a.category !== 'aviso' && !a.read_at_pulpit) continue;
      if (!isAnnouncementCurrentlyValid(a)) continue;
      const ceb = a.community_id ? communityMap.get(a.community_id) : null;
      items.push({
        id: a.id,
        title: a.title,
        content: a.content,
        sourceLabel: ceb ? ceb.name : 'Catedral (Sede)',
        communitySlug: ceb ? ceb.slug : null,
        isUrgent: !!a.is_urgent,
        publishedAt: a.published_at,
        expiresAt: a.expires_at ?? null,
      });
    }
  } catch (err) {
    console.warn('Erro ao carregar avisos vigentes:', err);
  }

  items.sort((a, b) => {
    if (a.isUrgent !== b.isUrgent) return a.isUrgent ? -1 : 1;
    return (b.publishedAt || '').localeCompare(a.publishedAt || '');
  });

  return (
    <div className="min-h-screen bg-[var(--dash-bg)] text-[var(--dash-text-primary)] flex flex-col">
      <MarqueeAvisos />

      <div className="border-b border-[var(--dash-border)] bg-[var(--dash-surface)]/85 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#8B1E22] dark:text-[#FFCC36] hover:opacity-80 transition-opacity min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Portal</span>
          </Link>
          <ThemeToggle />
        </div>
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <header className="space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B1E22]/10 text-[#8B1E22] dark:text-[#FFCC36] text-xs font-bold uppercase tracking-wider">
            <Bell className="w-3.5 h-3.5" />
            <span>Avisos Lidos no Púlpito</span>
          </span>
          <h1 className="font-cinzel text-2xl sm:text-4xl font-bold uppercase tracking-wide text-[var(--dash-text-primary)]">
            Avisos da <span className="text-[#8B1E22] dark:text-[#F87171]">Catedral</span>
          </h1>
          <p className="text-sm text-[var(--dash-text-secondary)] max-w-2xl leading-relaxed font-sans">
            Consulte aqui os comunicados paroquiais proclamados ao final da Santa Missa. Todos os avisos seguem o prazo de validade definido pela Secretaria Paroquial.
          </p>
        </header>

        <AvisosBoardClient items={items} />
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
