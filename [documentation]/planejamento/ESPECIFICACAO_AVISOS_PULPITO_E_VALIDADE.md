# 📢 Especificação Técnica: Avisos da Santa Missa (Púlpito), Validade & CEBs

> **Data:** 03/12/2026  
> **Origem:** Entrevista Arquitetural (`/grill-me`)  
> **Objetivo Pastoral:** Permitir que todo aviso lido no **Púlpito ao final da Santa Missa** esteja disponível para consulta rápida do paroquiano no site (Catedral e Comunidades/CEBs), com **prazo de validade** determinado pela Secretaria Paroquial para que avisos expirados saiam do ar automaticamente.

---

## 1. Modelo de Dados (`public.announcements`)

A tabela `public.announcements` já possui `community_id` (onde `NULL` = Catedral/Sede e preenchido = Comunidade/CEB) e `category` (`'aviso'`, `'noticia'`, etc.).

### Novas Colunas Necessárias (Migration SQL)
- `starts_at TIMESTAMPTZ DEFAULT now()` — data/hora de início de exibição (opcional no formulário; padrão imediato).
- `expires_at TIMESTAMPTZ NULL` — data/hora de expiração definida pela Secretaria (`NULL` = sem expiração automática, apenas para notícias perenes; obrigatório ou com preset padrão para avisos).
- `read_at_pulpit BOOLEAN NOT NULL DEFAULT true` — indica se o aviso compõe a **Folha de Avisos do Púlpito (A4)** lida ao final da Santa Missa.
- **Índice de performance:** `CREATE INDEX idx_announcements_active_window ON public.announcements (parish_id, community_id, category, is_active, starts_at, expires_at);`

### Regra de Vigência Pública
Um aviso é exibido publicamente **somente quando**:
```sql
is_active = true
AND (starts_at IS NULL OR starts_at <= now())
AND (expires_at IS NULL OR expires_at >= now())
```
*(Com blindagem de fuso horário `America/Sao_Paulo` na exibição e nos presets.)*

---

## 2. Portal Público & Menu Principal

1. **Nova Rota Dedicada: `/avisos` ("Avisos da Catedral")**
   - Separada de `/noticias` (que fica dedicada a matérias longas, cobertura de eventos e PASCOM).
   - Exibe os avisos vigentes da **Catedral (Sede)** em cards limpos (Mobile-First `>= 44px`), com destaque para avisos urgentes, data de validade ("Válido até dd/MM") e busca/filtro rápido (ex: *Todos*, *Catedral*, *Por Comunidade*).
   - Estado vazio acolhedor quando não houver avisos vigentes.
2. **Menu Principal (`CathedralHeader.tsx` + `CathedralMobileDrawer.tsx`):**
   - Inserir **"Avisos da Catedral"** (`/avisos`) com destaque no menu principal e no drawer mobile (mantendo `/noticias` como "Notícias da PASCOM").
3. **Mini-Sites das Comunidades (`/comunidades/[slug]`):**
   - Aplicar o mesmo filtro de vigência (`starts_at <= now()` e `expires_at >= now()`) no bloco `Mural de Avisos da Comunidade`, ocultando avisos vencidos automaticamente sem exigir exclusão manual da liderança da CEB.
4. **Faixa Superior (`MarqueeAvisos.tsx`):**
   - Alimentar dinamicamente a faixa superior com os avisos vigentes marcados como urgentes ou de destaque da semana (mantendo fallback seguro caso não haja registros).

---

## 3. Painel Administrativo (`/admin/conteudo` e `/admin/comunidades`)

1. **Seletor de Duração com Presets de 1 Clique + Data Personalizada:**
   - Ao criar/editar um aviso (`category = 'aviso'`), a Secretaria ou liderança da CEB escolhe entre atalhos rápidos:
     - **7 dias (Próximo Domingo)** *(padrão sugerido para avisos da Missa)*
     - **15 dias**
     - **30 dias**
     - **Fim da Semana**
     - **Data Personalizada** (`starts_at` e `expires_at`).
   - Na listagem do Admin, exibir badge de status em tempo real: `🟢 Vigente (vence em X dias)` · `🟡 Agendado` · `⚫ Expirado` (com botão de 1 clique para **Renovar +7 dias**).
2. **Modo Leitura / Impressão para o Púlpito (A4):**
   - Botão **"Imprimir Avisos do Púlpito (A4)"** em `/admin/conteudo` (e por CEB em `/admin/comunidades`) gerando folha limpa em A4 (`@media print`) com os avisos vigentes da semana, pronta para o padre ou comentarista proclamar no Ambão/Púlpito após a comunhão.
   - Nomenclatura canônica estrita: *"Avisos Paroquiais — Púlpito (A4)"*.

---

## 4. Divisão de Execução & Estimativa de Tempo

| Etapa | Escopo | Tempo Estimado |
| :--- | :--- | :---: |
| **TASK-68** | Migration SQL (`starts_at`, `expires_at`, `read_at_pulpit` + índice) e helpers de vigência em `America/Sao_Paulo` | ~15 a 20 min |
| **TASK-69** | Painel Admin (`/admin/conteudo` + `CommunityNoticesTab`): presets de duração, badges de vigência, renovar +7d e **Folha de Avisos do Púlpito (A4)** | ~35 a 45 min |
| **TASK-70** | Portal Público: página `/avisos`, destaque em `CathedralHeader` / `CathedralMobileDrawer`, filtro nas CEBs (`/comunidades/[slug]`) e `MarqueeAvisos` dinâmico | ~35 a 45 min |
| **Total** | **Módulo Completo de Avisos do Púlpito** | **~1h25 a 1h50** |
