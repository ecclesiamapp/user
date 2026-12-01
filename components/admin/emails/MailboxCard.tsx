'use client';

import React, { useState } from 'react';
import {
  Mail,
  ExternalLink,
  Copy,
  Check,
  KeyRound,
  HardDrive,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Shield,
  Trash2,
  PauseCircle,
  PlayCircle,
} from 'lucide-react';

export interface MailboxItem {
  id: string;
  parish_id: string;
  email_address: string;
  username: string;
  domain: string;
  display_name: string;
  storage_allocated_mb: number;
  storage_used_mb: number;
  status: 'active' | 'suspended' | 'pending_provisioning';
  provider: 'zoho' | 'titan' | 'locaweb_legacy';
  webmail_url: string;
  created_at: string;
}

interface MailboxCardProps {
  mailbox: MailboxItem;
  onResetPassword: (mailbox: MailboxItem) => void;
  onToggleStatus: (mailbox: MailboxItem) => void;
  onDelete: (mailbox: MailboxItem) => void;
}

export function MailboxCard({
  mailbox,
  onResetPassword,
  onToggleStatus,
  onDelete,
}: MailboxCardProps) {
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard.writeText(mailbox.email_address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const usedGb = (mailbox.storage_used_mb / 1024).toFixed(1);
  const allocatedGb = (mailbox.storage_allocated_mb / 1024).toFixed(0);
  const percentUsed = Math.min(
    100,
    Math.round((mailbox.storage_used_mb / (mailbox.storage_allocated_mb || 1)) * 100)
  );

  const providerLabel = {
    zoho: 'Zoho Workplace (Nuvem)',
    titan: 'Titan Email Pro',
    locaweb_legacy: 'Locaweb (Legado)',
  }[mailbox.provider] || 'Servidor Corporativo';

  const providerBadgeClass = {
    zoho: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    titan: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    locaweb_legacy: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  }[mailbox.provider];

  return (
    <div className="flex flex-col justify-between p-5 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] hover:border-[var(--primary)]/30 hover:shadow-md transition-all">
      <div>
        {/* Topo do Card: Badge do Provedor e Status */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${providerBadgeClass}`}
          >
            <Shield className="w-3 h-3" />
            {providerLabel}
          </span>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
              mailbox.status === 'active'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
            }`}
          >
            {mailbox.status === 'active' ? (
              <>
                <CheckCircle2 className="w-3 h-3" /> Ativa
              </>
            ) : (
              <>
                <AlertCircle className="w-3 h-3" /> Suspensa
              </>
            )}
          </span>
        </div>

        {/* Identificação da Caixa */}
        <div className="mb-4">
          <h3 className="text-base font-bold text-[var(--dash-text-primary)] tracking-tight">
            {mailbox.display_name}
          </h3>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-sm font-medium text-[var(--dash-text-secondary)] break-all font-mono">
              {mailbox.email_address}
            </span>
            <button
              type="button"
              onClick={copyEmail}
              title="Copiar endereço"
              className="p-1 rounded-lg hover:bg-[var(--dash-surface-hover)] text-[var(--dash-text-muted)] hover:text-[var(--dash-text-primary)] transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Barra de Armazenamento */}
        <div className="p-3 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] mb-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="flex items-center gap-1 text-[var(--dash-text-muted)] font-medium">
              <HardDrive className="w-3.5 h-3.5" /> Armazenamento
            </span>
            <span className="font-bold text-[var(--dash-text-primary)] font-mono">
              {usedGb} GB / {allocatedGb} GB ({percentUsed}%)
            </span>
          </div>
          <div className="w-full h-1.5 bg-[var(--dash-border)] rounded-full overflow-hidden">
            <div
              className={`h-full transition-all rounded-full ${
                percentUsed > 85 ? 'bg-rose-500' : 'bg-[var(--primary)]'
              }`}
              style={{ width: `${percentUsed}%` }}
            />
          </div>
        </div>
      </div>

      {/* Ações do Card */}
      <div className="pt-3 border-t border-[var(--dash-border)] flex flex-wrap items-center justify-between gap-2">
        <a
          href={mailbox.webmail_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-white hover:opacity-90 shadow-xs transition-all cursor-pointer min-h-[40px]"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Acessar Webmail</span>
        </a>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onResetPassword(mailbox)}
            title="Redefinir Senha da Caixa"
            className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] hover:bg-[var(--dash-surface-hover)] border border-[var(--dash-border)] transition-all cursor-pointer min-h-[40px]"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Senha</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleStatus(mailbox)}
            title={mailbox.status === 'active' ? 'Suspender Caixa' : 'Reativar Caixa'}
            className="p-2 rounded-xl text-[var(--dash-text-secondary)] hover:text-amber-500 hover:bg-[var(--dash-surface-hover)] border border-[var(--dash-border)] transition-all cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            {mailbox.status === 'active' ? (
              <PauseCircle className="w-4 h-4" />
            ) : (
              <PlayCircle className="w-4 h-4 text-emerald-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onDelete(mailbox)}
            title="Excluir Caixa Postal"
            className="p-2 rounded-xl text-[var(--dash-text-secondary)] hover:text-rose-500 hover:bg-[var(--dash-surface-hover)] border border-[var(--dash-border)] transition-all cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
