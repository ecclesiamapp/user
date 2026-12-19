'use client';

import React, { useState, useEffect } from 'react';
import { ShieldCheck, Loader2, ChevronDown } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { Clergy } from '@/types';
import { Button, Input, Modal } from '@/components/ui';
import { CollapsibleMediaSection } from '@/components/admin/shared/CollapsibleMediaSection';

interface ClergyFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  parishId: string;
  editingPriest: Clergy | null;
  nextOrderIndex: number;
  onSaved: (message: string) => void;
}

export function ClergyFormModal({
  isOpen,
  onClose,
  parishId,
  editingPriest,
  nextOrderIndex,
  onSaved,
}: ClergyFormModalProps) {
  const supabase = createClient();

  const [name, setName] = useState('');
  const [role, setRole] = useState<'paroco' | 'vigario' | 'diacono'>('vigario');
  const [showExtraDetails, setShowExtraDetails] = useState(false);
  const [title, setTitle] = useState('');
  const [birthday, setBirthday] = useState('');
  const [ordinationDate, setOrdinationDate] = useState('');
  const [officeHours, setOfficeHours] = useState('');
  const [bio, setBio] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [orderIndex, setOrderIndex] = useState<number>(nextOrderIndex);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (editingPriest) {
      setName(editingPriest.name || '');
      setRole(
        editingPriest.role === 'paroco' || editingPriest.role === 'diacono'
          ? editingPriest.role
          : 'vigario'
      );
      setTitle(editingPriest.title || '');
      setBirthday(editingPriest.birthday || '');
      setOrdinationDate(editingPriest.ordination_date || '');
      setOfficeHours(editingPriest.office_hours || '');
      setBio(editingPriest.bio || '');
      setPhotoUrl(editingPriest.photo_url || '');
      setOrderIndex(editingPriest.order_index || 1);
    } else {
      setName('');
      setRole('vigario');
      setTitle('');
      setBirthday('');
      setOrdinationDate('');
      setOfficeHours('');
      setBio('');
      setPhotoUrl('');
      setOrderIndex(nextOrderIndex);
    }
  }, [isOpen, editingPriest, nextOrderIndex]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Informe o nome completo do sacerdote.');
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    try {
      const payload = {
        parish_id: parishId,
        name: name.trim(),
        role,
        title:
          title.trim() ||
          (role === 'paroco'
            ? 'Pároco e Cura'
            : role === 'diacono'
            ? 'Diácono Permanente'
            : 'Vigário Paroquial'),
        birthday: birthday.trim() || null,
        ordination_date: ordinationDate.trim() || null,
        office_hours: officeHours.trim() || null,
        bio: bio.trim() || null,
        photo_url: photoUrl.trim() || null,
        order_index: Number.isFinite(orderIndex) && orderIndex > 0 ? orderIndex : 1,
        updated_at: new Date().toISOString(),
      };

      if (editingPriest) {
        const { error } = await supabase
          .from('clergy')
          .update(payload)
          .eq('id', editingPriest.id)
          .eq('parish_id', parishId);

        if (error) {
          setErrorMsg(error.message);
          return;
        }
        onSaved(`Cadastro de ${payload.name} atualizado com sucesso.`);
      } else {
        const { error } = await supabase
          .from('clergy')
          .insert([{ ...payload, is_active: true }]);

        if (error) {
          setErrorMsg(error.message);
          return;
        }
        onSaved(`${payload.name} cadastrado(a) no clero da paróquia.`);
      }

      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao salvar sacerdote.';
      setErrorMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingPriest ? `Editar: ${editingPriest.name}` : 'Cadastrar Sacerdote no Clero'}
      description="Os dados ministeriais ficam visíveis para agendamentos e na página institucional da Secretaria."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* 1. Núcleo Imediato */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Nome Completo (com título) *"
            placeholder="Ex: Pe. João da Silva"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--dash-text-primary)] block">
              Cargo / Papel na Paróquia *
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'paroco' | 'vigario' | 'diacono')}
              className="dash-select w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] pl-3.5 pr-10 py-2.5 text-xs text-[var(--dash-text-primary)] min-h-[44px]"
            >
              <option value="paroco">Pároco / Cura</option>
              <option value="vigario">Vigário Paroquial</option>
              <option value="diacono">Diácono Permanente</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Título de Exibição"
            placeholder="Ex: Vigário Paroquial e Assessor..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Input
            label="Horários de Atendimento / Confissões"
            placeholder="Ex: Terças e Quintas, 14:30h às 16:30h"
            value={officeHours}
            onChange={(e) => setOfficeHours(e.target.value)}
          />
        </div>

        {/* 2. Foto Oficial (Colapsável) */}
        <CollapsibleMediaSection
          label="Foto Oficial (Proporção 4:5)"
          emptyPrompt="Adicionar foto oficial do sacerdote (opcional)"
          filledPrompt="Foto oficial selecionada"
          value={photoUrl}
          onChange={setPhotoUrl}
          folder="pastores"
          aspectRatio={4 / 5}
        />

        {/* 3. Dados Ministeriais & Biografia (Sob Demanda) */}
        <div className="rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)]/50 p-4 space-y-3">
          <button
            type="button"
            onClick={() => setShowExtraDetails((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
          >
            <span className="text-xs font-bold text-[var(--dash-text-primary)]">
              Datas Ministeriais, Ordem &amp; Biografia (Opcional)
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1E22] dark:text-[#FFA82A] shrink-0">
              <span>{showExtraDetails ? 'Ocultar' : 'Expandir'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  showExtraDetails ? 'rotate-180' : ''
                }`}
              />
            </span>
          </button>

          {(showExtraDetails || Boolean(editingPriest)) && (
            <div className="space-y-3 pt-3 border-t border-[var(--dash-border)]">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Aniversário (Dia e Mês)"
                  placeholder="Ex: 14 de Maio"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                />
                <Input
                  label="Data de Ordenação"
                  placeholder="Ex: 10/12/2016"
                  value={ordinationDate}
                  onChange={(e) => setOrdinationDate(e.target.value)}
                />
                <Input
                  label="Ordem na Lista"
                  type="number"
                  min={1}
                  value={String(orderIndex)}
                  onChange={(e) => setOrderIndex(parseInt(e.target.value, 10) || 1)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--dash-text-primary)] block">
                  Breve Nota Pastoral / Biografia (opcional)
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Breve apresentação pastoral para os paroquianos..."
                  className="w-full rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] px-3.5 py-2.5 text-xs text-[var(--dash-text-primary)]"
                />
              </div>

              <div className="p-3 rounded-xl bg-[var(--dash-surface)] border border-[var(--dash-border)] text-xs text-[var(--dash-text-secondary)] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Minimização LGPD:</strong> não cadastre CPF, endereço residencial ou telefone pessoal aqui. Informe apenas os dados ministeriais públicos.
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
            {saving ? 'Salvando...' : editingPriest ? 'Salvar Alterações' : 'Cadastrar Sacerdote'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
