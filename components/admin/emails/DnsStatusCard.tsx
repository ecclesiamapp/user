'use client';

import React, { useState } from 'react';
import { ShieldCheck, Server, AlertTriangle, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

export function DnsStatusCard() {
  const [expanded, setExpanded] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyValue = (key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="p-5 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mt-0.5">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[var(--dash-text-primary)]">
                Infraestrutura DNS & Reputação Anti-Spam
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                100% Inbox
              </span>
            </div>
            <p className="text-xs text-[var(--dash-text-secondary)] mt-0.5">
              Escudo Cloudflare com isolamento de reputação entre e-mails transacionais (Resend) e corporativos (Locaweb/Zoho).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] transition-colors cursor-pointer self-start sm:self-center"
        >
          <span>{expanded ? 'Ocultar Parâmetros' : 'Ver Registros de DNS'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-[var(--dash-border)] space-y-3 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {/* Bloco 1: E-mails Corporativos da Secretaria */}
            <div className="p-3.5 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)]">
              <span className="font-bold text-[var(--dash-text-primary)] flex items-center gap-1.5 mb-1.5">
                <Server className="w-3.5 h-3.5 text-amber-500" /> Caixas Corporativas Legadas (Locaweb)
              </span>
              <p className="text-[11px] text-[var(--dash-text-muted)] mb-2">
                Domínio raiz: <code className="font-mono font-bold">catedraldecolatina.org.br</code>
              </p>
              <div className="space-y-1 font-mono text-[11px] text-[var(--dash-text-secondary)]">
                <div className="flex justify-between items-center bg-[var(--dash-surface)] p-1.5 rounded-lg border border-[var(--dash-border)]">
                  <span>MX: mx.core.locaweb.com.br (Prio 10)</span>
                  <span className="text-[10px] text-emerald-600 font-bold">DNS Only (Cinza)</span>
                </div>
                <div className="flex justify-between items-center bg-[var(--dash-surface)] p-1.5 rounded-lg border border-[var(--dash-border)]">
                  <span className="truncate max-w-[200px]">TXT: v=spf1 include:_spf.locaweb...</span>
                  <button
                    type="button"
                    onClick={() => copyValue('locaweb_spf', 'v=spf1 include:_spf.locaweb.com.br -all')}
                    className="p-1 hover:text-[var(--primary)]"
                  >
                    {copiedKey === 'locaweb_spf' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Bloco 2: Subdomínio Transacional do Ecclesiam App */}
            <div className="p-3.5 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)]">
              <span className="font-bold text-[var(--dash-text-primary)] flex items-center gap-1.5 mb-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Notificações do App (Resend)
              </span>
              <p className="text-[11px] text-[var(--dash-text-muted)] mb-2">
                Subdomínio dedicado: <code className="font-mono font-bold">notificacoes.catedraldecolatina.org.br</code>
              </p>
              <div className="space-y-1 font-mono text-[11px] text-[var(--dash-text-secondary)]">
                <div className="flex justify-between items-center bg-[var(--dash-surface)] p-1.5 rounded-lg border border-[var(--dash-border)]">
                  <span>SPF: include:resend.com ~all</span>
                  <button
                    type="button"
                    onClick={() => copyValue('resend_spf', 'v=spf1 include:resend.com ~all')}
                    className="p-1 hover:text-[var(--primary)]"
                  >
                    {copiedKey === 'resend_spf' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
                <div className="flex justify-between items-center bg-[var(--dash-surface)] p-1.5 rounded-lg border border-[var(--dash-border)]">
                  <span>DKIM: resend._domainkey.notificacoes</span>
                  <span className="text-[10px] text-emerald-600 font-bold">Ativo</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
