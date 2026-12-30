-- ==============================================================================
-- MIGRAÇÃO: VÍNCULO DE SACERDOTE (clergy_id) EM HORÁRIOS (mass_schedules)
-- Data: 30/12/2026
-- Descrição:
--   Permite associar opcionalmente um sacerdote da tabela public.clergy a cada
--   horário de celebração, confissão ou atendimento na escala paroquial.
-- ==============================================================================

ALTER TABLE public.mass_schedules
  ADD COLUMN IF NOT EXISTS clergy_id UUID REFERENCES public.clergy(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_mass_schedules_clergy_id
  ON public.mass_schedules(clergy_id);
