'use client';

import { createClient } from '@/utils/supabase/client';
import { VERCEL_HOBBY_MAX_PAYLOAD_BYTES } from '@/lib/security/uploadValidation';

export interface DirectUploadParams {
  file: File;
  bucket?: string;
  folder?: string;
}

export interface DirectUploadResult {
  publicUrl: string;
  path: string;
  strategy: 'presigned' | 'serverless';
}

/**
 * Helper unificado de upload do Ecclesiam App (Blindagem Vercel Hobby P1.3).
 *
 * Fluxo principal (Presigned URL):
 * 1. Pede URL assinada ao servidor (/api/upload/presign) enviando apenas metadados JSON (< 500 bytes).
 * 2. Envia o arquivo diretamente do navegador ao Supabase Storage (uploadToSignedUrl),
 *    contornando o limite de 4.5 MB das Serverless Functions da Vercel e suportando até 25 MB em PDFs.
 *
 * Fallback seguro:
 * Se o presign estiver indisponível (5xx) e o arquivo couber em <= 4.2 MB, utiliza /api/upload.
 */
export async function uploadFileToStorage({
  file,
  bucket = 'parish-media',
  folder = 'geral',
}: DirectUploadParams): Promise<DirectUploadResult> {
  // 1. Tenta o fluxo principal via Presigned URL (Cliente -> Supabase Storage)
  let presignError: string | null = null;
  let shouldFallback = false;

  try {
    const presignRes = await fetch('/api/upload/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type,
        sizeBytes: file.size,
        bucket,
        folder,
      }),
    });

    const presignData = await presignRes.json().catch(() => ({}));

    if (presignRes.ok && presignData.token && presignData.path && presignData.publicUrl) {
      const supabase = createClient();
      const { error: storageError } = await supabase.storage
        .from(bucket)
        .uploadToSignedUrl(presignData.path, presignData.token, file, {
          contentType: presignData.contentType || file.type,
          upsert: true,
          cacheControl: '2592000', // 30 dias de cache CDN
        });

      if (!storageError) {
        return {
          publicUrl: presignData.publicUrl,
          path: presignData.path,
          strategy: 'presigned',
        };
      }

      presignError = storageError.message || 'Falha no envio direto para o Supabase Storage.';
      shouldFallback = file.size <= VERCEL_HOBBY_MAX_PAYLOAD_BYTES;
    } else if (presignRes.status >= 400 && presignRes.status < 500) {
      // Erros de validação, autenticação ou tamanho acima do permitido: nunca fazer fallback
      throw new Error(
        presignData.error || 'Arquivo recusado pela política de validação de envio.'
      );
    } else {
      presignError = presignData.error || 'Falha temporária ao gerar URL assinada.';
      shouldFallback = file.size <= VERCEL_HOBBY_MAX_PAYLOAD_BYTES;
    }
  } catch (err: unknown) {
    if (err instanceof Error && !shouldFallback) {
      // Se foi erro de política (4xx), propaga imediatamente
      if (
        err.message.includes('política') ||
        err.message.includes('permitido') ||
        err.message.includes('limite') ||
        err.message.includes('autenticada')
      ) {
        throw err;
      }
    }
    presignError = err instanceof Error ? err.message : 'Erro ao solicitar URL assinada.';
    shouldFallback = file.size <= VERCEL_HOBBY_MAX_PAYLOAD_BYTES;
  }

  // 2. Se arquivo > 4.2 MB e envio direto falhou, não tenta rota serverless (evita HTTP 413 da Vercel)
  if (!shouldFallback) {
    throw new Error(
      presignError ||
        'Não foi possível concluir o envio direto do arquivo grande (> 4.2 MB). Tente novamente.'
    );
  }

  // 3. Fallback serverless para arquivos pequenos (<= 4.2 MB)
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);
  formData.append('bucket', bucket);

  const response = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.error || !data.publicUrl) {
    throw new Error(data.error || presignError || 'Erro ao enviar o arquivo.');
  }

  return {
    publicUrl: data.publicUrl,
    path: data.path || `${folder}/${file.name}`,
    strategy: 'serverless',
  };
}
