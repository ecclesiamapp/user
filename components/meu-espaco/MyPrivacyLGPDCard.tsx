'use client';

import React, { useState } from 'react';
import { ShieldCheck, UserCheck, Trash2, LogOut } from 'lucide-react';
import { ParishionerSession } from '@/types/parishioner';

interface MyPrivacyLGPDCardProps {
  session: ParishionerSession;
  onLogout: () => void;
}

export function MyPrivacyLGPDCard({ session, onLogout }: MyPrivacyLGPDCardProps) {
  const [confirmErasure, setConfirmErasure] = useState(false);

  return (
    <div className="p-5 rounded-3xl bg-[var(--dash-surface)] border border-[var(--dash-border)] dark:border-[#C8A463]/20 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#B75319] dark:text-[#FFCC36]">
            Privacidade & LGPD (Art. 18)
          </h4>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--dash-border)] hover:bg-[var(--dash-surface-hover)] text-xs text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] transition-colors cursor-pointer min-h-[44px]"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sair deste Dispositivo</span>
        </button>
      </div>

      <p className="text-xs text-[var(--dash-text-secondary)] leading-relaxed">
        Seus dados de contato (<strong>{session.name}</strong> •{' '}
        {session.phone || `Protocolo ${session.active_protocol}`}) são tratados exclusivamente para
        acolhimento pastoral na Catedral de Colatina.
      </p>

      {confirmErasure ? (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-500/40 text-xs text-red-800 dark:text-red-200 space-y-2">
          <p>
            Deseja desconectar e limpar os dados salvos neste navegador conforme seu direito de
            eliminação (LGPD Art. 18)?
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onLogout}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold min-h-[44px] cursor-pointer"
            >
              Sim, desconectar e limpar
            </button>
            <button
              type="button"
              onClick={() => setConfirmErasure(false)}
              className="px-4 py-2 rounded-lg bg-[var(--dash-surface-secondary)] hover:bg-[var(--dash-surface-hover)] text-[var(--dash-text-primary)] border border-[var(--dash-border)] text-xs min-h-[44px] cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--dash-text-muted)] pt-1">
          <span>Controlador: Mitra Diocesana de Colatina</span>
          <button
            type="button"
            onClick={() => setConfirmErasure(true)}
            className="text-red-600 dark:text-red-400/90 hover:underline cursor-pointer min-h-[44px] px-1 font-medium"
          >
            Exercer Direito de Esquecimento
          </button>
        </div>
      )}
    </div>
  );
}
