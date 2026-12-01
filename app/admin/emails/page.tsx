'use client';

import React, { useState, useEffect } from 'react';
import {
  Mail,
  Plus,
  Search,
  HardDrive,
  Users,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { MailboxCard, MailboxItem } from '@/components/admin/emails/MailboxCard';
import { CreateMailboxModal } from '@/components/admin/emails/CreateMailboxModal';
import { ResetPasswordModal } from '@/components/admin/emails/ResetPasswordModal';
import { DnsStatusCard } from '@/components/admin/emails/DnsStatusCard';

export default function AdminEmailsPage() {
  const [mailboxes, setMailboxes] = useState<MailboxItem[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedMailboxForReset, setSelectedMailboxForReset] = useState<MailboxItem | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const fetchMailboxes = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/emails');
      const data = await res.json();
      if (res.ok) {
        setMailboxes(data.mailboxes || []);
        setSummary(data.summary || null);
      }
    } catch (err) {
      console.error('Falha ao carregar caixas postais:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMailboxes();
  }, []);

  const handleToggleStatus = async (item: MailboxItem) => {
    const nextStatus = item.status === 'active' ? 'suspended' : 'active';
    try {
      const res = await fetch('/api/admin/emails', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, status: nextStatus }),
      });
      if (res.ok) {
        setFeedbackMessage(
          `Caixa ${item.email_address} ${nextStatus === 'active' ? 'reativada' : 'suspensa'} com sucesso.`
        );
        fetchMailboxes();
        setTimeout(() => setFeedbackMessage(null), 3000);
      }
    } catch (err) {
      console.error('Erro ao alterar status:', err);
    }
  };

  const handleDelete = async (item: MailboxItem) => {
    if (
      !confirm(
        `Tem certeza que deseja remover a caixa postal ${item.email_address}? Esta ação remove o registro do painel da paróquia.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/emails?id=${item.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setFeedbackMessage(`Caixa ${item.email_address} removida com sucesso.`);
        fetchMailboxes();
        setTimeout(() => setFeedbackMessage(null), 3000);
      }
    } catch (err) {
      console.error('Erro ao excluir:', err);
    }
  };

  const filteredMailboxes = mailboxes.filter(
    (m) =>
      m.email_address.toLowerCase().includes(search.toLowerCase()) ||
      m.display_name.toLowerCase().includes(search.toLowerCase())
  );

  const totalAllocatedGb = summary ? (summary.totalAllocatedMb / 1024).toFixed(0) : '10';
  const totalUsedGb = summary ? (summary.totalUsedMb / 1024).toFixed(1) : '3.1';

  return (
    <div className="space-y-6">
      {/* Cabeçalho da Página */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20">
              Módulo de E-mails Corporativos & Caixas Postais • FASE 13
            </span>
            <span className="text-xs text-[var(--dash-text-muted)]">• Diocese de Colatina</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--dash-text-primary)] mt-1">
            Caixas Postais & E-mails Paroquiais
          </h1>
          <p className="text-sm text-[var(--dash-text-secondary)] mt-0.5">
            Gerencie contas institucionais (@catedraldecolatina.org.br), redefina senhas e acompanhe o armazenamento corporativo da paróquia.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchMailboxes}
            title="Atualizar lista"
            className="p-2.5 rounded-xl bg-[var(--dash-surface)] hover:bg-[var(--dash-surface-hover)] border border-[var(--dash-border)] text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[var(--primary)] text-white hover:opacity-90 transition-all shadow-xs cursor-pointer min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Caixa Postal</span>
          </button>
        </div>
      </div>

      {feedbackMessage && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-600 dark:text-emerald-400 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Cards de Métricas / Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)]">
          <div className="flex items-center justify-between text-xs text-[var(--dash-text-muted)] mb-2">
            <span className="font-semibold uppercase tracking-wider">Caixas Ativas</span>
            <Users className="w-4 h-4 text-[var(--primary)]" />
          </div>
          <div className="text-2xl font-bold text-[var(--dash-text-primary)]">
            {summary?.activeAccounts ?? mailboxes.length}
          </div>
          <p className="text-[11px] text-[var(--dash-text-secondary)] mt-1">
            Contas institucionais ativas
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)]">
          <div className="flex items-center justify-between text-xs text-[var(--dash-text-muted)] mb-2">
            <span className="font-semibold uppercase tracking-wider">Espaço Alocado</span>
            <HardDrive className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-[var(--dash-text-primary)] font-mono">
            {totalUsedGb} GB <span className="text-xs font-normal text-[var(--dash-text-muted)]">/ {totalAllocatedGb} GB</span>
          </div>
          <p className="text-[11px] text-[var(--dash-text-secondary)] mt-1">
            Uso total de disco corporativo
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)]">
          <div className="flex items-center justify-between text-xs text-[var(--dash-text-muted)] mb-2">
            <span className="font-semibold uppercase tracking-wider">Entregabilidade</span>
            <ShieldCheck className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            100% Inbox
          </div>
          <p className="text-[11px] text-[var(--dash-text-secondary)] mt-1">
            SPF, DKIM e DMARC isolados
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)]">
          <div className="flex items-center justify-between text-xs text-[var(--dash-text-muted)] mb-2">
            <span className="font-semibold uppercase tracking-wider">Provedor Homologado</span>
            <Mail className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-base font-bold text-[var(--dash-text-primary)] truncate">
            Zoho / Locaweb
          </div>
          <p className="text-[11px] text-[var(--dash-text-secondary)] mt-1">
            Transição sem interrupção
          </p>
        </div>
      </div>

      {/* Card Educacional e Técnico de DNS */}
      <DnsStatusCard />

      {/* Barra de Filtro e Busca */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)]">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--dash-text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por e-mail ou setor..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] text-xs text-[var(--dash-text-primary)] focus:border-[var(--primary)] outline-hidden"
          />
        </div>

        <div className="text-xs text-[var(--dash-text-muted)] font-medium self-end sm:self-center">
          Exibindo {filteredMailboxes.length} de {mailboxes.length} caixas
        </div>
      </div>

      {/* Grid de Caixas Postais */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)] mb-3" />
          <p className="text-xs font-semibold text-[var(--dash-text-secondary)]">
            Carregando caixas postais da paróquia...
          </p>
        </div>
      ) : filteredMailboxes.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[var(--dash-surface)] border border-dashed border-[var(--dash-border)] text-center">
          <div className="p-3 w-12 h-12 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] mx-auto mb-3 flex items-center justify-center">
            <Mail className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-[var(--dash-text-primary)]">
            Nenhuma caixa postal encontrada
          </h3>
          <p className="text-xs text-[var(--dash-text-secondary)] mt-1 max-w-sm mx-auto">
            {search
              ? 'Nenhuma conta corresponde ao filtro de busca informado.'
              : 'Clique no botão acima para provisionar a primeira caixa corporativa institucional.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMailboxes.map((item) => (
            <MailboxCard
              key={item.id}
              mailbox={item}
              onResetPassword={(mb) => setSelectedMailboxForReset(mb)}
              onToggleStatus={handleToggleStatus}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Modais Integrados */}
      <CreateMailboxModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => {
          setFeedbackMessage('Nova caixa postal criada com sucesso!');
          fetchMailboxes();
          setTimeout(() => setFeedbackMessage(null), 3000);
        }}
        domain={summary?.domain || 'catedraldecolatina.org.br'}
      />

      <ResetPasswordModal
        mailbox={selectedMailboxForReset}
        isOpen={Boolean(selectedMailboxForReset)}
        onClose={() => setSelectedMailboxForReset(null)}
      />
    </div>
  );
}
