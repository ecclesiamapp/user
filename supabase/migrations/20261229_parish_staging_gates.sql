-- ==============================================================================
-- MIGRAÇÃO: GATE DE HOMOLOGAÇÃO SAAS MULTI-PARÓQUIA (SUPERADMIN)
-- Data: 29/12/2026
-- Descrição:
--   Cria a tabela isolada public.parish_staging_gates para gerenciar o modal de
--   acesso de homologação (/acesso-piloto) por paróquia, com senha criptografada,
--   versionamento de sessão, textos editáveis, logo e hosts de homologação.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.parish_staging_gates (
  parish_id UUID PRIMARY KEY REFERENCES public.parishes(id) ON DELETE CASCADE,
  gate_enabled BOOLEAN NOT NULL DEFAULT false,
  staging_hosts TEXT[] NOT NULL DEFAULT '{}',
  gate_password_encrypted TEXT,
  gate_version INTEGER NOT NULL DEFAULT 1,
  gate_badge_text TEXT NOT NULL DEFAULT 'Ambiente de Homologação',
  gate_title TEXT,
  gate_subtitle TEXT NOT NULL DEFAULT 'Portal em fase final de implantação. Acesso restrito à equipe pastoral e comunicação.',
  gate_button_text TEXT NOT NULL DEFAULT 'Acessar Portal Piloto',
  gate_footer_text TEXT,
  gate_logo_url TEXT,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Índice GIN para lookup rápido por hostname em staging_hosts
CREATE INDEX IF NOT EXISTS idx_parish_staging_gates_hosts
  ON public.parish_staging_gates USING GIN (staging_hosts);

-- Trigger de updated_at automático
CREATE OR REPLACE FUNCTION public.touch_parish_staging_gates_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_parish_staging_gates_updated_at ON public.parish_staging_gates;
CREATE TRIGGER trg_parish_staging_gates_updated_at
  BEFORE UPDATE ON public.parish_staging_gates
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_parish_staging_gates_updated_at();

-- RLS Estrito: Apenas Super Admin autenticado (e service_role no servidor)
ALTER TABLE public.parish_staging_gates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Superadmin gerencia gates de homologacao" ON public.parish_staging_gates;
CREATE POLICY "Superadmin gerencia gates de homologacao"
  ON public.parish_staging_gates
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.user_profiles up
      WHERE up.user_id = auth.uid()
        AND up.role = 'superadmin'
        AND COALESCE(up.status, 'ativo') IN ('ativo', 'active')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.user_profiles up
      WHERE up.user_id = auth.uid()
        AND up.role = 'superadmin'
        AND COALESCE(up.status, 'ativo') IN ('ativo', 'active')
    )
  );

-- Seed inicial idempotente para a Paróquia Piloto (Catedral) se existir
INSERT INTO public.parish_staging_gates (
  parish_id,
  gate_enabled,
  staging_hosts,
  gate_badge_text,
  gate_title,
  gate_subtitle,
  gate_button_text,
  gate_footer_text
)
SELECT
  p.id,
  true,
  ARRAY['portal.catedraldecolatina.org.br'],
  'Ambiente de Homologação',
  p.name,
  'Novo portal em fase final de implantação para a Solenidade do Natal 2026. Acesso restrito à equipe pastoral e comunicação.',
  'Acessar Portal Piloto',
  COALESCE(p.diocese, 'Diocese de Colatina') || ' • Acesso protegido'
FROM public.parishes p
WHERE p.id = 'c0000000-0000-0000-0000-000000000001'
   OR p.slug ILIKE '%catedral%'
LIMIT 1
ON CONFLICT (parish_id) DO NOTHING;
