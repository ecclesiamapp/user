import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient, hasServiceRoleKey } from '@/utils/supabase/admin';
import { requireAuthenticatedAdmin } from '@/lib/security/serverAuth';
import {
  ALLOWED_UPLOAD_BUCKETS,
  VERCEL_HOBBY_MAX_PAYLOAD_BYTES,
  buildSafeStoragePath,
  validateUploadBuffer,
} from '@/lib/security/uploadValidation';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    // [BLINDAGEM VERCEL HOBBY]: Verificação antecipada de Content-Length antes de alocar memória
    const contentLength = Number(req.headers.get('content-length') || 0);
    if (contentLength > VERCEL_HOBBY_MAX_PAYLOAD_BYTES) {
      return NextResponse.json(
        {
          error:
            'O arquivo excede o limite de 4.2 MB da rota serverless. Utilize o fluxo de envio direto (/api/upload/presign).',
        },
        { status: 413 }
      );
    }

    const auth = await requireAuthenticatedAdmin();
    if (!auth.ok) return auth.response;

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const rawFolder = formData.get('folder') as string | null;
    const bucket = ((formData.get('bucket') as string) || 'parish-media').trim();

    if (!ALLOWED_UPLOAD_BUCKETS.has(bucket)) {
      return NextResponse.json(
        { error: 'Bucket de armazenamento não permitido.' },
        { status: 400 }
      );
    }

    if (!file) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado.' }, { status: 400 });
    }

    const storagePath = buildSafeStoragePath(rawFolder, file.name);

    const cookieStore = await cookies();
    const supabase = hasServiceRoleKey()
      ? createAdminClient()
      : createClient(cookieStore);

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // [HARDENED] SEC-008: Validação server-side de magic bytes, extensão e tamanho máximo
    const validation = validateUploadBuffer({
      buffer,
      declaredMime: file.type,
      filename: file.name,
    });
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: validation.status });
    }

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(storagePath, buffer, {
        contentType: validation.mimeType,
        upsert: true,
      });

    if (uploadError || !uploadData) {
      console.error('[api/upload] Erro no Supabase Storage:', uploadError?.message);
      return NextResponse.json(
        {
          error:
            'Falha ao enviar imagem para o Supabase Storage. Verifique permissões do bucket ou configuração de armazenamento.',
        },
        { status: 502 }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(storagePath);

    if (!publicUrlData?.publicUrl) {
      return NextResponse.json(
        { error: 'Upload concluído sem URL pública gerada pelo Storage.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      publicUrl: publicUrlData.publicUrl,
      source: 'supabase',
    });
  } catch (err: unknown) {
    console.error('Erro inesperado no endpoint de upload:', err);
    return NextResponse.json(
      { error: 'Erro interno ao processar o envio do arquivo.' },
      { status: 500 }
    );
  }
}
