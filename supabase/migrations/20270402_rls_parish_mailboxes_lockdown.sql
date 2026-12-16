-- ==============================================================================
-- Migração: 20270402_rls_parish_mailboxes_lockdown.sql
-- Tarefa: TASK-85 (FASE 18: Blindagem de Segurança & Conformidade Pré-Go-Live)
-- Objetivo:
--   1. Garantir isolamento estrito por parish_id na tabela public.parish_mailboxes.
--   2. Restringir leitura e escrita apenas a usuários autenticados ativos com
--      papel autorizado ('superadmin', 'paroco', 'secretaria'), alinhado com
--      app/api/admin/emails/route.ts e 20270401_audit_rls_tenant_lockdown.sql.
--   3. Substituir políticas antigas por políticas granulares (SELECT/INSERT/UPDATE/DELETE)
--      com InitPlan caching ((SELECT ...)).
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. ÍNDICE DE TENANT (GARANTIA IDEMPOTENTE)
-- ------------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_parish_mailboxes_parish_id
  ON public.parish_mailboxes (parish_id);

-- ------------------------------------------------------------------------------
-- 2. FUNÇÃO AUXILIAR DE AUTORIZAÇÃO ESTRITA PARA CAIXAS POSTAIS
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.can_manage_parish_mailboxes(target_parish_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    public.is_active_superadmin()
    OR (
      target_parish_id IS NOT NULL
      AND public.get_active_admin_parish_id() = target_parish_id
      AND public.get_active_admin_role() IN ('paroco', 'secretaria')
    );
$$;

REVOKE ALL ON FUNCTION public.can_manage_parish_mailboxes(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_manage_parish_mailboxes(uuid) TO authenticated;

-- ------------------------------------------------------------------------------
-- 3. LOCKDOWN DE RLS EM public.parish_mailboxes
-- ------------------------------------------------------------------------------

DO $$
DECLARE
  pol record;
BEGIN
  IF to_regclass('public.parish_mailboxes') IS NOT NULL THEN
    ALTER TABLE public.parish_mailboxes ENABLE ROW LEVEL SECURITY;

    FOR pol IN
      SELECT policyname
      FROM pg_policies
      WHERE schemaname = 'public'
        AND tablename = 'parish_mailboxes'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.parish_mailboxes;', pol.policyname);
    END LOOP;

    CREATE POLICY "parish_mailboxes_select_tenant_admin"
      ON public.parish_mailboxes
      FOR SELECT
      TO authenticated
      USING ((SELECT public.can_manage_parish_mailboxes(parish_id)));

    CREATE POLICY "parish_mailboxes_insert_tenant_admin"
      ON public.parish_mailboxes
      FOR INSERT
      TO authenticated
      WITH CHECK (
        parish_id IS NOT NULL
        AND (SELECT public.can_manage_parish_mailboxes(parish_id))
      );

    CREATE POLICY "parish_mailboxes_update_tenant_admin"
      ON public.parish_mailboxes
      FOR UPDATE
      TO authenticated
      USING ((SELECT public.can_manage_parish_mailboxes(parish_id)))
      WITH CHECK (
        parish_id IS NOT NULL
        AND (SELECT public.can_manage_parish_mailboxes(parish_id))
      );

    CREATE POLICY "parish_mailboxes_delete_tenant_admin"
      ON public.parish_mailboxes
      FOR DELETE
      TO authenticated
      USING ((SELECT public.can_manage_parish_mailboxes(parish_id)));
  END IF;
END $$;
