-- ==============================================================================
-- Migração: 20270403_update_pastors_photos.sql
-- Tarefa: TASK-87 (Acervo do Clero - Fotos Históricas dos Párocos da Catedral)
-- Objetivo:
--   Atualizar image_url de 4 sacerdotes históricos localizados e padronizados
--   em 600x750 WebP em public/images/pastores/:
--     - Pe. Marcelo Luiz Basoni
--     - Pe. Simone Civallero (MCCJ)
--     - Pe. Maurício de Matos Pereira
--     - Pe. Aristides Taciano
--     - Cônego Geraldo Meyers
-- ==============================================================================

UPDATE public.parish_pastors_succession
SET image_url = '/images/pastores/pe-marcelo-luiz-basoni.webp'
WHERE id = 'e2222222-2222-2222-2222-000000000008'
  AND parish_id = 'c0000000-0000-0000-0000-000000000001';

UPDATE public.parish_pastors_succession
SET image_url = '/images/pastores/pe-simone-civallero.webp'
WHERE id = 'e2222222-2222-2222-2222-000000000012'
  AND parish_id = 'c0000000-0000-0000-0000-000000000001';

UPDATE public.parish_pastors_succession
SET image_url = '/images/pastores/pe-mauricio-de-matos-pereira.webp'
WHERE id = 'e2222222-2222-2222-2222-000000000013'
  AND parish_id = 'c0000000-0000-0000-0000-000000000001';

UPDATE public.parish_pastors_succession
SET image_url = '/images/pastores/pe-aristides-taciano.webp'
WHERE id = 'e2222222-2222-2222-2222-000000000016'
  AND parish_id = 'c0000000-0000-0000-0000-000000000001';

UPDATE public.parish_pastors_succession
SET image_url = '/images/pastores/conego-geraldo-meyers.webp'
WHERE id = 'e5555555-5555-5555-5555-555555555555'
  AND parish_id = 'c0000000-0000-0000-0000-000000000001';
