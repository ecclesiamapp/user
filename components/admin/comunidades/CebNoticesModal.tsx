'use client';

import React, { useState, useEffect } from 'react';
import { Check, Loader2, Save } from 'lucide-react';
import { Community, CommunityNotice } from '@/types';
import { Modal, Button } from '@/components/ui';
import { CommunityNoticesTab } from './CommunityNoticesTab';
import { createClient } from '@/utils/supabase/client';

interface CebNoticesModalProps {
  isOpen: boolean;
  onClose: () => void;
  community: Community;
  onSaved?: (notices: CommunityNotice[]) => void;
}

export function CebNoticesModal({
  isOpen,
  onClose,
  community,
  onSaved,
}: CebNoticesModalProps) {
  const [notices, setNotices] = useState<CommunityNotice[]>(community.notices || []);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setNotices(community.notices || []);
      setSavedOk(false);
      setErrorMsg(null);
    }
  }, [isOpen, community.notices]);

  const handleSaveToSupabase = async () => {
    setSaving(true);
    setErrorMsg(null);
    setSavedOk(false);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('communities')
        .update({ notices })
        .eq('id', community.id);

      if (error) throw error;

      setSavedOk(true);
      onSaved?.(notices);
      setTimeout(() => {
        onClose();
      }, 600);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao salvar os avisos da comunidade.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Avisos da Comunidade • ${community.name}`}
      description="Estes avisos aparecem no mural desta CEB e sobem automaticamente para a Catedral (e Folha Púlpito A4)."
      maxWidth="lg"
    >
      <div className="space-y-5 max-h-[72vh] overflow-y-auto pr-1">
        <CommunityNoticesTab notices={notices} onChange={setNotices} />

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500 font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="pt-3 border-t border-[var(--dash-border)] flex flex-col sm:flex-row items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[44px] rounded-xl text-xs font-semibold"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleSaveToSupabase}
            disabled={saving}
            className="w-full sm:w-auto min-h-[44px] rounded-xl text-xs font-bold flex items-center justify-center gap-2 bg-[#8B1E22] hover:bg-[#721C24] text-[#FAF6F0]"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : savedOk ? (
              <Check className="w-4 h-4" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>
              {saving
                ? 'Salvando...'
                : savedOk
                  ? 'Avisos Salvos!'
                  : 'Salvar Avisos da Comunidade'}
            </span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
