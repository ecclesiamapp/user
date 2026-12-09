# Mapa das Chaves e Variáveis de Ambiente — Ecclesiam App

> **Regra de Ouro:** Chave no front-end (`NEXT_PUBLIC_*`) é **chave pública**. Qualquer segredo com poder de escrita administrativa, envio de e-mail, IA ou DNS **jamais** pode usar o prefixo `NEXT_PUBLIC_` nem ser importado em Client Components (`'use client'`).

---

## 1. Chaves Públicas (Podem ir para o Bundle do Navegador)

| Variável | Uso | Onde é Lida |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | URL canônica do portal (`sitemap.ts`, `robots.ts`, `layout.tsx`, `magic-link`) | Server & Metadata |
| `NEXT_PUBLIC_SUPABASE_URL` | URL pública do projeto Supabase | Client & Server (`lib/brand.ts`, `lib/movements.ts`, `app/api/healthz`, `lib/security/serverAuth.ts`, `components/admin/brand/BrandLogoUploader.tsx`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anônima pública do Supabase (protegida por RLS no banco) | Client & Server |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Alternativa pública à Anon Key no `serverAuth.ts` | Server (`lib/security/serverAuth.ts`) |

---

## 2. Chaves Secretas (Estritamente Servidor — `.env.local` / Vercel Secrets)

| Variável | Uso | Onde é Lida | Risco se Vazada |
| :--- | :--- | :--- | :--- |
| `SUPABASE_SERVICE_ROLE_KEY` | Bypass de RLS para operações administrativas e ponte de migração de contas | `utils/supabase/admin.ts`, `app/api/auth/login/route.ts` | **Crítico** (acesso total ao banco) |
| `RESEND_API_KEY` | Envio transacional de e-mails paroquiais | `utils/resend.ts` | **Alto** (envio de spam/phishing em nome do domínio) |
| `GEMINI_API_KEY` / `GOOGLE_AI_API_KEY` / `GOOGLE_API_KEY` | Chamadas ao Gemini (Assistente IA, embeddings RAG, extração de marca) | `app/api/admin/ai-assistant/route.ts`, `lib/ai/gemini.ts`, `lib/ai/embeddings.ts`, `lib/ai/brand-extractor.ts` | **Alto** (consumo indevido de cota/faturamento) |
| `CLOUDFLARE_API_TOKEN` | Provisionamento de registros DNS/e-mail na Cloudflare | `lib/dns/cloudflareEmailProvisioner.ts` | **Crítico** (alteração de DNS do domínio) |
| `CLOUDFLARE_ZONE_ID` | Identificador da zona DNS na Cloudflare | `lib/dns/cloudflareEmailProvisioner.ts` | **Médio** |
| `INTERNAL_NOTIFICATION_SECRET` | Autenticação de chamadas internas para `/api/notifications` | `app/api/notifications/route.ts` | **Médio** (disparo indevido de notificações) |
| `STAGING_GATE_PASSWORD` | Senha do portão de acesso piloto (`/api/pilot-access`) | `app/api/pilot-access/route.ts` | **Médio** (acesso a ambiente de homologação) |

---

## 3. Flags e Configurações Operacionais

| Variável | Uso | Onde é Lida |
| :--- | :--- | :--- |
| `NODE_ENV` | Diferenciação `development` vs `production` (cookies `secure`, logs, guardas de dev) | `lib/security/pilotGate.ts`, `lib/ai/*`, `components/admin/*` |
| `AI_ASSISTANT_ENABLED` | Liga/desliga o Assistente IA sem redeploy de código | `lib/ai/aiQuotaGuard.ts` |
| `AI_DAILY_QUOTA_LIMIT` | Limite numérico de requisições diárias do Assistente IA | `lib/ai/aiQuotaGuard.ts` |

---

## 4. Protocolo de Segurança & Rotação

1. **Nunca** commitar `.env.local` ou `.env` no Git.
2. Em produção (Vercel), manter todas as chaves da Seção 2 marcadas como **Sensitive / Server-only** para os ambientes `Production` e `Preview`.
3. Se houver suspeita de exposição de qualquer chave da Seção 2:
   - Revogar imediatamente no painel do provedor (Supabase, Resend, Google AI Studio, Cloudflare).
   - Atualizar na Vercel (`vercel env`) e disparar redeploy.
   - Registrar o evento conforme o fluxo em `.lgpd/incidents/`.
