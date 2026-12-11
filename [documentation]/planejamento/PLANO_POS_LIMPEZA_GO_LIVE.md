# 📋 Plano de Ação — Rumo ao Go-Live (`ecclesiam-app`)

**Data de Consolidação:** 10/12/2026  
**Contexto:** Plano consolidado após aplicação das migrações RLS no banco vivo (`rlcaapydcozsshafyvxx`), QA mobile (`375x812`), limpeza pré-produção dos fluxos de teste e análise de segurança (*Reels Security Checklist* + *Supabase Advisors*).

---

## 1. Segurança & Borda (Pré-Lançamento)

- [ ] **Ativar *Leaked Password Protection* no Supabase Auth** *(~2 a 5 min)*
  * **Objetivo:** Eliminar o aviso `auth_leaked_password_protection` do *Security Advisor*, bloqueando senhas vazadas conhecidas em contas administrativas.
  * **Onde atuar:** Painel Supabase (`rlcaapydcozsshafyvxx`) → *Authentication* → *Password Security*.
- [ ] **Ativar Escudo Cloudflare (DNS + WAF + SSL Full Strict)** *(~15 a 20 min)*
  * **Objetivo:** Proteger a borda contra picos e abuso antes das Serverless Functions da Vercel, complementando o *rate limiting* por IP da aplicação.
  * **Onde atuar:** Painel Cloudflare + checklist em [`GUIA_APONTAMENTO_DNS_CLOUDFLARE_TASK12.md`](file:///c:/Users/Start/ecclesiam-app/%5Bdocumentation%5D/planejamento/GUIA_APONTAMENTO_DNS_CLOUDFLARE_TASK12.md).
- [ ] **Upgrade para Stack Comercial (na abertura SaaS / tráfego oficial)** *(~10 min)*
  * **Objetivo:** Ativar **Supabase Pro** (sem pausa automática + Backups/PITR) e **Vercel Pro** (licença comercial + timeout ampliado), conforme [`IMPLEMENTACOES_PENDENTES.md`](file:///c:/Users/Start/ecclesiam-app/%5Bdocumentation%5D/planejamento/IMPLEMENTACOES_PENDENTES.md#L131-L138).
  * **Onde atuar:** Painéis Supabase e Vercel (`prj_Bd5SkrB5C4hpTOtSqSnAxK21SjyZ`).

---

## 2. Conteúdo Oficial & Pastoral (Pós-Limpeza do Banco)

- [ ] **Publicar Mensagens Oficiais & Curadoria de Avisos/Galerias** *(~15 a 20 min)*
  * **Objetivo:** Publicar as mensagens oficiais de Dom Lauro e Pe. Irineu (as *seeds* foram desativadas na limpeza) e revisar os registros de `announcements` (`6`) e `galleries` (`4`).
  * **Onde atuar:** `/admin/mensagens`, `/admin/conteudo` e `/admin/galerias`.
- [ ] **Coleta Dirigida (`TASK-61`) & Campanha PWA de Bancada (`TASK-62`)** *(~30 a 45 min)*
  * **Objetivo:** Conferência final com a secretária paroquial e impressão dos materiais/QR Codes em `/instalar/imprimir` (janela de 15/12 a 23/12/2026).
  * **Onde atuar:** `/admin` e `/instalar/imprimir` ([`PLANO_DE_ACAO_DETALHADO.md`](file:///c:/Users/Start/ecclesiam-app/%5Bdocumentation%5D/planejamento/PLANO_DE_ACAO_DETALHADO.md#L173-L174)).

---

## 3. Polimento & Pós-Produção

- [x] **Ajustar quebra de linha do link do YouTube no Hero Mobile (`375px`)** *(Concluído em 10/12/2026)*
  * **Arquivo:** [`HomeHeroSection.tsx`](file:///c:/Users/Start/ecclesiam-app/components/home/HomeHeroSection.tsx#L118-L139) — empilhamento limpo no mobile com alvo de toque `min-h-[44px]` e separador `•` visível apenas em `sm:`+.
- [ ] **Simulador Litúrgico (`TASK-84`)** — *Adiada para pós-produção, conforme decisão do desenvolvedor em 10/12/2026.*
