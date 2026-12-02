import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Scale, Copyright, ShieldCheck, Mail, FileWarning } from 'lucide-react';
import { CathedralFooter } from '@/components/home/CathedralFooter';

export const metadata: Metadata = {
  title: 'Termos de Uso & Direitos Autorais • Catedral do Sagrado Coração de Jesus',
  description:
    'Termos de uso do portal paroquial, regras de utilização dos serviços digitais e canal oficial de denúncia de direitos autorais e uso de imagem.',
};

export default function TermsOfUsePage() {
  return (
    <div className="min-h-screen bg-[var(--dash-bg)] text-[var(--dash-text-primary)] flex flex-col justify-between">
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[var(--dash-surface)]/80 border-b border-[var(--dash-border)] px-4 sm:px-8 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--dash-text-secondary)] hover:text-[var(--dash-text-primary)] transition-colors py-1.5 px-3 rounded-xl min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Portal</span>
          </Link>

          <Link
            href="/privacidade"
            className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[var(--dash-surface-secondary)] text-[var(--dash-text-secondary)] border border-[var(--dash-border)] hover:border-[var(--primary)] transition-colors"
          >
            Política de Privacidade (LGPD)
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 flex-1 w-full space-y-8">
        <section className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#8B1E22]/15 text-[#8B1E22] border border-[#8B1E22]/30">
            <Scale className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-serif">
            Termos de Uso &amp; Direitos Autorais
          </h1>
          <p className="text-sm sm:text-base text-[var(--dash-text-secondary)] max-w-2xl mx-auto leading-relaxed">
            Regras de utilização do portal digital da Paróquia Sagrado Coração de Jesus — Catedral de Colatina e canal oficial de propriedade intelectual.
          </p>
        </section>

        <div className="space-y-6">
          <article className="p-6 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] space-y-3">
            <div className="flex items-center gap-3 font-semibold text-base sm:text-lg">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2>1. Finalidade do Portal Paroquial</h2>
            </div>
            <p className="text-sm text-[var(--dash-text-secondary)] leading-relaxed">
              Este portal destina-se exclusivamente ao atendimento pastoral, divulgação de horários de Santa Missa, intenções litúrgicas, pré-inscrições sacramentais, certidões e informações das Comunidades Eclesiais de Base (CEBs). Não há cobrança de assinaturas nem comercialização de produtos neste ambiente.
            </p>
          </article>

          <article className="p-6 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] space-y-3">
            <div className="flex items-center gap-3 font-semibold text-base sm:text-lg">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                <Copyright className="w-5 h-5" />
              </div>
              <h2>2. Direitos Autorais e Conteúdo Litúrgico (Lei nº 9.610/1998)</h2>
            </div>
            <p className="text-sm text-[var(--dash-text-secondary)] leading-relaxed">
              Textos litúrgicos, fotografias das celebrações, transmissões ao vivo, folhetos dominicais e identidade visual pertencem à Paróquia ou a seus respectivos autores e licenciadores. A reprodução comercial sem autorização prévia é vedada.
            </p>
          </article>

          <article className="p-6 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] space-y-4">
            <div className="flex items-center gap-3 font-semibold text-base sm:text-lg">
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500">
                <FileWarning className="w-5 h-5" />
              </div>
              <h2>3. Canal de Denúncia &amp; Remoção de Conteúdo (Notice &amp; Takedown)</h2>
            </div>
            <p className="text-sm text-[var(--dash-text-secondary)] leading-relaxed">
              Caso identifique qualquer fotografia, vídeo, texto ou material publicado neste portal que viole direitos autorais, direito de imagem ou privacidade (especialmente envolvendo crianças e adolescentes nos termos do ECA Digital — Lei nº 15.211/2025), envie notificação ao nosso canal oficial informando a URL do conteúdo e a comprovação da titularidade ou representação legal.
            </p>
            <div className="p-4 rounded-xl bg-[#8B1E22]/10 border border-[#8B1E22]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-[var(--dash-text-secondary)]">
                <strong className="text-[var(--dash-text-primary)] block text-sm mb-0.5">
                  Atendimento para Remoção &amp; Propriedade Intelectual
                </strong>
                Análise e retirada preventiva em até 48 horas úteis após a notificação válida.
              </div>
              <a
                href="mailto:privacidade@catedraldecolatina.org.br?subject=Den%C3%BAncia%20de%20Direitos%20Autorais%20ou%20Uso%20de%20Imagem"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#8B1E22] hover:bg-[#6E161A] text-white text-xs font-bold transition-colors shrink-0 min-h-[44px]"
              >
                <Mail className="w-4 h-4" />
                <span>Notificar Remoção</span>
              </a>
            </div>
          </article>
        </div>
      </main>

      <CathedralFooter />
    </div>
  );
}
