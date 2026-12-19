import { getBrasiliaDateParts } from '@/lib/timezone';
import type { LiturgicalBooklet } from '@/types';

export interface NormalizedBooklet {
  id: string;
  title: string;
  celebrationDateIso: string; // YYYY-MM-DD
  celebrationDateFormatted: string;
  sundayLabel: string;
  theme: string;
  pdfUrl: string;
  downloadCount?: number;
}

/**
 * Acervo oficial extraído do portal da Catedral de Colatina (Dezembro/2026 e Janeiro/2027)
 * com links reais para os PDFs publicados pela Pastoral Litúrgica.
 */
export const CATHEDRAL_OFFICIAL_BOOKLETS: NormalizedBooklet[] = [
  {
    id: 'cathedral-647',
    title: 'Solenidade da Santa Mãe de Deus, Maria • Catedral 19h',
    celebrationDateIso: '2027-01-01',
    celebrationDateFormatted: '01 de janeiro de 2027',
    sundayLabel: 'Solenidade • Ano Novo',
    theme: '«Maria guardava todas estas coisas, meditando-as em seu coração»',
    pdfUrl: 'https://drive.google.com/file/d/1cowDhGV1C6bhd93bs_5VxGrMkNe6Pvph/view?usp=sharing',
    downloadCount: 0,
  },
  {
    id: 'cathedral-646',
    title: 'Ação de Graças pelo Ano de 2026 • Te Deum (19h Catedral)',
    celebrationDateIso: '2026-12-31',
    celebrationDateFormatted: '31 de dezembro de 2026',
    sundayLabel: 'Te Deum • Fim de Ano',
    theme: '«Dai graças ao Senhor, porque Ele é bom!»',
    pdfUrl: 'https://drive.google.com/file/d/1EH6tQ-BW4S1qbIwb34SinxNls1PKzFtM/view?usp=sharing',
    downloadCount: 0,
  },
  {
    id: 'cathedral-645',
    title: 'Festa da Sagrada Família de Jesus, Maria e José',
    celebrationDateIso: '2026-12-27',
    celebrationDateFormatted: '27 de dezembro de 2026',
    sundayLabel: 'Festa Litúrgica',
    theme: '«Jesus crescia em sabedoria, estatura e graça» (26 e 27/12)',
    pdfUrl: 'https://drive.google.com/file/d/1cyRYO9kMl7KNkwSmOjL8CqOklpNemF59/view?usp=sharing',
    downloadCount: 0,
  },
  {
    id: 'cathedral-644',
    title: 'Missa do Dia de Natal • Natividade do Senhor',
    celebrationDateIso: '2026-12-25',
    celebrationDateFormatted: '25 de dezembro de 2026',
    sundayLabel: 'Solenidade do Natal',
    theme: '«O Verbo se fez carne e habitou entre nós»',
    pdfUrl: 'https://drive.google.com/file/d/1OxYTX6djUTp1Yr2GaYwFXu66uTF37_6x/view?usp=sharing',
    downloadCount: 0,
  },
  {
    id: 'cathedral-643',
    title: 'Vigília de Natal • Missa do Galo & Abertura do Jubileu Paroquial (19h)',
    celebrationDateIso: '2026-12-24',
    celebrationDateFormatted: '24 de dezembro de 2026',
    sundayLabel: 'Vigília de Natal',
    theme: '«Hoje nasceu para vós o Salvador, que é Cristo Senhor»',
    pdfUrl: 'https://drive.google.com/file/d/1uRsbhFJW5gr7LjnT39IdCJSzY9AtkfZ0/view?usp=sharing',
    downloadCount: 0,
  },
  {
    id: 'cathedral-642',
    title: '4º Domingo do Advento • Folheto Sou do Sagrado Missa',
    celebrationDateIso: '2026-12-20',
    celebrationDateFormatted: '20 de dezembro de 2026',
    sundayLabel: '4º Domingo do Advento',
    theme: '«Eis que a Virgem conceberá e dará à luz um filho» (19 e 20/12)',
    pdfUrl: 'https://drive.google.com/file/d/1yEwUq8XI0pTCjeKsloAMoi8T6XxzQ43q/view?usp=sharing',
    downloadCount: 0,
  },
  {
    id: 'cathedral-641',
    title: '3º Domingo do Advento (Gaudete) • Folheto Sou do Sagrado Missa',
    celebrationDateIso: '2026-12-13',
    celebrationDateFormatted: '13 de dezembro de 2026',
    sundayLabel: '3º Domingo do Advento',
    theme: '«Alegrai-vos sempre no Senhor!» (12 e 13/12)',
    pdfUrl: 'https://drive.google.com/file/d/1WIhOX8nUKzWZzzArwQvbXh4xrZNJUP2Q/view?usp=sharing',
    downloadCount: 0,
  },
  {
    id: 'cathedral-640',
    title: 'Solenidade da Imaculada Conceição de Nossa Senhora (19h Catedral)',
    celebrationDateIso: '2026-12-08',
    celebrationDateFormatted: '08 de dezembro de 2026',
    sundayLabel: 'Solenidade Mariana',
    theme: '«Alegra-te, cheia de graça, o Senhor está contigo!»',
    pdfUrl: 'https://drive.google.com/file/d/1tNvZA-sLNf_giUwbtnW5RsQPKDRP8mpe/view?usp=sharing',
    downloadCount: 0,
  },
  {
    id: 'cathedral-639',
    title: '2º Domingo do Advento • Folheto Sou do Sagrado Missa',
    celebrationDateIso: '2026-12-06',
    celebrationDateFormatted: '06 de dezembro de 2026',
    sundayLabel: '2º Domingo do Advento',
    theme: '«Preparai o caminho do Senhor, endireitai as suas veredas» (05 e 06/12)',
    pdfUrl: 'https://drive.google.com/file/d/1SytrllaZCSqOb7WgL5atRoXxKbpbJW_u/view?usp=sharing',
    downloadCount: 0,
  },
];

export function getBrasiliaTodayIso(now: Date = new Date()): string {
  const { year, month, day } = getBrasiliaDateParts(now);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function formatCelebrationDatePtBr(isoDate: string): string {
  if (!isoDate) return '';
  const date = new Date(`${isoDate.slice(0, 10)}T12:00:00-03:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  });
}

export function mapDbBooklets(rows: LiturgicalBooklet[]): NormalizedBooklet[] {
  return (rows || []).map((item) => {
    const iso = (item.celebration_date || '').slice(0, 10);
    return {
      id: item.id,
      title: item.title,
      celebrationDateIso: iso,
      celebrationDateFormatted: formatCelebrationDatePtBr(iso),
      sundayLabel: item.sunday_label || 'Celebração',
      theme: item.theme || 'Celebração da Palavra e Santo Sacrifício',
      pdfUrl: item.pdf_url || '#',
      downloadCount: item.download_count,
    };
  });
}

/**
 * Mescla os folhetos do banco (Supabase) com o acervo oficial extraído da Catedral
 * sem duplicar datas/títulos, garantindo que as edições futuras de Dez/2026–Jan/2027
 * apareçam mesmo antes da execução do seed SQL no Supabase.
 */
export function mergeBookletsWithOfficialCatalog(
  dbRows: LiturgicalBooklet[] = []
): NormalizedBooklet[] {
  const mappedDb = mapDbBooklets(dbRows);
  const existingKeys = new Set(
    mappedDb.map((b) => `${b.celebrationDateIso}::${b.pdfUrl}`)
  );

  const missingOfficial = CATHEDRAL_OFFICIAL_BOOKLETS.filter(
    (official) => !existingKeys.has(`${official.celebrationDateIso}::${official.pdfUrl}`)
  );

  return [...mappedDb, ...missingOfficial];
}

/**
 * Seleciona exatamente 2 cards inteligentes para a Home, evitando que folhetos
 * futuros publicados com antecedência (ex.: Janeiro/Natal) escondam o próximo domingo.
 * - Card 1: Próxima celebração (menor celebrationDateIso >= hoje).
 * - Card 2: Edição anterior mais recente (maior celebrationDateIso < hoje) ou 2ª próxima.
 */
export function selectHomeBooklets(
  booklets: NormalizedBooklet[],
  now: Date = new Date()
): (NormalizedBooklet & { homeBadge: string; isPrimaryHighlight: boolean })[] {
  const todayIso = getBrasiliaTodayIso(now);

  const upcoming = [...booklets]
    .filter((b) => b.celebrationDateIso >= todayIso)
    .sort((a, b) => a.celebrationDateIso.localeCompare(b.celebrationDateIso));

  const past = [...booklets]
    .filter((b) => b.celebrationDateIso < todayIso)
    .sort((a, b) => b.celebrationDateIso.localeCompare(a.celebrationDateIso));

  const result: (NormalizedBooklet & { homeBadge: string; isPrimaryHighlight: boolean })[] = [];

  if (upcoming.length > 0) {
    const nextOne = upcoming[0];
    result.push({
      ...nextOne,
      homeBadge:
        nextOne.celebrationDateIso === todayIso ? 'Celebração de Hoje' : 'Próxima Celebração',
      isPrimaryHighlight: true,
    });

    if (past.length > 0) {
      result.push({
        ...past[0],
        homeBadge: 'Edição Anterior',
        isPrimaryHighlight: false,
      });
    } else if (upcoming.length > 1) {
      result.push({
        ...upcoming[1],
        homeBadge: 'Próxima Edição',
        isPrimaryHighlight: false,
      });
    }
  } else if (past.length > 0) {
    result.push({
      ...past[0],
      homeBadge: 'Edição Mais Recente',
      isPrimaryHighlight: true,
    });
    if (past.length > 1) {
      result.push({
        ...past[1],
        homeBadge: 'Edição Anterior',
        isPrimaryHighlight: false,
      });
    }
  }

  return result;
}

export interface ArchiveFilterOptions {
  query?: string;
  scope?: 'all' | 'upcoming' | 'past';
  selectedDateIso?: string | null;
  todayIso?: string;
}

export function filterArchiveBooklets(
  booklets: NormalizedBooklet[],
  options: ArchiveFilterOptions = {}
): NormalizedBooklet[] {
  const todayIso = options.todayIso || getBrasiliaTodayIso();
  const scope = options.scope || 'all';
  const q = (options.query || '').trim().toLowerCase();
  const selectedDate = options.selectedDateIso || null;

  return [...booklets]
    .filter((b) => {
      if (selectedDate && b.celebrationDateIso !== selectedDate) return false;
      if (scope === 'upcoming' && b.celebrationDateIso < todayIso) return false;
      if (scope === 'past' && b.celebrationDateIso >= todayIso) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.theme.toLowerCase().includes(q) ||
        b.sundayLabel.toLowerCase().includes(q) ||
        b.celebrationDateFormatted.toLowerCase().includes(q) ||
        b.celebrationDateIso.includes(q)
      );
    })
    .sort((a, b) => {
      // No acervo completo, próximos aparecem primeiro em ordem crescente e passados logo depois em ordem decrescente
      const aUp = a.celebrationDateIso >= todayIso;
      const bUp = b.celebrationDateIso >= todayIso;
      if (aUp && bUp) return a.celebrationDateIso.localeCompare(b.celebrationDateIso);
      if (!aUp && !bUp) return b.celebrationDateIso.localeCompare(a.celebrationDateIso);
      return aUp ? -1 : 1;
    });
}

export function getBookletPreviewUrl(pdfUrl: string): string | null {
  if (!pdfUrl || pdfUrl === '#') return null;
  const driveMatch = pdfUrl.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveMatch?.[1]) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  }
  return pdfUrl;
}
