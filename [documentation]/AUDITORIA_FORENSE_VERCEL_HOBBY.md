# 🛡️ Auditoria Forense Preventiva & Plano de Contingência — Vercel Hobby (Next.js)
## Ecclesiam App — Catedral de Colatina & Plataforma Multi-Paróquia

> **Data da Auditoria:** 30 de Novembro de 2026  
> **Motivação:** Análise preventiva contra riscos análogos ao incidente do projeto Render (esgotamento de cota, gargalos de memória e desvios de fuso horário).  
> **Ambiente Alvo:** Vercel (Plano Hobby / Gratuito) + Supabase Free + Next.js 16  
> **Status:** Diagnóstico Completo & Blindagens P0 + P1 (100% Concluídas: Payload, Timeouts, Timezone, Cache 30d & Presigned URLs)

---

## 📌 1. Diagnóstico de Pertinência ao Ecclesiam App

Esta auditoria é **100% pertinente e de extrema prioridade** para o projeto. O lançamento do portal da Catedral está previsto para a **Solenidade do Natal 2026 (24 e 25 de Dezembro)**, momento em que haverá um pico de acessos simultâneos de paroquianos pelo smartphone.

Na Vercel Hobby, os limites são restritos e impõem encerramentos abruptos:
1. **Timeout Fatal de 10s em Serverless Functions:** Se uma chamada de IA ou YouTube demorar 10,1 segundos, o usuário recebe um erro **HTTP 504 Gateway Timeout**.
2. **Limite de 4.5 MB de Payload:** Qualquer requisição de upload (foto ou PDF) com mais de 4.5 MB é bloqueada diretamente pelo gateway da Vercel com erro **HTTP 413**.
3. **Cota de 1.000 Imagens Otimizadas/Mês no `next/image`:** O tráfego de imagens do acervo do Cláudio Costa e das 12 CEBs poderia esgotar a cota em poucos dias, fazendo a Vercel retornar **HTTP 402 (Payment Required)** e quebrar todas as fotos no portal.
4. **Fuso Horário UTC vs. Brasília (GMT-3):** A Vercel executa em UTC, fazendo com que a data mude às 21h00 em Brasília, descalibrando horários e liturgia diária.
5. **Cota de 100 GB/mês de Bandwidth:** Imagens pesadas (> 1 MB) não otimizadas em `public/` poderiam drenar a franquia de transferência rápida.

---

## 🔍 2. Matriz Forense de Vulnerabilidades Encontradas & Ações Executadas

| ID | Área / Limite Vercel | Arquivo(s) Afetado(s) | Diagnóstico Encontrado | Ação Aplicada / Status |
| :--- | :--- | :--- | :--- | :--- |
| **VULN-01** | **Payload 4.5 MB** | `lib/security/uploadValidation.ts` e `app/api/upload/route.ts` | O código declarava limite de 10MB para imagens e 25MB para PDFs, mas a Vercel corta em 4.5MB com erro 413. | ✅ **BLINDADO (P0):** Limite ajustado para 4.2 MB e adicionada checagem antecipada de `content-length` no `POST`. |
| **VULN-02** | **Bandwidth & Memória** | `public/images/pastores/dom-geraldo-lyrio-rocha.jpg` | Uma única foto bruta em disco possuía **4.68 MB (4.687.408 bytes)**, drenando dados a cada acesso. | ✅ **BLINDADO (P0):** Imagem comprimida com `sharp` para 800px a 82% de qualidade. Tamanho reduzido para **88 KB (redução de 98.1%)**. |
| **VULN-03** | **Timeout de 10s** | `lib/ai/gemini.ts` e `lib/ai/embeddings.ts` | Chamadas para a API do Google Gemini (`generateContent` e `embedContent`) usavam `fetch` sem nenhum timeout configurado. | ✅ **BLINDADO (P0):** Adicionado `signal: AbortSignal.timeout(8000)` para abortar com elegância antes do teto de 10s da Vercel. |
| **VULN-04** | **Timeout de 10s** | `app/api/youtube/latest-live/route.ts` | Consulta ao feed RSS e scraping da página `/live` do YouTube sem timeout, vulnerável a retenção de thread. | ✅ **BLINDADO (P0):** Adicionados timeouts de 4s (RSS) e 3s (Live check) com fallback instantâneo para vídeos pré-carregados. |
| **VULN-05** | **Pool de Banco de Dados** | `utils/supabase/` | Risco de esgotamento de conexões PostgreSQL (porta 5432). | 🟢 **PROTEGIDO POR DESIGN:** O projeto **não utiliza Prisma** nem conexões TCP diretas. Toda a comunicação ocorre via **Supabase PostgREST (HTTP stateless)**. |
| **VULN-06** | **Fuso Horário UTC** | `lib/timezone.ts`, `app/api/liturgia/route.ts`, `app/api/youtube/latest-live/route.ts`, `app/api/secretaria/*`, `app/noticias/*`, `app/mensagens/*`, `lib/events.ts` | Uso de `new Date().toLocaleDateString('pt-BR')` e `getFullYear()` sem especificar `timeZone: 'America/Sao_Paulo'`. | ✅ **BLINDADO (P1):** Helper canônico `lib/timezone.ts` aplicado em todas as rotas de liturgia, YouTube, protocolos da secretaria, notícias, mensagens e eventos + 4 testes unitários. |
| **VULN-07** | **Cota de Imagens (1000/mês) & Bandwidth** | `next.config.ts` | Falta de `minimumCacheTTL` configurado explicitamente no bloco `images` e cache de borda longo para `/images/*`. | ✅ **BLINDADO (P1):** Configurado `minimumCacheTTL: 2592000` (30 dias), `deviceSizes` enxuto e `Cache-Control` de 30 dias em `/images/(.*)`. |

---

## 📈 3. Plano de Contingência Priorizado (P0 / P1 / P2)

### 🚨 Nível P0 (Imediato — Risco Crítico de Queda / 504 / 413) — [CONCLUÍDO]
* [x] **P0.1: Compressão da Imagem de 4.68 MB:** Reduzida para 88 KB via `sharp` (98.1% de alívio no tráfego).
* [x] **P0.2: Blindagem de Payload 4.5 MB no Upload:** Restrição rígida em 4.2 MB e bloqueio antecipado no cabeçalho antes de alocar memória serverless.
* [x] **P0.3: Timeouts Estritos nas APIs Externas:** Inserção de `AbortSignal.timeout(8000)` em IA e 3s-4s no YouTube para impedir o erro 504 fatal da Vercel.

### 🟡 Nível P1 (Médio Prazo — Otimização de Cotas e Fuso Horário) — [100% CONCLUÍDO]
* [x] **P1.1: Fix de Fuso Horário Canônico:** Criado helper `lib/timezone.ts` travado em `America/Sao_Paulo` e aplicado nas rotas de liturgia, YouTube, protocolos da secretaria, notícias, mensagens e eventos, validado por `tests/timezone.test.ts`.
* [x] **P1.2: Blindagem da Cota de Imagens (`next.config.ts`):** Configurado `minimumCacheTTL: 2592000` (30 dias), `deviceSizes` enxuto e `Cache-Control` de 30 dias em `/images/(.*)`.
* [x] **P1.3: Upload Direto via Presigned URLs (Supabase Storage):** Criado endpoint `POST /api/upload/presign` (protegido pelo `proxy.ts` + RBAC) e helper cliente `lib/upload/directUpload.ts` integrados ao `ImageCropCompressModal` e `BookletFormModal`, permitindo envio direto de imagens (até 10 MB) e PDFs (até 25 MB) sem trafegar binário pela Vercel, validado por `tests/presigned-upload.test.ts`.

### 🟢 Nível P2 (Monitoramento & Governança) — [CHECKLIST DE PRODUÇÃO]
* [ ] **P2.1: Monitoramento Contínuo (`/api/healthz`):** Configurar monitor gratuito (ex: **UptimeRobot** a cada 5 min) apontando para `https://catedraldecolatina.org.br/api/healthz`. Isso garante alertas imediatos em caso de queda e impede a pausa automática de 7 dias do Supabase Free.
* [ ] **P2.2: Chaves de Produção na Vercel:** Cadastrar `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY` e `GEMINI_API_KEY` no painel *Settings > Environment Variables* do projeto `ecclesiamapp` na Vercel.
* [ ] **P2.3: Rate Limiting na Borda (Cloudflare):** Ativar regra gratuita de Rate Limit na Cloudflare para `/api/auth/login` e `/api/secretaria/*`, complementando o rate limiter em memória da Vercel.
* [x] **P2.4: Blindagem do Extrator de Marca IA:** Aplicado `AbortSignal.timeout(8000)` em `lib/ai/brand-extractor.ts` e `timeout(4000)` + teto de 4.2 MB em `app/api/admin/brand/extract/route.ts`.
