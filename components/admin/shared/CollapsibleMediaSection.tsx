'use client';

import React, { useState, useEffect } from 'react';
import { ChevronDown, Image as ImageIcon, Trash2 } from 'lucide-react';
import { ImageUploaderField, ImagePreset } from './ImageUploaderField';

interface CollapsibleMediaSectionProps {
  label: string;
  emptyPrompt?: string;
  filledPrompt?: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
  aspectRatio?: number;
  presets?: ImagePreset[];
  placeholder?: string;
  defaultOpen?: boolean;
}

/**
 * Wrapper colapsável para campos de imagem em modais administrativos.
 * Mantém o foco no núcleo do formulário e expande o uploader apenas sob demanda.
 */
export function CollapsibleMediaSection({
  label,
  emptyPrompt,
  filledPrompt,
  value,
  onChange,
  folder,
  aspectRatio = 16 / 9,
  presets,
  placeholder,
  defaultOpen = false,
}: CollapsibleMediaSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen || Boolean(value));

  useEffect(() => {
    if (!value && !defaultOpen) {
      setIsOpen(false);
    }
  }, [value, defaultOpen]);

  if (!isOpen) {
    return (
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border border-dashed border-[var(--dash-border)] bg-[var(--dash-surface-secondary)]/60">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex-1 flex items-center gap-2.5 text-left text-xs font-semibold text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] min-h-[38px] cursor-pointer"
        >
          <ImageIcon className="w-4 h-4 text-[#8B1E22] dark:text-[#FFA82A] shrink-0" />
          <span className="truncate">
            {value ? filledPrompt || `${label} selecionada` : emptyPrompt || `${label} (opcional)`}
          </span>
          <ChevronDown className="w-3.5 h-3.5 ml-auto shrink-0" />
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer shrink-0"
            title="Remover imagem"
            aria-label="Remover imagem"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)]/50 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--dash-text-secondary)]">
          {label}
        </span>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="text-xs font-semibold text-[#8B1E22] dark:text-[#FFA82A] hover:underline cursor-pointer"
        >
          Recolher
        </button>
      </div>
      <ImageUploaderField
        label=""
        value={value}
        onChange={onChange}
        folder={folder}
        aspectRatio={aspectRatio}
        presets={presets}
        placeholder={placeholder}
      />
    </div>
  );
}
