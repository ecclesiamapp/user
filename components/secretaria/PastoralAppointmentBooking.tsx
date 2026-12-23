'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
  Compass, 
  Users, 
  Church, 
  Clock, 
  Calendar, 
  UserCheck, 
  ArrowRight, 
  ArrowLeft, 
  Loader2, 
  Check,
  ShieldCheck,
  Info
} from 'lucide-react';
import { Card, Button, Input, Select, Badge } from '@/components/ui';
import { Clergy, Parish, Community, AppointmentType } from '@/types';
import { createClient } from '@/utils/supabase/client';
import { AppointmentSuccessCard } from './AppointmentSuccessCard';
import { readSessionDraft, writeSessionDraft, clearSessionDraft } from '@/lib/hooks/useSessionDraft';
import { generateIdempotencyKey } from '@/lib/security/idempotency';
import { toFriendlyErrorMessage } from '@/lib/security/friendlyError';
import { getStoredParishionerSession } from '@/lib/parishioner-auth';

function formatBrPhone(raw: string): string {
  let val = raw.replace(/\D/g, '');
  if (val.length > 11) val = val.slice(0, 11);
  if (val.length > 6) {
    return `(${val.slice(0, 2)}) ${val.slice(2, 7)}-${val.slice(7)}`;
  }
  if (val.length > 2) {
    return `(${val.slice(0, 2)}) ${val.slice(2)}`;
  }
  return val;
}

interface PastoralAppointmentBookingProps {
  parish: Parish;
  clergyList: Clergy[];
  communities: Community[];
}

interface AppointmentTypeOption {
  type: AppointmentType;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  badge: string;
  durationMinutes: number;
}

const APPOINTMENT_OPTIONS: AppointmentTypeOption[] = [
  {
    type: 'confissao',
    title: 'Confissão Individual',
    subtitle: 'Sacramento da Reconciliação no confessionário da Catedral',
    icon: Heart,
    badge: 'Sacramento',
    durationMinutes: 20,
  },
  {
    type: 'direcao_espiritual',
    title: 'Direção Espiritual',
    subtitle: 'Acompanhamento e discernimento vocacional/pessoal',
    icon: Compass,
    badge: 'Pastoral',
    durationMinutes: 30,
  },
  {
    type: 'pastoral_escuta',
    title: 'Pastoral da Escuta',
    subtitle: 'Acolhimento fraterno e diálogo com agentes preparados',
    icon: Users,
    badge: 'Acolhida',
    durationMinutes: 30,
  },
  {
    type: 'atendimento_padre',
    title: 'Atendimento Geral com o Padre',
    subtitle: 'Bênção de família, conversas canônicas e certidões',
    icon: Church,
    badge: 'Expediente',
    durationMinutes: 30,
  },
];

const AVAILABLE_TIMES = [
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
];

export function PastoralAppointmentBooking({
  parish,
  clergyList,
  communities,
}: PastoralAppointmentBookingProps) {
  const supabase = createClient();

  // Etapas do fluxo: 1: Tipo | 2: Sacerdote | 3: Data/Hora | 4: Dados
  const [step, setStep] = useState<number>(1);
  const [selectedType, setSelectedType] = useState<AppointmentType>('confissao');
  const [selectedClergyId, setSelectedClergyId] = useState<string | null>(null);
  
  // Data e Horário
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [bookedTimes, setBookedTimes] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);

  // Dados do Fiel
  const [parishionerName, setParishionerName] = useState<string>('');
  const [parishionerPhone, setParishionerPhone] = useState<string>('');
  const [parishionerEmail, setParishionerEmail] = useState<string>('');
  const [selectedCommunityId, setSelectedCommunityId] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // Status de Submissão
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successProtocol, setSuccessProtocol] = useState<string | null>(null);
  const [draftReady, setDraftReady] = useState<boolean>(false);
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey('ag'));
  const draftKey = `ecclesiam_draft_appointment_${parish.id}`;

  // Restaurar rascunho seguro em sessionStorage (apaga ao fechar o navegador — LGPD)
  useEffect(() => {
    const draft = readSessionDraft<{
      step?: number;
      selectedType?: AppointmentType;
      selectedClergyId?: string | null;
      selectedDate?: string;
      selectedTime?: string;
      parishionerName?: string;
      parishionerPhone?: string;
      parishionerEmail?: string;
      selectedCommunityId?: string;
      notes?: string;
    }>(draftKey);

    if (draft) {
      if (draft.selectedType) setSelectedType(draft.selectedType);
      if (draft.selectedClergyId !== undefined) setSelectedClergyId(draft.selectedClergyId);
      if (draft.selectedDate) setSelectedDate(draft.selectedDate);
      if (draft.selectedTime) setSelectedTime(draft.selectedTime);
      if (draft.parishionerName) setParishionerName(draft.parishionerName);
      if (draft.parishionerPhone) setParishionerPhone(draft.parishionerPhone);
      if (draft.parishionerEmail) setParishionerEmail(draft.parishionerEmail);
      if (draft.selectedCommunityId) setSelectedCommunityId(draft.selectedCommunityId);
      if (draft.notes) setNotes(draft.notes);
      if (typeof draft.step === 'number' && draft.step >= 1 && draft.step <= 4) {
        setStep(draft.step);
      }
    }

    const session = getStoredParishionerSession();
    if (session) {
      if (!draft?.parishionerName && session.name && session.name !== 'Fiel Paroquiano') {
        setParishionerName(session.name);
      }
      if (!draft?.parishionerPhone && session.phone) {
        setParishionerPhone(formatBrPhone(session.phone));
      }
      if (!draft?.parishionerEmail && session.email) {
        setParishionerEmail(session.email);
      }
      if (!draft?.selectedCommunityId && session.favorite_community_id) {
        const hasCommunity = communities.some((c) => c.id === session.favorite_community_id);
        if (hasCommunity) {
          setSelectedCommunityId(session.favorite_community_id);
        }
      }
    }

    setDraftReady(true);
  }, [draftKey]);

  // Persistir rascunho em sessionStorage enquanto preenche
  useEffect(() => {
    if (!draftReady || successProtocol) return;
    writeSessionDraft(draftKey, {
      step,
      selectedType,
      selectedClergyId,
      selectedDate,
      selectedTime,
      parishionerName,
      parishionerPhone,
      parishionerEmail,
      selectedCommunityId,
      notes,
    });
  }, [
    draftReady,
    successProtocol,
    draftKey,
    step,
    selectedType,
    selectedClergyId,
    selectedDate,
    selectedTime,
    parishionerName,
    parishionerPhone,
    parishionerEmail,
    selectedCommunityId,
    notes,
  ]);

  // Geração dos próximos 12 dias úteis (Segunda a Sábado)
  const availableDates = React.useMemo(() => {
    const dates: { dateStr: string; label: string; weekday: string }[] = [];
    const today = new Date();
    const current = new Date(today);
    current.setDate(current.getDate() + 1); // A partir de amanhã

    while (dates.length < 10) {
      const day = current.getDay();
      // Ignorar Domingos (dia litúrgico de celebração de missas)
      if (day !== 0) {
        const yyyy = current.getFullYear();
        const mm = String(current.getMonth() + 1).padStart(2, '0');
        const dd = String(current.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`;
        
        const weekdays = ['Dom', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
        const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
        
        dates.push({
          dateStr,
          label: `${dd}/${mm}`,
          weekday: weekdays[day],
        });
      }
      current.setDate(current.getDate() + 1);
    }
    return dates;
  }, []);

  // Selecionar primeira data por padrão
  useEffect(() => {
    if (!selectedDate && availableDates.length > 0) {
      setSelectedDate(availableDates[0].dateStr);
    }
  }, [availableDates, selectedDate]);

  // Buscar slots ocupados (Banco + Google Calendar FreeBusy) ao mudar data ou sacerdote
  useEffect(() => {
    async function fetchBookedSlots() {
      if (!selectedDate) return;
      setLoadingSlots(true);
      try {
        const params = new URLSearchParams({
          parishId: parish.id,
          date: selectedDate,
        });
        if (selectedClergyId) {
          params.set('clergyId', selectedClergyId);
        }

        const res = await fetch(`/api/secretaria/appointments/availability?${params.toString()}`, {
          cache: 'no-store',
        });
        if (res.ok) {
          const json = (await res.json()) as { bookedTimes?: string[] };
          setBookedTimes(Array.isArray(json.bookedTimes) ? json.bookedTimes : []);
        } else {
          setBookedTimes([]);
        }
      } catch (err) {
        console.error('Erro ao consultar slots:', err);
      } finally {
        setLoadingSlots(false);
      }
    }

    fetchBookedSlots();
  }, [selectedDate, selectedClergyId, parish.id, supabase]);

  const selectedPriest = clergyList.find((c) => c.id === selectedClergyId);
  const selectedTypeObj = APPOINTMENT_OPTIONS.find((t) => t.type === selectedType);
  const selectedCommunity = communities.find((c) => c.id === selectedCommunityId);

  // Formatação de telefone
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setParishionerPhone(formatBrPhone(e.target.value));
  };

  // Submissão do Agendamento
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parishionerName.trim() || parishionerPhone.length < 14) {
      setErrorMessage('Por favor, informe seu nome completo e telefone WhatsApp válido.');
      return;
    }
    if (!selectedDate || !selectedTime) {
      setErrorMessage('Por favor, escolha uma data e horário para o atendimento.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/secretaria/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parish_id: parish.id,
          clergy_id: selectedClergyId || null,
          community_id: selectedCommunityId || null,
          parishioner_name: parishionerName.trim(),
          parishioner_phone: parishionerPhone.trim(),
          parishioner_email: parishionerEmail.trim() || null,
          community_name: selectedCommunity?.name || null,
          appointment_type: selectedType,
          appointment_date: selectedDate,
          appointment_time: selectedTime,
          duration_minutes: selectedTypeObj?.durationMinutes || 30,
          notes: notes.trim() || null,
          appointment_type_label: selectedTypeObj?.title || 'Atendimento Pastoral',
          priest_name: selectedPriest?.name || 'Qualquer Sacerdote Disponível',
          idempotency_key: idempotencyKeyRef.current,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        protocol?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.ok || !data.protocol) {
        throw new Error(
          data?.error ||
            'Não foi possível gravar o agendamento no momento. Tente novamente ou contate a secretaria.'
        );
      }

      clearSessionDraft(draftKey);
      idempotencyKeyRef.current = generateIdempotencyKey('ag');
      setSuccessProtocol(data.protocol);
    } catch (err: unknown) {
      console.error('Erro ao registrar agendamento:', err);
      setErrorMessage(
        toFriendlyErrorMessage(
          err,
          'Não foi possível gravar o agendamento no momento. Tente novamente ou contate a secretaria.'
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    clearSessionDraft(draftKey);
    idempotencyKeyRef.current = generateIdempotencyKey('ag');
    setSuccessProtocol(null);
    setStep(1);
    setSelectedTime('');
    setParishionerName('');
    setParishionerPhone('');
    setParishionerEmail('');
    setNotes('');
  };

  if (successProtocol) {
    return (
      <AppointmentSuccessCard
        protocol={successProtocol}
        appointmentTypeLabel={selectedTypeObj?.title || 'Atendimento Pastoral'}
        priestName={selectedPriest?.name || 'Qualquer Sacerdote Disponível'}
        formattedDate={selectedDate.split('-').reverse().join('/')}
        time={selectedTime}
        parishionerName={parishionerName}
        parishionerPhone={parishionerPhone}
        parishionerEmail={parishionerEmail.trim() || undefined}
        communityName={selectedCommunity?.name}
        whatsappSecretaryNumber={parish.whatsapp_number}
        parishAddress={parish.address}
        onNewBooking={handleReset}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Indicador de Etapas Mobile-First */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { num: 1, label: 'Atendimento' },
          { num: 2, label: 'Sacerdote' },
          { num: 3, label: 'Data & Hora' },
          { num: 4, label: 'Seus Dados' },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => s.num < step && setStep(s.num)}
            disabled={s.num > step}
            className={`flex flex-col items-center p-2 rounded-xl text-center transition-all ${
              step === s.num
                ? 'bg-[var(--primary)] text-white shadow-sm'
                : step > s.num
                ? 'bg-[var(--dash-surface-secondary)] text-emerald-500 hover:bg-[var(--dash-border)]'
                : 'bg-[var(--dash-surface-secondary)] text-[var(--dash-text-muted)] opacity-60'
            }`}
          >
            <span className="text-xs font-black">
              {step > s.num ? '✓' : `0${s.num}`}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold truncate w-full">
              {s.label}
            </span>
          </button>
        ))}
      </div>

      {/* ETAPA 1: Tipo de Atendimento */}
      {step === 1 && (
        <Card className="p-5 sm:p-6 space-y-5 animate-fade-in">
          <div>
            <h2 className="text-lg font-bold">Qual atendimento pastoral você busca?</h2>
            <p className="text-xs text-[var(--dash-text-secondary)] mt-1">
              Selecione a modalidade adequada para o acolhimento na Catedral.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {APPOINTMENT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isSelected = selectedType === opt.type;
              return (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => setSelectedType(opt.type)}
                  className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between min-h-[96px] ${
                    isSelected
                      ? 'border-[var(--primary)] bg-[var(--primary)]/5 ring-2 ring-[var(--primary)]/20'
                      : 'border-[var(--dash-border)] bg-[var(--dash-surface)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2 rounded-lg ${isSelected ? 'bg-[var(--primary)] text-white' : 'bg-[var(--dash-surface-secondary)] text-[var(--primary)]'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-[var(--dash-text-primary)]">{opt.title}</h3>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />}
                  </div>
                  <p className="text-xs text-[var(--dash-text-secondary)] mt-2 leading-relaxed">
                    {opt.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          <Button
            className="w-full min-h-[46px] font-bold text-sm"
            onClick={() => setStep(2)}
          >
            Continuar para Escolha do Padre <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Card>
      )}

      {/* ETAPA 2: Escolha do Sacerdote */}
      {step === 2 && (
        <Card className="p-5 sm:p-6 space-y-5 animate-fade-in">
          <div>
            <h2 className="text-lg font-bold">Com qual sacerdote deseja agendar?</h2>
            <p className="text-xs text-[var(--dash-text-secondary)] mt-1">
              Você pode escolher um sacerdote específico ou o primeiro que tiver vaga.
            </p>
          </div>

          {/* Opção Primeiro Disponível */}
          <button
            type="button"
            onClick={() => setSelectedClergyId(null)}
            className={`w-full p-4 rounded-xl border text-left transition-all flex items-center justify-between min-h-[56px] ${
              selectedClergyId === null
                ? 'border-[var(--primary)] bg-[var(--primary)]/5 ring-2 ring-[var(--primary)]/20'
                : 'border-[var(--dash-border)] bg-[var(--dash-surface)] hover:border-[var(--primary)]/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[var(--dash-text-primary)]">
                  Primeiro Sacerdote Disponível (Recomendado)
                </h3>
                <p className="text-xs text-[var(--dash-text-secondary)]">
                  Maior agilidade de horários na grade da paróquia
                </p>
              </div>
            </div>
            {selectedClergyId === null && <Check className="w-5 h-5 text-[var(--primary)]" />}
          </button>

          {/* Lista dos 4 Padres */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {clergyList.map((priest) => {
              const isSelected = selectedClergyId === priest.id;
              return (
                <button
                  key={priest.id}
                  type="button"
                  onClick={() => setSelectedClergyId(priest.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between min-h-[88px] ${
                    isSelected
                      ? 'border-[var(--primary)] bg-[var(--primary)]/5 ring-2 ring-[var(--primary)]/20'
                      : 'border-[var(--dash-border)] bg-[var(--dash-surface)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge variant={priest.role === 'paroco' ? 'matriz' : 'ceb'} className="text-[10px] py-0 px-2">
                        {priest.role === 'paroco' ? 'Pároco' : 'Vigário'}
                      </Badge>
                      <h3 className="font-bold text-sm text-[var(--dash-text-primary)] mt-1">{priest.name}</h3>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[var(--primary)]" />}
                  </div>
                  {priest.office_hours && (
                    <p className="text-[11px] text-[var(--dash-text-secondary)] mt-2 line-clamp-1">
                      {priest.office_hours}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2.5 pt-2">
            <Button
              variant="outline"
              className="w-1/3 min-h-[46px] font-semibold text-xs"
              onClick={() => setStep(1)}
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Voltar
            </Button>
            <Button
              className="w-2/3 min-h-[46px] font-bold text-sm"
              onClick={() => setStep(3)}
            >
              Avançar para Horário <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        </Card>
      )}

      {/* ETAPA 3: Data e Horário */}
      {step === 3 && (
        <Card className="p-5 sm:p-6 space-y-5 animate-fade-in">
          <div>
            <h2 className="text-lg font-bold">Escolha a data e o horário</h2>
            <p className="text-xs text-[var(--dash-text-secondary)] mt-1">
              Atendimentos de Terça a Sexta-feira na Secretaria da Catedral.
            </p>
          </div>

          {/* Carrossel/Pílulas de Dias */}
          <div>
            <label className="block text-xs font-semibold text-[var(--dash-text-secondary)] mb-2">
              Selecione o Dia:
            </label>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
              {availableDates.map((d) => {
                const isSelected = selectedDate === d.dateStr;
                return (
                  <button
                    key={d.dateStr}
                    type="button"
                    onClick={() => {
                      setSelectedDate(d.dateStr);
                      setSelectedTime('');
                    }}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl border min-w-[72px] min-h-[64px] transition-all shrink-0 ${
                      isSelected
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white shadow-sm'
                        : 'border-[var(--dash-border)] bg-[var(--dash-surface)] text-[var(--dash-text-primary)] hover:border-[var(--primary)]/50'
                    }`}
                  >
                    <span className="text-[11px] font-medium opacity-90">{d.weekday}</span>
                    <span className="text-sm font-black">{d.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grade de Horários */}
          <div className="space-y-2 pt-2 border-t border-[var(--dash-border)]">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[var(--dash-text-secondary)]">
                Horários Disponíveis:
              </label>
              {loadingSlots && (
                <span className="text-xs text-[var(--primary)] flex items-center gap-1">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Verificando...
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {AVAILABLE_TIMES.map((time) => {
                const isBooked = bookedTimes.includes(time);
                const isSelected = selectedTime === time;

                return (
                  <button
                    key={time}
                    type="button"
                    disabled={isBooked}
                    onClick={() => setSelectedTime(time)}
                    className={`py-2.5 px-3 rounded-xl border text-center text-xs font-bold transition-all min-h-[44px] flex items-center justify-center ${
                      isBooked
                        ? 'border-dashed border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-muted)] cursor-not-allowed opacity-50 line-through'
                        : isSelected
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white shadow-sm'
                        : 'border-[var(--dash-border)] bg-[var(--dash-surface)] text-[var(--dash-text-primary)] hover:border-[var(--primary)]'
                    }`}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <Button
              variant="outline"
              className="w-1/3 min-h-[46px] font-semibold text-xs"
              onClick={() => setStep(2)}
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Voltar
            </Button>
            <Button
              className="w-2/3 min-h-[46px] font-bold text-sm"
              disabled={!selectedTime}
              onClick={() => setStep(4)}
            >
              Preencher Meus Dados <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        </Card>
      )}

      {/* ETAPA 4: Dados do Fiel */}
      {step === 4 && (
        <Card className="p-5 sm:p-6 space-y-5 animate-fade-in">
          <div>
            <h2 className="text-lg font-bold">Identificação do Fiel</h2>
            <p className="text-xs text-[var(--dash-text-secondary)] mt-1">
              Informe seus dados para contato da secretaria e confirmação via WhatsApp.
            </p>
          </div>

          {/* Resumo da Escolha */}
          <div className="p-3.5 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-[var(--dash-text-secondary)]">Atendimento:</span>
              <strong className="text-[var(--dash-text-primary)]">{selectedTypeObj?.title}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--dash-text-secondary)]">Sacerdote:</span>
              <strong className="text-[var(--dash-text-primary)]">{selectedPriest?.name || 'Qualquer Disponível'}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--dash-text-secondary)]">Data e Hora:</span>
              <strong className="text-[var(--primary)]">{selectedDate.split('-').reverse().join('/')} às {selectedTime}</strong>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="parishionerName"
              label="Nome Completo *"
              placeholder="Digite seu nome completo"
              value={parishionerName}
              onChange={(e) => setParishionerName(e.target.value)}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                id="parishionerPhone"
                label="WhatsApp para Contato *"
                placeholder="(27) 99999-9999"
                value={parishionerPhone}
                onChange={handlePhoneChange}
                required
              />

              <div className="space-y-1">
                <Input
                  id="parishionerEmail"
                  label="E-mail (Recomendado para receber o protocolo)"
                  type="email"
                  placeholder="seuemail@exemplo.com"
                  value={parishionerEmail}
                  onChange={(e) => setParishionerEmail(e.target.value)}
                />
                <span className="text-[11px] text-[var(--dash-text-muted)] block">
                  Opcional — se informado, enviaremos o comprovante automaticamente.
                </span>
              </div>
            </div>

            <Select
              id="communityId"
              label="Sua Comunidade de Fé (Opcional)"
              value={selectedCommunityId}
              onChange={(e) => setSelectedCommunityId(e.target.value)}
            >
              <option value="">Catedral (Sede) ou Outra Paróquia</option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.is_headquarters ? '(Sede)' : ''}
                </option>
              ))}
            </Select>

            <div className="space-y-1.5">
              <label htmlFor="notes" className="block text-xs font-semibold text-[var(--dash-text-secondary)]">
                Observações ou Intenção Pastoral (Opcional)
              </label>
              <textarea
                id="notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Primeira confissão após muitos anos / Bênção da residência"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-bg)] text-sm text-[var(--dash-text-primary)] placeholder:text-[var(--dash-text-muted)] focus:outline-hidden focus:ring-2 focus:ring-[var(--primary)] transition-all resize-none"
              />
            </div>

            <div className="p-3 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] flex items-center gap-2.5 text-xs text-[var(--dash-text-secondary)]">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span><strong>Sigilo Pastoral & LGPD:</strong> Seus dados de contato são estritamente confidenciais e protegidos nos termos da Lei 13.709/2018 para o acolhimento pastoral.</span>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-medium">
                {errorMessage}
              </div>
            )}

            <div className="flex gap-2.5 pt-2">
              <Button
                type="button"
                variant="outline"
                className="w-1/3 min-h-[48px] font-semibold text-xs"
                onClick={() => setStep(3)}
                disabled={isSubmitting}
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" /> Voltar
              </Button>
              <Button
                type="submit"
                className="w-2/3 min-h-[48px] font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Registrando...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 mr-2" /> Confirmar Agendamento
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
