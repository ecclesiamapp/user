import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient, hasServiceRoleKey } from '@/utils/supabase/admin';
import { requireAuthenticatedAdmin } from '@/lib/security/serverAuth';
import {
  buildSafeStoragePath,
  validatePresignRequest,
} from '@/lib/security/uploadValidation';

export const dynamic = 'force-dynamic';

/**
 * POST /api/upload/presign
 * Gera uma URL assinada (Presigned Upload URL) no Supabase Storage para envio
 * direto do navegador do usuário, sem trafegar o binário pela Serverless Function
 * da Vercel (contornando definitivamente o teto de 4.5 MB do plano Hobby).
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuthenticatedAdmin({ request: req });
    if (!auth.ok) return auth.response;

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Corpo JSON inválido para geração de URL assinada.' },
        { status: 400 }
      );
    }

    const validation = validatePresignRequest({
      filename: body.filename,
      contentType: body.contentType,
      sizeBytes: body.sizeBytes,
      bucket: body.bucket,
    });

    if (!validation.ok) {
      return NextResponse.json(
        { error: validation.error },
        { status: validation.status }
      );
    }

    const storagePath = buildSafeStoragePath(body.folder, validation.filename);

    const cookieStore = await cookies();
    const supabase = hasServiceRoleKey()
      ? createAdminClient()
      : createClient(cookieStore);

    const { data: signedData, error: signedError } = await supabase.storage
      .from(validation.bucket)
      .createSignedUploadUrl(storagePath, { upsert: true });

    if (signedError || !signedData?.signedUrl) {
      console.error(
        '[api/upload/presign] Falha ao gerar URL assinada:',
        signedError?.message
      );
      return NextResponse.json(
        {
          error:
            'Não foi possível gerar a URL de envio direto no Supabase Storage.',
        },
        { status: 502 }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from(validation.bucket)
      .getPublicUrl(storagePath);

    if (!publicUrlData?.publicUrl) {
      return NextResponse.json(
        { error: 'URL pública do arquivo não pôde ser resolvida.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      signedUrl: signedData.signedUrl,
      token: signedData.token,
      path: signedData.path || storagePath,
      publicUrl: publicUrlData.publicUrl,
      bucket: validation.bucket,
      contentType: validation.mimeType,
    });
  } catch (err: unknown) {
    console.error('[api/upload/presign] Erro inesperado:', err);
    return NextResponse.json(
      { error: 'Erro interno ao preparar o envio direto de arquivo.' },
      { status: 500 }
    );
  }
}
