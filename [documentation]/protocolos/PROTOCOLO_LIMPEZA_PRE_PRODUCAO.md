# 🧹 Protocolo de Limpeza Pré-Produção (Go-Live) — Ecclesiam App

Este protocolo define o procedimento seguro para **higienizar dados de teste e conteúdos *seed*** do banco Supabase (`rlcaapydcozsshafyvxx`) imediatamente antes da abertura oficial do portal para os fiéis da **Catedral de Colatina** (ou de qualquer nova paróquia cliente).

> [!CAUTION]
> **NUNCA** execute os comandos SQL abaixo sem antes gerar um backup completo local com `node scripts/backup_service.js`.

---

## 📋 1. Matriz de Decisão (O que Limpar vs. O que Preservar)

| Categoria | Tabelas Afetadas | Ação Recomendada no Go-Live |
| :--- | :--- | :--- |
| **Testes de Secretaria & Fiéis (PII)** | `mass_intentions`, `certificate_requests`, `pastoral_appointments`, `sacramental_registrations`, `tithe_registrations`, `parish_movement_registrations`, `community_activity_logs` | **Limpar 100%** dos registros criados durante homologação/testes. |
| **Conteúdo Editorial *Seed* (Clero/PASCOM)** | `pastoral_messages` (IDs `a0000000-...-001`, `002`, `010`, `011`), `announcements`, `galleries` | **Revisar no `/admin`:** substituir pelos textos/fotos oficiais aprovados pelo Pároco/Bispo/PASCOM (ou desativar com `is_active = false`). |
| **Logs de Auditoria** | `security_audit_logs` | **Preservar** (ou arquivar via backup antes de limpar entradas de teste). |
| **Estrutura Canônica & White-Label** | `parishes`, `communities`, `clergy`, `mass_schedules`, `parish_history_milestones`, `parish_pastors_succession`, `parish_sacred_heritage`, `parish_movements`, `parish_movement_events`, `tithe_transparency_items`, `tithe_faqs`, `user_profiles` | **PRESERVAR 100%** (não tocar). |

---

## 🛡️ 2. Passo a Passo Obrigatório

### Passo 1 — Backup Completo Local (Obrigatório)
Antes de qualquer `DELETE`, gere um snapshot completo das tabelas públicas no diretório `backups/`:

```powershell
node scripts/backup_service.js
```

### Passo 2 — Revisão Editorial no Painel Admin (`/admin`)
1. Acesse **`/admin/mensagens`**: confira as mensagens do **Bispo (Dom Lauro)** e do **Pároco (Pe. Irineu)**. Substitua os textos *seed* pelas mensagens oficiais ou oculte-as (`is_active = false`).
2. Acesse **`/admin/conteudo`** e **`/admin/galerias`**: remova avisos e álbuns de teste, mantendo apenas comunicados e fotos reais da Catedral/CEBs.
3. Acesse **`/admin/usuarios`**: confirme que apenas contas reais da equipe paroquial e do superadmin permanecem ativas (para limpar contas de teste no Auth, siga o [`PROTOCOLO_CLEAR_USER.md`](file:///c:/Users/Start/ecclesiam-app/%5Bdocumentation%5D/protocolos/PROTOCOLO_CLEAR_USER.md)).

### Passo 3 — Script SQL de Limpeza Operacional (Supabase SQL Editor)
Execute no **Supabase SQL Editor** (`rlcaapydcozsshafyvxx`) apenas quando for zerar os testes para o lançamento oficial:

```sql
-- ==============================================================================
-- LIMPEZA PRÉ-PRODUÇÃO (GO-LIVE) — ECCLESIAM APP
-- Pré-requisito: Backup gerado via `node scripts/backup_service.js`
-- ==============================================================================

BEGIN;

-- 1. Zerar registros de teste dos fluxos públicos de Secretaria, Dízimo e Movimentos
TRUNCATE TABLE
  public.mass_intentions,
  public.certificate_requests,
  public.pastoral_appointments,
  public.sacramental_registrations,
  public.tithe_registrations,
  public.parish_movement_registrations,
  public.community_activity_logs
RESTART IDENTITY CASCADE;

-- 2. Desativar mensagens pastorais seed (a0000000-...) caso ainda não tenham sido substituídas
UPDATE public.pastoral_messages
SET is_active = false
WHERE id IN (
  'a0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000002',
  'a0000000-0000-0000-0000-000000000010',
  'a0000000-0000-0000-0000-000000000011'
);

COMMIT;

-- 3. Conferência pós-limpeza
SELECT 'mass_intentions' AS tabela, count(*) AS total FROM public.mass_intentions
UNION ALL SELECT 'certificate_requests', count(*) FROM public.certificate_requests
UNION ALL SELECT 'pastoral_appointments', count(*) FROM public.pastoral_appointments
UNION ALL SELECT 'sacramental_registrations', count(*) FROM public.sacramental_registrations
UNION ALL SELECT 'tithe_registrations', count(*) FROM public.tithe_registrations
UNION ALL SELECT 'parish_movement_registrations', count(*) FROM public.parish_movement_registrations
UNION ALL SELECT 'pastoral_messages (ativas)', count(*) FROM public.pastoral_messages WHERE is_active = true
UNION ALL SELECT 'communities (preservadas)', count(*) FROM public.communities
UNION ALL SELECT 'clergy (preservados)', count(*) FROM public.clergy;
```

### Passo 4 — Validação Final pós-limpeza
* Acesse a Home (`/`) em aba anônima e confirme que nenhuma mensagem ou aviso de teste está visível.
* Faça **1 envio real de teste controlado** (ex.: Intenção de Missa) apenas se necessário e remova-o em seguida pelo `/admin/secretaria`.
