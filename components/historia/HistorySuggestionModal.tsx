'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Paperclip,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Modal, Button } from '@/components/ui';

export type HistorySuggestionCategory =
  | 'marco_historico'
  | 'pastor_bispo'
  | 'patrimonio'
  | 'novo_fato';

interface HistorySuggestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  parishId?: string;
  initialCategory?: HistorySuggestionCategory;
  initialTargetId?: string;
  initialTargetTitle?: string;
}

const CATEGORY_LABELS: Record<HistorySuggestionCategory, string> = {
  marco_historico: 'Marco Histórico / Data',
  pastor_bispo: 'Pároco ou Bispo Diocesano',
  patrimonio: 'Patrimônio Sacro / Arquitetura',
  novo_fato: 'Novo Fato ou Acervo Antigo',
};

export function HistorySuggestionModal({
  isOpen,
  onClose,
  parishId = 'c0000000-0000-0000-0000-000000000001',
  initialCategory = 'novo_fato',
  initialTargetId = '',
  initialTargetTitle = '',
}: HistorySuggestionModalProps) {
  const [category, setCategory] = useState<HistorySuggestionCategory>(initialCategory);
  const [targetTitle, setTargetTitle] = useState(initialTargetTitle);
  const [suggestionText, setSuggestionText] = useState('');
  const [sourceReference, setSourceReference] = useState('');
  const [contributorName, setContributorName] = useState('');
  const [contributorContact, setContributorContact] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCategory(initialCategory);
      setTargetTitle(initialTargetTitle);
      setErrorMsg(null);
      setSubmitted(false);
    }
  }, [isOpen, initialCategory, initialTargetTitle]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setAttachment(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('O anexo deve ter no máximo 5 MB.');
      e.target.value = '';
      return;
    }
    setErrorMsg(null);
    setAttachment(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (suggestionText.trim().length < 10) {
      setErrorMsg('Descreva a correção ou informação histórica com pelo menos 10 caracteres.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('parish_id', parishId);
      fd.append('category', category);
      if (initialTargetId) fd.append('target_id', initialTargetId);
      if (targetTitle.trim()) fd.append('target_title', targetTitle.trim());
      fd.append('suggestion_text', suggestionText.trim());
      if (sourceReference.trim()) fd.append('source_reference', sourceReference.trim());
      if (contributorName.trim()) fd.append('contributor_name', contributorName.trim());
      if (contributorContact.trim()) fd.append('contributor_contact', contributorContact.trim());
      if (attachment) fd.append('attachment', attachment);

      const res = await fetch('/api/historia/sugestoes', {
        method: 'POST',
        body: fd,
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;

      if (!res.ok || !data?.ok) {
        setErrorMsg(data?.error || 'Não foi possível enviar sua sugestão.');
        return;
      }

      setSubmitted(true);
      setSuggestionText('');
      setSourceReference('');
      setAttachment(null);
    } catch {
      setErrorMsg('Erro de comunicação. Tente novamente em instantes.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Colaborar com a Memória Histórica"
      description="Envie correções de datas, nomes, fatos históricos ou fotografias antigas para análise da equipe paroquial."
      maxWidth="lg"
    >
      {submitted ? (
        <div className="py-6 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h4 className="text-base font-bold text-[var(--dash-text-primary)]">
              Colaboração registrada com sucesso!
            </h4>
            <p className="text-xs text-[var(--dash-text-secondary)] max-w-md mx-auto leading-relaxed">
              Muito obrigado por ajudar a preservar a memória da Catedral. Nossa equipe da Secretaria e PASCOM irá conferir a informação antes da publicação.
            </p>
          </div>
          <Button
            onClick={onClose}
            className="rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold min-h-[44px] px-6"
          >
            Fechar
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--dash-text-primary)] block">
                Seção / Assunto
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as HistorySuggestionCategory)}
                className="dash-select w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] pl-3.5 pr-10 py-2.5 text-xs text-[var(--dash-text-primary)] min-h-[44px]"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--dash-text-primary)] block">
                Item / Nome Relacionado (opcional)
              </label>
              <input
                type="text"
                maxLength={200}
                value={targetTitle}
                onChange={(e) => setTargetTitle(e.target.value)}
                placeholder="Ex: Pe. Marcelo Basoni, Vitrais de 1957..."
                className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] px-3.5 py-2.5 text-xs text-[var(--dash-text-primary)] min-h-[44px]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--dash-text-primary)] block">
              Descrição da Correção ou Fato Histórico *
            </label>
            <textarea
              required
              rows={4}
              maxLength={2000}
              value={suggestionText}
              onChange={(e) => setSuggestionText(e.target.value)}
              placeholder="Descreva com clareza o que deve ser corrigido ou acrescentado (datas, nomes completos, contexto)..."
              className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] px-3.5 py-2.5 text-xs text-[var(--dash-text-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--dash-text-primary)] block">
                Fonte ou Documento (opcional)
              </label>
              <input
                type="text"
                maxLength={300}
                value={sourceReference}
                onChange={(e) => setSourceReference(e.target.value)}
                placeholder="Ex: Livro Tombo, jornal da época, família..."
                className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] px-3.5 py-2.5 text-xs text-[var(--dash-text-primary)] min-h-[44px]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--dash-text-primary)] block">
                Anexo: Foto Antiga ou PDF (opcional, máx. 5MB)
              </label>
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] hover:bg-[var(--dash-surface-hover)] text-xs text-[var(--dash-text-secondary)] cursor-pointer min-h-[44px] truncate">
                  <Paperclip className="w-3.5 h-3.5 shrink-0 text-[var(--primary)]" />
                  <span className="truncate">
                    {attachment ? attachment.name : 'Selecionar JPG, PNG, WebP ou PDF'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
                {attachment && (
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    className="p-2.5 rounded-xl border border-[var(--dash-border)] text-[var(--dash-text-muted)] hover:text-rose-500 min-h-[44px] cursor-pointer"
                    aria-label="Remover anexo"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--dash-text-primary)] block">
                Seu Nome (opcional)
              </label>
              <input
                type="text"
                maxLength={150}
                value={contributorName}
                onChange={(e) => setContributorName(e.target.value)}
                placeholder="Ex: Maria Aparecida"
                className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] px-3.5 py-2.5 text-xs text-[var(--dash-text-primary)] min-h-[44px]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--dash-text-primary)] block">
                WhatsApp ou E-mail (opcional)
              </label>
              <input
                type="text"
                maxLength={150}
                value={contributorContact}
                onChange={(e) => setContributorContact(e.target.value)}
                placeholder="Caso possamos agradecer ou confirmar"
                className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] px-3.5 py-2.5 text-xs text-[var(--dash-text-primary)] min-h-[44px]"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] text-xs text-[var(--dash-text-secondary)] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              As informações enviadas passam por conferência pastoral antes de publicação.{' '}
              <Link href="/privacidade" className="underline font-semibold text-[var(--primary)]">
                Política de Privacidade (LGPD)
              </Link>.
            </span>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[var(--dash-border)] text-xs font-bold text-[var(--dash-text-secondary)] hover:bg-[var(--dash-surface-secondary)] min-h-[44px] cursor-pointer"
            >
              Cancelar
            </button>
            <Button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold min-h-[44px] px-5 flex items-center gap-2"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{submitting ? 'Enviando...' : 'Enviar Colaboração'}</span>
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
