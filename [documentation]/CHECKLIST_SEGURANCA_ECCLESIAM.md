# 🛡️ Checklist & Arquitetura de Segurança — Ecclesiam App

Documento vivo consolidado após a bateria de auditoria de segurança (Dezembro/2026), equilibrando **blindagem técnica** com **Fricção UX Zero** para paroquianos, idosos e equipe da secretaria.

---

## ✅ Medidas de Segurança Implementadas no Ecclesiam App

### 1. Autenticação, Sessão & Controle de Acesso
- **Supabase Auth (`@supabase/ssr`):** Cookies `HttpOnly`, validação de sessão no servidor (`lib/security/serverAuth.ts`) e bloqueio de rotas `/admin` e `/api/admin/**` no proxy/middleware (`proxy.ts`).
- **Prevenção de Enumeração de Contas (`SEC-006`):** `app/api/auth/magic-link/route.ts` retorna resposta uniforme para e-mails inexistentes ou inativos, delegando expiração de tokens ao Supabase Auth.
- **MFA / 2FA (TOTP 6 dígitos):** `app/api/auth/mfa/verify/route.ts` exige código de 6 dígitos e aplica rate limit distribuído (`8 tentativas / 10 min` por `user.id + ip`).
- **Isolamento Multi-Tenant & Assinatura:** RLS por `parish_id` em todas as tabelas (`supabase/migrations/20270401_audit_rls_tenant_lockdown.sql`) + bloqueio server-side quando `parish.subscription_status === 'suspensa'`.

### 2. Rate Limiting Anti-Força-Bruta & Anti-Bypass
- **Rate Limiter Distribuído Atômico (`lib/security/rateLimit.ts`):** Pipeline atômico `INCR` + `EXPIRE ... NX` no Upstash Redis (sem *race condition*), com fallback em memória.
- **Agrupamento IPv6 `/64`:** `normalizeIpForRateLimit()` agrupa IPv6 pelo prefixo `/64`, impedindo bypass por rotação de sufixo IPv6, mantendo IPv4 intacto.
- **Trava Dupla no Login:** `login:${email}::${ip}` + `login-account:${email}` para não bloquear outros usuários no mesmo Wi-Fi paroquial.

### 3. Proteção contra Injeção, XSS & Vazamentos
- **PostgREST Filter Sanitization (`lib/security/postgrest.ts`):** `sanitizePostgrestFilterToken()` neutraliza vírgulas e operadores reservados antes de cláusulas `.or(...)` em `lib/parishioner-auth.ts`.
- **XSS Hardening:** Escape `\u003c` em `components/comunidades/CommunityJsonLd.tsx` e sanitização/validação no QR Code 2FA em `components/admin/security/TwoFactorSecurityCard.tsx`.
- **Páginas de Erro White-Label:** `app/not-found.tsx`, `app/error.tsx` e `app/global-error.tsx` sem vazamento de *stack trace* ou detalhes internos.
- **Privacidade de Indexação:** `app/robots.ts` bloqueia `/admin/`, `/api/`, `/acesso-piloto/`, `/login` e `/meu-espaco/`.

---

## ⚙️ Conferências Operacionais (Painéis Vercel & Supabase)

- [ ] **Upstash Redis em Produção:** Confirmar `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` nas variáveis de Produção da Vercel.
- [ ] **Alertas 5xx:** Ativar/validar alertas de erro `5xx` na Vercel Observability.
- [ ] **Expiração OTP/Reset:** Conferir no **Supabase Auth → Settings** janela entre `1800s` (30 min) e `3600s` (1h).

---

## 🧩 Skill Reutilizável Criada
Este padrão foi empacotado na skill global **`start-security-shield`** (`C:\Users\Start\.gemini\config\skills\start-security-shield\SKILL.md`) para aplicação em qualquer projeto da Start Agência Digital.
