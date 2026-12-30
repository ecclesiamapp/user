'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Copy,
  Check,
  RefreshCw,
  Save,
  Loader2,
  Church,
  Globe,
  ShieldCheck,
  Image as ImageIcon,
} from 'lucide-react';
import { Parish } from '@/types';
import { Button } from '@/components/ui';

interface ParishStagingGateModalProps {
  parish: Parish | null;
  onClose: () => void;
  onSaved: (parishId: string, gateEnabled: boolean, hasCustomPassword: boolean) => void;
  onShowToast?: (msg: string, isError?: boolean) => void;
}

interface GateFormState {
  gateEnabled: boolean;
  stagingHostsText: string;
  password: string;
  badgeText: string;
  title: string;
  subtitle: string;
  buttonText: string;
  footerText: string;
  logoUrl: string;
  parishLogoUrl: string | null;
  gateVersion: number;
}

function generateReadablePassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `Ecclesiam-${suffix}`;
}

export function ParishStagingGateModal({
  parish,
  onClose,
  onSaved,
  onShowToast,
}: ParishStagingGateModalProps) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<GateFormState>({
    gateEnabled: false,
    stagingHostsText: '',
    password: '',
    badgeText: 'Ambiente de Homologação',
    title: '',
    subtitle: '',
    buttonText: 'Acessar Portal Piloto',
    footerText: '',
    logoUrl: '',
    parishLogoUrl: null,
    gateVersion: 1,
  });

  useEffect(() => {
    if (!parish) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setShowPassword(false);

    fetch(`/api/admin/superadmin/staging-gate?parishId=${encodeURIComponent(parish.id)}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          throw new Error(data.error || 'Falha ao carregar configuração do gate.');
        }
        return data.gate;
      })
      .then((g) => {
        if (cancelled) return;
        setForm({
          gateEnabled: Boolean(g.gateEnabled),
          stagingHostsText: Array.isArray(g.stagingHosts)
            ? g.stagingHosts.join('\n')
            : '',
          password: g.password || '',
          badgeText: g.badgeText || 'Ambiente de Homologação',
          title: g.title || parish.name,
          subtitle:
            g.subtitle ||
            'Portal em fase final de implantação. Acesso restrito à equipe pastoral e comunicação.',
          buttonText: g.buttonText || 'Acessar Portal Piloto',
          footerText:
            g.footerText || `${parish.diocese || 'Diocese'} • Acesso protegido`,
          logoUrl: g.logoUrl || '',
          parishLogoUrl: g.parishLogoUrl || parish.logo_url || null,
          gateVersion: g.gateVersion || 1,
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar gate.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [parish]);

  if (!parish) return null;

  const effectiveLogo = form.logoUrl.trim() || form.parishLogoUrl || null;

  const handleCopyPassword = async () => {
    if (!form.password.trim()) return;
    try {
      await navigator.clipboard.writeText(form.password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onShowToast?.('Não foi possível copiar automaticamente.', true);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/superadmin/staging-gate', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parishId: parish.id,
          gateEnabled: form.gateEnabled,
          stagingHosts: form.stagingHostsText,
          password: form.password,
          clearPassword: !form.password.trim(),
          badgeText: form.badgeText,
          title: form.title,
          subtitle: form.subtitle,
          buttonText: form.buttonText,
          footerText: form.footerText,
          logoUrl: form.logoUrl,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Erro ao salvar configuração do gate.');
      }

      onSaved(parish.id, Boolean(data.gate?.gateEnabled), Boolean(data.gate?.hasPassword));
      onShowToast?.(`Gate de homologação de ${parish.name} atualizado!`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar gate.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staging-gate-modal-title"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] shadow-2xl overflow-hidden my-auto">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[var(--dash-border)] bg-[var(--dash-surface-secondary)]/60">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/25 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3
                id="staging-gate-modal-title"
                className="text-sm sm:text-base font-extrabold text-[var(--dash-text-primary)] truncate"
              >
                Gate de Homologação • {parish.name}
              </h3>
              <p className="text-xs text-[var(--dash-text-muted)]">
                Controle exclusivo Super Admin • Versão de sessão v{form.gateVersion}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-2 rounded-xl text-[var(--dash-text-muted)] hover:text-[var(--dash-text-primary)] hover:bg-[var(--dash-surface-hover)] transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="p-10 flex flex-col items-center justify-center gap-3 text-sm text-[var(--dash-text-secondary)]">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--primary)]" />
            <span>Carregando configurações do gate...</span>
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-5 space-y-5 max-h-[82vh] overflow-y-auto">
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-500">
                {error}
              </div>
            )}

            {/* Toggle Ativar / Desativar */}
            <div className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)]/50">
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    form.gateEnabled
                      ? 'bg-amber-500/15 text-amber-500'
                      : 'bg-emerald-500/15 text-emerald-500'
                  }`}
                >
                  {form.gateEnabled ? (
                    <Lock className="w-4 h-4" />
                  ) : (
                    <Unlock className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--dash-text-primary)]">
                    {form.gateEnabled
                      ? 'Gate de Homologação Ativo'
                      : 'Portal Liberado (Gate Desativado)'}
                  </p>
                  <p className="text-xs text-[var(--dash-text-muted)]">
                    Quando ativo, visitantes nos domínios da paróquia precisam digitar a senha antes de acessar o portal.
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={form.gateEnabled}
                onClick={() =>
                  setForm((prev) => ({ ...prev, gateEnabled: !prev.gateEnabled }))
                }
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none min-h-[28px] ${
                  form.gateEnabled ? 'bg-amber-500' : 'bg-slate-400/50'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-[var(--dash-surface)] shadow ring-0 transition duration-200 ${
                    form.gateEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Senha + Hosts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[var(--dash-text-primary)]">
                  Senha de Acesso (Editável e Visível ao Super Admin)
                </label>
                <div className="relative flex items-center rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] focus-within:border-[var(--primary)]">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, password: e.target.value }))
                    }
                    placeholder="Ex: Ecclesiam-2026"
                    className="w-full px-3.5 py-2.5 pr-20 bg-transparent text-sm text-[var(--dash-text-primary)] outline-none min-h-[44px]"
                  />
                  <div className="absolute right-1.5 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      title={showPassword ? 'Ocultar senha' : 'Revelar senha'}
                      className="p-2 rounded-lg text-[var(--dash-text-muted)] hover:text-[var(--dash-text-primary)] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyPassword}
                      disabled={!form.password.trim()}
                      title="Copiar senha"
                      className="p-2 rounded-lg text-[var(--dash-text-muted)] hover:text-[var(--primary)] cursor-pointer disabled:opacity-40"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--dash-text-muted)]">
                    Vazio = usa fallback <code className="text-[11px]">STAGING_GATE_PASSWORD</code>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setForm((prev) => ({
                        ...prev,
                        password: generateReadablePassword(),
                      }));
                      setShowPassword(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer shrink-0"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Gerar</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[var(--dash-text-primary)]">
                  <Globe className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>Hosts de Homologação (1 por linha)</span>
                </label>
                <textarea
                  rows={2}
                  value={form.stagingHostsText}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, stagingHostsText: e.target.value }))
                  }
                  placeholder="portal.paroquia.org.br"
                  className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] px-3.5 py-2.5 text-xs text-[var(--dash-text-primary)] outline-none focus:border-[var(--primary)]"
                />
                <p className="text-xs text-[var(--dash-text-muted)]">
                  Domínio oficial ({parish.custom_domain || 'não definido'}) e subdomínio já são mapeados automaticamente.
                </p>
              </div>
            </div>

            {/* Logo da Paróquia */}
            <div className="p-4 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)]/40 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] flex items-center justify-center overflow-hidden shrink-0">
                  {effectiveLogo ? (
                    <img
                      src={effectiveLogo}
                      alt={`Logo de ${parish.name}`}
                      width={48}
                      height={48}
                      style={{ width: 48, height: 48, objectFit: 'contain' }}
                      className="w-full h-full object-contain p-1.5"
                    />
                  ) : (
                    <Church className="w-6 h-6 text-[var(--primary)]" />
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-[var(--dash-text-primary)]">
                    <ImageIcon className="w-3.5 h-3.5 text-[var(--primary)]" />
                    <span>URL da Logo no Gate (opcional — padrão usa o brasão da paróquia)</span>
                  </label>
                  <input
                    type="url"
                    value={form.logoUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, logoUrl: e.target.value }))
                    }
                    placeholder={
                      form.parishLogoUrl
                        ? 'Usando brasão oficial da paróquia automaticamente'
                        : 'https://... (deixe vazio para usar o ícone padrão)'
                    }
                    className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] px-3.5 py-2 text-xs text-[var(--dash-text-primary)] outline-none focus:border-[var(--primary)] min-h-[44px]"
                  />
                </div>
              </div>
            </div>

            {/* Textos Editáveis */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--dash-text-muted)]">
                Textos Editáveis do Modal
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--dash-text-primary)] mb-1">
                    Badge Superior
                  </label>
                  <input
                    type="text"
                    value={form.badgeText}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, badgeText: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] px-3.5 py-2 text-xs text-[var(--dash-text-primary)] outline-none focus:border-[var(--primary)] min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--dash-text-primary)] mb-1">
                    Texto do Botão Principal
                  </label>
                  <input
                    type="text"
                    value={form.buttonText}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, buttonText: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] px-3.5 py-2 text-xs text-[var(--dash-text-primary)] outline-none focus:border-[var(--primary)] min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--dash-text-primary)] mb-1">
                  Título Principal
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] px-3.5 py-2 text-xs text-[var(--dash-text-primary)] outline-none focus:border-[var(--primary)] min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--dash-text-primary)] mb-1">
                  Subtítulo / Mensagem de Boas-vindas
                </label>
                <textarea
                  rows={2}
                  value={form.subtitle}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, subtitle: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] px-3.5 py-2.5 text-xs text-[var(--dash-text-primary)] outline-none focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--dash-text-primary)] mb-1">
                  Rodapé de Segurança
                </label>
                <input
                  type="text"
                  value={form.footerText}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, footerText: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] px-3.5 py-2 text-xs text-[var(--dash-text-primary)] outline-none focus:border-[var(--primary)] min-h-[44px]"
                />
              </div>
            </div>

            {/* Ações */}
            <div className="pt-3 border-t border-[var(--dash-border)] flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="rounded-xl text-xs font-bold min-h-[44px] px-4"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="rounded-xl text-xs font-bold bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] min-h-[44px] px-5 flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Salvando...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Salvar Gate da Paróquia</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
