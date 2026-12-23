import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';
import {
  createAndStoreBackupSnapshot,
  createAndStoreParishBackupSnapshot,
} from '@/lib/backup/snapshot';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * GET /api/cron/backup
 * Executado diariamente pelo Vercel Cron (03:00 UTC / 00:00 Brasília).
 * Gera o snapshot global do SaaS + snapshots isolados por paróquia.
 */
export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get('authorization');

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: 'Não autorizado para executar rotina de backup.' },
      { status: 401 }
    );
  }

  try {
    const globalResult = await createAndStoreBackupSnapshot({
      triggeredBy: 'vercel-cron',
    });

    const supabase = createAdminClient();
    const { data: parishes } = await supabase.from('parishes').select('id');
    const parishIds = ((parishes || []) as Array<{ id: string }>).map((p) => p.id);

    const parishResults = await Promise.allSettled(
      parishIds.map((parishId) =>
        createAndStoreParishBackupSnapshot({
          parishId,
          triggeredBy: 'vercel-cron',
        })
      )
    );

    const parishesOk = parishResults.filter((r) => r.status === 'fulfilled').length;

    return NextResponse.json({
      ok: true,
      global: globalResult,
      parishesProcessed: parishesOk,
      parishesTotal: parishIds.length,
    });
  } catch (err) {
    console.error('[Cron Backup] Erro:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erro ao gerar backup automático.' },
      { status: 500 }
    );
  }
}
