'use client';

import React, { useState } from 'react';
import { X, Mail, Shield, Check, Copy, KeyRound, Loader2, Sparkles } from 'lucide-react';

interface CreateMailboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  domain?: string;
}

export function CreateMailboxModal({
  isOpen,
  onClose,
  onSuccess,
  domain = 'catedraldecolatina.org.br',
}: CreateMailboxModalProps) {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [storageMb, setStorageMb] = useState('5120');
  const [provider, setProvider] = useState<'zoho' | 'locaweb_legacy'>('zoho');
  const [initialPassword, setInitialPassword] = useState('');
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
    let pwd = '';
    for (let i = 0; i < 12; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setInitialPassword(pwd);
  };

  const copyPassword = () => {
    if (!initialPassword) return;
    navigator.clipboard.writeText(initialPassword);
    setCopiedPassword(true);
    setTimeout(() => setCopiedPassword(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanUser = username.trim().toLowerCase();
    if (!cleanUser) {
      setError('Informe o nome de usuário (ex: secretaria, padre, financeiro).');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUser,
          displayName: displayName.trim() || cleanUser,
          storageAllocatedMb: Number(storageMb),
          provider,
          domain,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Falha ao criar caixa postal.');
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Erro inesperado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg p-6 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] shadow-2xl">
        {/* Cabeçalho do Modal */}
        <div className="flex items-center justify-between pb-4 border-b border-[var(--dash-border)] mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--dash-text-primary)]">
                Criar Nova Caixa Postal
              </h2>
              <p className="text-xs text-[var(--dash-text-muted)]">
                Provisionamento de e-mail institucional @{domain}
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

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-medium text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Endereço de E-mail */}
          <div>
            <label className="block text-xs font-bold text-[var(--dash-text-secondary)] uppercase tracking-wider mb-1.5">
              Endereço de E-mail
            </label>
            <div className="flex items-center rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] focus-within:border-[var(--primary)] overflow-hidden">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ''))}
                placeholder="ex: pastoral, financeiro"
                required
                className="w-full px-3.5 py-2.5 bg-transparent text-sm text-[var(--dash-text-primary)] outline-hidden font-mono"
              />
              <span className="px-3 text-xs font-bold text-[var(--dash-text-muted)] bg-[var(--dash-surface)] border-l border-[var(--dash-border)] select-none">
                @{domain}
              </span>
            </div>
          </div>

          {/* Nome de Exibição */}
          <div>
            <label className="block text-xs font-bold text-[var(--dash-text-secondary)] uppercase tracking-wider mb-1.5">
              Nome do Responsável / Setor
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="ex: Pastoral do Batismo ou Pe. João"
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] text-sm text-[var(--dash-text-primary)] focus:border-[var(--primary)] outline-hidden"
            />
          </div>

          {/* Cota de Armazenamento e Provedor */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--dash-text-secondary)] uppercase tracking-wider mb-1.5">
                Cota de Espaço
              </label>
              <select
                value={storageMb}
                onChange={(e) => setStorageMb(e.target.value)}
                className="dash-select w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] text-sm text-[var(--dash-text-primary)] focus:border-[var(--primary)] outline-hidden cursor-pointer"
              >
                <option value="5120">5 GB (Padrão)</option>
                <option value="10240">10 GB (Recomendado)</option>
                <option value="25600">25 GB (Ilimitado/Pároco)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--dash-text-secondary)] uppercase tracking-wider mb-1.5">
                Provedor de Infraestrutura
              </label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value as any)}
                className="dash-select w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] text-sm text-[var(--dash-text-primary)] focus:border-[var(--primary)] outline-hidden cursor-pointer"
              >
                <option value="zoho">Zoho Workplace (Nuvem)</option>
                <option value="locaweb_legacy">Locaweb (Legado)</option>
              </select>
            </div>
          </div>

          {/* Gerador de Senha Inicial */}
          <div className="p-3.5 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[var(--dash-text-secondary)] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" /> Senha Inicial de Acesso
              </span>
              <button
                type="button"
                onClick={generatePassword}
                className="text-xs font-bold text-[var(--primary)] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" /> Gerar Segura
              </button>
            </div>
            {initialPassword ? (
              <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--dash-surface)] border border-[var(--dash-border)]">
                <span className="font-mono text-sm font-bold text-[var(--dash-text-primary)] tracking-wider">
                  {initialPassword}
                </span>
                <button
                  type="button"
                  onClick={copyPassword}
                  className="p-1 rounded-md text-xs font-bold hover:bg-[var(--dash-surface-hover)] text-[var(--dash-text-secondary)] flex items-center gap-1 cursor-pointer"
                >
                  {copiedPassword ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedPassword ? 'Copiada!' : 'Copiar'}
                </button>
              </div>
            ) : (
              <p className="text-xs text-[var(--dash-text-muted)]">
                Clique em "Gerar Segura" para criar a senha inicial antes de entregar ao funcionário.
              </p>
            )}
          </div>

          {/* Botões do Rodapé */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--dash-border)]">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-[var(--dash-text-secondary)] hover:bg-[var(--dash-surface-hover)] border border-[var(--dash-border)] transition-colors cursor-pointer min-h-[44px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--primary)] text-white hover:opacity-90 transition-all shadow-xs cursor-pointer min-h-[44px]"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Provisionando...' : 'Criar Caixa Postal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
