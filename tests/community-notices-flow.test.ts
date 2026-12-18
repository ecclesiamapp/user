import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mergeCommunityAndParishNotices,
  buildCatedralPulpitItems,
} from '@/lib/announcements/community-notices';
import type { Announcement, CommunityNotice } from '@/types';

const NOW = new Date('2026-12-17T15:00:00-03:00');

test('mergeCommunityAndParishNotices propaga avisos paroquiais vigentes para a CEB e filtra expirados', () => {
  const communityNotices: CommunityNotice[] = [
    {
      id: 'local-1',
      title: 'Mutirão de Natal da CEB',
      content: 'Sábado às 8h.',
      date: '2026-12-17',
      expires_at: '2026-12-20T23:59:59-03:00',
      priority: 'normal',
    },
    {
      id: 'local-expired',
      title: 'Aviso Expirado',
      content: 'Não deve aparecer.',
      date: '2026-12-01',
      expires_at: '2026-12-10T23:59:59-03:00',
    },
  ];

  const parishAnnouncements: Announcement[] = [
    {
      id: 'parish-1',
      parish_id: 'p1',
      title: 'Novena de Natal na Catedral',
      content: 'Todas as noites às 19h.',
      category: 'aviso',
      is_urgent: true,
      is_active: true,
      read_at_pulpit: true,
      published_at: '2026-12-16T10:00:00-03:00',
      expires_at: '2026-12-24T23:59:59-03:00',
      created_at: '2026-12-16T10:00:00-03:00',
    },
    {
      id: 'parish-noticia',
      parish_id: 'p1',
      title: 'Notícia comum sem púlpito',
      content: 'Não é aviso.',
      category: 'noticia',
      is_urgent: false,
      is_active: true,
      read_at_pulpit: false,
      published_at: '2026-12-16T10:00:00-03:00',
      created_at: '2026-12-16T10:00:00-03:00',
    },
  ];

  const merged = mergeCommunityAndParishNotices(communityNotices, parishAnnouncements, NOW);

  assert.equal(merged.length, 2);
  assert.equal(merged[0].scope, 'paroquial'); // urgente vem primeiro
  assert.equal(merged[0].title, 'Novena de Natal na Catedral');
  assert.equal(merged[1].scope, 'comunidade');
  assert.equal(merged[1].title, 'Mutirão de Natal da CEB');
});

test('buildCatedralPulpitItems agrega avisos paroquiais e avisos das CEBs na Folha Púlpito A4 da Catedral', () => {
  const parishAnnouncements: Announcement[] = [
    {
      id: 'parish-1',
      parish_id: 'p1',
      title: 'Coleta de Natal',
      content: 'Neste domingo.',
      category: 'aviso',
      is_urgent: false,
      is_active: true,
      read_at_pulpit: true,
      published_at: '2026-12-16T10:00:00-03:00',
      created_at: '2026-12-16T10:00:00-03:00',
    },
  ];

  const communities = [
    {
      id: 'c1',
      name: 'Comunidade São Pedro',
      notices: [
        {
          id: 'n1',
          title: 'Festa da Família na São Pedro',
          content: 'Domingo após a Missa.',
          date: '2026-12-17',
          read_at_pulpit: true,
          expires_at: '2026-12-22T23:59:59-03:00',
        },
        {
          id: 'n2',
          title: 'Aviso interno sem púlpito',
          content: 'Apenas mural.',
          date: '2026-12-17',
          read_at_pulpit: false,
        },
      ],
    },
  ];

  const items = buildCatedralPulpitItems(parishAnnouncements, communities, NOW);

  assert.equal(items.length, 2);
  assert.equal(items[0].categoryLabel, 'Aviso Paroquial • Catedral');
  assert.equal(items[1].categoryLabel, 'Comunidade • Comunidade São Pedro');
  assert.equal(items[1].title, 'Festa da Família na São Pedro');
});
