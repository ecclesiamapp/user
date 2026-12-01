# 🛡️ Backup e Mapeamento Integral da Zona DNS: catedraldecolatina.org.br

> **Data da Extração:** 27 de Novembro de 2026 — 20:39 (Horário Local)  
> **Fonte:** Registro.br (Usuário `CACOL663`) & Servidores Autoritativos Locaweb  
> **Titular:** MDC - Paróquia Sagrado Coração de Jesus - Catedral (CNPJ: 31.800.170/0002-65)  
> **Status:** Mapeamento de Segurança Pré-Go Live com Preservação Integral de E-mails

---

## 1. Servidores DNS Autoritativos Atuais (Registro.br)
* **Conta Cloudflare Mestre:** `ecclesiam.app@gmail.com` (`6cc6c564a0e20dec7cac91bdc30754f5`) — Migrado em 30/11/2026
* **DNS 1 (Atual):** `alina.ns.cloudflare.com`
* **DNS 2 (Atual):** `benedict.ns.cloudflare.com`
* *(Histórico anterior: `ns1/ns2.locaweb.com.br` ➔ `mallory/mike.ns.cloudflare.com`)*

---

## 2. Apontamentos de Site & Portal (Zona Cloudflare Ecclesiam App)
| Tipo | Nome | Valor / Destino | Proxy | Status / Observação |
| :--- | :--- | :--- | :---: | :--- |
| **A** | `@` (`catedraldecolatina.org.br`) | `191.252.51.206` | Proxied | IP Hospedagem Locaweb (Site Antigo preservado até virada) |
| **A** | `www` | `191.252.51.206` | Proxied | Aponta para o site antigo até virada |
| **CNAME** | `portal` | `cname.vercel-dns.com` | DNS Only | Portal Oficial Ecclesiam App na Vercel (`portal.catedraldecolatina.org.br`) |

---

## 3. Registros de E-mail Paroquial (CRÍTICOS — PRESERVAÇÃO OBRIGATÓRIA)
> ⚠️ **Atenção:** Estes registros garantem o funcionamento contínuo do e-mail da secretaria, pároco e clero da Catedral. Nunca devem ser deletados.

| Tipo | Nome | Prioridade / Valor | Descrição |
| :--- | :--- | :--- | :--- |
| **MX** | `@` | `10 mx.core.locaweb.com.br.` | Servidor MX Primário Locaweb |
| **MX** | `@` | `20 mx.a.locaweb.com.br.` | Servidor MX Secundário Locaweb |
| **MX** | `@` | `20 mx.b.locaweb.com.br.` | Servidor MX Secundário Locaweb |
| **MX** | `@` | `20 mx.jk.locaweb.com.br.` | Servidor MX Secundário Locaweb |

---

## 4. Registros de Autenticação, SPF e Validação (TXT)
| Tipo | Nome | Valor | Finalidade |
| :--- | :--- | :--- | :--- |
| **TXT** | `@` | `v=spf1 include:_spf.locaweb.com.br -all` | SPF Antispam Oficial Locaweb (Evita que e-mails caiam no lixo) |
| **TXT** | `@` | `google-site-verification=7jwap_oSDXjKrDcNbj3g5FHRNCQB9XFWfRdwQCiDKbY` | Verificação de Propriedade no Google Search Console |

---

## 5. Subdomínios e Serviços de Webmail / Correio Eletrônico
| Subdomínio | Tipo | Destino | Observação |
| :--- | :--- | :--- | :--- |
| `webmail` | **CNAME** | `webmail.ita.locamail.com.br.` | Interface Webmail dos funcionários |
| `mail` | **CNAME** | `mail.ita.locamail.com.br.` | Acesso a clientes de e-mail (Outlook/Thunderbird) |
| `pop` | **CNAME** | `mail.ita.locamail.com.br.` | Protocolo POP3 |
| `smtp` | **CNAME** | `mail.ita.locamail.com.br.` | Envio SMTP |
| `imap` | **CNAME** | `mail.ita.locamail.com.br.` | Protocolo IMAP |
| `autodiscover` | **CNAME** | `autodiscover.email.locaweb.com.br.` | Configuração automática de contas de e-mail |
| `ftp` | **CNAME** | `catedraldecolatina.org.br.` | Acesso FTP legado |

---

## 6. Estratégia de Migração para Cloudflare (TASK-12)
Ao cadastrar o domínio na Cloudflare:
1. Replicar 100% dos registros acima na zona Cloudflare.
2. Garantir que os registros de e-mail (`MX`, `TXT`, `mail`, `pop`, `smtp`, `imap`, `webmail`) fiquem em **DNS Only (Nuvem Cinza)** para não interceptar tráfego de e-mail.
3. Para o site novo:
   * Criar `portal.catedraldecolatina.org.br` (`CNAME` -> `cname.vercel-dns.com`) com **Nuvem Laranja (Proxy)**.
   * Manter `@` e `www` apontando para `191.252.51.206` até o momento oficial da virada.

---

## 7. Subdomínio Dedicado para E-mails Transacionais Resend (TASK-63 & TASK-64)
Para garantir 100% de entrega no Inbox (sem spam) e isolar totalmente os e-mails transacionais do Ecclesiam App da infraestrutura legada da Locaweb, os seguintes registros devem ser inseridos na Cloudflare:

* **Subdomínio:** `notificacoes.catedraldecolatina.org.br` (Região Resend: **São Paulo `sa-east-1`** — ID: `01a09786-2ae0-4708-9413-f7e691b94362`)
* **Status do Proxy Cloudflare:** **DNS Only (Nuvem Cinza)** obrigatório para todos.

| Tipo | Nome | Valor / Destino | TTL | Finalidade |
| :--- | :--- | :--- | :--- | :--- |
| **TXT** | `resend._domainkey.notificacoes` | `p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCs9mey2pI3qXFTRaK6Da9w+TgB1Pm1qcJRZ7gKnfUs9M/K6W0q65qvnQx/UW9fYxsnraFgx2MtmAUop5FJz9PvqGH266zZB4TNj5QSzXNcDdxxDwrKfDnxTUfbGI2H+TAeAnlJKXpr+q3mKAqGh7LKp8gjz9vqpd7ueakkdLALjwIDAQAB` | Auto | Assinatura Criptográfica DKIM Anti-Spam (Resend) |
| **CNAME** | `rsend.notificacoes` | `rsend-sae1.forge.rmta.net` | Auto | SPF / Envelope Routing Dedicado (`sa-east-1`) — **DNS Only** |
| **CNAME** | `send.notificacoes` | `send.forge.rmta.net` | Auto | SPF / Envio Dedicado Resend — **DNS Only** |
| **TXT** | `_dmarc.notificacoes` | `v=DMARC1; p=none; rua=mailto:secretaria@catedraldecolatina.org.br` | Auto | Política Canônica DMARC (Opcional/Recomendado) |

### Próximo Passo no Resend / Cloudflare:
1. Na aba do Resend (`https://resend.com/domains/add/01a09786-2ae0-4708-9413-f7e691b94362`), clique em **"Cloudflare Auto configure"** (ou adicione os registros acima manualmente na Cloudflare em **DNS Only**) e depois clique em **"I've already added the records"** para obter o status **Verified**.
2. `RESEND_API_KEY` e `RESEND_FROM_EMAIL` já estão configurados na Vercel e no `.env.local`.
