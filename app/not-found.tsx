import Link from "next/link";
import { Home, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-12 bg-[var(--dash-bg)]">
      <div className="w-full max-w-md rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] p-6 sm:p-8 text-center shadow-sm space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--dash-surface-secondary)] text-[var(--dash-text-secondary)]">
          <SearchX className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-[var(--dash-text-secondary)]">
            Erro 404
          </p>
          <h1 className="text-2xl font-bold text-[var(--dash-text-primary)]">
            Página não encontrada
          </h1>
          <p className="text-sm sm:text-base text-[var(--dash-text-secondary)] leading-relaxed">
            O endereço acessado pode ter sido alterado ou não está mais disponível no portal paroquial.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--brand-primary,#8B1E22)] text-[var(--brand-on-primary,#FAF7F2)] font-semibold text-sm transition-opacity hover:opacity-90"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Voltar para o início
          </Link>
          <Link
            href="/agenda-liturgica"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)] font-semibold text-sm transition-colors hover:opacity-85"
          >
            Agenda Litúrgica
          </Link>
        </div>
      </div>
    </main>
  );
}
