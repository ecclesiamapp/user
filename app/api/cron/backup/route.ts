import { NextRequest, NextResponse } from 'next/server';
import { createAndStoreBackupSnapshot } from '@/lib/backup/snapshot';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * GET /api/cron/backup
 * Executado diariamente pelo Vercel Cron (03:00 UTC / 00:00 Brasília).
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
    const result = await createAndStoreBackupSnapshot({ triggeredBy: 'vercel-cron' });
    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (err) {
    console.error('[Cron Backup] Erro:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erro ao gerar backup automático.' },
      { status: 500 }
    );
  }
}
