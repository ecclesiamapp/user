-- ==============================================================================
-- Migração: 20261226_ano_jubilar_2026_2027.sql
-- Módulo: Programação do Ano Jubilar Paroquial (100 Anos • 2026–2027)
-- Paróquia Piloto: Catedral do Sagrado Coração de Jesus (Colatina/ES)
-- ==============================================================================

-- 1. Estender CHECK constraint de event_type para suportar 'ano_jubilar'
ALTER TABLE public.parish_special_events
  DROP CONSTRAINT IF EXISTS parish_special_events_event_type_check;

ALTER TABLE public.parish_special_events
  ADD CONSTRAINT parish_special_events_event_type_check
  CHECK (
    event_type IN (
      'copadroeira',
      'padroeiro_matriz',
      'liturgico_global',
      'padroeiro_ceb',
      'solenidade_especial',
      'ano_jubilar'
    )
  );

-- 2. Campos opcionais para horário e local resumido na linha do tempo jubilar
ALTER TABLE public.parish_special_events
  ADD COLUMN IF NOT EXISTS event_time_label text,
  ADD COLUMN IF NOT EXISTS location_label text;

-- 3. Seed idempotente dos 20 Eventos Jubilares (Dez/2026 a Dez/2027)
INSERT INTO public.parish_special_events (
  parish_id,
  title,
  slug,
  event_type,
  theme,
  motto,
  description,
  start_date,
  end_date,
  event_time_label,
  location_label,
  is_featured_home,
  status,
  color_preset,
  primary_color,
  secondary_color,
  accent_color
)
SELECT
  p.id,
  v.title,
  v.slug,
  'ano_jubilar',
  v.theme,
  'Sagrado Coração de Jesus: fonte de graça, misericórdia e vida comunitária!',
  v.description,
  v.start_date::date,
  v.end_date::date,
  v.event_time_label,
  v.location_label,
  false,
  'destaque_ativo',
  'sagrado_coracao',
  '#681317',
  '#B47F18',
  '#FAF6F0'
FROM (
  VALUES
    (
      'Abertura do Ano Jubilar Paroquial',
      'jubilar-2026-12-abertura',
      'Todas as comunidades reunidas na Catedral, com entrega do Estandarte Jubilar',
      'Celebração solene de abertura do Ano Jubilar dos 100 Anos da Paróquia Sagrado Coração de Jesus, reunindo todas as 12 Comunidades Eclesiais de Base (CEBs) na Catedral para a entrega do Estandarte Jubilar.',
      '2026-12-24',
      '2026-12-24',
      '19h',
      'Catedral • Nível Paroquial'
    ),
    (
      'Recondução da Imagem de Nossa Senhora da Saúde e Missa com os Enfermos',
      'jubilar-2027-01-nossa-senhora-saude',
      'Celebrada por Dom Décio; marca o retorno da Missa Votiva de Nossa Senhora da Saúde (todo dia 21, às 15h)',
      'Santa Missa com os Enfermos presidida por Dom Décio na recondução da Imagem de Nossa Senhora da Saúde, marcando o retorno mensal da Missa Votiva todo dia 21 de cada mês, às 15h.',
      '2027-01-21',
      '2027-01-21',
      '19h',
      'Catedral • Nível Paroquial'
    ),
    (
      'Jornada Catequética sobre a Espiritualidade do Sagrado Coração de Jesus',
      'jubilar-2027-02-jornada-catequetica',
      'Assessoria: Pe. Elomar Ribeiro de Souza (S.J.)',
      'Formação catequética e espiritual aprofundando a devoção e a espiritualidade do Sagrado Coração de Jesus, com assessoria do Pe. Elomar Ribeiro de Souza (S.J.).',
      '2027-02-13',
      '2027-02-13',
      '15h',
      'Catedral • Nível Paroquial'
    ),
    (
      'Tarde de Espiritualidade — Quaresma e Páscoa 2027',
      'jubilar-2027-03-tarde-espiritualidade',
      'Preparação espiritual para o Tempo Quaresmal e Pascal',
      'Tarde de oração, escuta da Palavra e espiritualidade quaresmal reunindo as Comunidades N. Sra. de Guadalupe, N. Sra. da Penha, Sagrada Família e Catedral.',
      '2027-03-06',
      '2027-03-06',
      '15h',
      'CEBs N. Sra. de Guadalupe, N. Sra. da Penha, Sagrada Família e Catedral'
    ),
    (
      'Domingo de Páscoa e da Ressurreição do Senhor',
      'jubilar-2027-03-pascoa',
      'Celebração Pascal do Ano Jubilar',
      'Solene celebração da Ressurreição do Senhor na madrugada do Domingo de Páscoa do Ano Jubilar.',
      '2027-03-28',
      '2027-03-28',
      '05h',
      'Catedral • Nível Paroquial'
    ),
    (
      'Apresentação Cultural — Teatro da Ressurreição',
      'jubilar-2027-04-teatro-ressurreicao',
      'Comunidade Católica Shalom',
      'Apresentação cultural e evangelizadora do Teatro da Ressurreição conduzida pela Comunidade Católica Shalom na Catedral.',
      '2027-04-10',
      '2027-04-10',
      '19h',
      'Catedral • Nível Paroquial'
    ),
    (
      'Romaria Paroquial ao Santuário Nossa Senhora da Saúde',
      'jubilar-2027-05-romaria-ibiracu',
      'Domingo de Pentecostes',
      'Peregrinação jubilar de toda a paróquia ao Santuário Diocesano Nossa Senhora da Saúde, em Ibiraçu, no Domingo de Pentecostes.',
      '2027-05-16',
      '2027-05-16',
      '10h30',
      'Santuário N. Sra. da Saúde (Ibiraçu) • Nível Paroquial'
    ),
    (
      'Novena em honra ao Sagrado Coração de Jesus nas comunidades',
      'jubilar-2027-05-novena-sagrado-coracao',
      'Peregrinação novenal nas CEBs e na Catedral',
      'Nove noites de oração, novena e celebração em honra ao Padroeiro Sagrado Coração de Jesus em todas as Comunidades (CEBs) e na Catedral.',
      '2027-05-25',
      '2027-06-03',
      '19h',
      'Catedral • CEBs'
    ),
    (
      'Solenidade de Corpus Christi',
      'jubilar-2027-05-corpus-christi',
      'Celebração eucarística e procissão em nível da cidade',
      'Solenidade do Santíssimo Corpo e Sangue de Cristo reunindo as paróquias e comunidades da cidade de Colatina.',
      '2027-05-27',
      '2027-05-27',
      '19h',
      'Nível da Cidade'
    ),
    (
      'Solenidade do Sagrado Coração de Jesus',
      'jubilar-2027-06-solenidade-sagrado-coracao',
      'Festa do Padroeiro da Catedral e da Diocese',
      'Dia maior da Solenidade do Sagrado Coração de Jesus, com Santas Missas solenes às 09h e às 17h na Catedral.',
      '2027-06-04',
      '2027-06-04',
      '09h e 17h',
      'Catedral • Nível Paroquial'
    ),
    (
      'Jornada Catequética — Amoris Laetitia (Papa Francisco)',
      'jubilar-2027-06-jornada-amoris-laetitia',
      'Pastoral Familiar, ECC, Pastoral da Escuta, Min. da Palavra e aberto a todos',
      'Encontro formativo sobre a exortação apostólica Amoris Laetitia, envolvendo Pastoral Familiar, ECC, Pastoral da Escuta, Ministério da Palavra e aberto a toda a comunidade.',
      '2027-06-12',
      '2027-06-12',
      '15h',
      'Catedral • Nível Paroquial'
    ),
    (
      'Apresentação Cultural — Orquestra Dedilharcos',
      'jubilar-2027-07-orquestra-dedilharcos',
      'Concerto comemorativo do Ano Jubilar',
      'Noite cultural especial com apresentação da Orquestra Dedilharcos na Catedral em homenagem ao Centenário Paroquial.',
      '2027-07-17',
      '2027-07-17',
      '19h',
      'Catedral • Nível Paroquial'
    ),
    (
      'Semana Nacional da Família',
      'jubilar-2027-08-semana-familia',
      'Envolvimento dos movimentos EAC, EJC, ECC e Pastoral Familiar',
      'Semana dedicada à oração e valorização das famílias com participação ativa do EAC, EJC, ECC e Pastoral Familiar em nível paroquial.',
      '2027-08-08',
      '2027-08-14',
      'Programação Paroquial',
      'Nível Paroquial'
    ),
    (
      'Audiência Extraordinária — 100 Anos da Paróquia Sagrado Coração de Jesus',
      'jubilar-2027-08-audiencia-camara',
      'Sessão solene comemorativa na Câmara Municipal de Colatina',
      'Homenagem cívica e histórica em Audiência Extraordinária pelos 100 Anos da Paróquia Sagrado Coração de Jesus na Câmara Municipal de Colatina.',
      '2027-08-19',
      '2027-08-19',
      '19h',
      'Câmara Municipal de Colatina • Nível Paroquial'
    ),
    (
      'Semana Bíblica',
      'jubilar-2027-08-semana-biblica',
      'Estudo e vivência da Palavra de Deus',
      'Três noites de aprofundamento bíblico paroquial no Auditório Bento XVI, abrindo as celebrações do Mês da Bíblia.',
      '2027-08-31',
      '2027-09-02',
      '19h',
      'Auditório Bento XVI'
    ),
    (
      'Encenação Bíblica — Encerramento do Mês da Bíblia',
      'jubilar-2027-09-encenacao-biblica',
      'Comemoração ao Dia da Bíblia',
      'Encenação bíblica comunitária na Catedral celebrando o Dia da Bíblia e o encerramento do Mês da Bíblia.',
      '2027-09-25',
      '2027-09-25',
      '18h',
      'Catedral • Nível Paroquial'
    ),
    (
      'Vivência Missionária em todas as CEBs',
      'jubilar-2027-10-vivencia-missionaria',
      'Encerramento com a Santa Missa nas Comunidades',
      'Domingo missionário jubilar com visitas, evangelização e encerramento com a Santa Missa em todas as Comunidades Eclesiais de Base (CEBs).',
      '2027-10-24',
      '2027-10-24',
      '08h',
      'CEBs'
    ),
    (
      'Jornada Catequética — Magnifica Humanitas',
      'jubilar-2027-11-magnifica-humanitas',
      'Assessoria: Pe. César Alves (S.J.)',
      'Jornada de formação e espiritualidade com o tema Magnifica Humanitas, assessorada pelo Pe. César Alves (S.J.).',
      '2027-11-06',
      '2027-11-06',
      '15h',
      'Catedral • Nível Paroquial'
    ),
    (
      'Tarde de Espiritualidade — Advento/Natal',
      'jubilar-2027-12-tarde-espiritualidade',
      'Preparação espiritual para o Natal do Centenário',
      'Tarde de espiritualidade do Advento reunindo as Comunidades N. Sra. de Guadalupe, N. Sra. da Penha, Sagrada Família e Catedral.',
      '2027-12-04',
      '2027-12-04',
      '15h',
      'CEBs N. Sra. de Guadalupe, N. Sra. da Penha, Sagrada Família e Catedral'
    ),
    (
      'Encerramento do Ano Jubilar',
      'jubilar-2027-12-encerramento',
      'Grande Celebração de Encerramento do Ano Jubilar',
      'Solene Celebração Eucarística de ação de graças e encerramento oficial do Ano Jubilar dos 100 Anos da Paróquia Sagrado Coração de Jesus.',
      '2027-12-24',
      '2027-12-24',
      '19h',
      'Catedral • Nível Paroquial'
    )
) AS v(title, slug, theme, description, start_date, end_date, event_time_label, location_label)
CROSS JOIN (
  SELECT id FROM public.parishes ORDER BY created_at ASC LIMIT 1
) AS p
ON CONFLICT (parish_id, slug) DO UPDATE SET
  title = EXCLUDED.title,
  event_type = EXCLUDED.event_type,
  theme = EXCLUDED.theme,
  motto = EXCLUDED.motto,
  description = EXCLUDED.description,
  start_date = EXCLUDED.start_date,
  end_date = EXCLUDED.end_date,
  event_time_label = EXCLUDED.event_time_label,
  location_label = EXCLUDED.location_label,
  status = EXCLUDED.status,
  updated_at = now();
