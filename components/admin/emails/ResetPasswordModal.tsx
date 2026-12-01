'use client';

import React, { useState } from 'react';
import { X, KeyRound, Copy, Check, Sparkles, Send, CheckCircle2 } from 'lucide-react';
import { MailboxItem } from './MailboxCard';

interface ResetPasswordModalProps {
  mailbox: MailboxItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ResetPasswordModal({
  mailbox,
  isOpen,
  onClose,
}: ResetPasswordModalProps) {
  const [newPassword, setNewPassword] = useState('');
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  if (!isOpen || !mailbox) return null;

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
    let pwd = '';
    for (let i = 0; i < 12; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(pwd);
    setConfirmed(false);
  };

  const formattedInstructions = `Paz e Bem! Seguem as credenciais atualizadas da sua caixa postal oficial da Catedral de Colatina:\n\n📧 E-mail: ${mailbox.email_address}\n🔑 Nova Senha: ${newPassword || '[Clique em Gerar Senha]'}\n🌐 Acesso ao Webmail: ${mailbox.webmail_url}\n\nRecomendamos alterar a senha no primeiro acesso e não compartilhar estas credenciais.`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(formattedInstructions);
    setCopiedMessage(true);
    setConfirmed(true);
    setTimeout(() => setCopiedMessage(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md p-6 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-[var(--dash-border)] mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--dash-text-primary)]">
                Redefinir Senha
              </h2>
              <p className="text-xs text-[var(--dash-text-muted)] truncate max-w-[260px]">
                {mailbox.email_address}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-[var(--dash-surface-hover)] text-[var(--dash-text-muted)] hover:text-[var(--dash-text-primary)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[var(--dash-text-secondary)] uppercase tracking-wider">
                Nova Senha Temporária
              </span>
              <button
                type="button"
                onClick={generatePassword}
                className="text-xs font-bold text-[var(--primary)] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" /> Gerar Nova Senha
              </button>
            </div>

            {newPassword ? (
              <div className="p-2.5 rounded-lg bg-[var(--dash-surface)] border border-[var(--dash-border)] font-mono text-base font-bold text-[var(--dash-text-primary)] text-center tracking-widest select-all">
                {newPassword}
              </div>
            ) : (
              <div className="text-center py-2 text-xs text-[var(--dash-text-muted)]">
                Clique no botão acima para gerar uma senha aleatória de alta segurança.
              </div>
            )}
          </div>

          {newPassword && (
            <div className="p-3.5 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)]">
              <span className="block text-xs font-bold text-[var(--dash-text-secondary)] uppercase tracking-wider mb-2">
                Instruções Prontas para Envio (WhatsApp / E-mail)
              </span>
              <pre className="p-3 rounded-lg bg-[var(--dash-surface)] border border-[var(--dash-border)] text-[11px] text-[var(--dash-text-secondary)] whitespace-pre-wrap font-sans leading-relaxed">
                {formattedInstructions}
              </pre>

              <button
                type="button"
                onClick={copyToClipboard}
                className="w-full mt-3 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer min-h-[44px]"
              >
                {copiedMessage ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Copiado para a Área de Transferência!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copiar Mensagem de Acesso</span>
                  </>
                )}
              </button>
            </div>
          )}

          {confirmed && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Instruções copiadas! Envie para o funcionário ou padre responsável.</span>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--dash-surface-secondary)] hover:bg-[var(--dash-surface-hover)] text-[var(--dash-text-primary)] border border-[var(--dash-border)] transition-colors cursor-pointer min-h-[44px]"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
