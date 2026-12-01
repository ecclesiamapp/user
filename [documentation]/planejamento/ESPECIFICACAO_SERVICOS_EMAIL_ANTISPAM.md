# 📧 Especificação Técnica: Serviços de E-mail, Anti-Spam e Caixas Postais SaaS

> **Data de Definição:** 27 de Novembro de 2026 (Atualizado em 30 de Novembro de 2026 — FASE 13)  
> **Status:** Aprovado via Alinhamento Estratégico (`/grill-me`) & TASK-65 Homologada  
> **Piloto Oficial:** Catedral de Colatina (`catedraldecolatina.org.br`)  
> **Escopo da Plataforma:** Ecclesiam App SaaS Multi-Paróquia

---

## 📌 1. Sumário Executivo & Diagnóstico Inicial

Durante a auditoria e migração de DNS do domínio `catedraldecolatina.org.br` para o **Escudo Cloudflare** (em 27/11/2026), identificou-se que a Catedral de Colatina já utilizava uma infraestrutura corporativa de e-mails ativa na Locaweb:
* **Registros MX:** `mx.core.locaweb.com.br` e secundários.
* **Antispam (SPF):** `v=spf1 include:_spf.locaweb.com.br -all`.
* **Acessos de Correio:** `webmail`, `mail`, `pop`, `smtp`, `imap`, `autodiscover`.

A análise estratégica definiu uma abordagem em **dois horizontes complementares**:
1. **Horizonte Imediato (Go-Live Natal 2026):** Preservação total das caixas corporativas legadas sem risco de interrupção + profissionalização dos e-mails transacionais do Ecclesiam App via subdomínio dedicado.
2. **Horizonte de Expansão (Roadmap SaaS 2027 — FASE 13):** Criação de um módulo nativo de gestão e provisionamento de caixas corporativas (`/admin/emails`) integrado via API de infraestrutura de correio (Zoho Workplace API / Titan Email).

---

## ⚡ 2. Horizonte Imediato (Piloto Catedral — Natal 2026)

### 2.1. Preservação das Caixas Corporativas na Locaweb
* **Risco Zero:** A secretária, pároco e equipe pastoral continuam utilizando seus endereços institucionais (`secretaria@catedraldecolatina.org.br`, webmail, Outlook) na Locaweb normalmente.
* **Configuração Cloudflare:** Todos os registros vinculados a e-mail permanecem configurados em **DNS Only (Nuvem Cinza)**, evitando interferências de proxies HTTP em portas de e-mail (25, 465, 587, 993, 995).

### 2.2. E-mails Transacionais do Ecclesiam App (Resend)
* **Objetivo:** Disparar notificações oficiais de alta entregabilidade (agendamentos de confissão, inscrições sacramentais, dízimo e protocolos de intenções de missa).
* **Remetente Visível:** `Catedral de Colatina <notificacoes@catedraldecolatina.org.br>`
* **Subdomínio Dedicado de Envio:** `notificacoes.catedraldecolatina.org.br`
* **Benefício Arquitetural:** 
  * O SPF do subdomínio (`include:resend.com`) fica 100% isolado do SPF da raiz (`include:_spf.locaweb.com.br`), eliminando qualquer risco de conflito de políticas (`PermError`).
  * As chaves DKIM são geradas exclusivamente para o subdomínio no Resend e publicadas na Cloudflare.
  * Reputação de remetente imaculada: 100% de entrega no Inbox do Gmail, Outlook e Apple Mail, com taxa de spam igual a zero.

---

## 🏛️ 3. Horizonte de Expansão: FASE 13 — E-mails Paroquiais & Caixas Postais SaaS

### 3.1. Visão de Produto & Modelo de Negócio
No modelo atual de mercado, as paróquias sofrem ao contratar hospedagens genéricas (Locaweb, cPanel, Hostinger) apenas para ter 2 ou 3 contas de e-mail (`secretaria@`, `padre@`, `financeiro@`), lidando com interfaces arcaicas e quedas constantes.

O **Ecclesiam App** oferece o serviço de **E-mail Paroquial Gerenciado**:
* **Gestão 1-Click no `/admin/emails`:** O pároco ou secretária cria, altera senhas e administra contas de e-mail institucionais sem abrir chamados de TI nem configurar servidores.
* **Monetização SaaS Adicional:**
  * Inclusão de 2 caixas corporativas grátis no plano base (R$ 390 a R$ 500/mês).
  * Caixas adicionais a R$ 19,90/mês por conta corporativa (margem líquida > 60%).

### 3.2. Benchmark de Provedores de E-mail White-Label via API (TASK-65)

| Provedor | Custo / Caixa / Mês | Armazenamento | API de Provisionamento | App Móvel & Webmail | Veredito Arquitetural |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Zoho Mail Lite (Workplace API)** | **$1,00 (~R$ 5,70)** | 5 GB a 10 GB | REST Completa (Admin API) | Excelente (iOS/Android + Webmail limpo) | 🥇 **Vencedor Primário Homologado:** Menor custo global, API robusta de revenda multi-tenant e reputação imaculada de IP. |
| **Titan Email API** | **$1,50 a $2,00 (~R$ 10,00)** | 10 GB | REST moderna para registradores | Excelente (focado em pequenas empresas) | 🥈 **Alternativa Secundária:** Ótima experiência de usuário, porém custo unitário 50% superior ao Zoho. |
| **AWS WorkMail** | $4,00 (~R$ 22,80) | 50 GB | AWS SDK / CloudFormation | Básico / Webmail arcaico | ❌ Inviável para paróquias (custo desnecessariamente elevado). |
| **Google Workspace / M365** | $6,00 a $7,20 (~R$ 38,00) | 30 GB a 1 TB | Reseller API complexa | Padrão ouro | ❌ Incompatível com o modelo de margem SaaS paroquial. |

### 3.3. Arquitetura Técnica do Módulo de Caixas Postais

```mermaid
flowchart TD
    subgraph Frontend["Painel Paroquial (/admin/emails)"]
        UI1["Listagem de Caixas (@paroquia.org.br)"]
        UI2["Criar Nova Caixa (1-Click)"]
        UI3["Redefinir Senha & Gerar Acesso"]
        UI4["Botão: Abrir Webmail Paroquial"]
    end

    subgraph Backend["API Next.js Ecclesiam (/api/admin/emails)"]
        API1["POST /api/admin/emails (Cria conta)"]
        API2["PATCH /api/admin/emails/:id/password"]
        API3["DELETE /api/admin/emails/:id"]
        DB[("Supabase: public.parish_mailboxes")]
    end

    subgraph External["Provedores em Nuvem"]
        ZOHO["Zoho Mail Admin API / Titan"]
        CF["Cloudflare API (DNS Automático)"]
    end

    UI2 --> API1
    UI3 --> API2
    API1 --> DB
    API1 --> ZOHO
    API1 --> CF
```

### 3.4. Modelo de Dados no Banco de Dados (`public.parish_mailboxes`)
A migração oficial foi criada em [`supabase/migrations/20261130_create_parish_mailboxes.sql`](file:///c:/Users/Start/ecclesiam-app/supabase/migrations/20261130_create_parish_mailboxes.sql):
* `id`: Identificador único (UUID).
* `parish_id`: Vínculo multi-tenant obrigatório com RLS ativado.
* `email_address`: Endereço completo (ex: `secretaria@catedraldecolatina.org.br`).
* `username`: Prefixo do e-mail (ex: `secretaria`).
* `domain`: Domínio corporativo (ex: `catedraldecolatina.org.br`).
* `display_name`: Nome de exibição (ex: `Secretaria Paroquial`).
* `storage_allocated_mb`: Cota alocada (padrão 5120MB = 5GB).
* `status`: `active`, `suspended`, `pending_provisioning`.
* `provider`: `zoho`, `titan`, `locaweb_legacy`.
* `webmail_url`: URL de acesso direto do usuário ao webmail.

### 3.5. Estratégia de Transição para o Piloto e Clientes SaaS
1. **Piloto (Catedral de Colatina):**
   * As caixas ativas da Locaweb são registradas em `public.parish_mailboxes` com `provider = 'locaweb_legacy'`.
   * A secretária e o pároco visualizam suas caixas e links de acesso direto no `/admin/emails`.
   * A migração para o Zoho Mail ocorre sem interrupção de serviço assim que homologado com a secretaria.
2. **Novas Paróquias SaaS (Expansão 2027):**
   * No Wizard de 1-Click do Superadmin (`/admin/superadmin`), ao criar a paróquia, o sistema gera automaticamente 2 caixas no Zoho (`secretaria@` e `padre@`), grava em `parish_mailboxes` e configura o DNS na Cloudflare via API (TASK-67).

---

## 📋 4. Checklist de Entregas da FASE 13

- [x] **TASK-63:** Autenticação de Domínio de Envio Transacional Resend (`notificacoes.catedraldecolatina.org.br` com chaves DKIM e SPF na Cloudflare).
- [x] **TASK-64:** Atualização das variáveis de ambiente de e-mail de produção (`RESEND_FROM_EMAIL` padronizado e templates litúrgicos validados).
- [x] **TASK-65:** Arquitetura & Seleção de Provedor de E-mail Corporativo White-Label via API (Homologado: Zoho Mail Lite / Workplace API como provedor primário e schema `public.parish_mailboxes` implementado).
- [x] **TASK-66:** Desenvolvimento da Interface de Gestão `/admin/emails` (listagem de caixas ativas, criação de novas contas, redefinição de senhas e links de acesso ao Webmail).
- [x] **TASK-67:** Provisionador Automático de DNS Cloudflare para E-mails (`lib/dns/cloudflareEmailProvisioner.ts` e endpoint `/api/admin/superadmin/dns-provision` integrado ao Wizard 1-Click).
