-- ==============================================================================
-- Migração: 20270405_update_active_clergy_photos.sql
-- Objetivo:
--   Sincronizar photo_url dos 4 sacerdotes ativos em public.clergy com as fotos
--   oficiais em WebP já presentes em public/images/pastores/.
-- ==============================================================================

UPDATE public.clergy
SET photo_url = '/images/pastores/pe-irineu-claudino-sales.webp'
WHERE id = '904c8dbf-16c3-4eae-a6e0-cb04b4411b42';

UPDATE public.clergy
SET photo_url = '/images/pastores/pe-adilson-ramos-de-melo.webp'
WHERE id = 'c0000000-0000-0000-0000-000000000004';

UPDATE public.clergy
SET photo_url = '/images/pastores/pe-deivid-pereira.webp'
WHERE id = 'efe3cd65-c7d5-4820-a85d-f34960cac5b0';

UPDATE public.clergy
SET photo_url = '/images/pastores/pe-ernandes-fantin.webp'
WHERE id = '0b4e63fc-dfc4-487e-8816-47d4ac35d2c5';
