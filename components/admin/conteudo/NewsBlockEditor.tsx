'use client';

import React, { useState, useEffect } from 'react';
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Heading2,
  List,
  Plus,
  Quote,
  Trash2,
  LayoutList,
} from 'lucide-react';
import type { NewsContentBlock, NewsContentBlockType } from '@/lib/announcements/content-blocks';

interface NewsBlockEditorProps {
  blocks: NewsContentBlock[];
  onChange: (blocks: NewsContentBlock[]) => void;
  defaultSimple?: boolean;
}

const BLOCK_META: Record<
  NewsContentBlockType,
  { label: string; placeholder: string; hint?: string }
> = {
  paragraph: {
    label: 'Conteúdo da Notícia',
    placeholder: 'Escreva um parágrafo da matéria ou comunicado...',
  },
  heading: {
    label: 'Subtítulo de Seção',
    placeholder: 'Ex: Programação Oficial da Novena',
  },
  list: {
    label: 'Lista com Marcadores',
    placeholder: 'Um item por linha (ex: 19h00 — Santa Missa Solene)',
    hint: 'Cada linha vira um marcador na matéria pública.',
  },
  quote: {
    label: 'Citação / Destaque',
    placeholder: 'Ex: "Coração de Jesus, fornalha ardente de amor..."',
  },
};

export function NewsBlockEditor({ blocks, onChange, defaultSimple = false }: NewsBlockEditorProps) {
  const isSingleParagraph = blocks.length === 1 && blocks[0]?.type === 'paragraph';
  const [blockMode, setBlockMode] = useState(!defaultSimple || !isSingleParagraph);

  useEffect(() => {
    if (!defaultSimple || !isSingleParagraph) {
      setBlockMode(true);
    } else {
      setBlockMode(false);
    }
  }, [defaultSimple, isSingleParagraph]);
  const handleAddBlock = (type: NewsContentBlockType) => {
    const next: NewsContentBlock = {
      id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      text: '',
    };
    onChange([...blocks, next]);
  };

  const handleUpdateText = (id: string, text: string) => {
    onChange(blocks.map((b) => (b.id === id ? { ...b, text } : b)));
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
  };

  const handleRemove = (index: number) => {
    if (blocks.length <= 1) {
      onChange([{ ...blocks[0], text: '' }]);
      return;
    }
    onChange(blocks.filter((_, i) => i !== index));
  };

  if (!blockMode && isSingleParagraph) {
    const primary = blocks[0];
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-[var(--dash-text-secondary)]">
            Mensagem do Comunicado *
          </label>
          <button
            type="button"
            onClick={() => setBlockMode(true)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1E22] dark:text-[#FFA82A] hover:underline cursor-pointer"
          >
            <LayoutList className="w-3.5 h-3.5" />
            <span>Formatar em blocos (subtítulo, lista, citação)</span>
          </button>
        </div>

        <textarea
          rows={4}
          value={primary.text}
          onChange={(e) => handleUpdateText(primary.id, e.target.value)}
          placeholder="Escreva aqui o aviso completo com datas, horários e orientações para os fiéis..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-input)] text-sm text-[var(--dash-text-primary)] placeholder-[var(--dash-text-muted)] focus:outline-none focus:ring-2 focus:ring-[#8B1E22]/40 resize-y"
        />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-[var(--dash-text-secondary)]">
          Blocos da Notícia *
        </label>
        <span className="text-xs text-[var(--dash-text-muted)]">
          {blocks.length} {blocks.length === 1 ? 'bloco' : 'blocos'}
        </span>
      </div>

      <div className="space-y-2.5">
        {blocks.map((block, index) => {
          const meta = BLOCK_META[block.type];
          return (
            <div
              key={block.id}
              className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8B1E22] dark:text-[#FFA82A]">
                  {block.type === 'heading' && <Heading2 className="w-3.5 h-3.5" />}
                  {block.type === 'list' && <List className="w-3.5 h-3.5" />}
                  {block.type === 'quote' && <Quote className="w-3.5 h-3.5" />}
                  {block.type === 'paragraph' && <AlignLeft className="w-3.5 h-3.5" />}
                  <span>
                    {index + 1}. {meta.label}
                  </span>
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove(index, -1)}
                    disabled={index === 0}
                    title="Mover bloco para cima"
                    aria-label="Mover bloco para cima"
                    className="p-1.5 rounded-lg border border-[var(--dash-border)] text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(index, 1)}
                    disabled={index === blocks.length - 1}
                    title="Mover bloco para baixo"
                    aria-label="Mover bloco para baixo"
                    className="p-1.5 rounded-lg border border-[var(--dash-border)] text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(index)}
                    title="Remover bloco"
                    aria-label="Remover bloco"
                    className="p-1.5 rounded-lg border border-[var(--dash-border)] text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {block.type === 'heading' ? (
                <input
                  type="text"
                  value={block.text}
                  onChange={(e) => handleUpdateText(block.id, e.target.value)}
                  placeholder={meta.placeholder}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--dash-surface)] border border-[var(--dash-border)] text-sm font-bold text-[var(--dash-text-primary)] focus:outline-none focus:border-[#FFA82A]"
                />
              ) : (
                <textarea
                  rows={block.type === 'quote' ? 2 : 3}
                  value={block.text}
                  onChange={(e) => handleUpdateText(block.id, e.target.value)}
                  placeholder={meta.placeholder}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--dash-surface)] border border-[var(--dash-border)] text-sm text-[var(--dash-text-primary)] focus:outline-none focus:border-[#FFA82A] resize-y"
                />
              )}

              {meta.hint && (
                <p className="text-xs text-[var(--dash-text-muted)]">{meta.hint}</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Barra para adicionar novos blocos */}
      <div className="pt-1 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-[var(--dash-text-secondary)] flex items-center gap-1">
          <Plus className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A]" />
          <span>Adicionar bloco:</span>
        </span>
        <button
          type="button"
          onClick={() => handleAddBlock('paragraph')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] hover:border-[#FFA82A] text-xs font-semibold text-[var(--dash-text-primary)] cursor-pointer"
        >
          <AlignLeft className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A]" />
          <span>Conteúdo</span>
        </button>
        <button
          type="button"
          onClick={() => handleAddBlock('heading')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] hover:border-[#FFA82A] text-xs font-semibold text-[var(--dash-text-primary)] cursor-pointer"
        >
          <Heading2 className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A]" />
          <span>Subtítulo</span>
        </button>
        <button
          type="button"
          onClick={() => handleAddBlock('list')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] hover:border-[#FFA82A] text-xs font-semibold text-[var(--dash-text-primary)] cursor-pointer"
        >
          <List className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A]" />
          <span>Lista</span>
        </button>
        <button
          type="button"
          onClick={() => handleAddBlock('quote')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] hover:border-[#FFA82A] text-xs font-semibold text-[var(--dash-text-primary)] cursor-pointer"
        >
          <Quote className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A]" />
          <span>Citação</span>
        </button>
      </div>
    </div>
  );
}
