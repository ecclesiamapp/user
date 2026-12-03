# 🔍 Plano de Auditoria Visual Minucioso — Ecclesiam App (Catedral de Colatina)

> **Data de Elaboração:** 02/12/2026  
> **Marco Alvo:** Solenidade do Natal 2026 (`25/12/2026`)  
> **Ambiente Inicial:** `http://localhost:3000` (Servidor Local)  
> **Modo de Execução:** Híbrido (**Subagente Browser / Chrome DevTools** + **Homologação Humana do Dev**)  
> **Referências SSOT:** [`IMPLEMENTACOES_PENDENTES.md`](file:///c:/Users/Start/ecclesiam-app/%5Bdocumentation%5D/planejamento/IMPLEMENTACOES_PENDENTES.md) · [`PLANO_DE_ACAO_DETALHADO.md`](file:///c:/Users/Start/ecclesiam-app/%5Bdocumentation%5D/planejamento/PLANO_DE_ACAO_DETALHADO.md)

---

## 🎯 1. Matriz de Rigor Obrigatória (Aplicada a Todas as Ondas)

Cada rota auditada será inspecionada sob **7 dimensões de qualidade**:

1. **Responsividade & Mobile-First (`375px` e `1280px`):**
   - Zero rolagem horizontal acidental (`scrollWidth <= clientWidth`).
   - Alvos de toque (*touch targets*) com altura/largura mínima confortável (`>= 44px`).
   - Legibilidade mínima (`>= 14px` corpo, `>= 12px` legendas) para fiéis idosos.
2. **Dark Mode & Light Mode + Escala Tipográfica (`A- / A / A+`):**
   - Contraste adequado em ambos os temas (ausência de `bg-white`/`bg-black`/`text-black` vazados).
   - Persistência da escala `A- / A / A+` sem quebra de cards, menus ou botões.
3. **Resiliência de Formulários & Rede (`Slow 3G` — `TASK-56`):**
   - Persistência de rascunho em `sessionStorage` após `F5` (expiração/isolamento ao fechar aba).
   - Obrigatoriedade de reaceite manual de consentimento LGPD / ECA Digital.
   - Proteção contra envio duplo (`idempotency_key`) em rede lenta e mensagens de erro amigáveis (`friendlyError`).
4. **Saúde Técnica em Tempo de Execução:**
   - Zero erros no `Console` do navegador, zero falhas `500`/`404` de rede e imagens WebP carregando sem `naturalWidth === 0`.
5. **Auditoria de Povoação (Real vs. Placeholder — Fase 12):**
   - Mapear quais conteúdos já estão povoados (`TASK-59` e `TASK-60`) e listar exatamente o que ainda depende da coleta paroquial (`TASK-61`: fachadas das 11 CEBs externas + Grupo Santa Rita, fotos de ECC/EAC/EJC, chave PIX oficial, WhatsApp de balcão e horários de confissão).
6. **Conformidade White-Label & Canônica:**
   - Portal público 100% livre da marca "Ecclesiam".
   - Terminologia canônica estrita: **"Catedral"**, **"Comunidade / CEB"**, **"Santa Missa"**, **"Púlpito"** (proibido "culto", "Intenções no Altar", e cards financeiros de arrecadação de dízimo).
7. **Estética & Acabamento:**
   - Cantos arredondados (`rounded-2xl` / `rounded-xl`), *glassmorphism* e alinhamento visual.

---

## 🌊 2. Estrutura de Execução em 3 Ondas

### 🟢 ONDA 1 — Portal Público do Fiel & 6 Fluxos Pendentes (`TASK-56`)
**Pré-requisito:** Nenhum bloqueio de login (execução imediata em `http://localhost:3000`).  
**⏱️ Tempo Estimado Total da Onda 1:** **~60 a 75 minutos** (dividida em 3 lotes para não sobrecarregar a revisão).

#### Lote 1A — Vitrine Principal, Liturgia & Memória (~20 a 25 min)
| Rota | Foco da Inspeção |
| :--- | :--- |
| `/` | Banner Natal 2026 (`natal-2026`), Hero, cards de acesso rápido, faixas litúrgicas, footer (termos/privacidade), White-Label e escala `A-/A/A+`. |
| `/agenda-liturgica` e `/horarios` | 25 horários em `mass_schedules` (`TASK-59`), filtros, skeleton (`loading.tsx`) e leitura em `375px`. |
| `/historia` | Sucessão apostólica (`In Memoriam`), marcos históricos e acervo fotográfico de Cláudio Costa (`TASK-60`). |
| `/programacao` e `/programacao/[slug]` | Programação especial de Natal (`natal-2026`), blocos litúrgicos e responsividade. |
| `/noticias`, `/noticias/[slug]`, `/mensagens`, `/mensagens/[slug]` | Listagens, páginas internas, contraste em Light/Dark Mode e imagens WebP. |

#### Lote 1B — Comunidades (CEBs), Movimentos & Dízimo (~20 a 25 min)
| Rota | Foco da Inspeção |
| :--- | :--- |
| `/comunidades` e `/comunidades/[slug]` | Mini-sites das CEBs, identificação visual de fachadas existentes vs. pendentes (`TASK-61`), links GPS Maps/Waze e modais Bento. |
| `/movimentos` e `/movimentos/[slug]` | **[Fluxo Pendente `TASK-56`]** Testar `MovementRegistrationModal`: rascunho em `sessionStorage`, `F5` sem pular etapa 1 de termos LGPD/ECA Digital. |
| `/dizimo` | Conteúdo pastoral/bíblico, transparência de obras, ausência de cards de arrecadação financeira (regra THEOS) e chave PIX. |
| `/privacidade`, `/termos`, `/todos`, `/instalar` | Conformidade ECA Digital, contraste Light Mode (commit `9be944f`) e instruções de instalação PWA. |

#### Lote 1C — Secretaria On-line & Fluxos Críticos (`TASK-56`) (~20 a 25 min)
| Rota | Foco da Inspeção |
| :--- | :--- |
| `/secretaria` | Hub de acesso aos serviços da secretaria em `375px` e `1280px`. |
| `/secretaria/agendamentos` | **[Fluxo Pendente `TASK-56`]** Preenchimento parcial + `F5` (`sessionStorage`), isolamento ao fechar aba, envio duplo em *Slow 3G* (`idempotency_key`) e layout `375px`. |
| `/secretaria/certidoes` | **[Fluxo Pendente `TASK-56`]** Rascunho em `sessionStorage`, reaceite manual do checkbox LGPD e layout `375px`. |
| `/secretaria/sacramentos` | **[Fluxo Pendente `TASK-56`]** Alternância entre sacramentos, rascunho em `sessionStorage`, ECA Digital e mensagens de erro amigáveis. |
| `/secretaria/intencoes` | **[Fluxo Pendente `TASK-56`]** Envio em lote com `idempotency_key` (`/api/secretaria/intentions`), opção de *Sigilo no Púlpito* e simulação de rede instável. |
| `/meu-espaco` | Fluxo de consulta do paroquiano, estados vazios e legibilidade mobile. |

---

### 🟡 ONDA 2 — Autenticação, Segurança & Painel Administrativo (`/admin/*`)
**Dependência Operacional:** Requer configuração prévia de `SUPABASE_SERVICE_ROLE_KEY` (`.env.local` + Vercel) e execução das 3 migrations de RLS no Supabase SQL Editor (conforme `IMPLEMENTACOES_PENDENTES.md` — ~5 a 10 min) para validar o login real em `auth.users` e o redirecionamento server-side em `proxy.ts`.  
**⏱️ Tempo Estimado Total da Onda 2:** **~50 a 65 minutos**.

#### Lote 2A — Portões de Acesso & Upload (`TASK-53`, `TASK-54`, `TASK-56`) (~15 a 20 min)
| Rota | Foco da Inspeção |
| :--- | :--- |
| `/login` e `/acesso-piloto` | **[Fluxo Pendente `TASK-53`/`56`]** Redirecionamento server-side (`proxy.ts`) para usuários não autenticados ao tentar `/admin`, login real em `auth.users` e mensagens de erro amigáveis. |
| `/admin` | Dashboard principal (verificar ausência de cards financeiros de dízimo; exibição exclusiva de métricas pastorais) e `AdminSidebar` em `375px` e `1280px`. |

#### Lote 2B — Gestão de Conteúdo, Liturgia & Comunidades (~20 a 25 min)
| Rota | Foco da Inspeção |
| :--- | :--- |
| `/admin/secretaria` | Gestão de agendamentos multissacerdotais, intenções, sacramentos e certidões. |
| `/admin/comunidades`, `/admin/horarios`, `/admin/programacao` | CRUD das CEBs, grade de 25 horários e construtor de festas (`natal-2026`). |
| `/admin/folhetos`, `/admin/galerias`, `/admin/historia`, `/admin/mensagens`, `/admin/movimentos`, `/admin/conteudo` | Upload no Storage (`TASK-54` — erros amigáveis em falha/limite), galerias Cláudio Costa e edição de textos. |

#### Lote 2C — Marca, IA, Usuários, E-mails & Configurações (~15 a 20 min)
| Rota | Foco da Inspeção |
| :--- | :--- |
| `/admin/aparencia`, `/admin/marca`, `/admin/dizimo` | Hub de marca, paleta catedral e botão "Lançar no Theòs" (sem captação contábil interna). |
| `/admin/assistente-ia` | Chat do assistente IA e feedback visual de cota diária / interruptor `AI_ASSISTANT_ENABLED`. |
| `/admin/usuarios`, `/admin/emails`, `/admin/configuracoes`, `/admin/superadmin` | RBAC multi-tenant, solicitações pendentes, painel de caixas postais e selects com `.dash-select`. |

---

### 🔵 ONDA 3 — Materiais de Impressão, Púlpito A4 & Campanha de Bancada (`TASK-62`)
**⏱️ Tempo Estimado Total da Onda 3:** **~25 a 35 minutos**.

| Rota / Artefato | Foco da Inspeção |
| :--- | :--- |
| `/instalar/imprimir` | Layout de impressão (`@media print` / visualização A4) dos 3 formatos de QR Code (Cartaz A4, Displays de Banco e Cartões de Bolso) e contraste em P&B. |
| `/admin/materiais-impressao` | Gerenciamento e pré-visualização dos materiais de bancada para o Natal 2026. |
| `/admin/marca/imprimir-guia` | Guia de identidade visual para impressão em A4 sem cortes de página. |
| **Folha Litúrgica para o Púlpito (A4)** *(em `/admin/secretaria`)* | Nomenclatura canônica ("Intenções de Missa (Púlpito A4)"), respeito ao "Sigilo no Púlpito" e formatação limpa para leitura no Ambão. |

---

## 📊 3. Resumo de Investimento de Tempo & Próximo Passo

| Onda | Escopo | Tempo Estimado | Status |
| :--- | :--- | :---: | :---: |
| **Onda 1** | Portal Público + 6 Fluxos Pendentes (`TASK-56`) | ~60 a 75 min | 🟢 Pronta para iniciar |
| **Onda 2** | Auth/RLS + Painel Administrativo (`/admin/*`) | ~50 a 65 min | 🟡 Depende de `SUPABASE_SERVICE_ROLE_KEY` + SQL |
| **Onda 3** | Impressão A4, Bancada PWA & Púlpito | ~25 a 35 min | 🟢 Pronta após Onda 1/2 |
| **Total** | **Auditoria Visual Completa** | **~2h15 a 2h55** | — |

> **Próximo Passo Imediato:** Iniciar o **Lote 1A da Onda 1** (`/` até `/noticias`) com o Subagente Browser em `http://localhost:3000` (`⏱️ Tempo Estimado: ~20 a 25 minutos`).
