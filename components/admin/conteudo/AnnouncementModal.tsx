'use client';

import React, { useState, useEffect } from 'react';
import { X, Loader2, Newspaper, AlertCircle, Image as ImageIcon, ChevronDown, Trash2 } from 'lucide-react';
import { Announcement } from '@/types';
import { ImageUploaderField, ImagePreset } from '@/components/admin/shared/ImageUploaderField';
import { NoticeValiditySelector } from '@/components/admin/shared/NoticeValiditySelector';
import { computeExpirationFromPreset } from '@/lib/announcements/validity';
import {
  NewsContentBlock,
  parseContentToBlocks,
  serializeBlocksToContent,
} from '@/lib/announcements/content-blocks';
import { NewsBlockEditor } from './NewsBlockEditor';
import { toFriendlyErrorMessage } from '@/lib/security/friendlyError';

const ANNOUNCEMENT_PHOTO_PRESETS: ImagePreset[] = [
  { label: 'Interior da Catedral', url: '/images/historia/catedral-interior.jpg' },
  { label: 'Vitrais Sagrados', url: '/images/historia/catedral-vitrais.jpg' },
  { label: 'Nave Revitalizada', url: '/images/historia/nave-revitalizada.jpg' },
  { label: 'Altar & Baldaquino', url: '/images/historia/altar-baldaquino.jpg' },
];

interface AnnouncementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Announcement>) => Promise<void>;
  announcement: Announcement | null;
}

export function AnnouncementModal({
  isOpen,
  onClose,
  onSave,
  announcement,
}: AnnouncementModalProps) {
  const [title, setTitle] = useState('');
  const [blocks, setBlocks] = useState<NewsContentBlock[]>(() => parseContentToBlocks(''));
  const [category, setCategory] = useState<Announcement['category']>('aviso');
  const [imageUrl, setImageUrl] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [startsAt, setStartsAt] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [readAtPulpit, setReadAtPulpit] = useState(true);
  const [showCoverSection, setShowCoverSection] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (announcement) {
      setTitle(announcement.title || '');
      setBlocks(parseContentToBlocks(announcement.content || ''));
      setCategory(announcement.category || 'aviso');
      setImageUrl(announcement.image_url || '');
      setShowCoverSection(Boolean(announcement.image_url));
      setIsUrgent(!!announcement.is_urgent);
      setStartsAt(announcement.starts_at ?? null);
      setExpiresAt(announcement.expires_at ?? null);
      setReadAtPulpit(announcement.read_at_pulpit ?? true);
    } else {
      setTitle('');
      setBlocks(parseContentToBlocks(''));
      setCategory('aviso');
      setImageUrl('');
      setShowCoverSection(false);
      setIsUrgent(false);
      setStartsAt(new Date().toISOString());
      setExpiresAt(computeExpirationFromPreset('7d'));
      setReadAtPulpit(true);
    }
    setError(null);
  }, [announcement, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const serializedContent = serializeBlocksToContent(blocks);
    if (!title.trim() || !serializedContent.trim()) {
      setError('Por favor, informe o título e pelo menos um bloco de conteúdo.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await onSave({
        title: title.trim(),
        content: serializedContent,
        category,
        image_url: imageUrl.trim() || undefined,
        is_urgent: isUrgent,
        starts_at: startsAt,
        expires_at: expiresAt,
        read_at_pulpit: readAtPulpit,
      });
      onClose();
    } catch (err: unknown) {
      console.error('Erro ao salvar aviso:', err);
      setError(toFriendlyErrorMessage(err, 'Falha ao salvar aviso.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] rounded-2xl shadow-2xl p-6 sm:p-7 text-[var(--dash-text-primary)] my-6 max-h-[92vh] overflow-y-auto">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between pb-4 border-b border-[var(--dash-border)]">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-[#8B1E22]/10 text-[#8B1E22] dark:text-[#FFA82A]">
              <Newspaper className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-cinzel text-lg font-bold">
                {announcement ? 'Editar Publicação Pastoral' : 'Nova Publicação Pastoral'}
              </h3>
              <p className="text-xs text-[var(--dash-text-secondary)]">
                Divulgue comunicados, avisos e notícias para os fiéis.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-[var(--dash-surface-hover)] text-[var(--dash-text-secondary)] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--dash-text-secondary)] mb-1">
              Título do Comunicado *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Horários Especiais da Semana Santa"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-input)] text-sm focus:outline-none focus:ring-2 focus:ring-[#8B1E22]/40"
            />
          </div>

          {/* 1. Núcleo imediato: Categoria + Urgência */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--dash-text-secondary)] mb-1">
                Categoria
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Announcement['category'])}
                className="dash-select w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-input)] text-sm focus:outline-none focus:ring-2 focus:ring-[#8B1E22]/40 min-h-[44px]"
              >
                <option value="aviso">Aviso Geral</option>
                <option value="noticia">Notícia Paroquial</option>
                <option value="evento">Evento / Solenidade</option>
                <option value="pastoral">Pastoral</option>
                <option value="festa_padroeiro">Festa do Padroeiro</option>
              </select>
            </div>

            <label
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border min-h-[44px] cursor-pointer transition-colors ${
                isUrgent
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  : 'border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-secondary)] hover:border-rose-500/30'
              }`}
            >
              <input
                type="checkbox"
                checked={isUrgent}
                onChange={(e) => setIsUrgent(e.target.checked)}
                className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500"
              />
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="text-xs font-bold">Marcar como Aviso Urgente</span>
            </label>
          </div>

          {/* 2. Conteúdo principal logo abaixo do título */}
          <NewsBlockEditor
            blocks={blocks}
            onChange={setBlocks}
            defaultSimple={category === 'aviso'}
          />

          {/* 3. Foto de Capa (Opcional e colapsável) */}
          {!showCoverSection ? (
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-dashed border-[var(--dash-border)] bg-[var(--dash-surface-secondary)]/60">
              <button
                type="button"
                onClick={() => setShowCoverSection(true)}
                className="flex-1 flex items-center gap-2.5 text-left text-xs font-semibold text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] min-h-[36px] cursor-pointer"
              >
                <ImageIcon className="w-4 h-4 text-[#8B1E22] dark:text-[#FFA82A] shrink-0" />
                <span>
                  {imageUrl ? 'Foto de capa selecionada' : 'Adicionar foto de capa (opcional)'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 ml-auto" />
              </button>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  title="Remover foto de capa"
                  aria-label="Remover foto de capa"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="p-4 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)]/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--dash-text-secondary)]">
                  Foto de Capa (Opcional)
                </span>
                <button
                  type="button"
                  onClick={() => setShowCoverSection(false)}
                  className="text-xs font-semibold text-[#8B1E22] dark:text-[#FFA82A] hover:underline cursor-pointer"
                >
                  Recolher
                </button>
              </div>
              <ImageUploaderField
                label=""
                value={imageUrl}
                onChange={setImageUrl}
                folder="avisos"
                aspectRatio={16 / 9}
                presets={ANNOUNCEMENT_PHOTO_PRESETS}
                placeholder="/images/historia/catedral-interior.jpg"
              />
            </div>
          )}

          {/* 4. Vigência & Púlpito */}
          <NoticeValiditySelector
            startsAt={startsAt}
            expiresAt={expiresAt}
            readAtPulpit={readAtPulpit}
            onChange={(next) => {
              setStartsAt(next.starts_at);
              setExpiresAt(next.expires_at);
              setReadAtPulpit(next.read_at_pulpit);
            }}
          />

          {/* Botões */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--dash-border)] mt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl border border-[var(--dash-border)] hover:bg-[var(--dash-surface-hover)] text-sm font-semibold transition-colors min-h-[44px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#8B1E22] to-[#6E161A] hover:brightness-110 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2 min-h-[44px]"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {announcement ? 'Salvar Alterações' : 'Publicar Comunicado'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
