import zlib from 'zlib';
import { createAdminClient } from '@/utils/supabase/admin';

export const BACKUP_BUCKET = 'ecclesiam-backups';
export const BACKUP_RETENTION_LIMIT = 14;

/**
 * Tabelas globais do SaaS (apenas no snapshot global do Superadmin)
 */
export const GLOBAL_ONLY_TABLES = [
  'liturgical_readings',
  'liturgical_calendar',
] as const;

/**
 * Tabelas com isolamento estrito por parish_id (incluindo parishes via id = parishId)
 */
export const PARISH_SCOPED_TABLES = [
  'communities',
  'clergy',
  'pastorals',
  'parish_pastors_succession',
  'parish_sacred_heritage',
  'parish_history_milestones',
  'mass_schedules',
  'liturgy_booklets',
  'liturgical_booklets',
  'parish_special_events',
  'parish_event_days',
  'parish_liturgical_events',
  'pastoral_messages',
  'announcements',
  'galleries',
  'parish_movements',
  'parish_movement_events',
  'parish_movement_registrations',
  'pastoral_appointments',
  'sacramental_registrations',
  'mass_intentions',
  'certificate_requests',
  'tithe_transparency_items',
  'tithe_faqs',
  'tithe_registrations',
  'user_profiles',
  'security_audit_logs',
  'community_activity_logs',
  'parish_knowledge_documents',
  'parish_knowledge_embeddings',
] as const;

export const BACKUP_TABLES = [
  'parishes',
  ...PARISH_SCOPED_TABLES,
  ...GLOBAL_ONLY_TABLES,
] as const;

export interface BackupSnapshotItem {
  name: string;
  path: string;
  created_at: string;
  size_bytes: number;
}

export interface BackupExecutionResult {
  fileName: string;
  storagePath: string;
  sizeBytes: number;
  totalRecords: number;
  tablesCount: number;
  prunedCount: number;
  generatedAt: string;
  parishId?: string;
}

async function ensureBackupBucket() {
  const supabase = createAdminClient();
  const { data: buckets, error } = await supabase.storage.listBuckets();
  if (error) {
    throw new Error(`Erro ao listar buckets do Storage: ${error.message}`);
  }

  const exists = (buckets as Array<{ name: string }> | null)?.some(
    (b) => b.name === BACKUP_BUCKET
  );
  if (!exists) {
    const { error: createErr } = await supabase.storage.createBucket(BACKUP_BUCKET, {
      public: false,
      fileSizeLimit: 52428800, // 50 MB
    });
    if (createErr) {
      throw new Error(`Erro ao criar bucket ${BACKUP_BUCKET}: ${createErr.message}`);
    }
  }

  return supabase;
}

function sanitizeParishRows(table: string, rows: unknown[]): unknown[] {
  if (table !== 'user_profiles') return rows;
  return rows.map((row) => {
    if (!row || typeof row !== 'object') return row;
    const copy = { ...(row as Record<string, unknown>) };
    delete copy.access_code;
    delete copy.mfa_secret;
    return copy;
  });
}

async function prunePrefixSnapshots(prefix: string): Promise<number> {
  const supabase = createAdminClient();
  const snapshots = await listSnapshotsInPrefix(prefix);
  if (snapshots.length <= BACKUP_RETENTION_LIMIT) return 0;

  const toDelete = snapshots.slice(BACKUP_RETENTION_LIMIT).map((s) => s.path);
  if (toDelete.length === 0) return 0;

  const { error } = await supabase.storage.from(BACKUP_BUCKET).remove(toDelete);
  return error ? 0 : toDelete.length;
}

async function listSnapshotsInPrefix(prefix: string): Promise<BackupSnapshotItem[]> {
  const supabase = await ensureBackupBucket();
  const normalizedPrefix = prefix.replace(/^\/+|\/+$/g, '');
  const { data, error } = await supabase.storage.from(BACKUP_BUCKET).list(normalizedPrefix, {
    limit: 100,
    sortBy: { column: 'created_at', order: 'desc' },
  });

  if (error) {
    throw new Error(`Erro ao listar backups: ${error.message}`);
  }

  return ((data || []) as Array<{
    name: string;
    created_at?: string;
    updated_at?: string;
    metadata?: { size?: number } | null;
  }>)
    .filter((item) => item.name.startsWith('backup-') && item.name.endsWith('.gz'))
    .map((item) => ({
      name: item.name,
      path: normalizedPrefix ? `${normalizedPrefix}/${item.name}` : item.name,
      created_at: item.created_at || item.updated_at || new Date().toISOString(),
      size_bytes: Number(item.metadata?.size || 0),
    }))
    .sort((a, b) => b.name.localeCompare(a.name));
}

/**
 * Snapshot GLOBAL do SaaS (Superadmin) salvo em global/backup-...json.gz.
 */
export async function createAndStoreBackupSnapshot(options?: {
  triggeredBy?: string;
}): Promise<BackupExecutionResult> {
  const supabase = await ensureBackupBucket();
  const triggeredBy = options?.triggeredBy || 'manual';

  const tablesData: Record<string, unknown[]> = {};
  let totalRecords = 0;

  const batchSize = 6;
  for (let i = 0; i < BACKUP_TABLES.length; i += batchSize) {
    const batch = BACKUP_TABLES.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async (table) => {
        const { data, error } = await supabase.from(table).select('*');
        if (error) return { table, rows: [] as unknown[] };
        return { table, rows: (data || []) as unknown[] };
      })
    );

    for (const { table, rows } of results) {
      tablesData[table] = rows;
      totalRecords += rows.length;
    }
  }

  const now = new Date();
  const generatedAt = now.toISOString();
  const stamp = generatedAt.replace(/[:.]/g, '-').slice(0, 19);
  const fileName = `backup-${stamp}.json.gz`;
  const storagePath = `global/${fileName}`;

  const payload = {
    metadata: {
      scope: 'global',
      version: '2.1',
      generated_at: generatedAt,
      triggered_by: triggeredBy,
      tables_count: BACKUP_TABLES.length,
      total_records: totalRecords,
    },
    tables: tablesData,
  };

  const compressed = zlib.gzipSync(Buffer.from(JSON.stringify(payload), 'utf8'));

  const { error: uploadErr } = await supabase.storage
    .from(BACKUP_BUCKET)
    .upload(storagePath, compressed, {
      contentType: 'application/gzip',
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(`Falha ao enviar snapshot global: ${uploadErr.message}`);
  }

  const prunedCount = await prunePrefixSnapshots('global');

  return {
    fileName,
    storagePath,
    sizeBytes: compressed.byteLength,
    totalRecords,
    tablesCount: BACKUP_TABLES.length,
    prunedCount,
    generatedAt,
  };
}

/**
 * Snapshot DEDICADO de uma paróquia (isolamento estrito por parish_id + sanitização de segredos).
 */
export async function createAndStoreParishBackupSnapshot(params: {
  parishId: string;
  triggeredBy?: string;
}): Promise<BackupExecutionResult> {
  const { parishId, triggeredBy = 'manual' } = params;
  if (!/^[0-9a-f-]{36}$/i.test(parishId)) {
    throw new Error('Identificador de paróquia inválido para backup.');
  }

  const supabase = await ensureBackupBucket();
  const tablesData: Record<string, unknown[]> = {};
  let totalRecords = 0;

  // 1. Registro da própria paróquia
  const { data: parishRow } = await supabase
    .from('parishes')
    .select('*')
    .eq('id', parishId)
    .limit(1);
  tablesData.parishes = (parishRow || []) as unknown[];
  totalRecords += tablesData.parishes.length;

  // 2. Demais tabelas filtradas estritamente por parish_id
  const batchSize = 6;
  for (let i = 0; i < PARISH_SCOPED_TABLES.length; i += batchSize) {
    const batch = PARISH_SCOPED_TABLES.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async (table) => {
        const { data, error } = await supabase
          .from(table)
          .select('*')
          .eq('parish_id', parishId);
        if (error) return { table, rows: [] as unknown[] };
        return {
          table,
          rows: sanitizeParishRows(table, (data || []) as unknown[]),
        };
      })
    );

    for (const { table, rows } of results) {
      tablesData[table] = rows;
      totalRecords += rows.length;
    }
  }

  const now = new Date();
  const generatedAt = now.toISOString();
  const stamp = generatedAt.replace(/[:.]/g, '-').slice(0, 19);
  const fileName = `backup-${stamp}.json.gz`;
  const prefix = `parishes/${parishId}`;
  const storagePath = `${prefix}/${fileName}`;

  const payload = {
    metadata: {
      scope: 'parish',
      parish_id: parishId,
      version: '2.1',
      generated_at: generatedAt,
      triggered_by: triggeredBy,
      tables_count: 1 + PARISH_SCOPED_TABLES.length,
      total_records: totalRecords,
    },
    tables: tablesData,
  };

  const compressed = zlib.gzipSync(Buffer.from(JSON.stringify(payload), 'utf8'));

  const { error: uploadErr } = await supabase.storage
    .from(BACKUP_BUCKET)
    .upload(storagePath, compressed, {
      contentType: 'application/gzip',
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(`Falha ao enviar snapshot da paróquia: ${uploadErr.message}`);
  }

  const prunedCount = await prunePrefixSnapshots(prefix);

  return {
    fileName,
    storagePath,
    sizeBytes: compressed.byteLength,
    totalRecords,
    tablesCount: 1 + PARISH_SCOPED_TABLES.length,
    prunedCount,
    generatedAt,
    parishId,
  };
}

/**
 * Lista snapshots globais (pasta global/ + legado na raiz).
 */
export async function listBackupSnapshots(): Promise<BackupSnapshotItem[]> {
  const [globalSnaps, legacyRootSnaps] = await Promise.all([
    listSnapshotsInPrefix('global'),
    listSnapshotsInPrefix(''),
  ]);

  return [...globalSnaps, ...legacyRootSnaps].sort((a, b) =>
    b.name.localeCompare(a.name)
  );
}

/**
 * Lista snapshots dedicados de uma paróquia específica.
 */
export async function listParishBackupSnapshots(
  parishId: string
): Promise<BackupSnapshotItem[]> {
  if (!/^[0-9a-f-]{36}$/i.test(parishId)) {
    throw new Error('Identificador de paróquia inválido.');
  }
  return listSnapshotsInPrefix(`parishes/${parishId}`);
}

/**
 * Gera URL assinada temporária (120s) validando o caminho contra path traversal.
 */
export async function getBackupDownloadUrl(
  fileNameOrPath: string,
  expectedParishId?: string
): Promise<string> {
  const cleanName = fileNameOrPath.split('/').pop() || '';
  if (!/^backup-[\w-]+\.json\.gz$/.test(cleanName)) {
    throw new Error('Nome de arquivo de backup inválido.');
  }

  let storagePath = fileNameOrPath;
  if (expectedParishId) {
    if (!/^[0-9a-f-]{36}$/i.test(expectedParishId)) {
      throw new Error('Identificador de paróquia inválido.');
    }
    storagePath = `parishes/${expectedParishId}/${cleanName}`;
  } else if (!fileNameOrPath.startsWith('global/')) {
    storagePath = fileNameOrPath === cleanName ? cleanName : `global/${cleanName}`;
  }

  const supabase = await ensureBackupBucket();
  const { data, error } = await supabase.storage
    .from(BACKUP_BUCKET)
    .createSignedUrl(storagePath, 120, { download: cleanName });

  if (error || !data?.signedUrl) {
    throw new Error(error?.message || 'Não foi possível gerar o link de download.');
  }

  return data.signedUrl;
}
