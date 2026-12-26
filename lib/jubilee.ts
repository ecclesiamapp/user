import type { ParishSpecialEvent } from '@/types';
import { getBrasiliaDateParts } from './timezone';

export const JUBILEE_MOTTO =
  'Sagrado Coração de Jesus: fonte de graça, misericórdia e vida comunitária!';

export const JUBILEE_SUBTITLE =
  'Diocese de Colatina • Paróquia Sagrado Coração de Jesus • Catedral • Colatina-ES';

export type JubileeScopeFilter = 'todos' | 'paroquial' | 'cebs' | 'cidade';

export function getJubileeScopeCategory(locationLabel?: string | null): JubileeScopeFilter {
  const normalized = (locationLabel || '').toLowerCase();
  if (normalized.includes('cidade')) return 'cidade';
  if (normalized.includes('ceb')) return 'cebs';
  return 'paroquial';
}

export function getJubileeScopeBadgeLabel(scope: JubileeScopeFilter): string {
  switch (scope) {
    case 'cebs':
      return 'Comunidades (CEBs)';
    case 'cidade':
      return 'Nível da Cidade';
    case 'paroquial':
    default:
      return 'Nível Paroquial';
  }
}

const PT_MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const PT_WEEKDAYS = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

export function formatJubileeMonthGroup(isoDate: string): string {
  const [y, m] = isoDate.split('-').map(Number);
  const monthName = PT_MONTHS[(m || 1) - 1] || 'Mês';
  return `${monthName} ${y}`;
}

export function formatJubileeDateLabel(startDate: string, endDate: string): string {
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  const sDay = String(sd).padStart(2, '0');
  const sMonth = String(sm).padStart(2, '0');

  if (startDate === endDate) {
    const dt = new Date(Date.UTC(sy, sm - 1, sd, 12, 0, 0));
    const weekday = PT_WEEKDAYS[dt.getUTCDay()];
    return `${sDay}/${sMonth}/${sy} (${weekday})`;
  }

  const eDay = String(ed).padStart(2, '0');
  const eMonth = String(em).padStart(2, '0');
  return `${sDay}/${sMonth} a ${eDay}/${eMonth}/${ey}`;
}

export function getNextUpcomingJubileeEvent(
  events: ParishSpecialEvent[]
): ParishSpecialEvent | null {
  if (!events.length) return null;
  const { year, month, day } = getBrasiliaDateParts();
  const today = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const sorted = [...events].sort((a, b) => a.start_date.localeCompare(b.start_date));
  return sorted.find((ev) => ev.end_date >= today) || sorted[sorted.length - 1];
}

const PARISH_ID = 'c0000000-0000-0000-0000-000000000001';

function makeJubileeFallback(
  index: number,
  slug: string,
  title: string,
  startDate: string,
  endDate: string,
  eventTimeLabel: string,
  locationLabel: string,
  theme: string,
  description: string
): ParishSpecialEvent {
  return {
    id: `jubilee-fallback-${String(index).padStart(2, '0')}`,
    parish_id: PARISH_ID,
    title,
    slug,
    event_type: 'ano_jubilar',
    theme,
    motto: JUBILEE_MOTTO,
    description,
    start_date: startDate,
    end_date: endDate,
    event_time_label: eventTimeLabel,
    location_label: locationLabel,
    is_featured_home: false,
    status: 'destaque_ativo',
    color_preset: 'sagrado_coracao',
    primary_color: '#681317',
    secondary_color: '#B47F18',
    accent_color: '#FAF6F0',
    community_name: locationLabel,
  };
}

export const FALLBACK_JUBILEE_EVENTS: ParishSpecialEvent[] = [
  makeJubileeFallback(
    1,
    'jubilar-2026-12-abertura',
    'Abertura do Ano Jubilar Paroquial',
    '2026-12-24',
    '2026-12-24',
    '19h',
    'Catedral • Nível Paroquial',
    'Todas as comunidades reunidas na Catedral, com entrega do Estandarte Jubilar',
    'Celebração solene de abertura do Ano Jubilar dos 100 Anos da Paróquia Sagrado Coração de Jesus, reunindo todas as 12 Comunidades Eclesiais de Base (CEBs) na Catedral para a entrega do Estandarte Jubilar.'
  ),
  makeJubileeFallback(
    2,
    'jubilar-2027-01-nossa-senhora-saude',
    'Recondução da Imagem de Nossa Senhora da Saúde e Missa com os Enfermos',
    '2027-01-21',
    '2027-01-21',
    '19h',
    'Catedral • Nível Paroquial',
    'Celebrada por Dom Décio; marca o retorno da Missa Votiva de Nossa Senhora da Saúde (todo dia 21 de cada mês, às 15h)',
    'Santa Missa com os Enfermos presidida por Dom Décio na recondução da Imagem de Nossa Senhora da Saúde, marcando o retorno mensal da Missa Votiva todo dia 21 de cada mês, às 15h.'
  ),
  makeJubileeFallback(
    3,
    'jubilar-2027-02-jornada-catequetica',
    'Jornada Catequética sobre a Espiritualidade do Sagrado Coração de Jesus',
    '2027-02-13',
    '2027-02-13',
    '15h',
    'Catedral • Nível Paroquial',
    'Assessoria: Pe. Elomar Ribeiro de Souza (S.J.)',
    'Formação catequética e espiritual aprofundando a devoção e a espiritualidade do Sagrado Coração de Jesus, com assessoria do Pe. Elomar Ribeiro de Souza (S.J.).'
  ),
  makeJubileeFallback(
    4,
    'jubilar-2027-03-tarde-espiritualidade',
    'Tarde de Espiritualidade — Quaresma e Páscoa 2027',
    '2027-03-06',
    '2027-03-06',
    '15h',
    'CEBs N. Sra. de Guadalupe, N. Sra. da Penha, Sagrada Família e Catedral',
    'Preparação espiritual para o Tempo Quaresmal e Pascal',
    'Tarde de oração, escuta da Palavra e espiritualidade quaresmal reunindo as Comunidades N. Sra. de Guadalupe, N. Sra. da Penha, Sagrada Família e Catedral.'
  ),
  makeJubileeFallback(
    5,
    'jubilar-2027-03-pascoa',
    'Domingo de Páscoa e da Ressurreição do Senhor',
    '2027-03-28',
    '2027-03-28',
    '05h',
    'Catedral • Nível Paroquial',
    'Celebração Pascal do Ano Jubilar',
    'Solene celebração da Ressurreição do Senhor na madrugada do Domingo de Páscoa do Ano Jubilar.'
  ),
  makeJubileeFallback(
    6,
    'jubilar-2027-04-teatro-ressurreicao',
    'Apresentação Cultural — Teatro da Ressurreição',
    '2027-04-10',
    '2027-04-10',
    '19h',
    'Catedral • Nível Paroquial',
    'Comunidade Católica Shalom',
    'Apresentação cultural e evangelizadora do Teatro da Ressurreição conduzida pela Comunidade Católica Shalom na Catedral.'
  ),
  makeJubileeFallback(
    7,
    'jubilar-2027-05-romaria-ibiracu',
    'Romaria Paroquial ao Santuário Nossa Senhora da Saúde',
    '2027-05-16',
    '2027-05-16',
    '10h30',
    'Santuário N. Sra. da Saúde (Ibiraçu) • Nível Paroquial',
    'Domingo de Pentecostes',
    'Peregrinação jubilar de toda a paróquia ao Santuário Diocesano Nossa Senhora da Saúde, em Ibiraçu, no Domingo de Pentecostes.'
  ),
  makeJubileeFallback(
    8,
    'jubilar-2027-05-novena-sagrado-coracao',
    'Novena em honra ao Sagrado Coração de Jesus nas comunidades',
    '2027-05-25',
    '2027-06-03',
    '19h',
    'Catedral • CEBs',
    'Nove noites de oração e devoção nas comunidades',
    'Nove noites de oração, novena e celebração em honra ao Padroeiro Sagrado Coração de Jesus em todas as Comunidades (CEBs) e na Catedral.'
  ),
  makeJubileeFallback(
    9,
    'jubilar-2027-05-corpus-christi',
    'Solenidade de Corpus Christi',
    '2027-05-27',
    '2027-05-27',
    '19h',
    'Nível da Cidade',
    'Celebração eucarística e procissão em nível da cidade',
    'Solenidade do Santíssimo Corpo e Sangue de Cristo reunindo as paróquias e comunidades da cidade de Colatina.'
  ),
  makeJubileeFallback(
    10,
    'jubilar-2027-06-solenidade-sagrado-coracao',
    'Solenidade do Sagrado Coração de Jesus',
    '2027-06-04',
    '2027-06-04',
    '09h e 17h',
    'Catedral • Nível Paroquial',
    'Festa do Padroeiro da Catedral e da Diocese',
    'Dia maior da Solenidade do Sagrado Coração de Jesus, com Santas Missas solenes às 09h e às 17h na Catedral.'
  ),
  makeJubileeFallback(
    11,
    'jubilar-2027-06-jornada-amoris-laetitia',
    'Jornada Catequética — Amoris Laetitia (Papa Francisco)',
    '2027-06-12',
    '2027-06-12',
    '15h',
    'Catedral • Nível Paroquial',
    'Pastoral Familiar, ECC, Pastoral da Escuta, Min. da Palavra e aberto a todos',
    'Encontro formativo sobre a exortação apostólica Amoris Laetitia, envolvendo Pastoral Familiar, ECC, Pastoral da Escuta, Ministério da Palavra e aberto a toda a comunidade.'
  ),
  makeJubileeFallback(
    12,
    'jubilar-2027-07-orquestra-dedilharcos',
    'Apresentação Cultural — Orquestra Dedilharcos',
    '2027-07-17',
    '2027-07-17',
    '19h',
    'Catedral • Nível Paroquial',
    'Concerto comemorativo do Ano Jubilar',
    'Noite cultural especial com apresentação da Orquestra Dedilharcos na Catedral em homenagem ao Centenário Paroquial.'
  ),
  makeJubileeFallback(
    13,
    'jubilar-2027-08-semana-familia',
    'Semana Nacional da Família',
    '2027-08-08',
    '2027-08-14',
    'Programação Paroquial',
    'Nível Paroquial',
    'Envolvimento dos movimentos EAC, EJC, ECC e Pastoral Familiar',
    'Semana dedicada à oração e valorização das famílias com participação ativa do EAC, EJC, ECC e Pastoral Familiar em nível paroquial.'
  ),
  makeJubileeFallback(
    14,
    'jubilar-2027-08-audiencia-camara',
    'Audiência Extraordinária — 100 Anos da Paróquia Sagrado Coração de Jesus',
    '2027-08-19',
    '2027-08-19',
    '19h',
    'Câmara Municipal de Colatina • Nível Paroquial',
    'Sessão solene comemorativa na Câmara Municipal de Colatina',
    'Homenagem cívica e histórica em Audiência Extraordinária pelos 100 Anos da Paróquia Sagrado Coração de Jesus na Câmara Municipal de Colatina.'
  ),
  makeJubileeFallback(
    15,
    'jubilar-2027-08-semana-biblica',
    'Semana Bíblica',
    '2027-08-31',
    '2027-09-02',
    '19h',
    'Auditório Bento XVI',
    'Estudo e vivência da Palavra de Deus',
    'Três noites de aprofundamento bíblico paroquial no Auditório Bento XVI, abrindo as celebrações do Mês da Bíblia.'
  ),
  makeJubileeFallback(
    16,
    'jubilar-2027-09-encenacao-biblica',
    'Encenação Bíblica — Encerramento do Mês da Bíblia',
    '2027-09-25',
    '2027-09-25',
    '18h',
    'Catedral • Nível Paroquial',
    'Comemoração ao Dia da Bíblia',
    'Encenação bíblica comunitária na Catedral celebrando o Dia da Bíblia e o encerramento do Mês da Bíblia.'
  ),
  makeJubileeFallback(
    17,
    'jubilar-2027-10-vivencia-missionaria',
    'Vivência Missionária em todas as CEBs',
    '2027-10-24',
    '2027-10-24',
    '08h',
    'CEBs',
    'Encerramento com a Santa Missa nas Comunidades',
    'Domingo missionário jubilar com visitas, evangelização e encerramento com a Santa Missa em todas as Comunidades Eclesiais de Base (CEBs).'
  ),
  makeJubileeFallback(
    18,
    'jubilar-2027-11-magnifica-humanitas',
    'Jornada Catequética — Magnifica Humanitas',
    '2027-11-06',
    '2027-11-06',
    '15h',
    'Catedral • Nível Paroquial',
    'Assessoria: Pe. César Alves (S.J.)',
    'Jornada de formação e espiritualidade com o tema Magnifica Humanitas, assessorada pelo Pe. César Alves (S.J.).'
  ),
  makeJubileeFallback(
    19,
    'jubilar-2027-12-tarde-espiritualidade',
    'Tarde de Espiritualidade — Advento/Natal',
    '2027-12-04',
    '2027-12-04',
    '15h',
    'CEBs N. Sra. de Guadalupe, N. Sra. da Penha, Sagrada Família e Catedral',
    'Preparação espiritual para o Natal do Centenário',
    'Tarde de espiritualidade do Advento reunindo as Comunidades N. Sra. de Guadalupe, N. Sra. da Penha, Sagrada Família e Catedral.'
  ),
  makeJubileeFallback(
    20,
    'jubilar-2027-12-encerramento',
    'Encerramento do Ano Jubilar',
    '2027-12-24',
    '2027-12-24',
    '19h',
    'Catedral • Nível Paroquial',
    'Grande Celebração de Encerramento do Ano Jubilar',
    'Solene Celebração Eucarística de ação de graças e encerramento oficial do Ano Jubilar dos 100 Anos da Paróquia Sagrado Coração de Jesus.'
  ),
];
