import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseContentToBlocks,
  serializeBlocksToContent,
  stripBlockMarkers,
} from '@/lib/announcements/content-blocks';

test('parseContentToBlocks converte texto vazio em 1 bloco de parágrafo', () => {
  const blocks = parseContentToBlocks('');
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].type, 'paragraph');
  assert.equal(blocks[0].text, '');
});

test('parseContentToBlocks e serializeBlocksToContent preservam os 4 tipos de bloco', () => {
  const raw = [
    'Primeiro parágrafo da notícia.',
    '### Programação Oficial',
    '* 19h00 — Santa Missa\n* 20h00 — Confraternização',
    '> Coração de Jesus, fornalha ardente de amor.',
  ].join('\n\n');

  const blocks = parseContentToBlocks(raw);
  assert.equal(blocks.length, 4);
  assert.equal(blocks[0].type, 'paragraph');
  assert.equal(blocks[1].type, 'heading');
  assert.equal(blocks[2].type, 'list');
  assert.equal(blocks[3].type, 'quote');

  const serialized = serializeBlocksToContent(blocks);
  assert.equal(serialized, raw);
});

test('stripBlockMarkers limpa marcadores ###, * e > para resumos', () => {
  const raw = '### Título\n\n> Citação bonita\n\n* Item 1';
  const clean = stripBlockMarkers(raw);
  assert.equal(clean, 'Título Citação bonita • Item 1');
});
