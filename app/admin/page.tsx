'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Newspaper,
  Sparkles,
  Clock,
  CheckCircle2,
  Church,
  Inbox,
} from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { isAnnouncementCurrentlyValid } from '@/lib/announcements/validity';
import { Card, Badge, Button } from '@/components/ui';
import { AdminPageSkeleton } from '@/components/admin/shared/AdminPageSkeleton';
import type { MassSchedule } from '@/types';

const WEEKDAYS_PT: MassSchedule['day_of_week'][] = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

function getTodayWeekdayBrasilia(): MassSchedule['day_of_week'] {
  const nowStr = new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' });
  const dayIndex = new Date(nowStr).getDay();
  return WEEKDAYS_PT[dayIndex] || 'Domingo';
}

const SCHEDULE_TYPE_LABELS: Record<MassSchedule['type'], string> = {
  missa: 'Santa Missa',
  confissao: 'Confissões',
  adoracao: 'Adoração',
  expediente: 'Expediente',
  celebracao_palavra: 'Celebração da Palavra',
};

export default function AdminDashboardPage() {
  const [loadingMetrics, setLoadingMetrics] = useState<boolean>(true);
  const [communityCount, setCommunityCount] = useState<number>(0);
  const [schedulesCount, setSchedulesCount] = useState<number>(0);
  const [announcementsCount, setAnnouncementsCount] = useState<number>(0);
  const [urgentAnnouncementsCount, setUrgentAnnouncementsCount] = useState<number>(0);
  const [secretariaCount, setSecretariaCount] = useState<number>(0);
  const [todaySchedules, setTodaySchedules] = useState<MassSchedule[]>([]);
  const [parishName, setParishName] = useState<string>('Catedral do Sagrado Coração de Jesus');
  const [pixKey, setPixKey] = useState<string>('Não configurada');
  const [whatsapp, setWhatsapp] = useState<string>('Não configurado');

  useEffect(() => {
    const supabase = createClient();
    const todayWeekday = getTodayWeekdayBrasilia();

    async function loadMetrics() {
      try {
        const [
          communitiesRes,
          intentionsRes,
          schedulesRes,
          announcementsRes,
          parishesRes,
        ] = await Promise.all([
          supabase.from('communities').select('*', { count: 'exact', head: true }).eq('is_active', true),
          supabase.from('mass_intentions').select('*', { count: 'exact', head: true }),
          supabase
            .from('mass_schedules')
            .select('id, day_of_week, time, type, description, location_name, is_active')
            .eq('is_active', true)
            .order('time', { ascending: true }),
          supabase
            .from('announcements')
            .select('id, is_urgent, is_active, starts_at, expires_at')
            .eq('is_active', true),
          supabase.from('parishes').select('name, pix_key, whatsapp_number').limit(1),
        ]);

        if (communitiesRes.count !== null && communitiesRes.count !== undefined) {
          setCommunityCount(communitiesRes.count);
        }

        if (intentionsRes.count !== null && intentionsRes.count !== undefined) {
          setSecretariaCount(intentionsRes.count);
        }

        if (schedulesRes.data) {
          setSchedulesCount(schedulesRes.data.length);
          setTodaySchedules(
            (schedulesRes.data as MassSchedule[])
              .filter((s) => s.day_of_week === todayWeekday)
              .slice(0, 4)
          );
        }

        if (announcementsRes.data) {
          const validAnnouncements = announcementsRes.data.filter(
            (a: { is_active?: boolean; starts_at?: string | null; expires_at?: string | null }) =>
              isAnnouncementCurrentlyValid(a)
          );
          setAnnouncementsCount(validAnnouncements.length);
          setUrgentAnnouncementsCount(
            validAnnouncements.filter((a: { is_urgent?: boolean }) => Boolean(a.is_urgent)).length
          );
        }

        if (parishesRes.data && parishesRes.data[0]) {
          setParishName(parishesRes.data[0].name);
          if (parishesRes.data[0].pix_key) setPixKey(parishesRes.data[0].pix_key);
          if (parishesRes.data[0].whatsapp_number) setWhatsapp(parishesRes.data[0].whatsapp_number);
        }
      } catch (err) {
        console.warn('Erro ao carregar métricas do dashboard:', err);
      } finally {
        setLoadingMetrics(false);
      }
    }
    loadMetrics();
  }, []);

  if (loadingMetrics) {
    return <AdminPageSkeleton variant="dashboard" />;
  }

  return (
    <div className="space-y-8">
      {/* Header do Dashboard */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--dash-text-primary)]">
            Painel da Paróquia
          </h1>
          <p className="text-sm text-[var(--dash-text-secondary)] mt-1">
            Gestão pastoral da Catedral e Comunidades (CEBs), celebrações e atendimento da secretaria.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/admin/conteudo">
            <Button variant="primary" icon={<Newspaper className="w-4 h-4" />}>
              Novo Aviso
            </Button>
          </Link>
        </div>
      </div>

      {/* Cards de Métricas Principais (4 Colunas) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Métrica 1: Comunidades (CEBs) */}
        <Link href="/admin/comunidades" className="block group text-decoration-none">
          <Card className="flex flex-col justify-between h-full group-hover:border-[var(--primary)] transition-colors cursor-pointer">
            <div>
              <div className="flex items-center justify-between text-[var(--dash-text-secondary)]">
                <span className="text-xs font-semibold uppercase tracking-wider">Rede Paroquial</span>
                <Church className="w-4 h-4 text-[var(--primary)]" />
              </div>
              <p className="text-3xl font-extrabold mt-3 text-[var(--dash-text-primary)]">{communityCount}</p>
            </div>
            <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Catedral e CEBs ativas
            </p>
          </Card>
        </Link>

        {/* Métrica 2: Missas Semanais */}
        <Link href="/admin/horarios" className="block group text-decoration-none">
          <Card className="flex flex-col justify-between h-full group-hover:border-[var(--primary)] transition-colors cursor-pointer">
            <div>
              <div className="flex items-center justify-between text-[var(--dash-text-secondary)]">
                <span className="text-xs font-semibold uppercase tracking-wider">Horários Ativos</span>
                <Calendar className="w-4 h-4 text-[var(--primary)]" />
              </div>
              <p className="text-3xl font-extrabold mt-3 text-[var(--dash-text-primary)]">{schedulesCount}</p>
            </div>
            <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Sincronizados no portal
            </p>
          </Card>
        </Link>

        {/* Métrica 3: Avisos e Notícias */}
        <Link href="/admin/conteudo" className="block group text-decoration-none">
          <Card className="flex flex-col justify-between h-full group-hover:border-[var(--primary)] transition-colors cursor-pointer">
            <div>
              <div className="flex items-center justify-between text-[var(--dash-text-secondary)]">
                <span className="text-xs font-semibold uppercase tracking-wider">Avisos e Notícias</span>
                <Newspaper className="w-4 h-4 text-[var(--primary)]" />
              </div>
              <p className="text-3xl font-extrabold mt-3 text-[var(--dash-text-primary)]">{announcementsCount}</p>
            </div>
            <p className="text-xs text-[var(--dash-text-secondary)] mt-2">
              {urgentAnnouncementsCount > 0
                ? `${urgentAnnouncementsCount} aviso(s) urgente(s) ativo(s)`
                : 'Comunicados publicados no mural'}
            </p>
          </Card>
        </Link>

        {/* Métrica 4: Secretaria & Atendimento Pastoral (Substitui Dízimo contábil do Theòs) */}
        <Link href="/admin/secretaria" className="block group text-decoration-none">
          <Card className="flex flex-col justify-between h-full group-hover:border-[var(--primary)] transition-colors cursor-pointer">
            <div>
              <div className="flex items-center justify-between text-[var(--dash-text-secondary)]">
                <span className="text-xs font-semibold uppercase tracking-wider">Secretaria & Intenções</span>
                <Inbox className="w-4 h-4 text-[var(--primary)]" />
              </div>
              <p className="text-3xl font-extrabold mt-3 text-[var(--dash-text-primary)]">{secretariaCount}</p>
            </div>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Intenções (Púlpito A4) & Balcão
            </p>
          </Card>
        </Link>
      </div>

      {/* Blocos de Ação Rápida */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Próximas Celebrações Cadastradas Hoje */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2 text-[var(--dash-text-primary)]">
              <Clock className="w-4 h-4 text-[var(--primary)]" />
              Horários de Hoje ({getTodayWeekdayBrasilia()})
            </h2>
            <Link href="/admin/horarios" className="text-xs font-semibold text-[var(--primary)] hover:underline">
              Gerenciar todos
            </Link>
          </div>

          <div className="space-y-3">
            {todaySchedules.length > 0 ? (
              todaySchedules.map((sched) => (
                <div
                  key={sched.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--dash-surface-secondary)] text-sm gap-3"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-[var(--dash-text-primary)]">{sched.time}</span>
                    <p className="text-xs text-[var(--dash-text-secondary)] truncate">
                      {sched.description || SCHEDULE_TYPE_LABELS[sched.type] || 'Celebração'}
                      {sched.location_name ? ` • ${sched.location_name}` : ''}
                    </p>
                  </div>
                  <Badge variant={sched.type === 'missa' ? 'active' : 'ceb'}>
                    {SCHEDULE_TYPE_LABELS[sched.type] || 'Ativo'}
                  </Badge>
                </div>
              ))
            ) : (
              <div className="p-4 rounded-xl bg-[var(--dash-surface-secondary)] text-xs text-[var(--dash-text-secondary)] flex items-center justify-between gap-3">
                <span>Nenhum horário cadastrado especificamente para hoje.</span>
                <Link href="/admin/horarios" className="font-bold text-[var(--primary)] hover:underline shrink-0">
                  Cadastrar
                </Link>
              </div>
            )}
          </div>
        </Card>

        {/* Status da Identidade White-Label */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2 text-[var(--dash-text-primary)]">
              <Sparkles className="w-4 h-4 text-[var(--primary)]" />
              Identidade Visual & Theming
            </h2>
            <Link href="/admin/marca" className="text-xs font-semibold text-[var(--primary)] hover:underline">
              Editar Marca & Cores
            </Link>
          </div>

          <p className="text-xs text-[var(--dash-text-secondary)] leading-relaxed">
            Seu portal digital está ativo e configurado com as cores e o brasão paroquial. Todas as informações publicadas aqui são refletidas imediatamente para os fiéis.
          </p>

          <div className="p-4 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--dash-text-secondary)]">Paróquia Ativa:</span>
              <span className="font-bold text-[var(--dash-text-primary)] truncate max-w-[220px]">{parishName}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--dash-text-secondary)]">Chave PIX Oficial:</span>
              <span className="font-mono font-bold text-[var(--primary)] truncate max-w-[220px]">{pixKey}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--dash-text-secondary)]">WhatsApp Pastoral:</span>
              <span className="font-semibold text-[var(--dash-text-primary)]">{whatsapp}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--dash-text-secondary)]">Transmissão ao Vivo:</span>
              <Badge variant="active">YouTube Conectado</Badge>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
