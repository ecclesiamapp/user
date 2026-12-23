'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Database,
  Download,
  RefreshCw,
  Clock,
  ShieldCheck,
  Loader2,
  HardDrive,
} from 'lucide-react';
import { Card, Button, Badge } from '@/components/ui';

interface BackupSnapshotItem {
  name: string;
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

export function BackupsTab({
  onFeedback,
}: {
  onFeedback: (text: string, type?: 'success' | 'error') => void;
}) {
  const [snapshots, setSnapshots] = useState<BackupSnapshotItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [downloadingName, setDownloadingName] = useState<string | null>(null);

  const loadSnapshots = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/superadmin/backups', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        onFeedback(json.error || 'Erro ao carregar backups.', 'error');
        return;
      }
      setSnapshots(json.snapshots || []);
    } catch {
      onFeedback('Erro de conexão ao listar backups.', 'error');
    } finally {
      setLoading(false);
    }
  }, [onFeedback]);

  useEffect(() => {
    void loadSnapshots();
  }, [loadSnapshots]);

  const handleGenerateBackup = async () => {
    setCreating(true);
    try {
      const res = await fetch('/api/admin/superadmin/backups', { method: 'POST' });
      const json = await res.json();
      if (!res.ok) {
        onFeedback(json.error || 'Falha ao gerar backup.', 'error');
        return;
      }
      const result = json.result;
      onFeedback(
        `Backup ${result.fileName} gerado com ${result.totalRecords} registros (${formatBytes(result.sizeBytes)}).`,
        'success'
      );
      await loadSnapshots();
    } catch {
      onFeedback('Erro de rede ao gerar backup.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDownload = async (fileName: string) => {
    setDownloadingName(fileName);
    try {
      const res = await fetch(
        `/api/admin/superadmin/backups?download=${encodeURIComponent(fileName)}`,
        { cache: 'no-store' }
      );
      const json = await res.json();
      if (!res.ok || !json.url) {
        onFeedback(json.error || 'Não foi possível gerar o link de download.', 'error');
        return;
      }
      window.open(json.url, '_blank', 'noopener,noreferrer');
    } catch {
      onFeedback('Erro ao iniciar download do backup.', 'error');
    } finally {
      setDownloadingName(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-5 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-[var(--dash-text-primary)] flex items-center gap-2">
              <Database className="w-4 h-4 text-[var(--primary)]" />
              <span>Backup Automatizado (33 Tabelas)</span>
            </h2>
            <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
              <Clock className="w-3 h-3 mr-1" />
              Diário às 00:00 (Brasília)
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[var(--dash-text-secondary)]">
            Snapshots comprimidos em <code>.json.gz</code> armazenados no bucket privado{' '}
            <code>ecclesiam-backups</code> com retenção automática dos últimos 14 dias.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadSnapshots()}
            disabled={loading || creating}
            className="rounded-xl min-h-[44px]"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
          <Button
            type="button"
            onClick={() => void handleGenerateBackup()}
            disabled={creating}
            className="rounded-xl min-h-[44px]"
          >
            {creating ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4 mr-2" />
            )}
            {creating ? 'Gerando Snapshot...' : 'Gerar Backup Agora'}
          </Button>
        </div>
      </Card>

      <Card className="p-5 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--dash-text-primary)] flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-[var(--primary)]" />
            <span>Histórico de Snapshots ({snapshots.length})</span>
          </h3>
        </div>

        {loading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-sm text-[var(--dash-text-secondary)]">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Carregando snapshots no Supabase Storage...</span>
          </div>
        ) : snapshots.length === 0 ? (
          <div className="py-10 text-center space-y-2 text-sm text-[var(--dash-text-secondary)]">
            <p>Nenhum snapshot encontrado no bucket privado ainda.</p>
            <p className="text-xs text-[var(--dash-text-muted)]">
              Clique em &ldquo;Gerar Backup Agora&rdquo; para criar o primeiro ponto de restauração.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--dash-border)]">
            {snapshots.map((snap) => (
              <div
                key={snap.name}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs sm:text-sm font-semibold text-[var(--dash-text-primary)] truncate">
                    {snap.name}
                  </p>
                  <p className="text-xs text-[var(--dash-text-muted)]">
                    Criado em {formatBrasiliaDate(snap.created_at)} • {formatBytes(snap.size_bytes)}
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void handleDownload(snap.name)}
                  disabled={downloadingName === snap.name}
                  className="rounded-xl min-h-[40px] shrink-0"
                >
                  {downloadingName === snap.name ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4 mr-2" />
                  )}
                  Baixar (.json.gz)
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
