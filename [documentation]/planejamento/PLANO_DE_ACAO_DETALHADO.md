# 🗺️ Plano de Ação Detalhado — Ecclesiam App & Catedral de Colatina

> **Documento Vivo de Controle de Tarefas e Próximos Passos**  
> **Fonte Oficial de Verdade:** [`[documentation]/planejamento/PLANO_DESENVOLVIMENTO_NATAL_2026.md`](file:///c:/Users/Start/ecclesiam-app/%5Bdocumentation%5D/planejamento/PLANO_DESENVOLVIMENTO_NATAL_2026.md)  
> **Atualização Contínua:** Mantido e escaneado pela skill `project_manager`  
> **Gate Obrigatório de Escopo (`/grill-me`):** Toda tarefa de implementação (`TASK-*`) **DEVE** passar por alinhamento interativo de escopo via **`/grill-me`** (perguntas diretas para fechar requisitos, fluxos, permissões e critérios de pronto) **antes** do início da codificação.

---

## 🟢 FASE 1: Go-Live do Portal Oficial da Catedral
* **Data Limite:** 29 de Novembro de 2026 (1º Domingo do Advento — Início do Novo Ano Litúrgico C)
* **Objetivo:** Portal oficial no ar no domínio definitivo, clero completo, missas, doações PIX, folhetos e mensagens pastorais.

### Tarefas Técnicas & Entregas:
- [x] **TASK-01:** Design System Pe. Alex Nogueira aplicado na Home (paleta pergaminho, tipografia Sora/Suez One, banner contínuo e card de missas de hoje).
- [x] **TASK-02:** Cadastro e renderização do Clero Oficial com 4 padres (Pe. Irineu, Pe. Adilson, Pe. Deivid, Pe. Ernandes) na Secretaria e no banco.
- [x] **TASK-03:** Central de Conscientização Pastoral do Dízimo (Theòs) + QR Code de Doações e Ofertas espontâneas via PIX com cópia da chave.
- [x] **TASK-04:** Módulo de Mensagens Pastorais («Palavra do Pároco/Bispo»): tabela Supabase, rota `/mensagens`, leitor e destaque solene na Home.
- [x] **TASK-05:** Módulo de Folhetos Litúrgicos («Sou do Sagrado Missa»): painel `/admin/folhetos`, bucket Supabase Storage `booklets` e download na Home.
- [x] **TASK-06:** Gestão de Prazos: implementação da skill `project_health_timeline` com auditoria contínua dos 4 marcos dominicais.
- [x] **TASK-07:** CRUD completo de Mensagens Pastorais em `/admin/mensagens` com modal `MessageFormModal` e card `MessageCard` integrados ao Supabase.
- [x] **TASK-08:** Motor Dinâmico de Liturgia Diária Oficial (CNBB): rota `/api/liturgia` com cache resiliente e cores canônicas dinâmicas.
- [x] **TASK-09:** Guia & Roteiro de Treinamento da Secretária Paroquial (4 horas presenciais para uso do painel `/admin`).
- [x] **TASK-10:** Auditoria de Segurança RLS no Supabase (validação de isolamento multi-tenant por `parish_id` e políticas de escrita).
- [x] **TASK-11:** Auditoria de Dependências (`npm audit`) e validação de variáveis de ambiente de produção na Vercel.
- [x] **TASK-12:** Apontamento de DNS e Escudo Cloudflare (quando acesso for liberado pela paróquia: Proxy Laranja, SSL Full Strict e registros A/CNAME).

---

## 🟡 FASE 2: 12 Comunidades & Folhetos Litúrgicos
* **Data Limite:** 22 de Novembro de 2026 (Solenidade de Cristo Rei)
* **Objetivo:** Ativação plena das 12 comunidades/comunidades com rotas GPS, histórico de fundadores e envolvimento dos coordenadores de CEBs.

### Tarefas Técnicas & Entregas:
- [x] **TASK-13:** Cadastro inicial das 12 comunidades e Grupos de Reflexão no banco Supabase e fallback em `lib/communities.ts`.
- [x] **TASK-14:** Mini-sites dinâmicos `/comunidades/[slug]` com botões de rota direta no Google Maps e Waze.
- [x] **TASK-15:** Painel de Gestão de Conteúdo das CEBs no `/admin/comunidades` (edição de história, fundadores e contatos dos coordenadores).
- [x] **TASK-16:** Gestão de Horários por Comunidade no `/admin/horarios` (filtro e cadastro de missas e celebrações da palavra específicas por comunidade).
- [x] **TASK-17:** Coleta e inserção de fotos oficiais das fachadas das 14 comunidades (CEBs) com a PASCOM e lideranças locais.
- [x] **TASK-18:** Galeria de Fotos das Comunidades (`public.galleries` conectada ao Supabase Storage para álbuns de padroeiros).
- [x] **TASK-19:** Roteiro da Capacitação 2: Lideranças das 12 CEBs e Equipe Litúrgica/PASCOM (4 horas presenciais na Catedral).

---

## 🔵 FASE 3: Secretaria On-line & Agendamentos com Padres
* **Data Limite:** 06 de Dezembro de 2026 (2º Domingo do Advento)
* **Objetivo:** Automatização de agendamentos de confissões sacramentais e formulários de inscrições de sacramentos sob arquitetura `/secretaria/...`.

### Tarefas Técnicas & Entregas:
- [x] **TASK-20:** Modelagem de Dados Supabase: criação da tabela `pastoral_appointments` (vínculo aos 4 padres, horários, slots e status).
- [x] **TASK-21:** Modelagem de Dados Supabase: criação da tabela `sacramental_registrations` (Batismo, Catequese, Noivos e Gestantes) com RLS e status.
- [x] **TASK-22:** Subpágina `/secretaria/agendamentos`: interface pública do fiel para seleção de sacerdote (4 padres), tipo de atendimento (confissão/escuta) e slots de horários.
- [x] **TASK-23:** Subpágina `/secretaria/sacramentos`: guia e formulários guiados de inscrição sacramental (Batismo, Crisma, Casamento) com checklist de documentos.
- [x] **TASK-24:** Painel Administrativo da Secretaria: rotas `/admin/secretaria` (sub-abas `/admin/agendamentos` e `/admin/inscricoes`) com aprovação rápida em 1 clique.
- [x] **TASK-25:** Notificações Transacionais: integração de e-mails (Resend) e WhatsApp para avisar a secretária e confirmar o fiel.

---

## 🌟 FASE 4: Subpáginas Institucionais, Solenidade do Natal & Consolidação Plena
* **Data Limite:** 25 de Dezembro de 2026 (Natividade do Senhor)
* **Objetivo:** Implantação das subpáginas institucionais (/agenda-liturgica, /dizimo, /historia, /noticias, /comunidades), grade de fim de ano, PWA e mensalidade SaaS.

### Tarefas Técnicas & Entregas:
- [x] **TASK-26A:** Subpágina `/agenda-liturgica`: Agenda Litúrgica da Catedral estilo Google Agenda (missas, celebrações da palavra, confissões, adoração) com calendário mensal, lista semanal e modal de sincronização. Redirecionamento 307 ativo a partir de `/horarios`.
- [x] **TASK-26B:** Subpágina `/dizimo`: Portal «Sou do Sagrado» com cadastro de novo dizimista, transparência de obras da Catedral e QR Code PIX dinâmico.
- [x] **TASK-26C:** Subpágina `/historia`: Linha do tempo histórica da Catedral de Colatina e Galeria dos Párocos da Sucessão Apostólica.
- [x] **TASK-26C-AUDIT:** Auditoria & Refinamento da História & Memória:
  1. *Correção de Responsividade Mobile:* Garantir exibição impecável de todos os cards no smartphone (360px–414px) sem cortes ou overflow.
  2. *Galeria Fotográfica dos Bispos:* Obtenção e inserção das fotos históricas de Dom Geraldo Lyrio, Dom Décio Zandonade, Dom Joaquim Wladimir e Dom Lauro Versiani.
  3. *Badge Canônico "In Memoriam":* Campo no Supabase e destaque visual solene com cruz e ano de falecimento para sacerdotes e bispos falecidos.
  4. *Censo Histórico Profundo de Párocos:* Pesquisa arquivística para listar integralmente todos os párocos, curas e vigários que a Catedral já teve desde 1928.
- [x] **TASK-26D:** Subpágina `/noticias`: Portal completo de notícias e avisos da PASCOM com leitor individual `/noticias/[slug]` e filtros por categoria.
- [x] **TASK-26E:** Subpágina `/comunidades`: Diretório geral e mapa das 14 comunidades (CEBs) com endereços, padroeiros e rotas GPS (Google Maps e Waze).
- [x] **TASK-27:** Módulo Litúrgico de Fim de Ano: destaque da Novena de Natal, Missa da Vigília (Missa do Galo) e celebrações de Ano Novo na Home.
- [x] **TASK-28:** Cartas Pastorais de Natal do Pároco Pe. Irineu e do Bispo Dom Lauro em destaque na Coluna Pastoral.
- [x] **TASK-29:** Campanha de Instalação do PWA: QR Code impresso nos bancos da Catedral para os fiéis salvarem o ícone no celular.
- [x] **TASK-30:** Auditoria Final de Performance e Segurança (Lighthouse, logs do Supabase e Cloudflare).
- [x] **TASK-31:** Emissão do Termo de Homologação Piloto e início do ciclo de mensalidade SaaS (R$ 390 - 490/mês).

---

## 🟣 FASE 5: Inteligência Paroquial & Assistente IA (RAG Interno)
* **Data Limite:** Janeiro de 2027 (Pós-Go Live de Natal / Consolidação Tecnológica 2027)
* **Objetivo:** Assistente IA interno restrito aos dados da paróquia no `/admin` (tabelas do banco + PDFs de diretrizes e normas) via Google Gemini e Supabase pgvector.
* **Documento de Especificação Técnica:** [`[documentation]/planejamento/ESPECIFICACAO_TECNICA_ASSISTENTE_IA_RAG.md`](file:///c:/Users/Start/ecclesiam-app/%5Bdocumentation%5D/planejamento/ESPECIFICACAO_TECNICA_ASSISTENTE_IA_RAG.md)

### Tarefas Técnicas & Entregas:
- [x] **TASK-32:** Infraestrutura Supabase pgvector & Schema RAG (extensão `vector`, tabelas `parish_knowledge_documents` e `parish_knowledge_embeddings`, índice HNSW, RLS multi-tenant estrito por `parish_id` e função RPC `match_parish_knowledge`).
- [x] **TASK-33:** Pipeline de Ingestão Híbrida & Embeddings (sincronização vetorial das tabelas relacionais de horários, 12 CEBs, clero, dízimo e agendamentos + upload/parsing de PDFs diocesanos com Google `text-embedding-004`).
- [x] **TASK-34:** Rota de API Copilot & RAG com Google Gemini (endpoint `/api/admin/ai-assistant` com busca semântica, streaming com Gemini 2.5 Flash, prompts canônicos de proteção pastoral, citação de fontes e gerador de rascunhos de avisos).
- [x] **TASK-35:** Interface no Painel Administrativo (subpágina dedicada `/admin/assistente-ia` com gestão de documentos, status de vetorização e histórico + Drawer/Widget Flutuante rápido em todas as telas do `/admin`).

---

## 🎨 FASE 6: Hub de Marca, Manual com IA & Moodboard Inteligente
* **Data Limite:** Fevereiro de 2027 (Personalização Avançada & Onboarding Paroquial)
* **Objetivo:** Unificar as telas de aparência e identidade no `/admin/marca`, processar upload de manuais com extração multimodal via IA, oferecer 5 presets canônicos do Ecclesiam App, moodboard interativo e Live Theming no portal do fiel.
* **Documento de Especificação Técnica:** [`[documentation]/planejamento/ESPECIFICACAO_PAINEL_MARCA_MOODBOARD.md`](file:///c:/Users/Start/ecclesiam-app/%5Bdocumentation%5D/planejamento/ESPECIFICACAO_PAINEL_MARCA_MOODBOARD.md)

### Tarefas Técnicas & Entregas:
- [x] **TASK-36:** Modelagem Supabase & Storage de Marca: criação do bucket `brand_assets`, colunas `brand_identity` e `brand_manual_url` na tabela `public.parishes` com políticas RLS.
- [x] **TASK-37:** Endpoint de Extração Multimodal do Manual via Gemini: rota `/api/admin/brand/extract` para análise de PDF/imagens de manuais e geração do JSON estruturado de cores e tipografias.
- [x] **TASK-38:** Componentes Modulares do Moodboard & Simulador Live Preview: criação de `BrandColorPaletteEditor`, `BrandPresetsSelector`, `BrandLogoUploader` e `BrandLivePreviewMockup`.
- [x] **TASK-39:** Interface Centralizada `/admin/marca` & Navegação: unificação das antigas telas de aparência em um hub moderno com abas, salvamento reativo e atualização do menu lateral.
- [x] **TASK-40:** Live Theming no Portal Público & Ficha de Impressão da PASCOM: injeção dinâmica de CSS variables no `layout.tsx` e tela de impressão A4 em `/admin/marca/imprimir-guia`.
---

## 🏛️ FASE 7: Expansão das Comunidades, Gestão de Acessos & Secretaria On-line
* **Data Limite:** Março de 2027 (Autonomia Paroquial, Governança & Eficiência Pastoral)
* **Objetivo:** Definir e consolidar as Landing Pages completas das 12 CEBs, construir o dashboard administrativo de comunidades com upload de mídias e CPC, estruturar a gestão de usuários com RBAC e auditar/expandir os processos digitais da secretaria paroquial.
* **Documento de Especificação Técnica:** [`[documentation]/planejamento/IMPLEMENTACOES_PENDENTES.md`](file:///c:/Users/Start/ecclesiam-app/[documentation]/planejamento/IMPLEMENTACOES_PENDENTES.md)

### Tarefas Técnicas & Entregas:
- [x] **TASK-41:** Definir Escopo Completo das LPs das Comunidades (identidade visual da CEB, lideranças do CPC, mural de avisos próprio, regras de dízimo local, calendário das festas e SEO estruturado Schema.org).
- [x] **TASK-41B:** Refinamento Interativo, Acessibilidade & Liturgia das LPs das Comunidades:
  1. *Cards Bento Clicáveis:* Tornar todos os cards da grade Bento clicáveis com abertura de modais solenes de detalhamento pastoral.
  2. *Acessibilidade para Idosos:* Controle de redimensionamento de fonte (A- / A / A+) persistido no dispositivo, com layout e touch targets responsivos e sem quebra de UX.
  3. *Liturgia Limpa no Card 1:* Remoção cirúrgica do botão de WhatsApp do Card 1 (`CommunityLiturgyCard.tsx`).
  4. *Faixa Litúrgica Sutil:* Adição de faixa horizontal discreta abaixo do menu principal exibindo a cor do tempo litúrgico e a descrição oficial do dia.
- [x] **TASK-42:** Construir Dashboard da LP das Comunidades no `/admin/comunidades` (upload e recorte de fotos de fachada/altar no Storage, gestão de membros do CPC, mural de avisos da CEB e vínculo de pastorais).
- [x] **TASK-43:** Auditar Ambiente & Implementar Gestão de Usuários e Permissões (tela `/admin/usuarios`, modelagem `user_profiles`, controle de acesso RBAC por perfil paroquial: Pároco, Vigário, Secretaria, PASCOM, Coordenador de CEB, e proteção de rotas).
- [x] **TASK-44:** Auditar & Expandir Funções da Secretaria On-line (módulo de intenções de Santa Missa com geração de Folha Litúrgica para o Púlpito A4, solicitação/emissão de certidões, limites automáticos de vagas e auditoria LGPD):
  1. *Substituição Litúrgica Canônica:* Mudança do termo `Sufrágio da Alma` para **`Pela(s) Alma(s) de:`** na interface pública e na Folha Litúrgica para o Púlpito (A4).
  2. *Lógica Multi-Categorias com Limite:* Solicitante pode adicionar intenções em múltiplas categorias simultaneamente no mesmo pedido da Santa Missa, com limite de até 5 nomes por categoria e linhas individuais (`+ Adicionar outro nome`).
  3. *Privacidade & Sigilo Litúrgico:* Dados do solicitante 100% opcionais e checkbox explícito para manter Sigilo no Púlpito (não proclamar nem divulgar nome pessoal).
  4. *Protocolo Unificado:* Agrupamento de todas as categorias e nomes sob um único código `protocol_code` para conferência na secretaria e compartilhamento consolidado via WhatsApp.
---

## 🕊️ FASE 8: Grandes Festas, Solenidades & Programações Litúrgicas Especiais
* **Data Limite:** Abril de 2027 (Semana Santa, Festas de Padroeiros & Solenidades da Catedral e CEBs)
* **Objetivo:** Criar o sistema completo de Landing Pages Dinâmicas de Festas (/programacao/[slug]) alimentadas por um Construtor Visual no Painel Administrativo (/admin/programacao), com banner de contagem regressiva na Home, alertas na página de horários, compartilhamento rápido no WhatsApp e integração direta com os mini-sites das 12 CEBs.
* **Documento de Especificação Técnica:** [`[documentation]/planejamento/ESPECIFICACAO_PAGINA_FESTAS_PROGRAMACOES.md`](file:///c:/Users/Start/ecclesiam-app/[documentation]/planejamento/ESPECIFICACAO_PAGINA_FESTAS_PROGRAMACOES.md)

### Tarefas Técnicas & Entregas:
- [x] **TASK-45:** Modelagem Supabase & Storage: criação das tabelas `parish_special_events`, `parish_event_days`, bucket `event_assets` e políticas RLS seguras.
- [x] **TASK-46:** Dashboard Administrativo (`/admin/programacao`): construtor visual de programação dia a dia com upload de cartaz e prévia ao vivo.
- [x] **TASK-47:** Landing Page Pública da Festa (`/programacao/[slug]`): hero monumental, linha do tempo interativa por abas com swipe, rota GPS e download do cartaz oficial.
- [x] **TASK-48:** Integração de Banners & Divulgação: banner de contagem regressiva na Home, destaque na LP da CEB correspondente e alerta em `/horarios`.

---

## 🔐 FASE 9: Portal de Login SaaS (`ecclesiamapp.com.br`) & Sistema de Segurança Multi-Tenant
* **Data Limite:** Novembro de 2026 (Fundação SaaS Multi-Paróquia & Governança de Acessos)
* **Objetivo:** Estruturar a porta de entrada neutra para paróquias clientes em `ecclesiamapp.com.br` (`/login`), proteção server-side de rotas (`/admin`), isolamento por `parish_id`, seletor Master Superadmin, trava anti-brute-force e trilha de auditoria LGPD (`security_audit_logs`).

### Tarefas Técnicas & Entregas:
- [x] **TASK-49:** Infraestrutura de Login SaaS (`/login`), Roteamento Multi-Domínio (`proxy.ts`), Isolamento Multi-Tenant (`parish_id`), Seletor Superadmin e Tabela `security_audit_logs`.
- [x] **TASK-50:** Auditoria Visual, Segurança e Refinamento da Página de Login SaaS (`ecclesiamapp.com.br` / `/login`): inspeção visual humana detalhada do layout Split-Screen, validação de fluxos de autenticação (Senha, Link Mágico, Recuperação e Solicitação de Credencial) e ajustes finos.
- [x] **TASK-51:** Hub SaaS Master do Superadmin (`/admin/superadmin`): gestão multi-tenant de paróquias e domínios, Kill-Switch ético de assinatura (`ativa`, `implantacao`, `suspensa`), Wizard 1-Click de provisionamento de nova paróquia (Paróquia + Comunidade Sede + Credencial do Pároco), suporte rápido de senhas (`access_code`) e monitoramento da trilha `security_audit_logs`.
- [x] **TASK-52:** Auditoria Visual, Funcional e de Segurança do Hub SaaS Master do Superadmin (`/admin/superadmin`): inspeção humana detalhada das abas de Paróquias/Assinaturas, Wizard 1-Click de Provisionamento, Suporte de Senhas/Credenciais e Trilha de Auditoria LGPD (`security_audit_logs`).

---

## 🛡️ FASE 10: Bloqueadores Técnicos de Go-Live & Hardening de Produção
* **Data Limite:** Pré-Go Live Público Definitivo & Pré-Escala Multi-Paróquia (Bloqueador Obrigatório)
* **Objetivo:** Fechar lacunas críticas de engenharia de software identificadas na auditoria técnica de 12/11/2026 antes de expor dados reais de fiéis em produção ou comercializar o SaaS para outras paróquias.
* **Documento de Especificação Técnica:** [`[documentation]/planejamento/IMPLEMENTACOES_PENDENTES.md`](file:///c:/Users/Start/ecclesiam-app/%5Bdocumentation%5D/planejamento/IMPLEMENTACOES_PENDENTES.md)

### Tarefas Técnicas & Bloqueadores:
- [x] **TASK-53:** [BLOQUEADOR GO-LIVE 1] Blindagem Real de Autenticação (`proxy.ts` com validação server-side Supabase Auth, remoção de senha/código fallback client-side em `authSecurity.ts`, proteção JWT + RBAC em todas as rotas `/api/admin/**` e `/api/upload`).
- [x] **TASK-54:** [BLOQUEADOR GO-LIVE 2] Patch Crítico de Segurança (`next >= 16.4.6` via `npm audit`), remoção do fallback enganoso em disco local (`public/uploads`) na Vercel, alertas explícitos quando Supabase falhar no lugar de `localStorage` silencioso, correção de ESLint e inclusão do `npm run lint` na esteira.
- [x] **TASK-55:** [BLOQUEADOR GO-LIVE 3] Performance RLS (consolidar 20 políticas `multiple_permissive_policies` e indexar 2 FKs pendentes), suíte mínima de testes automatizados dos fluxos críticos + upgrade obrigatório para Supabase Pro e Vercel Pro antes do ciclo multi-paróquia.

---

## 🎄 FASE 12: Povoação Oficial Rumo ao Natal 2026 & Coleta Paroquial
* **Data Limite:** 25 de Dezembro de 2026 (Solenidade da Natividade do Senhor)
* **Objetivo:** Povoação completa de dados mestre, fotografia de catedral europeia (Cláudio Costa), coleta pastoral com as 12 CEBs e materiais de bancada.
* **Documento de Especificação Técnica:** [`[documentation]/planejamento/PLANO_DE_POVOACAO_CATEDRAL_NATAL_2026.md`](file:///c:/Users/Start/ecclesiam-app/[documentation]/planejamento/PLANO_DE_POVOACAO_CATEDRAL_NATAL_2026.md)

### Tarefas Técnicas & Entregas:
- [x] **TASK-59 (Onda 1):** Povoação Estrutural & Litúrgica: 25 horários em `public.mass_schedules`, Solenidade do Natal 2026 (`natal-2026`) ativa na Home e no Supabase com 4 blocos litúrgicos e teste de carga k6 (500 VUs / 0.00% erro).
- [x] **TASK-60 (Onda 2):** Acervo Fotográfico Autoral de Cláudio Costa: download, conversão em lote para WebP ultra-otimizado (16 imagens), criação de 3 álbuns oficiais em `public.galleries` e atualização de `parish_sacred_heritage`.
- [ ] **TASK-61 (Onda 3):** Coleta Dirigida com a Paróquia (PASCOM / Pe. Irineu / Secretaria) — *[STATUS: ⏸️ EM ESPERA / AGENDADO PARA DISPARO EM 01/12]*: pacote de mensagens e plano documentado em `[documentation]/planejamento/PLANO_DE_COLETA_PAROQUIAL_ONDA3.md` para coleta das fotos de fachadas das 11 CEBs externas + Grupo Santa Rita, fotos dos 3 movimentos (ECC, EAC, EJC), dados operacionais de balcão (chave PIX oficial, WhatsApp e horários de confissão) e solicitação das credenciais DNS (`TASK-12`).
- [ ] **TASK-62 (Onda 4):** Validação Litúrgica Final & Campanha PWA de Bancada (15/12 a 23/12/2026): revisão geral dos dados com a secretária paroquial no `/admin` e impressão dos displays de acrílico/cartões de bolso via `/instalar/imprimir` para posicionar nos bancos antes da Missa do Galo.

---
* **Data Limite:** Pós-Fase 10 (Polimento pré-escala para público >85% mobile e fiéis idosos em 3G/4G)
* **Objetivo:** Elevar o acabamento mobile do portal aplicando o diagnóstico curado do guia *Polish* (Lincoln Devine) nos pontos de maior retorno pastoral sem comprometer segurança nem concorrência de agendamentos.
* **Documento de Especificação Técnica:** [`[documentation]/planejamento/IMPLEMENTACOES_PENDENTES.md`](file:///c:/Users/Start/ecclesiam-app/%5Bdocumentation%5D/planejamento/IMPLEMENTACOES_PENDENTES.md)

### Tarefas Técnicas & Entregas:
- [x] **TASK-56:** Resiliência de Formulários (`sessionStorage` seguro para LGPD em `PastoralAppointmentBooking`, `CertificateRequestForm`, `SacramentRegistrationContainer` e `MovementRegistrationModal`), tradutor central de erros amigáveis (13 arquivos Admin/Login/Upload) e chave de idempotência em Intenções/Agendamentos.
- [x] **TASK-57:** PWA Offline Leve (`public/sw.js` com estratégia *stale-while-revalidate* restrita à leitura pública: Home, Agenda Litúrgica, Comunidades, História e Folhetos; bloqueando `/admin`, `/login`, `/meu-espaco` e `/api/admin`).
- [x] **TASK-58:** Skeletons de Rota (`loading.tsx` em 3–4 layouts públicos), persistência versionada do controle `A- / A / A+` em `%` (`CathedralHeader.tsx`), troca de emojis pictóricos de UI por ícones `lucide-react` (11 arquivos) e feedback tátil leve em CSS (`:active scale`).

---

## 📧 FASE 13: Módulo de E-mails Paroquiais, Caixas Postais SaaS & Autenticação de Envio
* **Data Limite:** Janeiro/Fevereiro de 2027 (Automação de Infraestrutura & Expansão Multi-Paróquia)
* **Objetivo:** Autenticar o subdomínio dedicado de envio transacional Resend (`notificacoes.catedraldecolatina.org.br`) com DKIM e SPF na Cloudflare, e desenvolver o módulo de gestão de caixas postais corporativas (`/admin/emails`) integrado via API de correio profissional (Titan/Zoho/Mailgun) para eliminar a dependência de servidores cPanel/Locaweb das paróquias clientes.
* **Documento de Especificação Técnica:** [`[documentation]/planejamento/ESPECIFICACAO_SERVICOS_EMAIL_ANTISPAM.md`](file:///c:/Users/Start/ecclesiam-app/%5Bdocumentation%5D/planejamento/ESPECIFICACAO_SERVICOS_EMAIL_ANTISPAM.md)

### Tarefas Técnicas & Entregas:
- [x] **TASK-63:** Autenticação do Domínio Transacional no Resend: criação do subdomínio `notificacoes.catedraldecolatina.org.br` com inserção dos registros DKIM, SPF e DMARC na Cloudflare para entrega 100% no Inbox e zero spam.
- [x] **TASK-64:** Atualização das Variáveis de Envio de Produção: padronização de `RESEND_FROM_EMAIL` para `Catedral de Colatina <notificacoes@catedraldecolatina.org.br>` e testes de disparo.
- [x] **TASK-65:** Arquitetura do Provedor de E-mail Corporativo White-Label via API: definição técnica e homologação de infraestrutura gerenciada (Titan Email API ou Zoho Workplace API).
- [x] **TASK-66:** Painel Administrativo de E-mails (`/admin/emails`): interface moderna para secretária e pároco criarem caixas (@paroquia.org.br), redefinirem senhas e gerarem links rápidos de Webmail.
- [x] **TASK-67:** Provisionador Automático de DNS Cloudflare para E-mails: automação de registros MX, SPF, DKIM e CNAME webmail no provisionamento de novas paróquias clientes.

---

## 📢 FASE 14: Avisos da Santa Missa (Púlpito), Validade & CEBs
* **Objetivo:** Disponibilizar no site todos os avisos lidos no Púlpito ao final da Santa Missa (Catedral e Comunidades/CEBs) com prazo de validade definido pela Secretaria, impressão A4 para o Púlpito e alimentação dinâmica do `MarqueeAvisos`.
* **Documento de Especificação Técnica:** [`[documentation]/planejamento/ESPECIFICACAO_AVISOS_PULPITO_E_VALIDADE.md`](file:///c:/Users/Start/ecclesiam-app/%5Bdocumentation%5D/planejamento/ESPECIFICACAO_AVISOS_PULPITO_E_VALIDADE.md)

### Tarefas Técnicas & Entregas:
- [x] **TASK-68:** Migration SQL em `public.announcements` (`starts_at`, `expires_at`, `read_at_pulpit` + índice) e helpers de vigência em `America/Sao_Paulo`.
- [x] **TASK-69:** Painel Admin (`/admin/conteudo` e `CommunityNoticesTab`): presets de duração (7d, 15d, 30d, Fim da Semana, personalizado), badges de status/renovação e **Folha de Avisos do Púlpito (A4)**.
- [x] **TASK-70:** Portal Público: página dedicada `/avisos`, entrada no menu principal (`CathedralHeader` / `CathedralMobileDrawer`), filtro de vigência nos mini-sites das CEBs e `MarqueeAvisos` dinâmico.

---

## ✨ FASE 15: Polimento UX, Folhetos Dedicados & Automação Litúrgica/Live
* **Objetivo:** Consolidar melhorias visuais e funcionais levantadas na auditoria de 03/12/2026 para a próxima sessão de trabalho.
* **Nota sobre Item 05 (Preloader):** Parecer técnico recomenda **não** usar preloader bloqueante (preservando LCP e *skeletons* `loading.tsx`); caso o dev opte por feedback visual em troca de rotas, aplicar apenas barra superior fina de `2px`.

### Tarefas Técnicas & Entregas:
- [x] **TASK-71:** [Item 04] Baixar e padronizar foto do **Pe. Arthur Francisco Juliatti dos Santos** (`600x750` WebP) e atualizar seus 2 mandatos em `parish_pastors_succession`. *(~5 min)*
- [x] **TASK-72:** [Item 02] Auditar e corrigir contraste do modal **"Liturgia Diária Oficial (CNBB)"** em `components/liturgy/LiturgicalBanner.tsx` (refrão do Salmo Responsorial e textos em Light/Dark Mode). *(~10 a 15 min)*
- [x] **TASK-73:** [Item 03] Substituir o placeholder genérico dos párocos sem foto em `components/historia/BishopsAndPastorsGallery.tsx` por emblema/imagem solene padrão da Catedral. *(~10 a 15 min)*
- [x] **TASK-74:** [Item 07] Exibir controle compacto `A+ / A-` no menu principal desktop (`components/layout/CathedralHeader.tsx`) reutilizando `usePersistentFontScale` sem quebrar a UX da barra. *(~10 a 15 min)*
- [x] **TASK-75:** [Item 06] Aplicar as cores litúrgicas do dia (`getLiturgicalColorTheme` em `lib/liturgy.ts`) ao banner rotativo `MarqueeAvisos.tsx` (preservando `themeOverride` de festas). *(~15 a 20 min)*
- [x] **TASK-76:** [Item 08] Automatizar o sticker `{Ao Vivo}` em `CathedralHeader.tsx` e `CathedralMobileDrawer.tsx` consultando `/api/youtube/latest-live`, exibindo o selo pulsante somente quando `isLive === true`. *(~15 a 20 min)*
- [x] **TASK-77:** [Item 01] Criar página dedicada `/folhetos` (`app/folhetos/page.tsx`) para os folhetos *«Sou do Sagrado Missa»* (próximo domingo + edições anteriores) e atualizar os links do menu principal. *(~25 a 35 min)*
- [x] **TASK-78:** [Item 05 — Opcional] Decidir e implementar (se aprovado pelo dev) barra de progresso superior fina (`2px`) não bloqueante para transição entre rotas. *(~10 a 15 min)*

---

## 🎯 FASE 16: Experiência Guiada de Marca, Cor Litúrgica Sutil, Performance Mobile & Go-Live
* **Objetivo:** Simplificar a instalação de logomarcas no Admin, reforçar a leitura intuitiva do tempo litúrgico no Design System, auditar desempenho em aparelhos antigos/internet lenta, aferir prontidão do painel Main Admin para o Go-Live e integrar redes sociais no rodapé/admin.

### Tarefas Técnicas & Entregas:
- [x] **TASK-79:** [Item 01] Criar sistema guiado (Wizard passo-a-passo) para o usuário instalar as logomarcas no `/admin/marca`, substituindo o fluxo complexo atual por instruções claras, preview em tempo real (cabeçalho/rodapé/favicon) e prevenção de erros. *(~45 a 60 min)*
- [x] **TASK-80:** [Item 02] Auditar o Design System do portal para inserir elementos sutis e eficientes da cor litúrgica atual (`lib/liturgy.ts`), garantindo que o fiel reconheça intuitivamente o tempo litúrgico (preservando `themeOverride` de festas). *(~40 a 55 min)*
- [x] **TASK-81:** [Item 03] Fazer auditoria técnica no código para aferir desempenho em celulares antigos/de entrada e internet lenta (bundle JS, hidratação, lazy loading, imagens/fontes e árvore DOM). *(~45 a 60 min)*
- [x] **TASK-82:** [Item 04] Aferir a situação do painel Main Admin (`/admin` e sub-rotas) para validar se todos os fluxos operacionais estão funcionais e prontos para o Go-Live. *(~45 a 60 min)*
- [x] **TASK-83:** [Item 05] Adicionar ao rodapé (`CathedralFooter`) as redes sociais da paróquia, com seção dedicada no painel Admin e persistência no Supabase para gerenciá-las. *(~35 a 45 min)*

---

## 🧪 FASE 17: Ajustes Pós-Homologação & Simulador Litúrgico
* **Objetivo:** Depurar e finalizar recursos de homologação visual entre o painel administrativo e o portal público.

### Tarefas Técnicas & Entregas:
- [x] **TASK-84:** Depurar e validar ponta-a-ponta a simulação de cores litúrgicas e da Coroa do Advento entre `/admin/aparencia` e o portal público (`Ver no Portal Público`), garantindo que a pré-visualização funcione de forma confiável sem afetar visitantes comuns. *(~45 a 60 min)*

---

## 🔒 FASE 18: Blindagem de Segurança & Conformidade Pré-Go-Live
* **Objetivo:** Fechar pendências de RLS, autenticação em duas etapas (2FA/MFA) e conformidade LGPD levantadas na auditoria pré-lançamento.

### Tarefas Técnicas & Entregas:
- [x] **TASK-85:** Criar migração SQL de Row Level Security (RLS) para a tabela `parish_mailboxes` em `supabase/migrations/`, garantindo isolamento estrito por `parish_id` no banco de dados (complementando a blindagem de `app/api/admin/emails/route.ts`). *(~10 a 15 min)*
- [x] **TASK-86:** Ativar 2FA (MFA) no Supabase Auth para contas `superadmin` e `paroco`, e executar diagnóstico LGPD (`lgpd-audit`) para validar DSAR, audit logging e plano de resposta a incidentes antes do Go-Live. *(~20 a 30 min)*

---

## 📋 FASE 19: Acervo do Clero, Santo do Dia & Avisos das Comunidades
* **Objetivo:** Completar o acervo fotográfico histórico dos párocos, criar gestão dinâmica do clero no Admin e ampliar o conteúdo pastoral com Santo do Dia e Avisos da Comunidade.
* **Pré-requisito Obrigatório:** Passar cada tarefa de implementação pelo fluxo **`/grill-me`** para fechamento de escopo antes de codificar.

### Tarefas Técnicas & Entregas:
- [x] **TASK-87:** Auditoria de pesquisa nas fotos que faltam dos párocos históricos da Catedral (levantamento de acervo diocesano/paroquial, padronização `600x750` WebP e atualização em `parish_pastors_succession`). *(~45 a 60 min)*
- [x] **TASK-88:** Implementar sistema de adição, edição e remoção de padres da paróquia no painel Admin (integrado a `clergy` / `parish_pastors_succession` com isolamento por `parish_id`). *(~45 a 60 min)*
- [x] **TASK-89:** Implementar o módulo **Santo do Dia** no portal público (integração/fallback litúrgico + card editorial e modal de leitura). *(~40 a 55 min)*
- [x] **TASK-90:** Implementar e consolidar o fluxo completo de **Avisos da Comunidade** (portal público das 12 CEBs + painel Admin/Coordenador CEB + folha Púlpito A4). *(~45 a 60 min)*

---

## 📋 FASE 20: Auditoria de Avisos & Bloco do Centenário da Catedral (Próxima Sessão)
* **Objetivo:** Realizar auditoria completa ponta a ponta do sistema de avisos (delegação Paroquial/CEB, validade e Púlpito A4) e escopar via `/grill-me` o novo bloco comemorativo do Centenário da Catedral.
* **Pré-requisito Obrigatório:** Passar cada tarefa pelo fluxo **`/grill-me`** para fechamento de escopo antes de codificar.

### Tarefas Técnicas & Entregas:
- [x] **TASK-91:** Auditar sistema de avisos ponta a ponta (delegação Paroquial ➔ 12 CEBs, avisos das CEBs ➔ Catedral/Púlpito A4, validade em fuso Brasília, `/avisos` e painel Admin/CEB). *(~30 a 45 min)*
- [x] **TASK-92:** Escopar via `/grill-me` o **Bloco do Centenário da Catedral** (arquitetura editorial, narrativa histórica, mídias e posicionamento no portal público). *(~30 a 45 min)*

---

## 📋 FASE 21: Auditoria Meu Espaço, Redes Sociais, Micro-animações & Terminologia (Próxima Sessão)
* **Objetivo:** Auditar o portal do paroquiano, integrar os links oficiais de redes sociais da paróquia, aplicar transições/animações leves com foco em hiper-desempenho mobile e realizar varredura completa de terminologia canônica.

### Tarefas Técnicas & Entregas:
- [x] **TASK-93:** Auditar **[Meu Espaço Paroquial]** ponta a ponta (fluxo de login/acesso, recibos, intenções, agendamentos e UX mobile em `/meu-espaco`). *(~30 a 45 min)*
- [x] **TASK-94:** Auditar e implementar os **links oficiais das redes sociais da paróquia** (configuração no Admin + exibição no Header/Footer/Contatos 100% white-label). *(~25 a 35 min)*
- [x] **TASK-95:** Implementar **transições e animações sutis no site** priorizando hiper-desempenho em aparelhos de entrada (CSS nativo GPU-accelerated, `prefers-reduced-motion` e zero impacto no LCP). *(~35 a 45 min)*
- [x] **TASK-96:** Auditar **terminologias incorretas** em todo o portal e painel (varredura de *Culto*, *Comunidade*, *Matriz*, *Altar/Púlpito* e termos canônicos via `canonical_terminology_auditor`). *(~20 a 30 min)*

---

## 📋 FASE 22: Credenciais OAuth & Ativação Cloud (Google Calendar + Cron)
* **Objetivo:** Configurar as credenciais OAuth 2.0 no Google Cloud Console (`console.cloud.google.com`) e cadastrar as variáveis de ambiente na Vercel/local para ativar o Google Calendar bidirecional e o Cron diário de backup.

### Tarefas Técnicas & Entregas:
- [x] **TASK-97:** Configurar projeto e **ID do cliente OAuth 2.0** no `console.cloud.google.com` (Google Calendar API + URIs de redirecionamento) e salvar `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALENDAR_TOKEN_SECRET` e `CRON_SECRET` na Vercel e `.env.local`. *(~15 a 20 min)*

---

## 📋 FASE 23: Auditoria Pré-Apresentação Catedral, Acesso, Hero & Apresentação Pe. Irineu
* **Objetivo:** Fechar as pendências operacionais, visuais e canônicas antes da apresentação oficial do portal ao Pe. Irineu.

### Tarefas Técnicas & Entregas:
- [x] **TASK-98:** **Auditoria na rota de acesso** (fluxo `ecclesiamapp.com.br/login` vs `portal.catedraldecolatina.org.br`, DNS/Vercel, trava `/acesso-piloto` e redirecionamentos no `proxy.ts`). *(~25 a 35 min)*
- [x] **TASK-99:** **Conclusão do cadastro da Catedral como cliente** (dados oficiais da paróquia, usuários administrativos, convite por e-mail e validação multi-tenant). *(~20 a 30 min)*
- [x] **TASK-100:** **Auditoria de acesso público** (navegação anônima de fiéis no portal, rotas públicas sem bloqueios indevidos e performance mobile). *(~25 a 35 min)*
- [x] **TASK-101:** **Auditoria de design do Hero do portal** (análise e ajustes visuais com base no *print Marcella* — tipografia, espaçamento, contraste e responsividade mobile/desktop). *(~30 a 45 min)*
- [x] **TASK-102:** **Varredura de termos inconsistentes com o catolicismo** (auditoria completa de textos, labels e documentação contra termos inadequados — ex. *Culto*, *Altar/Púlpito*, *Comunidade/CEB*, *Catedral*). *(~20 a 30 min)*
- [ ] **TASK-103:** **Plano de apresentação do portal ao Pe. Irineu** (roteiro executivo, demonstração guiada das entregas e pontos-chave para validação com o pároco). *(~30 a 40 min)*
- [x] **TASK-104:** **Programação do Ano Jubilar Paroquial (2026–2027)** — Rota `/ano-jubilar`, linha do tempo mensal dos 20 marcos jubilares, filtro por abrangência/mês, migração SQL/seed em `parish_special_events`, gestão no Admin e CTA no Banner do Centenário. *(~45 a 60 min)*
- [x] **TASK-105:** **Auditoria dos banners dos eventos do Ano Jubilar (`/programacao/jubilar-*`)** — Aplicar a identidade visual oficial do Ano Jubilar (arte comemorativa, selo *100 Anos • Ano Jubilar* em vez de *Solenidade Especial*, ornamentação vinho/ouro e standart) no `EventHeroSection` para todos os eventos `event_type === 'ano_jubilar'`. *(~20 a 30 min)*
- [ ] **TASK-106:** **Personalização white-label do e-mail de Link de Acesso (`/api/auth/magic-link`)** — Substituir o e-mail padrão em inglês do Supabase Auth (`Confirm your email address`) por template HTML em português via Resend com identidade visual da paróquia/cliente (nome, brasão e paleta), usando `generateLink({ type: 'magiclink' })`. *(~20 a 30 min)*
- [ ] **TASK-107:** **Personalizar cards do Ano Jubilar (`/ano-jubilar`) e eliminar redundância de `/programacao/jubilar-*`** — Enriquecer os cards de `/ano-jubilar` com descrição completa, horário, local, compartilhar no WhatsApp e mapa (modal/expansão direta no card), evitando redirecionamento redundante para páginas separadas sem conteúdo extra. *(~25 a 35 min)*
- [ ] **TASK-108:** **Investigar erro `(stale) Webpack` / `getCanonicalLiturgicalFallback is not a function` em dev (Próxima Sessão)** — Auditar cache do Service Worker (`public/sw.js`) e chunks `.next/dev` para garantir bypass total de cache em desenvolvimento. *(~15 a 20 min)*

---

## 📋 FASE 24: Pós-Apresentação — Admin dos Mini-Sites das Comunidades & Níveis de Permissão
* **Objetivo:** Refinar a experiência administrativa das Comunidades (CEBs), substituindo modais densos por páginas dedicadas e escopando o sistema de permissões (RBAC) após a apresentação ao pároco.

### Tarefas Técnicas & Entregas:
- [ ] **TASK-109:** **Auditar admin dos mini-sites das comunidades** (revisão ponta a ponta da gestão de cada CEB: horários isolados da comunidade, avisos, coordenação, fotos e integração com `/comunidades/[slug]`). *(~35 a 45 min)*
- [ ] **TASK-110:** **Criar página administrativa dedicada para cada mini-site de comunidade** (substituir o modal atual — que ficou muito denso — por rota própria `/admin/comunidades/[id]` com abas hierárquicas e navegação limpa). *(~45 a 60 min)*
- [ ] **TASK-111:** **Escopar o sistema de níveis de permissão (RBAC)** (definir e documentar via `/grill-me` à catedral de permissões por papel: `superadmin`, `paroco`, `vigario`, `secretaria`, `pascom`, `coordenador_ceb`, módulos e isolamento por comunidade/paróquia). *(~45 a 60 min)*






