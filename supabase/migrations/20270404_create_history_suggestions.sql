-- ==============================================================================
-- Migração: 20270404_create_history_suggestions.sql
-- Objetivo:
--   1. Criar tabela public.parish_history_suggestions para receber sugestões
--      de correção histórica e envio de acervo dos paroquianos em /historia.
--   2. Aplicar RLS estrito por parish_id:
--      - INSERT público apenas com status = 'pendente' e campos admin nulos.
--      - SELECT / UPDATE / DELETE restritos a admins ativos do mesmo tenant.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.parish_history_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parish_id UUID NOT NULL REFERENCES public.parishes(id) ON DELETE CASCADE,
  category VARCHAR(40) NOT NULL CHECK (
    category IN ('marco_historico', 'pastor_bispo', 'patrimonio', 'novo_fato')
  ),
  target_id VARCHAR(120),
  target_title VARCHAR(200),
  suggestion_text TEXT NOT NULL CHECK (char_length(suggestion_text) BETWEEN 10 AND 2000),
  source_reference VARCHAR(300),
  contributor_name VARCHAR(150),
  contributor_contact VARCHAR(150),
  attachment_path VARCHAR(500),
  status VARCHAR(30) NOT NULL DEFAULT 'pendente' CHECK (
    status IN ('pendente', 'em_analise', 'aplicada', 'arquivada')
  ),
  admin_note TEXT,
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_history_suggestions_parish_status
  ON public.parish_history_suggestions (parish_id, status, created_at DESC);

ALTER TABLE public.parish_history_suggestions ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'parish_history_suggestions'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.parish_history_suggestions;', pol.policyname);
  END LOOP;
END $$;

-- Público (anon / authenticated) pode enviar apenas como 'pendente' sem campos de moderação
CREATE POLICY "history_suggestions_public_insert"
  ON public.parish_history_suggestions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    parish_id IS NOT NULL
    AND status = 'pendente'
    AND admin_note IS NULL
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
  );

-- Leitura e moderação restritas a administradores ativos do mesmo tenant
CREATE POLICY "history_suggestions_select_tenant_admin"
  ON public.parish_history_suggestions
  FOR SELECT
  TO authenticated
  USING ((SELECT public.can_access_parish_admin(parish_id)));

CREATE POLICY "history_suggestions_update_tenant_admin"
  ON public.parish_history_suggestions
  FOR UPDATE
  TO authenticated
  USING ((SELECT public.can_access_parish_admin(parish_id)))
  WITH CHECK ((SELECT public.can_access_parish_admin(parish_id)));

CREATE POLICY "history_suggestions_delete_tenant_admin"
  ON public.parish_history_suggestions
  FOR DELETE
  TO authenticated
  USING ((SELECT public.can_access_parish_admin(parish_id)));

COMMENT ON TABLE public.parish_history_suggestions IS 'Sugestões de correções e colaborações históricas enviadas pelos fiéis em /historia com moderação no Admin.';
