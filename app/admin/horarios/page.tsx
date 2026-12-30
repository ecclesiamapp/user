'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Plus,
  RefreshCw,
  Church,
  CheckCircle2,
  Filter,
  CalendarDays,
  HeartHandshake,
} from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { Community, MassSchedule } from '@/types';
import { Button, Card, Badge, Select } from '@/components/ui';
import {
  ScheduleFormModal,
  ScheduleGroupedList,
  ScheduleGroupMode,
} from '@/components/admin/horarios';

type ScheduleSector = 'celebracoes' | 'secretaria';

const CELEBRATION_TYPES: MassSchedule['type'][] = [
  'missa',
  'celebracao_palavra',
  'adoracao',
];
const SECRETARIA_TYPES: MassSchedule['type'][] = ['confissao', 'expediente'];

function HorariosContent() {
  const searchParams = useSearchParams();
  const communityParam = searchParams.get('community_id') || '';

  const [schedules, setSchedules] = useState<MassSchedule[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [clergyList, setClergyList] = useState<Array<{ id: string; name: string; role?: string }>>([]);
  const [activeSector, setActiveSector] = useState<ScheduleSector>('celebracoes');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [scheduleToEdit, setScheduleToEdit] = useState<MassSchedule | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [parishId, setParishId] = useState<string>('c0000000-0000-0000-0000-000000000001');

  const supabase = createClient();

  const headquartersCommunity = useMemo(
    () => communities.find((c) => c.is_headquarters) || communities[0] || null,
    [communities]
  );

  const scopedCommunity = useMemo(() => {
    if (communityParam) {
      return communities.find((c) => c.id === communityParam) || null;
    }
    return headquartersCommunity;
  }, [communities, communityParam, headquartersCommunity]);

  const scopedCommunityId = scopedCommunity?.id || communityParam || '';

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Carregar Paróquia
      const { data: parishes } = await supabase.from('parishes').select('id').limit(1);
      if (parishes?.[0]?.id) {
        setParishId(parishes[0].id);
      }

      // 2. Carregar Comunidades
      const { data: comms } = await supabase
        .from('communities')
        .select('*')
        .order('is_headquarters', { ascending: false })
        .order('name');

      if (comms && comms.length > 0) {
        setCommunities(comms as Community[]);
      }

      // 3. Carregar Clero Ativo
      const { data: clergyRows } = await supabase
        .from('clergy')
        .select('id, name, role')
        .eq('is_active', true)
        .order('name');

      if (clergyRows) {
        setClergyList(clergyRows);
      }

      // 4. Carregar Horários do Supabase
      const { data: scheds, error } = await supabase
        .from('mass_schedules')
        .select('*, community:communities(*), clergy:clergy(id, name, role, photo_url)')
        .order('time');

      if (!error && scheds) {
        setSchedules(scheds as MassSchedule[]);
      }
    } catch (err) {
      console.warn('Erro ao carregar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleEdit = (schedule: MassSchedule) => {
    setScheduleToEdit(schedule);
    setIsModalOpen(true);
  };

  const handleNew = () => {
    setScheduleToEdit(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza de que deseja excluir este horário de celebração?')) return;

    setActionLoadingId(id);
    try {
      const { error } = await supabase.from('mass_schedules').delete().eq('id', id);
      if (error) throw error;

      setSchedules((prev) => prev.filter((s) => s.id !== id));
      setFeedbackMsg('Horário excluído com sucesso.');
      setTimeout(() => setFeedbackMsg(null), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao excluir';
      alert('Erro ao excluir horário: ' + msg);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    setActionLoadingId(id);
    try {
      const nextStatus = !currentStatus;
      const { error } = await supabase
        .from('mass_schedules')
        .update({ is_active: nextStatus })
        .eq('id', id);

      if (error) throw error;

      setSchedules((prev) =>
        prev.map((s) => (s.id === id ? { ...s, is_active: nextStatus } : s))
      );
      setFeedbackMsg('Status do horário atualizado com sucesso.');
      setTimeout(() => setFeedbackMsg(null), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao alterar status';
      alert('Erro: ' + msg);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleSuccess = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 4000);
    loadData();
  };

  const scopedSchedules = useMemo(() => {
    if (!scopedCommunityId) return [];
    return schedules.filter((s) => s.community_id === scopedCommunityId);
  }, [schedules, scopedCommunityId]);

  const sectorCounts = useMemo(() => {
    let celebracoes = 0;
    let secretaria = 0;
    for (const s of scopedSchedules) {
      if (SECRETARIA_TYPES.includes(s.type)) {
        secretaria++;
      } else {
        celebracoes++;
      }
    }
    return { celebracoes, secretaria };
  }, [scopedSchedules]);

  // Filtragem combinada por Setor e Tipo dentro da Comunidade/Sede isolada
  const filteredSchedules = useMemo(() => {
    const allowedSectorTypes =
      activeSector === 'celebracoes' ? CELEBRATION_TYPES : SECRETARIA_TYPES;

    return scopedSchedules.filter((s) => {
      const matchSector = allowedSectorTypes.includes(s.type);
      const matchType = selectedType === 'all' || s.type === selectedType;
      return matchSector && matchType;
    });
  }, [scopedSchedules, activeSector, selectedType]);

  const handleSectorChange = (sector: ScheduleSector) => {
    setActiveSector(sector);
    setSelectedType('all');
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--dash-text-primary)]">
              Agenda Litúrgica e Celebrações
            </h1>
            <Badge variant="active">{filteredSchedules.length} Horários</Badge>
          </div>
          <p className="text-sm text-[var(--dash-text-secondary)] mt-1">
            Escala pastoral por comunidade: Santa Missa, Celebrações da Palavra, Adoração e Confissões.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            title="Recarregar"
            icon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
          />
          <Button variant="primary" onClick={handleNew} icon={<Plus className="w-4 h-4" />}>
            Adicionar Horário
          </Button>
        </div>
      </div>

      {/* Alerta de Feedback Temporário */}
      {feedbackMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-center gap-2 animate-in fade-in duration-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Abas de Setorização: Celebrações vs Secretaria */}
      <div
        role="tablist"
        aria-label="Setores da Agenda Litúrgica"
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSector === 'celebracoes'}
          onClick={() => handleSectorChange('celebracoes')}
          className={`flex items-center justify-between gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer min-h-[56px] ${
            activeSector === 'celebracoes'
              ? 'border-[var(--primary)] bg-[var(--dash-surface)] shadow-sm ring-1 ring-[var(--primary)]/20'
              : 'border-[var(--dash-border)] bg-[var(--dash-surface)]/60 hover:bg-[var(--dash-surface)]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                activeSector === 'celebracoes'
                  ? 'bg-[var(--primary)]/15 text-[var(--primary)]'
                  : 'bg-[var(--dash-surface-secondary)] text-[var(--dash-text-muted)]'
              }`}
            >
              <Church className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[var(--dash-text-primary)] truncate">
                Celebrações Litúrgicas
              </p>
              <p className="text-xs text-[var(--dash-text-muted)] truncate">
                Santa Missa, Celebração da Palavra e Adoração
              </p>
            </div>
          </div>
          <Badge variant={activeSector === 'celebracoes' ? 'active' : 'default'}>
            {sectorCounts.celebracoes}
          </Badge>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSector === 'secretaria'}
          onClick={() => handleSectorChange('secretaria')}
          className={`flex items-center justify-between gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer min-h-[56px] ${
            activeSector === 'secretaria'
              ? 'border-[var(--primary)] bg-[var(--dash-surface)] shadow-sm ring-1 ring-[var(--primary)]/20'
              : 'border-[var(--dash-border)] bg-[var(--dash-surface)]/60 hover:bg-[var(--dash-surface)]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                activeSector === 'secretaria'
                  ? 'bg-[var(--primary)]/15 text-[var(--primary)]'
                  : 'bg-[var(--dash-surface-secondary)] text-[var(--dash-text-muted)]'
              }`}
            >
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[var(--dash-text-primary)] truncate">
                Secretaria & Confissões
              </p>
              <p className="text-xs text-[var(--dash-text-muted)] truncate">
                Atendimento de Confissões e Expediente Paroquial
              </p>
            </div>
          </div>
          <Badge variant={activeSector === 'secretaria' ? 'active' : 'default'}>
            {sectorCounts.secretaria}
          </Badge>
        </button>
      </div>

      {/* Barra de Contexto Isolado (Sede ou Comunidade) & Tipo */}
      <Card className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="flex items-center gap-3 p-3 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)]/60">
          <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/15 text-[var(--primary)] flex items-center justify-center shrink-0">
            <Church className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-semibold text-[var(--dash-text-muted)] block">
              {communityParam ? 'Comunidade em Edição' : 'Escopo Exclusivo da Sede'}
            </span>
            <p className="text-sm font-bold text-[var(--dash-text-primary)] truncate">
              {scopedCommunity?.name || 'Catedral Sagrado Coração de Jesus (Sede)'}
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--dash-text-secondary)] mb-1.5 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>
              {activeSector === 'celebracoes'
                ? 'Tipo de Celebração:'
                : 'Tipo de Atendimento:'}
            </span>
          </label>
          <Select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
            {activeSector === 'celebracoes' ? (
              <>
                <option value="all">Todas as Celebrações</option>
                <option value="missa">Santa Missa</option>
                <option value="celebracao_palavra">Celebração da Palavra</option>
                <option value="adoracao">Adoração ao Santíssimo</option>
              </>
            ) : (
              <>
                <option value="all">Todos os Atendimentos</option>
                <option value="confissao">Atendimento de Confissões</option>
                <option value="expediente">Expediente Paroquial</option>
              </>
            )}
          </Select>
        </div>
      </Card>

      {/* Lista Agrupada por Dia da Semana */}
      {loading ? (
        <div className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] p-12 flex flex-col items-center justify-center space-y-3">
          <RefreshCw className="w-8 h-8 animate-spin text-[var(--primary)]" />
          <p className="text-sm text-[var(--dash-text-secondary)]">Carregando escala litúrgica...</p>
        </div>
      ) : filteredSchedules.length === 0 ? (
        <div className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] p-12 text-center space-y-2">
          <p className="text-sm font-semibold text-[var(--dash-text-primary)]">
            Nenhum horário encontrado em {activeSector === 'celebracoes' ? 'Celebrações Litúrgicas' : 'Secretaria & Confissões'}
          </p>
          <p className="text-xs text-[var(--dash-text-secondary)]">
            Clique em &quot;Adicionar Horário&quot; para cadastrar um horário para {scopedCommunity?.name || 'a Catedral'}.
          </p>
        </div>
      ) : (
        <ScheduleGroupedList
          schedules={filteredSchedules}
          groupBy="day"
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggleActive={handleToggleActive}
          actionLoadingId={actionLoadingId}
        />
      )}

      {/* Modal de Formulário (Criação e Edição) */}
      <ScheduleFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleSuccess}
        scheduleToEdit={scheduleToEdit}
        communities={scopedCommunity ? [scopedCommunity] : communities}
        clergyList={clergyList}
        initialCommunityId={scopedCommunityId}
        initialType={activeSector === 'secretaria' ? 'confissao' : 'missa'}
        parishId={parishId}
      />
    </div>
  );
}

export default function HorariosAdminPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 flex flex-col items-center justify-center space-y-3">
          <RefreshCw className="w-8 h-8 animate-spin text-[var(--primary)]" />
          <p className="text-sm text-[var(--dash-text-secondary)]">Carregando horários...</p>
        </div>
      }
    >
      <HorariosContent />
    </Suspense>
  );
}
