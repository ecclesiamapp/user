"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (error?.digest) {
      console.error("[global-error]", error.digest);
    }
  }, [error]);

  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          backgroundColor: "#121212",
          color: "#F5F2EB",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "420px",
            borderRadius: "16px",
            border: "1px solid rgba(255,255,255,0.12)",
            backgroundColor: "#1C1C1E",
            padding: "28px",
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: "20px", fontWeight: 700, margin: "0 0 10px" }}>
            Serviço temporariamente indisponível
          </h1>
          <p
            style={{
              fontSize: "14px",
              lineHeight: 1.5,
              color: "rgba(245,242,235,0.78)",
              margin: "0 0 20px",
            }}
          >
            Ocorreu um erro inesperado ao abrir o portal. Clique abaixo para recarregar.
          </p>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                minHeight: "44px",
                padding: "10px 18px",
                borderRadius: "12px",
                border: "none",
                backgroundColor: "#8B1E22",
                color: "#FAF7F2",
                fontWeight: 600,
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              Recarregar página
            </button>
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "44px",
                padding: "10px 18px",
                borderRadius: "12px",
                border: "1px solid rgba(255,255,255,0.16)",
                color: "#F5F2EB",
                textDecoration: "none",
                fontWeight: 600,
                fontSize: "14px",
              }}
            >
              Ir para o início
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
