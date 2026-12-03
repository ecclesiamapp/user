-- TASK-68: Validade de Avisos da Santa Missa (Púlpito) & CEBs
-- Adiciona janela de vigência (starts_at / expires_at) e flag de leitura no Púlpito (read_at_pulpit)

ALTER TABLE public.announcements
  ADD COLUMN IF NOT EXISTS starts_at TIMESTAMPTZ DEFAULT now(),
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS read_at_pulpit BOOLEAN NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS idx_announcements_active_window
  ON public.announcements (parish_id, community_id, category, is_active, starts_at, expires_at);
