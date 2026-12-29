import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedAdmin } from '@/lib/security/serverAuth';
import {
  createAndStoreParishBackupSnapshot,
  getBackupDownloadUrl,
  listParishBackupSnapshots,
} from '@/lib/backup/snapshot';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * GET /api/admin/backups
 * Lista snapshots isolados da paróquia ou gera link de download (?download=backup-...json.gz).
 * Restrito a paroco e superadmin.
 */
export async function GET(req: NextRequest) {
  const requestedParishId = req.nextUrl.searchParams.get('parishId')?.trim() || null;
  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: ['paroco', 'superadmin'],
    requestedParishId,
  });
  if (!auth.ok) return auth.response;

  const parishId = requestedParishId || auth.parishId;
  if (!parishId) {
    return NextResponse.json({ error: 'Paróquia não identificada.' }, { status: 400 });
  }

  try {
    const downloadFile = req.nextUrl.searchParams.get('download');
    if (downloadFile) {
      const url = await getBackupDownloadUrl(downloadFile, parishId);
      return NextResponse.json({ url });
    }

    const snapshots = await listParishBackupSnapshots(parishId);
    return NextResponse.json({ snapshots, parishId });
  } catch (err) {
    console.error('[admin/backups GET]', err);
    return NextResponse.json(
      { error: 'Erro ao consultar backups da paróquia.' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/backups
 * Dispara backup isolado da paróquia sob demanda.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { parishId?: string } | null;
  const requestedParishId = body?.parishId?.trim() || null;

  const auth = await requireAuthenticatedAdmin({
    request: req,
    allowedRoles: ['paroco', 'superadmin'],
    requestedParishId,
  });
  if (!auth.ok) return auth.response;

  const parishId = requestedParishId || auth.parishId;
  if (!parishId) {
    return NextResponse.json({ error: 'Paróquia não identificada.' }, { status: 400 });
  }

  try {
    const triggeredBy = auth.user?.email || auth.role;
    const result = await createAndStoreParishBackupSnapshot({
      parishId,
      triggeredBy,
    });
    return NextResponse.json({ ok: true, result });
  } catch (err) {
    console.error('[admin/backups POST]', err);
    return NextResponse.json(
      { error: 'Erro ao gerar backup da paróquia.' },
      { status: 500 }
    );
  }
}
