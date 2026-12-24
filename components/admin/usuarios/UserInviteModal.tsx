'use client';

import React, { useState } from 'react';
import { X, Send, Copy, Check, MessageSquare, Mail, Loader2 } from 'lucide-react';
import { UserProfile } from '@/types';
import { Button } from '@/components/ui';

interface UserInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
  communityName?: string;
  parishName?: string;
  onEmailSent?: (msg: string, type?: 'success' | 'error') => void;
}

export function UserInviteModal({
  isOpen,
  onClose,
  user,
  communityName,
  parishName,
  onEmailSent,
}: UserInviteModalProps) {
  const [copied, setCopied] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  if (!isOpen || !user) return null;

  const roleText =
    user.role === 'superadmin' ? 'Superadmin' :
    user.role === 'paroco' ? 'Pároco' :
    user.role === 'vigario' ? 'Vigário Paroquial' :
    user.role === 'secretaria' ? 'Secretaria Paroquial' :
    user.role === 'pascom' ? 'PASCOM' :
    `Coordenador(a) — ${communityName || 'Comunidade'}`;

  const cleanPhone = (user.phone || '').replace(/\D/g, '');
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const loginUrl = origin ? `${origin}/login` : '/login';
  const senderLabel = parishName || 'Secretaria Paroquial';

  const inviteMessage = `✝️ Paz e Bem, ${user.name}!\n\nSua credencial como *${roleText}* foi habilitada no painel administrativo da *${senderLabel}*.\n\n🔐 *Portal de Acesso:*\n${loginUrl}\n\n📧 *E-mail Cadastrado:*\n${user.email}\n\n🔑 *Primeiro Acesso:*\nAcesse o link acima e utilize "Link Mágico" ou "Esqueci minha senha" (ou o link enviado para o seu e-mail) para definir sua senha com segurança.\n\nDeus abençoe sua missão pastoral!`;

  const handleSendEmail = async () => {
    if (!user.id || sendingEmail) return;
    setSendingEmail(true);
    setEmailStatus(null);
    try {
      const res = await fetch('/api/admin/usuarios/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userProfileId: user.id }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        simulated?: boolean;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        const errMsg = json.error || 'Não foi possível enviar o convite por e-mail.';
        setEmailStatus({ text: errMsg, type: 'error' });
        onEmailSent?.(errMsg, 'error');
        return;
      }
      const okMsg = json.simulated
        ? `Convite registrado em modo simulação para ${user.email} (configure RESEND_API_KEY para envio real).`
        : `Convite enviado por e-mail para ${user.email}!`;
      setEmailStatus({ text: okMsg, type: 'success' });
      onEmailSent?.(okMsg, 'success');
    } catch {
      const errMsg = 'Erro de conexão ao tentar enviar o convite por e-mail.';
      setEmailStatus({ text: errMsg, type: 'error' });
      onEmailSent?.(errMsg, 'error');
    } finally {
      setSendingEmail(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleOpenWhatsApp = () => {
    const encoded = encodeURIComponent(inviteMessage);
    const waUrl = cleanPhone 
      ? `https://wa.me/55${cleanPhone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
    window.open(waUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in">
      <div className="bg-[var(--dash-surface)] border border-[var(--dash-border)] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--dash-border)] flex items-center justify-between bg-[var(--dash-surface-secondary)]/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--dash-text-primary)]">
                Instruções de Acesso & Convite
              </h3>
              <p className="text-xs text-[var(--dash-text-muted)]">
                Enviar dados de acesso para {user.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--dash-text-muted)] hover:text-[var(--dash-text-primary)] hover:bg-[var(--dash-surface-secondary)] min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--dash-text-primary)]">
              Mensagem Pastoral Pré-formatada (WhatsApp / E-mail):
            </label>
            <div className="p-3.5 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] text-xs text-[var(--dash-text-primary)] font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
              {inviteMessage}
            </div>
          </div>

          {emailStatus && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold border ${
                emailStatus.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
              }`}
            >
              {emailStatus.text}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCopy}
              className="w-full rounded-xl text-xs font-semibold min-h-[44px] flex items-center justify-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copiado!' : 'Copiar'}</span>
            </Button>

            <Button
              type="button"
              onClick={handleSendEmail}
              disabled={sendingEmail || user.status !== 'ativo'}
              className="w-full rounded-xl text-xs font-semibold bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white min-h-[44px] flex items-center justify-center gap-1.5 shadow-sm"
            >
              {sendingEmail ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
              <span>{sendingEmail ? 'Enviando...' : 'Enviar E-mail'}</span>
            </Button>

            <Button
              type="button"
              onClick={handleOpenWhatsApp}
              className="w-full rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white min-h-[44px] flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Send className="w-4 h-4" />
              <span>WhatsApp</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
