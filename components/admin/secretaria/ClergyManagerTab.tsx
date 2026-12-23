'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  User,
  Calendar,
  Clock,
  RefreshCw,
  Edit2,
  Eye,
  EyeOff,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { Clergy } from '@/types';
import { Button, Card, Badge } from '@/components/ui';
import { ParishImage } from '@/components/ui/ParishImage';
import { useAdminCommunity } from '@/components/admin/context/AdminCommunityContext';
import { ClergyFormModal } from './ClergyFormModal';
import {
  ClergyGoogleCalendarModal,
  type ClergyGcalConnection,
} from './ClergyGoogleCalendarModal';

export function ClergyManagerTab() {
  const { activeParish } = useAdminCommunity();
  const parishId = activeParish?.id || 'c0000000-0000-0000-0000-000000000001';

  const [clergyList, setClergyList] = useState<Clergy[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPriest, setEditingPriest] = useState<Clergy | null>(null);
  const [gcalConnections, setGcalConnections] = useState<Record<string, ClergyGcalConnection>>({});
  const [gcalConfigured, setGcalConfigured] = useState(true);
  const [gcalModalPriest, setGcalModalPriest] = useState<Clergy | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const supabase = createClient();

  const showFeedback = (text: string, type: 'success' | 'error' = 'success') => {
    setFeedback({ text, type });
    setTimeout(() => setFeedback(null), 5000);
  };

  const loadClergy = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('clergy')
        .select('*')
        .eq('parish_id', parishId)
        .order('order_index', { ascending: true });

      if (!error && data) {
        setClergyList(data as Clergy[]);
      }
    } catch (err) {
      console.warn('Erro ao carregar clero:', err);
    } finally {
      setLoading(false);
    }
  }, [supabase, parishId]);

  const loadGcalConnections = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/admin/secretaria/google-calendar?parishId=${encodeURIComponent(parishId)}`,
        { cache: 'no-store' }
      );
      if (!res.ok) return;
      const json = (await res.json()) as {
        connections?: ClergyGcalConnection[];
        configured?: boolean;
      };
      setGcalConfigured(json.configured !== false);
      const map: Record<string, ClergyGcalConnection> = {};
      for (const conn of json.connections || []) {
        map[conn.clergy_id] = conn;
      }
      setGcalConnections(map);
    } catch {
      // Silencioso caso tabela ainda não tenha sido migrada
    }
  }, [parishId]);

  useEffect(() => {
    loadClergy();
    loadGcalConnections();
  }, [loadClergy, loadGcalConnections]);

  const handleToggleActive = async (priest: Clergy) => {
    setBusyId(priest.id);
    try {
      const nextActive = !priest.is_active;
      const { error } = await supabase
        .from('clergy')
        .update({ is_active: nextActive, updated_at: new Date().toISOString() })
        .eq('id', priest.id)
        .eq('parish_id', parishId);

      if (error) {
        showFeedback(error.message, 'error');
        return;
      }

      setClergyList((prev) =>
        prev.map((item) => (item.id === priest.id ? { ...item, is_active: nextActive } : item))
      );
      showFeedback(
        nextActive
          ? `${priest.name} reativado(a) no portal e agendamentos.`
          : `${priest.name} ocultado(a) do portal público (histórico preservado).`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeletePriest = async (priest: Clergy) => {
    setBusyId(priest.id);
    try {
      const { count, error: countErr } = await supabase
        .from('pastoral_appointments')
        .select('id', { count: 'exact', head: true })
        .eq('parish_id', parishId)
        .eq('clergy_id', priest.id);

      if (!countErr && (count || 0) > 0) {
        showFeedback(
          `${priest.name} possui ${count} agendamento(s) vinculado(s). Use "Desativar" para ocultar do site preservando o histórico dos fiéis.`,
          'error'
        );
        return;
      }

      if (!window.confirm(`Excluir definitivamente o cadastro de ${priest.name}? Esta ação não pode ser desfeita.`)) {
        return;
      }

      const { error } = await supabase
        .from('clergy')
        .delete()
        .eq('id', priest.id)
        .eq('parish_id', parishId);

      if (error) {
        showFeedback(error.message, 'error');
        return;
      }

      // Limpa foto do bucket parish-media se tiver sido enviada pelo painel
      if (priest.photo_url && priest.photo_url.includes('/storage/v1/object/public/parish-media/')) {
        const storagePath = priest.photo_url.split('/storage/v1/object/public/parish-media/')[1];
        if (storagePath) {
          await supabase.storage.from('parish-media').remove([decodeURIComponent(storagePath)]).catch(() => null);
        }
      }

      setClergyList((prev) => prev.filter((item) => item.id !== priest.id));
      showFeedback(`${priest.name} removido(a) definitivamente.`);
    } finally {
      setBusyId(null);
    }
  };

  const filtered = clergyList.filter((p) => {
    if (filterStatus === 'active') return p.is_active;
    if (filterStatus === 'inactive') return !p.is_active;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[var(--dash-text-primary)]">
            Corpo Clerical da Paróquia
          </h2>
          <p className="text-xs text-[var(--dash-text-secondary)]">
            Adicione, edite, oculte ou remova sacerdotes exibidos na Secretaria On-line e agendamentos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadClergy}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs rounded-xl min-h-[40px]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setEditingPriest(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 text-xs bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-xl min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            Adicionar Sacerdote
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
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

      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'active', 'inactive'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilterStatus(st)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer min-h-[36px] ${
              filterStatus === st
                ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                : 'bg-[var(--dash-surface)] text-[var(--dash-text-secondary)] border-[var(--dash-border)]'
            }`}
          >
            {st === 'all'
              ? `Todos (${clergyList.length})`
              : st === 'active'
              ? `Ativos (${clergyList.filter((c) => c.is_active).length})`
              : `Ocultos (${clergyList.filter((c) => !c.is_active).length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-8 text-center text-xs text-[var(--dash-text-secondary)]">
          Carregando informações do clero...
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center space-y-3 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)]">
          <User className="w-10 h-10 mx-auto text-[var(--dash-text-muted)] opacity-50" />
          <p className="text-sm text-[var(--dash-text-secondary)]">
            Nenhum sacerdote encontrado neste filtro.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((priest) => (
            <Card
              key={priest.id}
              className={`p-5 flex flex-col justify-between space-y-4 rounded-2xl border transition-all shadow-xs ${
                priest.is_active
                  ? 'border-[var(--dash-border)] bg-[var(--dash-surface)] hover:border-[var(--primary)]/40'
                  : 'border-[var(--dash-border)] bg-[var(--dash-surface-secondary)]/60 opacity-75'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={priest.role === 'paroco' ? 'matriz' : 'ceb'} className="text-xs">
                    {priest.role === 'paroco' ? 'Pároco' : priest.role === 'diacono' ? 'Diácono' : 'Vigário'}
                  </Badge>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                      priest.is_active
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/30'
                    }`}
                  >
                    {priest.is_active ? 'Ativo' : 'Oculto'}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-16 aspect-[4/5] rounded-xl overflow-hidden border border-[#C8A463]/40 bg-[var(--dash-surface-secondary)] shrink-0">
                    <ParishImage
                      src={priest.photo_url}
                      alt={priest.name}
                      variant="portrait"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-[var(--dash-text-primary)] leading-snug">
                      {priest.name}
                    </h3>
                    <p className="text-xs text-[var(--dash-text-secondary)] mt-0.5">
                      {priest.title}
                    </p>
                    <span className="text-xs text-[var(--dash-text-muted)] block mt-1">
                      Ordem #{priest.order_index}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--dash-border)] space-y-1.5 text-xs text-[var(--dash-text-secondary)]">
                  {priest.birthday && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                      <span>Aniversário: {priest.birthday}</span>
                    </div>
                  )}
                  {priest.office_hours && (
                    <div className="flex items-start gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[var(--primary)] shrink-0 mt-0.5" />
                      <span>{priest.office_hours}</span>
                    </div>
                  )}
                </div>

                {/* Integração Google Calendar (1-clique) */}
                {(() => {
                  const conn = gcalConnections[priest.id];
                  if (conn) {
                    return (
                      <button
                        type="button"
                        onClick={() => setGcalModalPriest(priest)}
                        className="w-full px-3 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors"
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <Calendar className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {conn.sync_enabled ? 'Google Agenda Ativa' : 'Google Agenda Pausada'}
                          </span>
                        </span>
                        <span className="text-[10px] underline shrink-0">Gerenciar</span>
                      </button>
                    );
                  }
                  if (!gcalConfigured) {
                    return (
                      <span className="block text-[11px] text-[var(--dash-text-muted)]">
                        Google Agenda: configure GOOGLE_CLIENT_ID na Vercel
                      </span>
                    );
                  }
                  return (
                    <a
                      href={`/api/auth/google-calendar/connect?parishId=${encodeURIComponent(
                        parishId
                      )}&clergyId=${encodeURIComponent(priest.id)}`}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] hover:border-[#8B1E22]/40 text-[var(--dash-text-primary)] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#8B1E22] dark:text-[#FFA82A]" />
                      <span>Conectar Google Agenda</span>
                    </a>
                  );
                })()}
              </div>

              <div className="pt-3 border-t border-[var(--dash-border)] flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={busyId === priest.id}
                  onClick={() => {
                    setEditingPriest(priest);
                    setIsModalOpen(true);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] hover:bg-[var(--dash-surface-hover)] text-xs font-bold text-[var(--dash-text-primary)] cursor-pointer min-h-[38px]"
                >
                  <Edit2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>Editar</span>
                </button>

                <button
                  type="button"
                  disabled={busyId === priest.id}
                  onClick={() => handleToggleActive(priest)}
                  title={priest.is_active ? 'Desativar / Ocultar do site' : 'Reativar no site'}
                  className="p-2 rounded-xl border border-[var(--dash-border)] hover:bg-[var(--dash-surface-hover)] text-[var(--dash-text-secondary)] cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                >
                  {priest.is_active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-emerald-600" />}
                </button>

                <button
                  type="button"
                  disabled={busyId === priest.id}
                  onClick={() => handleDeletePriest(priest)}
                  title="Excluir cadastro"
                  className="p-2 rounded-xl border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ClergyFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        parishId={parishId}
        editingPriest={editingPriest}
        nextOrderIndex={clergyList.length + 1}
        onSaved={(msg) => {
          showFeedback(msg);
          loadClergy();
        }}
      />

      <ClergyGoogleCalendarModal
        isOpen={Boolean(gcalModalPriest)}
        onClose={() => setGcalModalPriest(null)}
        parishId={parishId}
        priest={gcalModalPriest}
        connection={gcalModalPriest ? gcalConnections[gcalModalPriest.id] || null : null}
        onUpdated={(msg, type) => {
          showFeedback(msg, type);
          void loadGcalConnections();
        }}
      />
    </div>
  );
}
