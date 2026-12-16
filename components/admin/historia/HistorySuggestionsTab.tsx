'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  MessageSquareHeart,
  Clock,
  CheckCircle2,
  Archive,
  Search,
  ExternalLink,
  Trash2,
  Loader2,
  MessageCircle,
  Edit3,
  Paperclip,
} from 'lucide-react';
import { Card } from '@/components/ui';

export interface HistorySuggestionRecord {
  id: string;
  parish_id: string;
  category: 'marco_historico' | 'pastor_bispo' | 'patrimonio' | 'novo_fato';
  target_id?: string | null;
  target_title?: string | null;
  suggestion_text: string;
  source_reference?: string | null;
  contributor_name?: string | null;
  contributor_contact?: string | null;
  attachment_path?: string | null;
  attachment_url?: string | null;
  status: 'pendente' | 'em_analise' | 'aplicada' | 'arquivada';
  admin_note?: string | null;
  created_at: string;
}

interface HistorySuggestionsTabProps {
  parishId: string;
  onPendingCountChange?: (count: number) => void;
  onJumpToCategoryTab?: (category: HistorySuggestionRecord['category']) => void;
}

const CATEGORY_BADGES: Record<HistorySuggestionRecord['category'], string> = {
  marco_historico: 'Marco Histórico',
  pastor_bispo: 'Bispo / Pároco',
  patrimonio: 'Patrimônio Sacro',
  novo_fato: 'Novo Fato / Acervo',
};

const STATUS_META: Record<
  HistorySuggestionRecord['status'],
  { label: string; className: string }
> = {
  pendente: {
    label: 'Pendente',
    className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  },
  em_analise: {
    label: 'Em Análise',
    className: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
  },
  aplicada: {
    label: 'Aplicada',
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  arquivada: {
    label: 'Arquivada',
    className: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
  },
};

export function HistorySuggestionsTab({
  parishId,
  onPendingCountChange,
  onJumpToCategoryTab,
}: HistorySuggestionsTabProps) {
  const [items, setItems] = useState<HistorySuggestionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'all' | HistorySuggestionRecord['status']>('all');
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadSuggestions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/historia/sugestoes?parishId=${encodeURIComponent(parishId)}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as { items?: HistorySuggestionRecord[] };
      const list = data.items || [];
      setItems(list);
      const initialNotes: Record<string, string> = {};
      list.forEach((item) => {
        initialNotes[item.id] = item.admin_note || '';
      });
      setNotesById(initialNotes);
      onPendingCountChange?.(list.filter((i) => i.status === 'pendente').length);
    } finally {
      setLoading(false);
    }
  }, [parishId, onPendingCountChange]);

  useEffect(() => {
    loadSuggestions();
  }, [loadSuggestions]);

  const handleModerate = async (
    item: HistorySuggestionRecord,
    nextStatus: HistorySuggestionRecord['status']
  ) => {
    setSavingId(item.id);
    try {
      const res = await fetch('/api/admin/historia/sugestoes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: item.id,
          parish_id: parishId,
          status: nextStatus,
          admin_note: notesById[item.id] ?? item.admin_note ?? '',
        }),
      });
      if (res.ok) {
        await loadSuggestions();
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch(
        `/api/admin/historia/sugestoes?id=${encodeURIComponent(id)}&parishId=${encodeURIComponent(parishId)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        await loadSuggestions();
      }
    } finally {
      setSavingId(null);
    }
  };

  const filtered = filterStatus === 'all' ? items : items.filter((i) => i.status === filterStatus);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'pendente', 'em_analise', 'aplicada', 'arquivada'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer min-h-[38px] ${
                filterStatus === st
                  ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                  : 'bg-[var(--dash-surface)] text-[var(--dash-text-secondary)] border-[var(--dash-border)]'
              }`}
            >
              {st === 'all' ? `Todas (${items.length})` : STATUS_META[st].label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-[var(--dash-text-muted)]">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Carregando sugestões dos paroquianos...</span>
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-8 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] text-center space-y-2">
          <MessageSquareHeart className="w-8 h-8 text-[#FFA82A] mx-auto" />
          <h3 className="text-sm font-bold text-[var(--dash-text-primary)]">
            Nenhuma sugestão nesta fila
          </h3>
          <p className="text-xs text-[var(--dash-text-secondary)]">
            Quando um paroquiano enviar uma correção ou foto antiga em /historia, ela aparecerá aqui para revisão.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const stMeta = STATUS_META[item.status];
            const digitsOnly = (item.contributor_contact || '').replace(/\D/g, '');
            const whatsappHref =
              digitsOnly.length >= 10
                ? `https://wa.me/${digitsOnly.startsWith('55') ? digitsOnly : `55${digitsOnly}`}?text=${encodeURIComponent(
                    `Paz e Bem! Agradecemos muito pela sua contribuição histórica enviada ao portal da Catedral${item.target_title ? ` sobre "${item.target_title}"` : ''}.`
                  )}`
                : null;

            return (
              <Card
                key={item.id}
                className="p-5 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--primary)]">
                      {CATEGORY_BADGES[item.category]}
                      {item.target_title ? ` • ${item.target_title}` : ''}
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${stMeta.className}`}>
                      {stMeta.label}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--dash-text-primary)] leading-relaxed whitespace-pre-line bg-[var(--dash-surface-secondary)] p-3.5 rounded-xl border border-[var(--dash-border)]">
                    {item.suggestion_text}
                  </p>

                  <div className="text-xs text-[var(--dash-text-secondary)] space-y-1">
                    {item.source_reference && (
                      <p>
                        <strong>Fonte citada:</strong> {item.source_reference}
                      </p>
                    )}
                    <p>
                      <strong>Enviado por:</strong> {item.contributor_name || 'Anônimo'}{' '}
                      {item.contributor_contact ? `(${item.contributor_contact})` : ''} •{' '}
                      {new Date(item.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>

                  {item.attachment_url && (
                    <a
                      href={item.attachment_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#FFA82A]/40 bg-[#FFA82A]/10 text-xs font-bold text-[#B75319] dark:text-[#FFCC36] hover:brightness-105"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>Abrir Anexo Enviado</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[var(--dash-text-muted)] block">
                      Nota Interna de Conferência:
                    </label>
                    <input
                      type="text"
                      value={notesById[item.id] ?? ''}
                      onChange={(e) =>
                        setNotesById((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      placeholder="Ex: Confirmado no Livro Tombo, aplicado no card..."
                      className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] px-3 py-2 text-xs text-[var(--dash-text-primary)]"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--dash-border)] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={savingId === item.id}
                      onClick={() => handleModerate(item, 'em_analise')}
                      className="px-2.5 py-1.5 rounded-lg border border-blue-500/30 text-blue-600 dark:text-blue-400 text-xs font-bold hover:bg-blue-500/10 cursor-pointer min-h-[34px] inline-flex items-center gap-1"
                    >
                      <Search className="w-3 h-3" /> Em Análise
                    </button>
                    <button
                      type="button"
                      disabled={savingId === item.id}
                      onClick={() => handleModerate(item, 'aplicada')}
                      className="px-2.5 py-1.5 rounded-lg border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold hover:bg-emerald-500/10 cursor-pointer min-h-[34px] inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Aplicada
                    </button>
                    <button
                      type="button"
                      disabled={savingId === item.id}
                      onClick={() => handleModerate(item, 'arquivada')}
                      className="px-2.5 py-1.5 rounded-lg border border-[var(--dash-border)] text-[var(--dash-text-secondary)] text-xs font-bold hover:bg-[var(--dash-surface-secondary)] cursor-pointer min-h-[34px] inline-flex items-center gap-1"
                    >
                      <Archive className="w-3 h-3" /> Arquivar
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {onJumpToCategoryTab && item.category !== 'novo_fato' && (
                      <button
                        type="button"
                        onClick={() => onJumpToCategoryTab(item.category)}
                        className="px-2.5 py-1.5 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] text-xs font-bold hover:bg-[var(--primary)]/20 cursor-pointer min-h-[34px] inline-flex items-center gap-1"
                        title="Ir para a aba correspondente e editar o item"
                      >
                        <Edit3 className="w-3 h-3" /> Editar Item
                      </button>
                    )}

                    {whatsappHref && (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg border border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10 min-h-[34px] inline-flex items-center"
                        title="Agradecer colaborador no WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      disabled={savingId === item.id}
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-lg border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 cursor-pointer min-h-[34px] inline-flex items-center"
                      title="Excluir sugestão"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
