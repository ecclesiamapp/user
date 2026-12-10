'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Shield,
  Upload,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Loader2,
  Save,
  ExternalLink,
  Copy,
  Sun,
  Moon,
  Globe,
  Smartphone,
  AlertTriangle,
  X,
  Link as LinkIcon,
} from 'lucide-react';
import { BrandLogos } from '@/lib/brand';

interface BrandLogoWizardProps {
  logos: BrandLogos;
  parishName?: string;
  uploadingKey: keyof BrandLogos | null;
  onUploadFile: (key: keyof BrandLogos, file: File) => void;
  onChangeLogo: (key: keyof BrandLogos, value: string) => void;
  onSave?: () => void;
  isSaving?: boolean;
  isDirty?: boolean;
}

interface WizardStepMeta {
  id: 1 | 2 | 3;
  slotKey: 'negative_url' | 'main_url' | 'favicon_url';
  shortLabel: string;
  title: string;
  whereItAppears: string;
  howToPrepare: string;
  warningTip: string;
  bgHint: 'dark' | 'light' | 'browser';
}

const WIZARD_STEPS: WizardStepMeta[] = [
  {
    id: 1,
    slotKey: 'negative_url',
    shortLabel: '1. Topo & Rodapé',
    title: 'Passo 1: Logo Claro / Branco (para Fundo Escuro)',
    whereItAppears:
      'Aparece no cabeçalho principal do site, no menu do celular, no rodapé escuro e nos medalhões das páginas.',
    howToPrepare:
      'Envie um arquivo PNG com fundo transparente na versão branca ou bem clara. Margens transparentes extras são recortadas automaticamente.',
    warningTip:
      'Evite enviar logo totalmente preto aqui — ele desaparece sobre o fundo escuro do cabeçalho.',
    bgHint: 'dark',
  },
  {
    id: 2,
    slotKey: 'main_url',
    shortLabel: '2. Versão Colorida',
    title: 'Passo 2: Logo Oficial Colorido (para Fundos Claros)',
    whereItAppears:
      'Aparece em guias de impressão (A4), cartões claros, modo claro do portal e documentos da secretaria.',
    howToPrepare:
      'Envie o brasão oficial colorido em PNG transparente ou SVG. Se sua paróquia só possui uma versão colorida que funciona bem em qualquer fundo, clique em "Copiar do Passo 1".',
    warningTip:
      'Dê preferência a PNG transparente (sem quadrado branco em volta) para o brasão integrar naturalmente.',
    bgHint: 'light',
  },
  {
    id: 3,
    slotKey: 'favicon_url',
    shortLabel: '3. Ícone & Publicar',
    title: 'Passo 3: Ícone da Aba do Navegador & App (Favicon / PWA)',
    whereItAppears:
      'É o quadradinho que identifica o site na aba do navegador e o ícone na tela inicial do celular dos fiéis.',
    howToPrepare:
      'Use um ícone simples e legível em formato quadrado (512×512px). Se preferir, reaproveite automaticamente o logo do Passo 2 com 1 clique.',
    warningTip:
      'Logos com textos muito pequenos ficam difíceis de ler em 16×16px na aba — prefira o símbolo isolado ou o brasão colorido.',
    bgHint: 'browser',
  },
];

export function BrandLogoWizard({
  logos,
  parishName = 'Catedral de Colatina',
  uploadingKey,
  onUploadFile,
  onChangeLogo,
  onSave,
  isSaving = false,
  isDirty = false,
}: BrandLogoWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [showUrlInput, setShowUrlInput] = useState(false);

  const currentMeta = WIZARD_STEPS[step - 1];
  const currentUrl = logos[currentMeta.slotKey] || '';
  const isUploading = uploadingKey === currentMeta.slotKey;

  const isStepDone = (slotKey: WizardStepMeta['slotKey']) => Boolean(logos[slotKey]);
  const completedCount = WIZARD_STEPS.filter((s) => isStepDone(s.slotKey)).length;

  return (
    <div className="space-y-5">
      {/* Cabeçalho do Guia */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--dash-text-primary)] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#FFA82A]" />
            <span>Assistente Guiado de Logomarcas</span>
          </h3>
          <p className="text-xs text-[var(--dash-text-secondary)] mt-0.5">
            Siga os 3 passos abaixo vendo ao vivo exatamente onde cada arquivo aparece no site.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 text-[11px] font-bold self-start sm:self-auto">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{completedCount}/3 configurados • Auto-recorte ativo</span>
        </span>
      </div>

      {/* Stepper Horizontal */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {WIZARD_STEPS.map((s) => {
          const active = step === s.id;
          const done = isStepDone(s.slotKey);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setStep(s.id);
                setShowUrlInput(false);
              }}
              className={`flex items-center justify-between gap-2 px-3.5 py-3 rounded-2xl border text-left transition-all cursor-pointer min-h-[44px] ${
                active
                  ? 'border-[#FFA82A] bg-[#FFA82A]/10 text-[var(--dash-text-primary)] shadow-xs'
                  : 'border-[var(--dash-border)] bg-[var(--dash-surface)] text-[var(--dash-text-secondary)] hover:border-[var(--dash-border-hover)]'
              }`}
            >
              <span className="text-xs font-bold truncate">{s.shortLabel}</span>
              {done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <span className="w-5 h-5 rounded-full border border-[var(--dash-border)] text-[10px] font-bold flex items-center justify-center shrink-0">
                  {s.id}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Área Principal do Passo Ativo (2 colunas: Instrução/Upload + Preview Real) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)]">
        {/* Coluna Esquerda: Guia & Upload */}
        <div className="lg:col-span-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h4 className="text-base font-bold text-[var(--dash-text-primary)]">
              {currentMeta.title}
            </h4>

            <div className="p-3 rounded-xl bg-[var(--dash-surface-hover)]/60 border border-[var(--dash-border)] space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFA82A]">
                Onde aparece no site
              </p>
              <p className="text-xs text-[var(--dash-text-secondary)] leading-relaxed">
                {currentMeta.whereItAppears}
              </p>
            </div>

            <p className="text-xs text-[var(--dash-text-secondary)] leading-relaxed">
              {currentMeta.howToPrepare}
            </p>

            <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-500">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{currentMeta.warningTip}</span>
            </div>
          </div>

          {/* Controles de Upload / Atalhos */}
          <div className="space-y-2.5 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex-1 min-w-[180px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#8B1E22] hover:bg-[#6E161A] text-[#FAF6F0] text-xs font-bold transition-all cursor-pointer min-h-[44px] shadow-sm">
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Recortando e enviando...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>{currentUrl ? 'Trocar Arquivo de Logo' : 'Enviar Arquivo (PNG / SVG)'}</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  disabled={isUploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUploadFile(currentMeta.slotKey, f);
                    e.target.value = '';
                  }}
                />
              </label>

              {currentUrl && (
                <button
                  type="button"
                  onClick={() => onChangeLogo(currentMeta.slotKey, '')}
                  className="px-3 py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-500 hover:bg-red-500/20 text-xs font-semibold flex items-center gap-1.5 cursor-pointer min-h-[44px]"
                  title="Remover logo deste passo"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Remover</span>
                </button>
              )}
            </div>

            {/* Atalhos para evitar retrabalho */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {step === 2 && logos.negative_url && (
                <button
                  type="button"
                  onClick={() => onChangeLogo('main_url', logos.negative_url)}
                  className="text-[11px] font-semibold text-[#FFA82A] hover:underline flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar mesmo logo do Passo 1</span>
                </button>
              )}

              {step === 3 && (logos.main_url || logos.negative_url) && (
                <button
                  type="button"
                  onClick={() => onChangeLogo('favicon_url', logos.main_url || logos.negative_url)}
                  className="text-[11px] font-semibold text-[#FFA82A] hover:underline flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Usar automaticamente o logo do Passo 2</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowUrlInput((prev) => !prev)}
                className="text-[11px] text-[var(--dash-text-muted)] hover:text-[#FFA82A] flex items-center gap-1 cursor-pointer ml-auto"
              >
                <LinkIcon className="w-3 h-3" />
                <span>{showUrlInput ? 'Ocultar URL' : 'Colar URL manual'}</span>
              </button>
            </div>

            {showUrlInput && (
              <input
                type="url"
                value={currentUrl}
                placeholder="https://.../brasao.png"
                onChange={(e) => onChangeLogo(currentMeta.slotKey, e.target.value)}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-hover)]/40 text-[var(--dash-text-primary)] focus:outline-none focus:border-[#FFA82A]"
              />
            )}
          </div>
        </div>

        {/* Coluna Direita: Simulação Real de Onde Aparece */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--dash-text-muted)]">
              Preview Real no Portal
            </span>
            {step === 1 && (
              <div className="flex items-center gap-1 bg-[var(--dash-surface-hover)] p-1 rounded-xl border border-[var(--dash-border)]">
                <span className="text-[10px] text-[var(--dash-text-muted)] font-semibold px-1.5">
                  Tamanho:
                </span>
                <button
                  type="button"
                  onClick={() => onChangeLogo('header_size', 'default')}
                  className={`px-2 py-1 text-[10px] rounded-lg font-medium cursor-pointer ${
                    (logos.header_size || 'default') === 'default'
                      ? 'bg-[#FFA82A] text-[var(--dash-text-primary)] font-bold'
                      : 'text-[var(--dash-text-secondary)]'
                  }`}
                >
                  Padrão
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLogo('header_size', 'highlight')}
                  className={`px-2 py-1 text-[10px] rounded-lg font-medium cursor-pointer ${
                    logos.header_size === 'highlight'
                      ? 'bg-[#FFA82A] text-[var(--dash-text-primary)] font-bold'
                      : 'text-[var(--dash-text-secondary)]'
                  }`}
                >
                  Destaque
                </button>
              </div>
            )}
          </div>

          {/* Mockup contextual por passo */}
          {currentMeta.bgHint === 'dark' && (
            <div className="rounded-2xl border border-[#C8A463]/30 bg-[#16181B] p-5 space-y-4 flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-1.5 text-[10px] text-[#C8A463] font-semibold uppercase tracking-wider">
                <Moon className="w-3 h-3" />
                <span>Simulação do Cabeçalho Escuro</span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0E1012] border border-[#C8A463]/20">
                <div className="flex items-center gap-3">
                  {currentUrl ? (
                    <img
                      src={currentUrl}
                      alt={parishName}
                      className={`${
                        logos.header_size === 'highlight' ? 'h-16' : 'h-11'
                      } w-auto max-w-[140px] object-contain`}
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-[#8B1E22] border border-[#FFA82A]/50 flex items-center justify-center text-[#FFCC36] font-serif font-bold">
                      ✝
                    </div>
                  )}
                  <div>
                    <p className="font-cinzel text-sm font-bold text-[#FAF6F0] uppercase leading-tight">
                      Catedral
                    </p>
                    <p className="font-serif italic text-xs text-[#FFCC36] leading-tight">
                      Sagrado Coração de Jesus
                    </p>
                  </div>
                </div>
                <span className="text-[10px] text-[#EAE3D9]/60 uppercase font-bold hidden sm:inline">
                  Liturgia • Secretaria
                </span>
              </div>
            </div>
          )}

          {currentMeta.bgHint === 'light' && (
            <div className="rounded-2xl border border-[var(--dash-border)] bg-[#FBF9F5] p-5 space-y-4 flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-1.5 text-[10px] text-[#8B1E22] font-bold uppercase tracking-wider">
                <Sun className="w-3 h-3" />
                <span>Simulação em Cartões & Impressos Claros</span>
              </div>
              <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E5DED2] shadow-sm flex items-center gap-4">
                {currentUrl ? (
                  <img
                    src={currentUrl}
                    alt={parishName}
                    className="h-16 w-auto max-w-[140px] object-contain"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-[#8B1E22]/10 border border-[#8B1E22]/20 flex items-center justify-center text-[#8B1E22] font-serif text-xl font-bold">
                    ✝
                  </div>
                )}
                <div>
                  <p className="font-bold text-sm text-[#1A1D20]">{parishName}</p>
                  <p className="text-xs text-[#5A626A]">Guia Oficial & Folhetos Litúrgicos</p>
                </div>
              </div>
            </div>
          )}

          {currentMeta.bgHint === 'browser' && (
            <div className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface-hover)]/40 p-5 space-y-4 flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-1.5 text-[10px] text-[var(--dash-text-muted)] font-bold uppercase tracking-wider">
                <Globe className="w-3 h-3" />
                <span>Simulação na Aba & Tela do Celular</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-t-xl bg-[#1E2125] border border-[#343940] max-w-xs">
                {currentUrl ? (
                  <img src={currentUrl} alt="Favicon" className="w-4 h-4 object-contain rounded-xs" />
                ) : (
                  <span className="text-xs text-[#FFCC36]">✝</span>
                )}
                <span className="text-xs text-[#FAF6F0] truncate font-medium">{parishName}</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--dash-surface)] border border-[var(--dash-border)]">
                <div className="w-12 h-12 rounded-2xl bg-[#16181B] border border-[#C8A463]/40 flex items-center justify-center p-1.5 shrink-0">
                  {currentUrl ? (
                    <img src={currentUrl} alt="Ícone App" className="w-full h-full object-contain" />
                  ) : (
                    <Smartphone className="w-5 h-5 text-[#FFCC36]" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-[var(--dash-text-primary)]">Ícone PWA no Celular</p>
                  <p className="text-[11px] text-[var(--dash-text-secondary)]">
                    Exibido ao instalar o aplicativo na tela inicial.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Rodapé de Navegação do Wizard + Publicação */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s))}
          className="px-4 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] text-xs font-semibold text-[var(--dash-text-primary)] flex items-center gap-1.5 disabled:opacity-40 cursor-pointer min-h-[44px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Passo Anterior</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="px-4 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] hover:bg-[var(--dash-surface-hover)] text-xs font-semibold text-[var(--dash-text-primary)] flex items-center gap-1.5 min-h-[44px]"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#FFA82A]" />
            <span>Ver Portal</span>
          </Link>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : s))}
              className="px-5 py-2.5 rounded-xl bg-[#FFA82A] text-[#1A1D20] hover:brightness-105 text-xs font-bold flex items-center gap-1.5 cursor-pointer min-h-[44px] shadow-sm"
            >
              <span>Próximo Passo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            onSave && (
              <button
                type="button"
                onClick={onSave}
                disabled={isSaving}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer min-h-[44px] shadow-md transition-all ${
                  isDirty
                    ? 'bg-gradient-to-r from-[#8B1E22] to-[#6E161A] text-[#FAF6F0] ring-2 ring-[#FFA82A]/60'
                    : 'bg-emerald-600 text-[#FAF6F0] hover:bg-emerald-500'
                }`}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Publicando...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>{isDirty ? 'Salvar & Publicar Logos no Portal' : 'Tudo Publicado no Portal'}</span>
                  </>
                )}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
