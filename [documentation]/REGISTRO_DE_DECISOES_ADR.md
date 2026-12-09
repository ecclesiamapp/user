# Registro de Decisões Arquiteturais (ADR) — Ecclesiam App

> **Objetivo:** Consolidar em um único lugar as decisões técnicas, de produto, jurídicas e litúrgicas já fechadas, evitando que futuras sessões de desenvolvimento ou agentes de IA desfaçam escolhas estruturais do projeto.

---

## ADR-001: Stack Principal (Next.js 16 + React 19 + Tailwind v4 + Supabase)
- **Decisão:** Aplicação full-stack em Next.js (`16.4.6`) com App Router, React `19.2.8`, Tailwind CSS v4, TypeScript e Supabase (`@supabase/ssr` + `@supabase/supabase-js`).
- **Por quê:** Unifica SSR/SSG rápido para dispositivos móveis modestos, rotas de API serverless na Vercel e banco PostgreSQL com RLS nativo para isolamento multi-tenant (`parish_id`).

## ADR-002: Arquitetura White-Label (Invisibilidade da Marca Ecclesiam no Portal Público)
- **Decisão:** O portal público (`/` e sub-rotas do fiel) exibe exclusivamente nome, brasão, logotipo e paleta da paróquia/catedral configurada. A marca "Ecclesiam" fica restrita à infraestrutura administrativa.
- **Por quê:** Identidade pastoral autêntica para cada paróquia cliente no modelo SaaS.

## ADR-003: Delimitação de Escopo com o THEOS (Proibição de Controle Contábil do Dízimo)
- **Decisão:** O Ecclesiam App **não** faz captação financeira direta, numeração de dizimistas, carnês ou dashboards de valores arrecadados. Todo controle contábil pertence ao ERP **THEOS**. O app atua estritamente no âmbito pastoral, catequético, transparência visual de obras e divulgação da chave PIX oficial.
- **Por quê:** Evita bitributação/risco contábil, duplicidade com o ERP oficial da Diocese e escopo financeiro indevido.

## ADR-004: Precisão Litúrgica e Terminologia Canônica Católica
- **Decisão:**
  - Proibido o termo "culto" (usar **"Santa Missa"** ou **"Celebração da Palavra"**).
  - Proibido associar folhas/avisos ao **Altar** (usar **"Púlpito"** / **"Intenções de Missa (Púlpito A4)"** / **"Sigilo no Púlpito"**).
  - Padronizar `{Comunidade}` → **"Comunidade"** / **"CEBs"** e `{Matriz}` → **"Catedral"** na UI e documentação (preservando marcos históricos e identificadores técnicos de código), validado via `canonical_terminology_auditor`.
- **Por quê:** Fidelidade litúrgica e pastoral exigida pela Paróquia Piloto (Catedral de Colatina).

## ADR-005: Mobile-First Extremo & Hiper-Desempenho
- **Decisão:** Toda interface pública é projetada primeiro para telas `360px–414px`, com alvos de toque mínimos de `44px`, tipografia legível (`>= 14px` corpo), compressão de imagens e carregamento preguiçoso (`loading="lazy"`).
- **Por quê:** Mais de 85% dos fiéis acessam via smartphone, incluindo aparelhos antigos e conexões 3G/4G.

## ADR-006: Segurança, Edge & E-mail Transacional (Cloudflare + Resend + RLS)
- **Decisão:** DNS e proteção de borda via Cloudflare (SSL Full Strict + Proxy), e-mails transacionais via Resend (`utils/resend.ts`), isolamento de dados por paróquia via RLS no Supabase e documentação de compliance LGPD mantida em `.lgpd/`.
- **Por quê:** Proteção contra ataques, entregabilidade de e-mail paroquial e conformidade com a Lei 13.709/2018.

## ADR-007: Governança de Código Anti-Monolito & Dark/Light Mode
- **Decisão:** Componentes acima de `350–500` linhas devem ser fatiados; é proibido usar cores estáticas (`bg-white`, `bg-black`) em estrutura no lugar de tokens CSS (`--dash-surface`, etc.), com verificação automática via `audit_ux_ui.js`.
- **Por quê:** Manutenibilidade contínua e consistência visual entre temas claro e escuro.
