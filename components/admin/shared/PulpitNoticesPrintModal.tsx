'use client';

import React from 'react';
import { X, Printer, AlertCircle } from 'lucide-react';
import { formatBrasiliaDateBr } from '@/lib/announcements/validity';
import { stripBlockMarkers } from '@/lib/announcements/content-blocks';

export interface PulpitNoticeItem {
  id: string;
  title: string;
  content: string;
  isUrgent?: boolean;
  expiresAt?: string | null;
  categoryLabel?: string;
}

interface PulpitNoticesPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  items: PulpitNoticeItem[];
}

export function PulpitNoticesPrintModal({
  isOpen,
  onClose,
  title = 'Avisos Paroquiais — Púlpito (A4)',
  subtitle = 'Catedral do Sagrado Coração de Jesus • Diocese de Colatina',
  items,
}: PulpitNoticesPrintModalProps) {
  if (!isOpen) return null;

  const todayBr = formatBrasiliaDateBr(new Date().toISOString());

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print:static print:bg-[#FFFFFF] print:p-0">
      <div className="relative w-full max-w-3xl bg-[#FFFFFF] text-stone-900 rounded-2xl shadow-2xl overflow-hidden my-6 print:shadow-none print:my-0 print:max-w-none">
        {/* Barra de Controle (Oculta na Impressão) */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 bg-stone-100 border-b border-stone-200 print:hidden">
          <div>
            <h3 className="font-cinzel text-base font-bold text-stone-900">
              Folha Litúrgica de Avisos — Púlpito (A4)
            </h3>
            <p className="text-xs text-stone-600">
              {items.length} aviso(s) vigente(s) selecionado(s) para leitura após a comunhão.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#8B1E22] hover:bg-[#721C24] text-white text-xs font-bold min-h-[44px] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Folha (A4)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar pré-visualização"
              className="w-11 h-11 rounded-xl border border-stone-300 hover:bg-stone-200 text-stone-700 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Folha A4 */}
        <div className="p-8 sm:p-10 space-y-6 print:p-6">
          <header className="border-b-2 border-[#8B1E22] pb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#8B1E22]">
                {subtitle}
              </p>
              <h2 className="font-cinzel text-2xl font-bold text-stone-900 mt-1">
                {title}
              </h2>
            </div>
            <div className="text-right text-xs text-stone-600">
              <p className="font-semibold">Emissão: {todayBr}</p>
              <p>Leitura no Púlpito (Pós-Comunhão)</p>
            </div>
          </header>

          {items.length === 0 ? (
            <p className="py-12 text-center text-sm text-stone-500">
              Nenhum aviso vigente marcado para leitura no Púlpito no momento.
            </p>
          ) : (
            <ol className="space-y-5 list-decimal pl-5">
              {items.map((item) => (
                <li key={item.id} className="pl-2 space-y-1 break-inside-avoid">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-cinzel text-base font-bold text-stone-900">
                      {item.title}
                    </h4>
                    {item.categoryLabel && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-stone-200 text-stone-700 text-[10px] font-bold uppercase tracking-wider">
                        {item.categoryLabel}
                      </span>
                    )}
                    {item.isUrgent && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold uppercase">
                        <AlertCircle className="w-3 h-3" />
                        Urgente
                      </span>
                    )}
                    {item.expiresAt && (
                      <span className="text-[11px] text-stone-500">
                        (Válido até {formatBrasiliaDateBr(item.expiresAt)})
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-stone-800 leading-relaxed whitespace-pre-line">
                    {stripBlockMarkers(item.content)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
