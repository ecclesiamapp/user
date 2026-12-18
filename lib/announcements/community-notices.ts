import type { Announcement, CommunityNotice } from '@/types';
import type { PulpitNoticeItem } from '@/components/admin/shared/PulpitNoticesPrintModal';
import { isAnnouncementCurrentlyValid } from '@/lib/announcements/validity';

export interface ScopedCommunityNotice extends CommunityNotice {
  scope: 'comunidade' | 'paroquial';
}

/**
 * Une os avisos vigentes da própria CEB com os Avisos Paroquiais vigentes
 * (community_id === null), propagando avisos da Paróquia/Catedral para todas as CEBs.
 */
export function mergeCommunityAndParishNotices(
  communityNotices: CommunityNotice[] = [],
  parishAnnouncements: Announcement[] = [],
  now: Date = new Date()
): ScopedCommunityNotice[] {
  const validLocal: ScopedCommunityNotice[] = (communityNotices || [])
    .filter((n) =>
      isAnnouncementCurrentlyValid(
        {
          is_active: true,
          starts_at: n.starts_at,
          expires_at: n.expires_at,
        },
        now
      )
    )
    .map((n) => ({
      ...n,
      scope: 'comunidade',
    }));

  const validParish: ScopedCommunityNotice[] = (parishAnnouncements || [])
    .filter(
      (a) =>
        !a.community_id &&
        (a.category === 'aviso' || a.read_at_pulpit) &&
        isAnnouncementCurrentlyValid(a, now)
    )
    .map((a) => ({
      id: `parish-${a.id}`,
      title: a.title,
      content: a.content,
      date: (a.published_at || new Date().toISOString()).slice(0, 10),
      starts_at: a.starts_at ?? null,
      expires_at: a.expires_at ?? null,
      read_at_pulpit: a.read_at_pulpit ?? true,
      category: 'aviso',
      priority: a.is_urgent ? 'alta' : 'normal',
      scope: 'paroquial',
    }));

  return [...validLocal, ...validParish].sort((a, b) => {
    const prioA = a.priority === 'alta' ? 1 : 0;
    const prioB = b.priority === 'alta' ? 1 : 0;
    if (prioA !== prioB) return prioB - prioA;
    return (b.date || '').localeCompare(a.date || '');
  });
}

export interface CommunityWithNotices {
  id: string;
  name: string;
  notices?: CommunityNotice[] | null;
}

/**
 * Monta a lista da Folha Litúrgica para o Púlpito (A4) da Catedral:
 * inclui Avisos Paroquiais vigentes + Avisos vigentes das Comunidades (CEBs)
 * marcados para leitura no Púlpito.
 */
export function buildCatedralPulpitItems(
  parishAnnouncements: Announcement[] = [],
  communities: CommunityWithNotices[] = [],
  now: Date = new Date()
): PulpitNoticeItem[] {
  const parishItems: PulpitNoticeItem[] = (parishAnnouncements || [])
    .filter(
      (a) =>
        (a.category === 'aviso' || a.read_at_pulpit) &&
        a.read_at_pulpit !== false &&
        isAnnouncementCurrentlyValid(a, now)
    )
    .map((a) => ({
      id: a.id,
      title: a.title,
      content: a.content,
      isUrgent: Boolean(a.is_urgent),
      expiresAt: a.expires_at ?? null,
      categoryLabel: 'Aviso Paroquial • Catedral',
    }));

  const cebItems: PulpitNoticeItem[] = [];
  for (const community of communities || []) {
    for (const notice of community.notices || []) {
      if (notice.read_at_pulpit === false) continue;
      if (
        !isAnnouncementCurrentlyValid(
          {
            is_active: true,
            starts_at: notice.starts_at,
            expires_at: notice.expires_at,
          },
          now
        )
      ) {
        continue;
      }

      cebItems.push({
        id: `ceb-${community.id}-${notice.id}`,
        title: notice.title,
        content: notice.content,
        isUrgent: notice.priority === 'alta',
        expiresAt: notice.expires_at ?? null,
        categoryLabel: `Comunidade • ${community.name}`,
      });
    }
  }

  return [...parishItems, ...cebItems];
}
