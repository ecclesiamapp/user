'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Database,
  Download,
  RefreshCw,
  ShieldCheck,
  Loader2,
  Clock,
  Lock,
} from 'lucide-react';
import { Card, Button, Badge } from '@/components/ui';
import { useAdminCommunity } from '@/components/admin/context/AdminCommunityContext';

interface ParishBackupSnapshot {
  name: string;
  path: string;
  created_at: string;
  size_bytes: number;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function formatBrasiliaDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ParishBackupCard() {
  const { activeParish, currentUser } = useAdminCommunity();
  const parishId = activeParish?.id;
  const canManageBackup =
    currentUser?.role === 'paroco' || currentUser?.role === 'superadmin';

  const [snapshots, setSnapshots] = useState<ParishBackupSnapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [downloadingName, setDownloadingName] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(
    null
  );

  const loadSnapshots = useCallback(async () => {
    if (!parishId || !canManageBackup) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/backups?parishId=${encodeURIComponent(parishId)}`,
        { cache: 'no-store' }
      );
      const json = await res.json();
      if (res.ok) {
        setSnapshots(json.snapshots || []);
      }
    } finally {
      setLoading(false);
    }
  }, [parishId, canManageBackup]);

  useEffect(() => {
    void loadSnapshots();
  }, [loadSnapshots]);

  if (!canManageBackup || !parishId) {
    return null;
  }

  const handleGenerate = async () => {
    setCreating(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/backups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parishId }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ text: json.error || 'Falha ao gerar backup.', type: 'error' });
        return;
      }
      setFeedback({
        text: `Backup isolado gerado com ${json.result.totalRecords} registros (${formatBytes(
          json.result.sizeBytes
        )}).`,
        type: 'success',
      });
      await loadSnapshots();
    } catch {
      setFeedback({ text: 'Erro de conexão ao gerar backup.', type: 'error' });
    } finally {
      setCreating(false);
    }
  };

  const handleDownload = async (fileName: string) => {
    setDownloadingName(fileName);
    try {
      const res = await fetch(
        `/api/admin/backups?parishId=${encodeURIComponent(parishId)}&download=${encodeURIComponent(
          fileName
        )}`,
        { cache: 'no-store' }
      );
      const json = await res.json();
      if (!res.ok || !json.url) {
        setFeedback({
          text: json.error || 'Não foi possível gerar o link de download.',
          type: 'error',
        });
        return;
      }
      window.open(json.url, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloadingName(null);
    }
  };

  return (
    <Card className="p-5 sm:p-6 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-[var(--dash-text-primary)] flex items-center gap-2">
              <Database className="w-4 h-4 text-[var(--primary)]" />
              <span>Backup Dedicado da Paróquia</span>
            </h2>
            <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
              <Clock className="w-3 h-3 mr-1" />
              Diário Automático
            </Badge>
          </div>
          <p className="text-xs text-[var(--dash-text-secondary)] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 shrink-0 text-[var(--dash-text-muted)]" />
            <span>
              Dados isolados de <strong>{activeParish?.name}</strong> (sem credenciais sensíveis,
              retenção de 14 dias). Acesso restrito ao Pároco.
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadSnapshots()}
            disabled={loading || creating}
            className="rounded-xl min-h-[42px]"
          >
            <RefreshCw className={`w-4 h-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
          <Button
            type="button"
            onClick={() => void handleGenerate()}
            disabled={creating}
            className="rounded-xl min-h-[42px]"
          >
            {creating ? (
              <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4 mr-1.5" />
            )}
            {creating ? 'Gerando...' : 'Gerar Backup'}
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl border text-xs font-semibold ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="py-6 flex items-center justify-center gap-2 text-xs text-[var(--dash-text-secondary)]">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Carregando backups da paróquia...</span>
        </div>
      ) : snapshots.length === 0 ? (
        <p className="text-xs text-[var(--dash-text-muted)] py-4 text-center">
          Nenhum backup gerado para esta paróquia ainda. Clique em &ldquo;Gerar Backup&rdquo;.
        </p>
      ) : (
        <div className="divide-y divide-[var(--dash-border)]">
          {snapshots.slice(0, 7).map((snap) => (
            <div
              key={snap.path}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--dash-text-primary)] truncate">
                  {snap.name}
                </p>
                <p className="text-xs text-[var(--dash-text-muted)]">
                  {formatBrasiliaDate(snap.created_at)} • {formatBytes(snap.size_bytes)}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleDownload(snap.name)}
                disabled={downloadingName === snap.name}
                className="rounded-xl min-h-[38px] shrink-0"
              >
                {downloadingName === snap.name ? (
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                )}
                Baixar
              </Button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
