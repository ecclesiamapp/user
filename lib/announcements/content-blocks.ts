export type NewsContentBlockType = 'paragraph' | 'heading' | 'list' | 'quote';

export interface NewsContentBlock {
  id: string;
  type: NewsContentBlockType;
  text: string;
}

function makeBlockId(index: number): string {
  return `blk-${index}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Converte texto markdown simples (separado por \n\n) em blocos editáveis.
 * Sempre retorna pelo menos 1 bloco de parágrafo quando o texto está vazio.
 */
export function parseContentToBlocks(content: string = ''): NewsContentBlock[] {
  const raw = (content || '').trim();
  if (!raw) {
    return [{ id: makeBlockId(0), type: 'paragraph', text: '' }];
  }

  const chunks = raw.split(/\n{2,}/);
  const blocks: NewsContentBlock[] = [];

  chunks.forEach((chunk, index) => {
    const trimmed = chunk.trim();
    if (!trimmed) return;

    if (trimmed.startsWith('### ')) {
      blocks.push({
        id: makeBlockId(index),
        type: 'heading',
        text: trimmed.replace(/^###\s+/, ''),
      });
      return;
    }

    if (trimmed.startsWith('> ')) {
      const cleaned = trimmed
        .split('\n')
        .map((line) => line.replace(/^>\s?/, ''))
        .join('\n');
      blocks.push({
        id: makeBlockId(index),
        type: 'quote',
        text: cleaned,
      });
      return;
    }

    if (trimmed.startsWith('* ') || trimmed.includes('\n* ')) {
      const cleaned = trimmed
        .split('\n')
        .map((line) => line.replace(/^\*\s+/, ''))
        .join('\n');
      blocks.push({
        id: makeBlockId(index),
        type: 'list',
        text: cleaned,
      });
      return;
    }

    blocks.push({
      id: makeBlockId(index),
      type: 'paragraph',
      text: trimmed,
    });
  });

  return blocks.length > 0 ? blocks : [{ id: makeBlockId(0), type: 'paragraph', text: '' }];
}

/**
 * Serializa blocos editáveis de volta para a coluna `content` (compatível com /noticias/[slug]).
 */
export function serializeBlocksToContent(blocks: NewsContentBlock[]): string {
  return (blocks || [])
    .map((block) => {
      const text = (block.text || '').trim();
      if (!text) return '';

      switch (block.type) {
        case 'heading':
          return `### ${text.replace(/\n+/g, ' ')}`;
        case 'quote':
          return text
            .split('\n')
            .map((line) => `> ${line.trim()}`)
            .join('\n');
        case 'list':
          return text
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => `* ${line.replace(/^\*\s+/, '')}`)
            .join('\n');
        case 'paragraph':
        default:
          return text;
      }
    })
    .filter(Boolean)
    .join('\n\n');
}

/**
 * Remove marcadores (###, *, >) para geração de resumos limpos e cards.
 */
export function stripBlockMarkers(content: string = ''): string {
  return (content || '')
    .replace(/^###\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^\*\s+/gm, '• ')
    .replace(/\n{2,}/g, ' ')
    .trim();
}
