import React from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';

interface SacramentLgpdConsentBoxProps {
  lgpdAccepted: boolean;
  onLgpdChange: (checked: boolean) => void;
  requiresParentalConsent: boolean;
  parentalConsentAccepted: boolean;
  onParentalConsentChange: (checked: boolean) => void;
  candidateAge: number | null;
}

/**
 * Bloco de consentimento LGPD e ECA Digital (Lei 15.211/2025 / Art. 14 LGPD).
 * Exibe declaração parental destacada quando o inscrito é menor de 18 anos ou no Batismo infantil.
 */
export function SacramentLgpdConsentBox({
  lgpdAccepted,
  onLgpdChange,
  requiresParentalConsent,
  parentalConsentAccepted,
  onParentalConsentChange,
  candidateAge,
}: SacramentLgpdConsentBoxProps) {
  return (
    <div className="space-y-3">
      {requiresParentalConsent && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>
              Proteção ao Menor • ECA Digital (Lei nº 15.211/2025) & LGPD Art. 14
              {candidateAge !== null ? ` (${candidateAge} anos)` : ''}
            </span>
          </div>
          <div className="flex items-start gap-3">
            <input
              id="eca_parental_consent"
              type="checkbox"
              checked={parentalConsentAccepted}
              onChange={(e) => onParentalConsentChange(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-amber-500/50 text-[var(--primary)] focus:ring-[var(--primary)] cursor-pointer shrink-0"
              required
            />
            <label
              htmlFor="eca_parental_consent"
              className="text-xs text-[var(--dash-text-primary)] leading-relaxed cursor-pointer font-medium"
            >
              Declaro, sob as penas da lei, ser pai, mãe ou responsável legal pela criança/adolescente acima inscrito(a), e consinto expressamente com o tratamento dos dados estritamente para fins de catequese e preparação aos sacramentos da Igreja Católica, sem qualquer perfilamento comercial, ciente da{' '}
              <Link href="/privacidade" className="underline font-bold text-[var(--primary)]">
                Política de Privacidade
              </Link>
              .
            </label>
          </div>
        </div>
      )}

      <div className="p-3.5 rounded-2xl bg-[var(--dash-surface-secondary)] border border-[var(--dash-border)] flex items-start gap-3">
        <input
          id="lgpd_sacrament_consent"
          type="checkbox"
          checked={lgpdAccepted}
          onChange={(e) => onLgpdChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[var(--dash-border)] text-[var(--primary)] focus:ring-[var(--primary)] cursor-pointer shrink-0"
          required
        />
        <label
          htmlFor="lgpd_sacrament_consent"
          className="text-xs text-[var(--dash-text-secondary)] leading-relaxed cursor-pointer"
        >
          Concordo com o tratamento dos dados pessoais e canônicos informados para fins exclusivos da inscrição sacramental e registro nos livros paroquiais, conforme a LGPD (Lei 13.709/2018) e os{' '}
          <Link href="/termos" className="underline text-[var(--dash-text-primary)]">
            Termos de Uso
          </Link>
          .
        </label>
      </div>
    </div>
  );
}
