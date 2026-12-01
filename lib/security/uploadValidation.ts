/**
 * [HARDENED] SEC-008: Validação server-side de uploads (allowlist de MIME, magic bytes e tamanho máximo).
 * Bloqueia explicitamente SVG, HTML e scripts que poderiam gerar Stored XSS em buckets públicos.
 *
 * [BLINDAGEM VERCEL HOBBY P0/P1.3]:
 * - Rota serverless (FormData em /api/upload): limite rígido de 4.2 MB (teto Vercel é 4.5 MB).
 * - Rota direta via Presigned URL (/api/upload/presign -> Supabase Storage):
 *   suporta até 10 MB para imagens e 25 MB para PDFs sem trafegar binário pela Vercel.
 */

export const VERCEL_HOBBY_MAX_PAYLOAD_BYTES = 4.2 * 1024 * 1024; // 4.2 MB (serverless)
export const MAX_IMAGE_UPLOAD_BYTES = VERCEL_HOBBY_MAX_PAYLOAD_BYTES;
export const MAX_PDF_UPLOAD_BYTES = VERCEL_HOBBY_MAX_PAYLOAD_BYTES;

// Limites para upload direto via Presigned URL (Cliente -> Supabase Storage)
export const MAX_DIRECT_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_DIRECT_PDF_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

export const ALLOWED_UPLOAD_BUCKETS = new Set([
  'parish-media',
  'booklets',
  'galleries',
  'brand_assets',
  'event_assets',
  'movement_assets',
]);

export const ALLOWED_UPLOAD_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'application/pdf',
]);

const DANGEROUS_EXTENSIONS_REGEX = /\.(svg|html?|xhtml|js|mjs|cjs|xml|php|sh|exe|bat|cmd)$/i;

export function sanitizeUploadFolder(rawFolder: string | null | undefined): string {
  if (!rawFolder) return 'geral';
  const cleaned = rawFolder
    .replace(/\.\.+/g, '')
    .replace(/[^a-zA-Z0-9/_-]/g, '-')
    .replace(/^\/+|\/+$/g, '')
    .replace(/\/+/g, '/');
  return cleaned || 'geral';
}

export function buildSafeStoragePath(folder: string | null | undefined, filename: string): string {
  const safeFolder = sanitizeUploadFolder(folder);
  const baseName = filename.split(/[\\/]/).pop() || 'arquivo';
  const cleanFileName = baseName
    .toLowerCase()
    .replace(/\.\.+/g, '.')
    .replace(/[^a-z0-9.-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  const finalName = cleanFileName || 'arquivo';
  return `${safeFolder}/${Date.now()}-${finalName}`;
}

export function detectMimeFromMagicBytes(buffer: Buffer): string | null {
  if (buffer.length < 4) return null;

  // PDF: %PDF
  if (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46
  ) {
    return 'application/pdf';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // WebP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  // AVIF: ....ftypavif ou ....ftypavis
  if (buffer.length >= 12 && buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buffer.subarray(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis') {
      return 'image/avif';
    }
  }

  return null;
}

export function validatePresignRequest(params: {
  filename?: string | null;
  contentType?: string | null;
  sizeBytes?: number | null;
  bucket?: string | null;
}):
  | { ok: true; mimeType: string; bucket: string; filename: string }
  | { ok: false; error: string; status: number } {
  const bucket = (params.bucket || 'parish-media').trim();
  if (!ALLOWED_UPLOAD_BUCKETS.has(bucket)) {
    return {
      ok: false,
      error: 'Bucket de armazenamento não permitido.',
      status: 400,
    };
  }

  const filename = (params.filename || '').trim();
  if (!filename) {
    return {
      ok: false,
      error: 'Nome do arquivo é obrigatório.',
      status: 400,
    };
  }

  if (DANGEROUS_EXTENSIONS_REGEX.test(filename)) {
    return {
      ok: false,
      error: 'Extensão de arquivo não permitida por política de segurança.',
      status: 400,
    };
  }

  const mimeType = (params.contentType || '').split(';')[0].trim().toLowerCase();
  if (!mimeType || !ALLOWED_UPLOAD_MIMES.has(mimeType)) {
    return {
      ok: false,
      error: 'Tipo de arquivo não permitido. Envie apenas JPG, PNG, WebP, AVIF ou PDF.',
      status: 400,
    };
  }

  const sizeBytes = Number(params.sizeBytes);
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return {
      ok: false,
      error: 'Tamanho do arquivo inválido ou arquivo vazio.',
      status: 400,
    };
  }

  const maxBytes =
    mimeType === 'application/pdf'
      ? MAX_DIRECT_PDF_UPLOAD_BYTES
      : MAX_DIRECT_IMAGE_UPLOAD_BYTES;

  if (sizeBytes > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    return {
      ok: false,
      error: `O arquivo excede o limite máximo permitido para envio direto (${limitMb} MB).`,
      status: 413,
    };
  }

  return { ok: true, mimeType, bucket, filename };
}

export function validateUploadBuffer(params: {
  buffer: Buffer;
  declaredMime?: string | null;
  filename?: string | null;
}): { ok: true; mimeType: string } | { ok: false; error: string; status: number } {
  const { buffer, declaredMime, filename } = params;

  if (!buffer || buffer.length === 0) {
    return { ok: false, error: 'Arquivo vazio ou corrompido.', status: 400 };
  }

  const lowerName = (filename || '').toLowerCase();
  if (DANGEROUS_EXTENSIONS_REGEX.test(lowerName)) {
    return {
      ok: false,
      error: 'Extensão de arquivo não permitida por política de segurança.',
      status: 400,
    };
  }

  const normalizedDeclared = (declaredMime || '').split(';')[0].trim().toLowerCase();
  if (normalizedDeclared && !ALLOWED_UPLOAD_MIMES.has(normalizedDeclared)) {
    return {
      ok: false,
      error: 'Tipo de arquivo não permitido. Envie apenas JPG, PNG, WebP, AVIF ou PDF.',
      status: 400,
    };
  }

  const detectedMime = detectMimeFromMagicBytes(buffer);
  if (!detectedMime || !ALLOWED_UPLOAD_MIMES.has(detectedMime)) {
    return {
      ok: false,
      error: 'Assinatura binária do arquivo não corresponde a uma imagem ou PDF válido.',
      status: 400,
    };
  }

  const maxBytes =
    detectedMime === 'application/pdf' ? MAX_PDF_UPLOAD_BYTES : MAX_IMAGE_UPLOAD_BYTES;
  if (buffer.length > maxBytes) {
    const limitMb = Number((maxBytes / (1024 * 1024)).toFixed(1));
    return {
      ok: false,
      error: `O arquivo excede o limite máximo permitido (${limitMb} MB).`,
      status: 413,
    };
  }

  return { ok: true, mimeType: detectedMime };
}
