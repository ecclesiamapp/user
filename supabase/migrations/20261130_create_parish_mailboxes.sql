-- Migração: 20261130_create_parish_mailboxes.sql
-- FASE 13: Módulo de E-mails Paroquiais, Caixas Postais SaaS & Autenticação de Envio (TASK-65 & TASK-66)
-- Descrição: Tabela para gerenciar caixas corporativas de e-mail por paróquia multi-tenant.

CREATE TABLE IF NOT EXISTS public.parish_mailboxes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parish_id UUID NOT NULL REFERENCES public.parishes(id) ON DELETE CASCADE,
    email_address VARCHAR(255) NOT NULL UNIQUE,
    username VARCHAR(100) NOT NULL,
    domain VARCHAR(255) NOT NULL,
    display_name VARCHAR(150) NOT NULL,
    storage_allocated_mb INT NOT NULL DEFAULT 5120, -- 5GB padrão
    storage_used_mb INT NOT NULL DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending_provisioning')),
    provider VARCHAR(50) NOT NULL DEFAULT 'zoho' CHECK (provider IN ('zoho', 'titan', 'locaweb_legacy')),
    external_mailbox_id VARCHAR(255),
    webmail_url VARCHAR(500) DEFAULT 'https://mail.zoho.com',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Índices para consultas frequentes e isolamento multi-tenant
CREATE INDEX IF NOT EXISTS idx_parish_mailboxes_parish_id ON public.parish_mailboxes(parish_id);
CREATE INDEX IF NOT EXISTS idx_parish_mailboxes_status ON public.parish_mailboxes(status);
CREATE INDEX IF NOT EXISTS idx_parish_mailboxes_email ON public.parish_mailboxes(email_address);

-- Habilita Row Level Security (RLS)
ALTER TABLE public.parish_mailboxes ENABLE ROW LEVEL SECURITY;

-- Política de RLS: Pároco/Secretária gerencia caixas da sua própria paróquia; Superadmin gerencia todas
CREATE POLICY "Gestão de caixas postais por paróquia e superadmin"
ON public.parish_mailboxes
FOR ALL
USING (
    parish_id = (SELECT parish_id FROM public.user_profiles WHERE user_id = auth.uid())
    OR (SELECT role FROM public.user_profiles WHERE user_id = auth.uid()) = 'superadmin'
)
WITH CHECK (
    parish_id = (SELECT parish_id FROM public.user_profiles WHERE user_id = auth.uid())
    OR (SELECT role FROM public.user_profiles WHERE user_id = auth.uid()) = 'superadmin'
);

-- Comentários canônicos e de governança
COMMENT ON TABLE public.parish_mailboxes IS 'Registro e gestão de contas de e-mail corporativo institucionais vinculadas às paróquias clientes do Ecclesiam App SaaS.';
COMMENT ON COLUMN public.parish_mailboxes.email_address IS 'Endereço completo de e-mail (ex: secretaria@catedraldecolatina.org.br).';
COMMENT ON COLUMN public.parish_mailboxes.storage_allocated_mb IS 'Cota de armazenamento da caixa em megabytes (padrão 5120MB = 5GB).';
COMMENT ON COLUMN public.parish_mailboxes.provider IS 'Provedor de infraestrutura de correio (zoho, titan ou locaweb_legacy).';
