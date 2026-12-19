'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { FileText, Download, Eye, Calendar, CheckCircle2, ChevronRight, Library } from 'lucide-react';
import { Card, Badge, Button } from '@/components/ui';
import { createClient } from '@/utils/supabase/client';
import { LiturgicalBooklet } from '@/types';
import {
  CATHEDRAL_OFFICIAL_BOOKLETS,
  NormalizedBooklet,
  mergeBookletsWithOfficialCatalog,
  selectHomeBooklets,
} from '@/lib/liturgy/booklets';
import { BookletPreviewModal } from './BookletPreviewModal';

export function MissalBookletsSection() {
  const [allBooklets, setAllBooklets] = useState<NormalizedBooklet[]>(CATHEDRAL_OFFICIAL_BOOKLETS);
  const [selectedBooklet, setSelectedBooklet] = useState<NormalizedBooklet | null>(null);
  const [downloadSuccessId, setDownloadSuccessId] = useState<string | null>(null);

  useEffect(() => {
    async function loadBooklets() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('liturgical_booklets')
          .select('*')
          .eq('is_active', true)
          .order('celebration_date', { ascending: false });

        if (!error && data && data.length > 0) {
          setAllBooklets(mergeBookletsWithOfficialCatalog(data as LiturgicalBooklet[]));
        }
      } catch (err) {
        console.warn('Usando acervo oficial local de folhetos:', err);
      }
    }

    loadBooklets();
  }, []);

  const homeBooklets = useMemo(() => selectHomeBooklets(allBooklets), [allBooklets]);

  const handleDownload = (booklet: NormalizedBooklet) => {
    setDownloadSuccessId(booklet.id);
    if (booklet.pdfUrl && booklet.pdfUrl !== '#') {
      window.open(booklet.pdfUrl, '_blank', 'noopener,noreferrer');
      if (!booklet.id.startsWith('cathedral-')) {
        try {
          const supabase = createClient();
          supabase.rpc('increment_booklet_downloads', { booklet_id: booklet.id }).then(() => {});
        } catch {
          // Ignora silenciosamente se a RPC não existir
        }
      }
    }
    setTimeout(() => setDownloadSuccessId(null), 3000);
  };

  return (
    <>
      <section id="folhetos" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <h3 className="font-cinzel text-lg sm:text-xl font-bold uppercase tracking-[0.06em] text-[var(--dash-text-primary)]">
                Folhetos das Santas Missas («Sou do Sagrado Missa»)
              </h3>
              <p className="text-xs text-[var(--dash-text-secondary)] font-sans">
                Baixe e acompanhe as celebrações da Catedral e das CEBs em seu celular ou impresso
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="matriz">Edições Oficiais</Badge>
            <Link
              href="/folhetos"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] hover:border-[#8B1E22] dark:hover:border-[#FFA82A] text-xs font-bold text-[#8B1E22] dark:text-[#FFCC36] transition-all min-h-[44px]"
            >
              <Library className="w-3.5 h-3.5" />
              <span>Acervo ({allBooklets.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {homeBooklets.map((booklet) => (
            <Card
              key={booklet.id}
              className={`flex flex-col justify-between space-y-4 ${
                booklet.isPrimaryHighlight
                  ? 'border-amber-500/50 bg-gradient-to-b from-amber-500/5 to-transparent ring-1 ring-amber-500/20'
                  : 'hover:border-[var(--primary)]/40'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <Badge variant={booklet.isPrimaryHighlight ? 'active' : 'default'}>
                    {booklet.homeBadge}
                  </Badge>
                  <span className="text-xs text-[var(--dash-text-secondary)] flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {booklet.celebrationDateFormatted}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-sm leading-snug line-clamp-2 text-[var(--dash-text-primary)]">
                    {booklet.title}
                  </h4>
                  <p className="text-xs text-[var(--dash-text-secondary)] italic mt-1 line-clamp-2">
                    Tema: {booklet.theme}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--dash-border)] flex items-center justify-between gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedBooklet(booklet)}
                  className="text-xs flex-1 min-h-[44px]"
                  icon={<Eye className="w-3.5 h-3.5" />}
                >
                  Visualizar
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleDownload(booklet)}
                  className="text-xs flex-1 min-h-[44px]"
                  icon={
                    downloadSuccessId === booklet.id ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )
                  }
                >
                  {downloadSuccessId === booklet.id ? 'Abrindo...' : 'Baixar PDF'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <BookletPreviewModal
        booklet={selectedBooklet}
        onClose={() => setSelectedBooklet(null)}
        onDownload={handleDownload}
      />
    </>
  );
}
