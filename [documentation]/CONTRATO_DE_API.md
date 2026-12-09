# Contrato das APIs — Ecclesiam App (`app/api/*`)

> **Objetivo:** Catálogo único de referência para todos os endpoints HTTP do `ecclesiam-app`, consolidando métodos, autenticação, contratos de entrada/saída e códigos de erro retornados pelo back-end.
> **Fonte:** Mapeamento direto das 22 rotas em `app/api/**/route.ts`.

---

## 1. Convenções Globais

- **Formato:** JSON (`application/json`), exceto `POST /api/upload` (`multipart/form-data`).
- **Rate Limiting:** Rotas públicas e de IA utilizam guarda de taxa e retornam `429 Too Many Requests` com `{ ok?: false, error: string }`.
- **Erros Padrão:** `{ error: string }` ou `{ ok: false, error: string }`.
- **Multi-Tenancy:** Operações administrativas exigem sessão autenticada e isolamento por `parish_id` / papel (`role`).

---

## 2. Autenticação & Acesso (`/api/auth/*` e `/api/pilot-access`)

| Rota | Método | Autenticação | Entrada Esperada | Respostas & Códigos |
| :--- | :--- | :--- | :--- | :--- |
| `/api/auth/login` | `POST` | Pública (Rate-limited) | `{ email, password }` | `200`: sessão criada; `400`: campos inválidos; `401`: credenciais inválidas; `403`: conta bloqueada/pendente; `429`: rate limit; `500`: erro interno |
| `/api/auth/logout` | `POST` | Sessão | — | `200`: `{ ok: true }` (limpa cookies); `500`: erro interno |
| `/api/auth/magic-link` | `POST` | Pública (Rate-limited) | `{ email }` | `200`: `{ ok: true, message }` (resposta uniforme anti-enumeração); `400`: e-mail inválido; `429`: rate limit; `500`: erro interno |
| `/api/auth/request-access` | `POST` | Pública (Rate-limited) | `{ name, email, parish/role... }` | `200`: `{ ok: true }`; `400`: validação; `409`: solicitação/usuário duplicado; `429`: rate limit; `500`: erro interno |
| `/api/auth/session` | `GET` | Cookie de Sessão | — | `200`: `{ user, role, ... }` ou `{ user: null }`; `500`: erro interno |
| `/api/pilot-access` | `POST` / `DELETE` | Pública (`STAGING_GATE_PASSWORD`) | `POST`: `{ password, redirectTo? }` | `POST` `200`: `{ ok: true, redirectTo }`; `400`/`401`/`429`/`500` · `DELETE` `200`: `{ ok: true }` |

---

## 3. Secretaria Paroquial (`/api/secretaria/*`)

Todas as rotas da Secretaria são públicas para o fiel (com rate limit e validação estrita de entrada):

| Rota | Método | Entrada Esperada | Respostas & Códigos |
| :--- | :--- | :--- | :--- |
| `/api/secretaria/appointments` | `POST` | Dados de agendamento pastoral (nome, contato, padre/horário, motivo) | `200`: `{ ok: true, ... }`; `400`: validação; `429`: rate limit; `500`: erro interno |
| `/api/secretaria/certificates` | `POST` | Dados de solicitação de certidão (batismo, crisma, matrimônio) | `200`: `{ ok: true, ... }`; `400`: validação; `429`: rate limit; `500`: erro interno |
| `/api/secretaria/intentions` | `POST` | Dados de intenção de Santa Missa (Púlpito, sigilo, data/horário) | `200`: `{ ok: true, ... }`; `400`: validação; `429`: rate limit/dedup; `500`: erro interno |
| `/api/secretaria/sacraments` | `POST` | Dados de inscrição/solicitação sacramental | `200`: `{ ok: true, ... }`; `400`: validação; `429`: rate limit; `500`: erro interno |

---

## 4. Portal Público, Liturgia, Mídia & Saúde

| Rota | Método | Autenticação | Entrada / Comportamento | Respostas & Códigos |
| :--- | :--- | :--- | :--- | :--- |
| `/api/healthz` | `GET` | Pública | Verifica conectividade com Supabase | `200`: saudável; `503`: dependência indisponível; `500`: erro interno |
| `/api/liturgia` | `GET` | Pública | Retorna liturgia diária normalizada (com fallback seguro) | `200`: JSON normalizado ou objeto fallback |
| `/api/youtube/latest-live` | `GET` | Pública | Busca última live/transmissão do canal oficial (com fallback) | `200`: `{ ... }` (payload real ou fallback) |
| `/api/dizimo/register` | `POST` | Pública (Rate-limited) | Cadastro pastoral de intenção/contato (sem transação bancária; escopo delimitado frente ao THEOS) | `200`: `{ ..., deduplicated? }`; `400`: e-mail/corpo inválido; `429`: rate limit; `500`: erro interno |
| `/api/notifications` | `POST` | Segredo Interno (`INTERNAL_NOTIFICATION_SECRET`) + Rate limit | `{ type, ... }` | `200`: enviada; `400`: payload/tipo desconhecido; `429`: rate limit; `500`: erro interno |

---

## 5. Upload de Mídia (`/api/upload/*`)

| Rota | Método | Entrada Esperada | Respostas & Códigos |
| :--- | :--- | :--- | :--- |
| `/api/upload` | `POST` | `FormData` com arquivo de mídia | `200`: `{ url, ... }`; `400`: arquivo ausente/inválido; `413`: tamanho excedido; `502`: falha no storage; `500`: erro interno |
| `/api/upload/presign` | `POST` | JSON com metadados do arquivo (nome, tipo, tamanho) | `200`: URL pré-assinada; `400`: metadados inválidos; `502`: falha no storage; `500`: erro interno |

---

## 6. Administração, Marca, IA & Infraestrutura (`/api/admin/*`)

| Rota | Método | Autenticação | Entrada / Finalidade | Respostas & Códigos |
| :--- | :--- | :--- | :--- | :--- |
| `/api/admin/ai-assistant` | `GET` / `POST` | Sessão Admin + Quota IA | `GET`: status do assistente · `POST`: `{ prompt/messages, ... }` | `200`: resposta IA; `400`: payload inválido; `403`: sem permissão; `404`: não encontrado; `429`: cota diária; `500`: erro interno |
| `/api/admin/ai/sync-database` | `GET` / `POST` | Sessão Admin + Quota IA | Sincronização de embeddings/base RAG | `200`: status/resultado; `403`/`404`/`429`/`500` |
| `/api/admin/brand/extract` | `POST` | Sessão Admin + Rate limit | Extração de identidade visual / paleta / logo via IA | `200`: tokens extraídos; `400`: formato inválido; `403`: sem permissão; `413`: arquivo grande; `429`: rate limit |
| `/api/admin/emails` | `GET` / `POST` / `PATCH` / `DELETE` | Sessão Admin | Gestão de caixas postais/endereços paroquiais | `200`: lista/operação; `400`: dados inválidos; `409`: conflito/duplicado; `500`: erro interno |
| `/api/admin/superadmin/dns-provision` | `POST` | Superadmin | Provisionamento automatizado de registros DNS/e-mail na Cloudflare | `200`: registros aplicados; `400`: parâmetros inválidos; `500`: erro interno |

---

## 7. Checklist de Evolução

- Sempre que uma nova rota for criada em `app/api/`, atualizar esta tabela antes do deploy.
- Nunca expor stack traces internos em respostas `500` para o cliente final.
