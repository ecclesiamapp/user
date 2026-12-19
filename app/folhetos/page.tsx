import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Calendar, FileText } from 'lucide-react';
import { createPublicClient } from '@/utils/supabase/server';
import { MarqueeAvisos } from '@/components/layout/MarqueeAvisos';
import { CathedralFooter } from '@/components/home/CathedralFooter';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { BookletsArchiveClient } from '@/components/liturgy/BookletsArchiveClient';
import {
  CATHEDRAL_OFFICIAL_BOOKLETS,
  mergeBookletsWithOfficialCatalog,
} from '@/lib/liturgy/booklets';
import { LiturgicalBooklet, Parish } from '@/types';

export const metadata: Metadata = {
  title: 'Folhetos das Santas Missas («Sou do Sagrado Missa») • Catedral de Colatina',
  description:
    'Baixe gratuitamente os folhetos litúrgicos oficiais «Sou do Sagrado Missa» para o próximo domingo e edições anteriores da Catedral de Colatina.',
};

export const revalidate = 60;

export default async function FolhetosPage() {
  const supabase = createPublicClient();
  const [{ data: parishesData }, { data: dbBooklets }] = await Promise.all([
    supabase.from('parishes').select('*').limit(1),
    supabase
      .from('liturgical_booklets')
      .select('*')
      .eq('is_active', true)
      .order('celebration_date', { ascending: false }),
  ]);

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

  const initialBooklets =
    dbBooklets && dbBooklets.length > 0
      ? mergeBookletsWithOfficialCatalog(dbBooklets as LiturgicalBooklet[])
      : CATHEDRAL_OFFICIAL_BOOKLETS;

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

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        <header className="space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B1E22]/10 text-[#8B1E22] dark:text-[#FFCC36] text-xs font-bold uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            <span>Liturgia &amp; Acompanhamento Dominical</span>
          </span>
          <h1 className="font-cinzel text-2xl sm:text-4xl font-bold uppercase tracking-wide text-[var(--dash-text-primary)]">
            Folhetos «Sou do Sagrado Missa»
          </h1>
          <p className="text-sm sm:text-base text-[var(--dash-text-secondary)] max-w-2xl leading-relaxed">
            Acompanhe as leituras, cantos e orações das Santas Missas na Catedral Diocesana e nas 12 Comunidades (CEBs).
            Confira a edição do próximo domingo e o acervo das celebrações anteriores.
          </p>
        </header>

        <BookletsArchiveClient initialBooklets={initialBooklets} />

        <section className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-cinzel text-base sm:text-lg font-bold text-[var(--dash-text-primary)] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#8B1E22] dark:text-[#FFCC36]" />
              <span>Confira também a Agenda Litúrgica</span>
            </h2>
            <p className="text-xs sm:text-sm text-[var(--dash-text-secondary)]">
              Veja todos os horários de Santas Missas, confissões e adorações da semana na Catedral.
            </p>
          </div>
          <Link
            href="/agenda-liturgica"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-[#8B1E22] to-[#5E1417] text-[#FFCC36] text-xs font-bold uppercase tracking-wider shadow-sm hover:brightness-110 transition-all shrink-0"
          >
            <Calendar className="w-4 h-4" />
            <span>Ver Horários das Missas</span>
          </Link>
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
