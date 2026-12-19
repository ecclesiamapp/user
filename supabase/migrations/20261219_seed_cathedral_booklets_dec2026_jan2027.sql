-- ==============================================================================
-- SEED OFICIAL: ACERVO DE FOLHETOS DA CATEDRAL DE COLATINA (DEZ/2026 - JAN/2027)
-- Fonte: https://catedraldecolatina.org.br/v1/?p=artigos
-- ==============================================================================

INSERT INTO public.liturgical_booklets (
  parish_id,
  title,
  celebration_date,
  sunday_label,
  theme,
  pdf_url,
  is_active
)
SELECT
  v.parish_id::uuid,
  v.title,
  v.celebration_date::date,
  v.sunday_label,
  v.theme,
  v.pdf_url,
  true
FROM (
  VALUES
    ('c0000000-0000-0000-0000-000000000001', '2º Domingo do Advento • Folheto Sou do Sagrado Missa', '2026-12-06', '2º Domingo do Advento', '«Preparai o caminho do Senhor, endireitai as suas veredas» (05 e 06/12)', 'https://drive.google.com/file/d/1SytrllaZCSqOb7WgL5atRoXxKbpbJW_u/view?usp=sharing'),
    ('c0000000-0000-0000-0000-000000000001', 'Solenidade da Imaculada Conceição de Nossa Senhora (19h Catedral)', '2026-12-08', 'Solenidade Mariana', '«Alegra-te, cheia de graça, o Senhor está contigo!»', 'https://drive.google.com/file/d/1tNvZA-sLNf_giUwbtnW5RsQPKDRP8mpe/view?usp=sharing'),
    ('c0000000-0000-0000-0000-000000000001', '3º Domingo do Advento (Gaudete) • Folheto Sou do Sagrado Missa', '2026-12-13', '3º Domingo do Advento', '«Alegrai-vos sempre no Senhor!» (12 e 13/12)', 'https://drive.google.com/file/d/1WIhOX8nUKzWZzzArwQvbXh4xrZNJUP2Q/view?usp=sharing'),
    ('c0000000-0000-0000-0000-000000000001', '4º Domingo do Advento • Folheto Sou do Sagrado Missa', '2026-12-20', '4º Domingo do Advento', '«Eis que a Virgem conceberá e dará à luz um filho» (19 e 20/12)', 'https://drive.google.com/file/d/1yEwUq8XI0pTCjeKsloAMoi8T6XxzQ43q/view?usp=sharing'),
    ('c0000000-0000-0000-0000-000000000001', 'Vigília de Natal • Missa do Galo & Abertura do Jubileu Paroquial (19h)', '2026-12-24', 'Vigília de Natal', '«Hoje nasceu para vós o Salvador, que é Cristo Senhor»', 'https://drive.google.com/file/d/1uRsbhFJW5gr7LjnT39IdCJSzY9AtkfZ0/view?usp=sharing'),
    ('c0000000-0000-0000-0000-000000000001', 'Missa do Dia de Natal • Natividade do Senhor', '2026-12-25', 'Solenidade do Natal', '«O Verbo se fez carne e habitou entre nós»', 'https://drive.google.com/file/d/1OxYTX6djUTp1Yr2GaYwFXu66uTF37_6x/view?usp=sharing'),
    ('c0000000-0000-0000-0000-000000000001', 'Festa da Sagrada Família de Jesus, Maria e José', '2026-12-27', 'Festa Litúrgica', '«Jesus crescia em sabedoria, estatura e graça» (26 e 27/12)', 'https://drive.google.com/file/d/1cyRYO9kMl7KNkwSmOjL8CqOklpNemF59/view?usp=sharing'),
    ('c0000000-0000-0000-0000-000000000001', 'Ação de Graças pelo Ano de 2026 • Te Deum (19h Catedral)', '2026-12-31', 'Te Deum • Fim de Ano', '«Dai graças ao Senhor, porque Ele é bom!»', 'https://drive.google.com/file/d/1EH6tQ-BW4S1qbIwb34SinxNls1PKzFtM/view?usp=sharing'),
    ('c0000000-0000-0000-0000-000000000001', 'Solenidade da Santa Mãe de Deus, Maria • Catedral 19h', '2027-01-01', 'Solenidade • Ano Novo', '«Maria guardava todas estas coisas, meditando-as em seu coração»', 'https://drive.google.com/file/d/1cowDhGV1C6bhd93bs_5VxGrMkNe6Pvph/view?usp=sharing')
) AS v(parish_id, title, celebration_date, sunday_label, theme, pdf_url)
WHERE NOT EXISTS (
  SELECT 1
  FROM public.liturgical_booklets lb
  WHERE lb.parish_id = v.parish_id::uuid
    AND lb.celebration_date = v.celebration_date::date
    AND lb.title = v.title
);
