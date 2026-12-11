'use client';

import React, { useState, useEffect } from 'react';
import {
  Palette,
  Save,
  RotateCcw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  BrandIdentity,
  BrandPreset,
  BrandColors,
  BrandLogos,
  CANONICAL_BRAND_PRESETS,
  DEFAULT_BRAND_IDENTITY,
  ECCLESIAM_APP_DEFAULT,
  getParishBrandIdentity,
} from '@/lib/brand';
import { BrandLogoWizard } from './BrandLogoWizard';
import { BrandLivePreviewMockup } from './BrandLivePreviewMockup';
import { createClient } from '@/utils/supabase/client';
import { toFriendlyErrorMessage } from '@/lib/security/friendlyError';

interface BrandStudioPanelProps {
  parishId: string;
  parishName?: string;
}

const ESSENTIAL_COLOR_FIELDS: {
  key: keyof BrandColors;
  label: string;
  hint: string;
}[] = [
  {
    key: 'primary',
    label: 'Menu Principal & Rodapé',
    hint: 'Vermelho intenso padrão (#8B1E22) aplicado apenas no cabeçalho e rodapé.',
  },
  {
    key: 'surface',
    label: 'Blocos de Destaque (Marfim)',
    hint: 'Cor dos blocos YouTube, Festa, Meu Espaço e cards dos mini-sites (#F6F0E4).',
  },
  {
    key: 'background',
    label: 'Fundo do Site (Tema Claro)',
    hint: 'Fundo geral do portal no modo claro (#FFFFFF).',
  },
  {
    key: 'secondary',
    label: 'Destaque Hero',
    hint: 'Cor de destaque do título, selos dourados e acentos no Hero/Header/Rodapé (#FFA82A).',
  },
  {
    key: 'twilight',
    label: 'Azul / Links e Etiquetas',
    hint: 'Cor das etiquetas (ex.: "Atendimento Paroquial") e links de ação (#03637A).',
  },
];

export function BrandStudioPanel({
  parishId,
  parishName = 'Catedral do Sagrado Coração de Jesus',
}: BrandStudioPanelProps) {
  const [identity, setIdentity] = useState<BrandIdentity>(DEFAULT_BRAND_IDENTITY);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<keyof BrandLogos | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setIsLoading(true);
        setFeedback(null);
        const data = await getParishBrandIdentity(parishId);
        if (active) {
          setIdentity(data);
          setIsDirty(false);
        }
      } catch (err) {
        if (active) {
          setFeedback({ type: 'error', text: toFriendlyErrorMessage(err) });
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [parishId]);

  const handleSelectPreset = (preset: BrandPreset) => {
    setIdentity((prev) => ({
      ...prev,
      theme_preset: preset.id,
      colors: { ...preset.colors, background: '#FFFFFF', surface: '#F6F0E4' },
      fonts: preset.fonts,
      updated_at: new Date().toISOString(),
    }));
    setIsDirty(true);
    setFeedback(null);
  };

  const handleColorChange = (key: keyof BrandColors, value: string) => {
    setIdentity((prev) => ({
      ...prev,
      theme_preset: 'custom',
      colors: { ...prev.colors, [key]: value },
      updated_at: new Date().toISOString(),
    }));
    setIsDirty(true);
    setFeedback(null);
  };

  const handleLogoChange = (key: keyof BrandLogos, url: string) => {
    setIdentity((prev) => ({
      ...prev,
      logos: { ...prev.logos, [key]: url },
      updated_at: new Date().toISOString(),
    }));
    setIsDirty(true);
    setFeedback(null);
  };

  const handleUploadLogoFile = async (key: keyof BrandLogos, file: File) => {
    try {
      setUploadingKey(key);
      setFeedback(null);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('bucket', 'brand_assets');

      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || 'Não foi possível enviar o arquivo.');
      }
      handleLogoChange(key, data.url);
    } catch (err) {
      setFeedback({ type: 'error', text: toFriendlyErrorMessage(err) });
    } finally {
      setUploadingKey(null);
    }
  };

  const handleRestoreDefaults = () => {
    setIdentity((prev) => ({
      ...prev,
      theme_preset: ECCLESIAM_APP_DEFAULT.theme_preset,
      colors: ECCLESIAM_APP_DEFAULT.colors,
      fonts: ECCLESIAM_APP_DEFAULT.fonts,
      updated_at: new Date().toISOString(),
    }));
    setIsDirty(true);
    setFeedback(null);
  };

  const handleApplyToSite = async () => {
    try {
      setIsSaving(true);
      setFeedback(null);
      const supabase = createClient();
      const payloadToSave: BrandIdentity = {
        ...identity,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('parishes')
        .update({ brand_identity: payloadToSave })
        .eq('id', parishId);

      if (error) throw error;

      const revRes = await fetch('/api/admin/brand/revalidate', { method: 'POST' });
      if (!revRes.ok) {
        const body = await revRes.json().catch(() => ({}));
        throw new Error(body.error || 'Falha ao atualizar cache público.');
      }

      setIdentity(payloadToSave);
      setIsDirty(false);
      setFeedback({
        type: 'success',
        text: 'Identidade visual aplicada ao site com sucesso! O portal público já reflete as alterações.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: toFriendlyErrorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-[var(--dash-text-secondary)] gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-[#FFA82A]" />
        <span className="text-sm font-medium">Carregando Studio de Marca...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Cabeçalho com botão Aplicar ao Site */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)]">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[var(--dash-text-primary)] flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#8B1E22] dark:text-[#FFA82A]" />
            <span>Studio de Cores & Logos — {parishName}</span>
          </h2>
          <p className="text-xs text-[var(--dash-text-secondary)]">
            Edição exclusiva do MAIN ADMIN. Ajuste à esquerda, valide no mockup e clique em{' '}
            <strong>Aplicar ao Site</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] text-xs font-semibold text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] hover:bg-[var(--dash-surface-hover)] transition-colors cursor-pointer min-h-[44px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restaurar Padrão</span>
          </button>

          <button
            type="button"
            onClick={handleApplyToSite}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#8B1E22] hover:bg-[#721C24] disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-wider shadow-md transition-all cursor-pointer min-h-[44px]"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{isSaving ? 'Aplicando...' : isDirty ? 'Aplicar ao Site *' : 'Aplicar ao Site'}</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-medium flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Split-View: Controles (Esquerda) + Mockup Real (Direita) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 space-y-5">
          {/* 1. Presets rápidos */}
          <div className="p-4 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--dash-text-primary)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FFA82A]" />
              <span>Paletas Prontas (Presets)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Object.values(CANONICAL_BRAND_PRESETS).map((preset) => {
                const selected = identity.theme_preset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                      selected
                        ? 'border-[#8B1E22] bg-[#8B1E22]/5 dark:border-[#FFA82A] dark:bg-[#FFA82A]/10'
                        : 'border-[var(--dash-border)] hover:bg-[var(--dash-surface-hover)]'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-lg shrink-0 border border-black/10"
                      style={{ backgroundColor: preset.colors.primary }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--dash-text-primary)] truncate">
                        {preset.name}
                      </p>
                      <p className="text-[10px] text-[var(--dash-text-secondary)] truncate">
                        {preset.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. 4 Cores Essenciais */}
          <div className="p-4 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--dash-text-primary)]">
              Cores Essenciais (Tema Claro)
            </h3>
            <div className="space-y-3">
              {ESSENTIAL_COLOR_FIELDS.map((field) => {
                const val = (identity.colors[field.key] as string) || '#FFFFFF';
                return (
                  <div
                    key={field.key}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-hover)]/30"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--dash-text-primary)]">
                        {field.label}
                      </p>
                      <p className="text-[10px] text-[var(--dash-text-secondary)] leading-snug">
                        {field.hint}
                      </p>
                    </div>
                    <label className="flex items-center gap-2 shrink-0 cursor-pointer">
                      <span className="text-[11px] font-mono text-[var(--dash-text-secondary)] uppercase">
                        {val}
                      </span>
                      <input
                        type="color"
                        value={val}
                        onChange={(e) => handleColorChange(field.key, e.target.value)}
                        className="w-9 h-9 rounded-lg border border-[var(--dash-border)] cursor-pointer bg-transparent p-0.5"
                        aria-label={field.label}
                      />
                    </label>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Wizard de Logos */}
          <div className="p-4 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)]">
            <BrandLogoWizard
              logos={identity.logos}
              parishName={parishName}
              uploadingKey={uploadingKey}
              onUploadFile={handleUploadLogoFile}
              onChangeLogo={handleLogoChange}
              onSave={handleApplyToSite}
              isSaving={isSaving}
              isDirty={isDirty}
            />
          </div>
        </div>

        {/* Coluna Direita: Mockup Real Sticky */}
        <div className="xl:col-span-7 xl:sticky xl:top-24 p-4 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)]">
          <BrandLivePreviewMockup
            colors={identity.colors}
            fonts={identity.fonts}
            logos={identity.logos}
            parishName={parishName}
            tagline={identity.tagline}
          />
        </div>
      </div>
    </div>
  );
}
