"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (error?.digest) {
      console.error("[portal-error]", error.digest);
    }
  }, [error]);

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-12 bg-[var(--dash-bg)]">
      <div className="w-full max-w-md rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-surface)] p-6 sm:p-8 text-center shadow-sm space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--dash-surface-secondary)] text-[var(--brand-primary,#8B1E22)]">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-[var(--dash-text-primary)]">
            Algo não saiu como esperado
          </h1>
          <p className="text-sm sm:text-base text-[var(--dash-text-secondary)] leading-relaxed">
            Ocorreu uma instabilidade momentânea ao carregar esta página. Tente novamente ou volte para o início.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--brand-primary,#8B1E22)] text-[var(--brand-on-primary,#FAF7F2)] font-semibold text-sm transition-opacity hover:opacity-90 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Tentar novamente
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)] font-semibold text-sm transition-colors hover:opacity-85"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Página inicial
          </Link>
        </div>
      </div>
    </main>
  );
}
