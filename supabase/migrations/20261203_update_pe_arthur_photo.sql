-- Atualiza a foto oficial do Pe. Arthur Francisco Juliatti dos Santos nos 2 mandatos (1987-1990 e 2001-2008)
UPDATE public.parish_pastors_succession
SET image_url = '/images/pastores/pe-arthur-francisco-juliatti.webp'
WHERE parish_id = 'c0000000-0000-0000-0000-000000000001'
  AND category = 'pastor'
  AND id IN (
    'e2222222-2222-2222-2222-000000000007',
    'e2222222-2222-2222-2222-000000000011'
  );
