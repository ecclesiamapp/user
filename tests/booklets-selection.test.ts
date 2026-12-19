import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CATHEDRAL_OFFICIAL_BOOKLETS,
  selectHomeBooklets,
  filterArchiveBooklets,
  getBookletPreviewUrl,
} from '@/lib/liturgy/booklets';

test('selectHomeBooklets sempre exibe exatamente 2 cards: próxima celebração imediata e edição anterior', () => {
  // Em 19/12/2026 (Brasília), há 5 folhetos futuros (20/12, 24/12, 25/12, 27/12, 31/12, 01/01)
  // e 3 passados (13/12, 08/12, 06/12). O card 1 deve ser 20/12 (4º Domingo do Advento), nunca 01/01!
  const now = new Date('2026-12-19T12:00:00-03:00');
  const selected = selectHomeBooklets(CATHEDRAL_OFFICIAL_BOOKLETS, now);

  assert.equal(selected.length, 2);
  assert.equal(selected[0].celebrationDateIso, '2026-12-20');
  assert.equal(selected[0].homeBadge, 'Próxima Celebração');
  assert.equal(selected[1].celebrationDateIso, '2026-12-13');
  assert.equal(selected[1].homeBadge, 'Edição Anterior');
});

test('filterArchiveBooklets filtra por escopo, busca textual e data do calendário', () => {
  const todayIso = '2026-12-19';

  const upcoming = filterArchiveBooklets(CATHEDRAL_OFFICIAL_BOOKLETS, {
    scope: 'upcoming',
    todayIso,
  });
  assert.equal(upcoming.length, 6);
  assert.equal(upcoming[0].celebrationDateIso, '2026-12-20');

  const natal = filterArchiveBooklets(CATHEDRAL_OFFICIAL_BOOKLETS, {
    query: 'Missa do Galo',
    todayIso,
  });
  assert.equal(natal.length, 1);
  assert.equal(natal[0].celebrationDateIso, '2026-12-24');

  const byDate = filterArchiveBooklets(CATHEDRAL_OFFICIAL_BOOKLETS, {
    selectedDateIso: '2026-12-25',
    todayIso,
  });
  assert.equal(byDate.length, 1);
  assert.match(byDate[0].title, /Natal/i);
});

test('getBookletPreviewUrl converte URL do Google Drive para /preview', () => {
  const preview = getBookletPreviewUrl(
    'https://drive.google.com/file/d/1yEwUq8XI0pTCjeKsloAMoi8T6XxzQ43q/view?usp=sharing'
  );
  assert.equal(preview, 'https://drive.google.com/file/d/1yEwUq8XI0pTCjeKsloAMoi8T6XxzQ43q/preview');
});
