'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Loader2, RefreshCw, Unlink } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui';
import type { Clergy } from '@/types';

export interface ClergyGcalConnection {
  clergy_id: string;
  google_email: string | null;
  calendar_id: string;
  calendar_summary: string | null;
  sync_enabled: boolean;
  last_synced_at: string | null;
}

interface GoogleCalendarOption {
  id: string;
  summary: string;
  primary?: boolean;
}

interface ClergyGoogleCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  parishId: string;
  priest: Clergy | null;
  connection: ClergyGcalConnection | null;
  onUpdated: (msg: string, type?: 'success' | 'error') => void;
}

export function ClergyGoogleCalendarModal({
  isOpen,
  onClose,
  parishId,
  priest,
  connection,
  onUpdated,
}: ClergyGoogleCalendarModalProps) {
  const [calendars, setCalendars] = useState<GoogleCalendarOption[]>([]);
  const [loadingCals, setLoadingCals] = useState(false);
  const [selectedCalendarId, setSelectedCalendarId] = useState('primary');
  const [syncEnabled, setSyncEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  useEffect(() => {
    if (!isOpen || !priest || !connection) return;
    setSelectedCalendarId(connection.calendar_id || 'primary');
    setSyncEnabled(connection.sync_enabled);

    const loadCals = async () => {
      setLoadingCals(true);
      try {
        const res = await fetch(
          `/api/admin/secretaria/google-calendar?parishId=${encodeURIComponent(
            parishId
          )}&clergyId=${encodeURIComponent(priest.id)}&action=calendars`,
          { cache: 'no-store' }
        );
        const json = await res.json();
        if (res.ok && Array.isArray(json.calendars)) {
          setCalendars(json.calendars);
        }
      } finally {
        setLoadingCals(false);
      }
    };

    void loadCals();
  }, [isOpen, priest, connection, parishId]);

  if (!priest || !connection) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      const chosen = calendars.find((c) => c.id === selectedCalendarId);
      const res = await fetch('/api/admin/secretaria/google-calendar', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parishId,
          clergyId: priest.id,
          calendarId: selectedCalendarId,
          calendarSummary: chosen?.summary || connection.calendar_summary || selectedCalendarId,
          syncEnabled,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onUpdated(json.error || 'Erro ao salvar configuração.', 'error');
        return;
      }
      onUpdated(`Agenda Google de ${priest.name} atualizada.`, 'success');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDisconnect = async () => {
    setDisconnecting(true);
    try {
      const res = await fetch(
        `/api/admin/secretaria/google-calendar?parishId=${encodeURIComponent(
          parishId
        )}&clergyId=${encodeURIComponent(priest.id)}`,
        { method: 'DELETE' }
      );
      if (!res.ok) {
        onUpdated('Erro ao desconectar Google Calendar.', 'error');
        return;
      }
      onUpdated(`Google Calendar de ${priest.name} desconectado.`, 'success');
      onClose();
    } finally {
      setDisconnecting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Agenda Google — ${priest.name}`}
      description="Escolha qual calendário sincronizar com os agendamentos da secretaria on-line."
      maxWidth="md"
    >
      <div className="space-y-5">
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-3 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <p className="font-bold text-[var(--dash-text-primary)] truncate">
              Conta conectada: {connection.google_email || 'Google OAuth'}
            </p>
            <p className="text-[var(--dash-text-secondary)]">
              Sincronização bidirecional (FreeBusy + criação automática de eventos)
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="gcal_select"
            className="text-xs font-bold text-[var(--dash-text-primary)] block"
          >
            Calendário do Google vinculado
          </label>
          {loadingCals ? (
            <div className="flex items-center gap-2 text-xs text-[var(--dash-text-secondary)] py-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Carregando agendas da conta Google...</span>
            </div>
          ) : (
            <select
              id="gcal_select"
              value={selectedCalendarId}
              onChange={(e) => setSelectedCalendarId(e.target.value)}
              className="dash-select w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] text-sm text-[var(--dash-text-primary)] pl-3.5 pr-10 py-2.5"
            >
              {calendars.length === 0 ? (
                <option value={selectedCalendarId}>
                  {connection.calendar_summary || 'Agenda Principal'}
                </option>
              ) : (
                calendars.map((cal) => (
                  <option key={cal.id} value={cal.id}>
                    {cal.summary} {cal.primary ? '(Principal)' : ''}
                  </option>
                ))
              )}
            </select>
          )}
        </div>

        <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)]/60 cursor-pointer">
          <div>
            <p className="text-xs font-bold text-[var(--dash-text-primary)]">
              Sincronização automática ativa
            </p>
            <p className="text-xs text-[var(--dash-text-secondary)]">
              Bloqueia horários ocupados e cria eventos para novos agendamentos.
            </p>
          </div>
          <input
            type="checkbox"
            checked={syncEnabled}
            onChange={(e) => setSyncEnabled(e.target.checked)}
            className="w-4 h-4 accent-[#8B1E22]"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--dash-border)]">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleDisconnect()}
              disabled={disconnecting || saving}
              className="rounded-xl text-rose-600 border-rose-500/30 hover:bg-rose-500/10 min-h-[40px]"
            >
              {disconnecting ? (
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              ) : (
                <Unlink className="w-3.5 h-3.5 mr-1.5" />
              )}
              Desconectar
            </Button>
            <a
              href={`/api/auth/google-calendar/connect?parishId=${encodeURIComponent(
                parishId
              )}&clergyId=${encodeURIComponent(priest.id)}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--dash-border)] text-xs font-semibold text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] min-h-[40px]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Trocar conta</span>
            </a>
          </div>

          <Button
            type="button"
            onClick={() => void handleSave()}
            disabled={saving || disconnecting}
            className="rounded-xl min-h-[40px]"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
            ) : (
              <Calendar className="w-4 h-4 mr-1.5" />
            )}
            Salvar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
