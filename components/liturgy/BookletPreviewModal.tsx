'use client';

import React from 'react';
import { FileText, Download, ExternalLink } from 'lucide-react';
import { Modal, Button } from '@/components/ui';
import { NormalizedBooklet, getBookletPreviewUrl } from '@/lib/liturgy/booklets';

interface BookletPreviewModalProps {
  booklet: NormalizedBooklet | null;
  onClose: () => void;
  onDownload: (booklet: NormalizedBooklet) => void;
}

export function BookletPreviewModal({
  booklet,
  onClose,
  onDownload,
}: BookletPreviewModalProps) {
  if (!booklet) return null;

  const previewUrl = getBookletPreviewUrl(booklet.pdfUrl);

  return (
    <Modal
      isOpen={!!booklet}
      onClose={onClose}
      title={booklet.title}
      description={`Celebração de ${booklet.celebrationDateFormatted}`}
      maxWidth="lg"
    >
      <div className="space-y-4 text-xs sm:text-sm text-[var(--dash-text-secondary)]">
        <div className="p-4 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] space-y-1.5">
          <div className="flex items-center gap-2 text-[#8B1E22] dark:text-[#FFCC36] font-bold text-xs uppercase tracking-wider">
            <FileText className="w-4 h-4 shrink-0" />
            <span>{booklet.sundayLabel}</span>
          </div>
          <h4 className="font-bold text-sm text-[var(--dash-text-primary)]">{booklet.theme}</h4>
          <p className="text-xs">
            Folheto oficial «Sou do Sagrado Missa» da Catedral do Sagrado Coração de Jesus. Pronto
            para acompanhar no celular ou imprimir.
          </p>
        </div>

        {previewUrl && (
          <div className="rounded-xl overflow-hidden border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] h-[340px] sm:h-[420px]">
            <iframe
              src={previewUrl}
              title={`Pré-visualização: ${booklet.title}`}
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        )}

        <div className="pt-3 border-t border-[var(--dash-border)] flex flex-wrap gap-2 justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            Fechar
          </Button>
          {booklet.pdfUrl && booklet.pdfUrl !== '#' && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onDownload(booklet);
                onClose();
              }}
              icon={
                previewUrl ? <ExternalLink className="w-4 h-4" /> : <Download className="w-4 h-4" />
              }
            >
              Abrir / Baixar PDF
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
