import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import {
  checkDistributedRateLimit,
  extractClientIp,
} from '@/lib/security/rateLimit';
import { createAdminClient, hasServiceRoleKey } from '@/utils/supabase/admin';
import { createClient } from '@/utils/supabase/server';

const ALLOWED_CATEGORIES = new Set([
  'marco_historico',
  'pastor_bispo',
  'patrimonio',
  'novo_fato',
]);

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
};

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function matchesMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 4) return false;
  if (mime === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === 'image/png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mime === 'image/webp') {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mime === 'application/pdf') {
    return buf.subarray(0, 4).toString('ascii') === '%PDF';
  }
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = extractClientIp(req.headers);
    const rateCheck = await checkDistributedRateLimit(`history-suggestion:${clientIp}`);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Muitas solicitações enviadas em sequência. Aguarde ${Math.ceil(
            rateCheck.retryAfterSeconds / 60
          )} minuto(s) para enviar novamente.`,
        },
        { status: 429 }
      );
    }

    const formData = await req.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        { ok: false, error: 'Formato de envio inválido.' },
        { status: 400 }
      );
    }

    const parishId = sanitizeText(formData.get('parish_id'), 64) || 'c0000000-0000-0000-0000-000000000001';
    const category = sanitizeText(formData.get('category'), 40);
    const targetId = sanitizeText(formData.get('target_id'), 120) || null;
    const targetTitle = sanitizeText(formData.get('target_title'), 200) || null;
    const suggestionText = sanitizeText(formData.get('suggestion_text'), 2000);
    const sourceReference = sanitizeText(formData.get('source_reference'), 300) || null;
    const contributorName = sanitizeText(formData.get('contributor_name'), 150) || null;
    const contributorContact = sanitizeText(formData.get('contributor_contact'), 150) || null;

    if (!ALLOWED_CATEGORIES.has(category)) {
      return NextResponse.json(
        { ok: false, error: 'Categoria de sugestão inválida.' },
        { status: 400 }
      );
    }

    if (suggestionText.length < 10) {
      return NextResponse.json(
        { ok: false, error: 'Descreva sua sugestão ou correção com pelo menos 10 caracteres.' },
        { status: 400 }
      );
    }

    let attachmentPath: string | null = null;
    const fileEntry = formData.get('attachment');
    if (fileEntry && fileEntry instanceof File && fileEntry.size > 0) {
      if (fileEntry.size > MAX_ATTACHMENT_BYTES) {
        return NextResponse.json(
          { ok: false, error: 'O anexo deve ter no máximo 5 MB.' },
          { status: 400 }
        );
      }

      const ext = ALLOWED_MIME_EXTENSIONS[fileEntry.type];
      if (!ext) {
        return NextResponse.json(
          { ok: false, error: 'Formato não permitido. Envie apenas JPG, PNG, WebP ou PDF.' },
          { status: 400 }
        );
      }

      const fileBuffer = Buffer.from(await fileEntry.arrayBuffer());
      if (!matchesMagicBytes(fileBuffer, fileEntry.type)) {
        return NextResponse.json(
          { ok: false, error: 'Arquivo inválido ou corrompido (assinatura incompatível).' },
          { status: 400 }
        );
      }

      if (!hasServiceRoleKey()) {
        return NextResponse.json(
          { ok: false, error: 'Envio de anexos indisponível no momento. Envie sem anexo ou contate a secretaria.' },
          { status: 503 }
        );
      }

      const safeFileName = `${crypto.randomUUID()}.${ext}`;
      const storagePath = `history-suggestions/${parishId}/${safeFileName}`;
      const adminClient = createAdminClient();
      const { error: uploadErr } = await adminClient.storage
        .from('parish-media')
        .upload(storagePath, fileBuffer, {
          contentType: fileEntry.type,
          upsert: false,
        });

      if (uploadErr) {
        console.error('[historia/sugestoes] Falha no upload seguro:', uploadErr.message);
        return NextResponse.json(
          { ok: false, error: 'Não foi possível salvar o anexo. Tente novamente sem o arquivo.' },
          { status: 500 }
        );
      }

      attachmentPath = storagePath;
    }

    const cookieStore = await cookies();
    const writer = hasServiceRoleKey() ? createAdminClient() : createClient(cookieStore);
    const { error: insertErr } = await writer
      .from('parish_history_suggestions')
      .insert({
        parish_id: parishId,
        category,
        target_id: targetId,
        target_title: targetTitle,
        suggestion_text: suggestionText,
        source_reference: sourceReference,
        contributor_name: contributorName,
        contributor_contact: contributorContact,
        attachment_path: attachmentPath,
        status: 'pendente',
      });

    if (insertErr) {
      console.error('[historia/sugestoes] Erro ao gravar:', insertErr.message);
      return NextResponse.json(
        { ok: false, error: 'Não foi possível registrar sua sugestão agora.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: 'Sugestão enviada com sucesso! A equipe pastoral/PASCOM irá analisá-la.',
    });
  } catch (err) {
    console.error('[historia/sugestoes] Erro interno:', err);
    return NextResponse.json(
      { ok: false, error: 'Erro interno ao enviar sugestão histórica.' },
      { status: 500 }
    );
  }
}
