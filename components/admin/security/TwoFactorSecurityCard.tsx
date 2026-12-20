'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, KeyRound, CheckCircle2, AlertCircle, Loader2, Trash2 } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { Button, Card } from '@/components/ui';
import { useAdminCommunity } from '@/components/admin/context/AdminCommunityContext';

interface TotpFactor {
  id: string;
  friendly_name?: string;
  status: string;
}

export function TwoFactorSecurityCard() {
  const supabase = createClient();
  const { currentUser } = useAdminCommunity();

  const [factors, setFactors] = useState<TotpFactor[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [qrCodeSvg, setQrCodeSvg] = useState<string | null>(null);
  const [secretCode, setSecretCode] = useState<string | null>(null);
  const [pendingFactorId, setPendingFactorId] = useState<string | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const loadFactors = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await supabase.auth.mfa.listFactors();
      const verified = (data?.totp || []).filter((f) => f.status === 'verified');
      setFactors(verified);
    } catch {
      setFactors([]);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadFactors();
  }, [loadFactors]);

  const handleStartEnroll = async () => {
    setFeedback(null);
    setEnrolling(true);
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: `Ecclesiam (${currentUser?.role || 'admin'})`,
      });
      if (error || !data) {
        setFeedback({
          text: error?.message || 'Habilite TOTP MFA no painel do Supabase Auth antes de ativar.',
          type: 'error',
        });
        setEnrolling(false);
        return;
      }
      setPendingFactorId(data.id);
      setQrCodeSvg(data.totp.qr_code);
      setSecretCode(data.totp.secret);
    } catch {
      setFeedback({ text: 'Falha ao iniciar configuração 2FA.', type: 'error' });
      setEnrolling(false);
    }
  };

  const handleConfirmEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingFactorId || verifyCode.replace(/\D/g, '').length !== 6) {
      setFeedback({ text: 'Digite o código de 6 dígitos do aplicativo autenticador.', type: 'error' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: pendingFactorId,
        code: verifyCode.replace(/\D/g, ''),
      });
      if (error) {
        setFeedback({ text: 'Código inválido. Confira o horário do celular e tente novamente.', type: 'error' });
        setSubmitting(false);
        return;
      }
      setPendingFactorId(null);
      setQrCodeSvg(null);
      setSecretCode(null);
      setVerifyCode('');
      setEnrolling(false);
      setFeedback({ text: 'Autenticação em 2 etapas (2FA) ativada com sucesso!', type: 'success' });
      await loadFactors();
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnenroll = async (factorId: string) => {
    setSubmitting(true);
    setFeedback(null);
    try {
      const { error } = await supabase.auth.mfa.unenroll({ factorId });
      if (error) {
        setFeedback({ text: error.message, type: 'error' });
      } else {
        setFeedback({ text: '2FA removido desta conta.', type: 'success' });
        await loadFactors();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isRecommendedRole = currentUser?.role === 'superadmin' || currentUser?.role === 'paroco';

  return (
    <Card className="p-5 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-[var(--dash-text-primary)]">
                Autenticação em Duas Etapas (2FA / TOTP)
              </h3>
              {isRecommendedRole && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                  Recomendado ({currentUser?.role})
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--dash-text-secondary)] mt-0.5">
              Proteja sua conta com Google Authenticator, Authy ou 1Password via Supabase Auth MFA.
            </p>
          </div>
        </div>

        {!loading && factors.length === 0 && !enrolling && (
          <Button
            size="sm"
            onClick={handleStartEnroll}
            className="rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold min-h-[40px] px-4 shrink-0"
          >
            <KeyRound className="w-3.5 h-3.5 mr-1.5" />
            Ativar 2FA Agora
          </Button>
        )}
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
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

      {loading && (
        <div className="flex items-center gap-2 text-xs text-[var(--dash-text-muted)]">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Verificando fatores 2FA...</span>
        </div>
      )}

      {!loading && factors.length > 0 && (
        <div className="space-y-2">
          {factors.map((f) => (
            <div
              key={f.id}
              className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/25 flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>2FA Ativo: {f.friendly_name || 'Autenticador TOTP'}</span>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleUnenroll(f.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 font-bold cursor-pointer min-h-[34px]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remover</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {enrolling && qrCodeSvg && (
        <form
          onSubmit={handleConfirmEnroll}
          className="p-4 rounded-xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] flex flex-col sm:flex-row items-center gap-5"
        >
          {qrCodeSvg.trim().startsWith('data:image/') ? (
            <img
              src={qrCodeSvg}
              alt="QR Code 2FA"
              className="w-36 h-36 bg-[#FFFFFF] p-2 rounded-xl border border-[var(--dash-border)] shrink-0 object-contain"
            />
          ) : (
            <div
              className="w-36 h-36 bg-[#FFFFFF] p-2 rounded-xl border border-[var(--dash-border)] shrink-0"
              dangerouslySetInnerHTML={{
                __html: qrCodeSvg.trim().startsWith('<svg')
                  ? qrCodeSvg.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '').replace(/\son\w+\s*=/gi, ' data-blocked=')
                  : '',
              }}
            />
          )}
          <div className="space-y-3 flex-1 w-full">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[var(--dash-text-primary)]">
                1. Escaneie o QR Code no seu aplicativo autenticador
              </p>
              {secretCode && (
                <p className="text-xs text-[var(--dash-text-muted)] font-mono break-all">
                  Chave manual: {secretCode}
                </p>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                placeholder="Código de 6 dígitos"
                className="rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] px-3.5 py-2 text-xs font-mono font-bold text-[var(--dash-text-primary)] min-h-[42px] w-full sm:w-44"
              />
              <Button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold min-h-[42px] px-4"
              >
                {submitting ? 'Validando...' : 'Confirmar e Ativar'}
              </Button>
              <button
                type="button"
                onClick={() => {
                  setEnrolling(false);
                  setQrCodeSvg(null);
                  setPendingFactorId(null);
                }}
                className="px-3 py-2 rounded-xl border border-[var(--dash-border)] text-xs font-bold text-[var(--dash-text-secondary)] cursor-pointer min-h-[42px]"
              >
                Cancelar
              </button>
            </div>
          </div>
        </form>
      )}
    </Card>
  );
}
