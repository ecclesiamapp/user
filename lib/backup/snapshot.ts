import zlib from 'zlib';
import { createAdminClient } from '@/utils/supabase/admin';

export const BACKUP_BUCKET = 'ecclesiam-backups';
export const BACKUP_RETENTION_LIMIT = 14;

export const BACKUP_TABLES = [
  'parishes',
  'communities',
  'clergy',
  'pastorals',
  'parish_pastors_succession',
  'parish_sacred_heritage',
  'parish_history_milestones',
  'mass_schedules',
  'liturgical_readings',
  'liturgical_calendar',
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

export interface BackupSnapshotItem {
  name: string;
  created_at: string;
  size_bytes: number;
}

export interface BackupExecutionResult {
  fileName: string;
  sizeBytes: number;
  totalRecords: number;
  tablesCount: number;
  prunedCount: number;
  generatedAt: string;
}

async function ensureBackupBucket() {
  const supabase = createAdminClient();
  const { data: buckets, error } = await supabase.storage.listBuckets();
  if (error) {
    throw new Error(`Erro ao listar buckets do Storage: ${error.message}`);
  }

  const exists = (buckets as Array<{ name: string }> | null)?.some((b) => b.name === BACKUP_BUCKET);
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

/**
 * Gera snapshot gzip das 33 tabelas do Supabase, salva no bucket privado e aplica retenção.
 */
export async function createAndStoreBackupSnapshot(options?: {
  triggeredBy?: string;
}): Promise<BackupExecutionResult> {
  const supabase = await ensureBackupBucket();
  const triggeredBy = options?.triggeredBy || 'manual';

  const tablesData: Record<string, unknown[]> = {};
  let totalRecords = 0;

  // Busca em lotes de 6 tabelas para evitar saturação de conexões
  const batchSize = 6;
  for (let i = 0; i < BACKUP_TABLES.length; i += batchSize) {
    const batch = BACKUP_TABLES.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async (table) => {
        const { data, error } = await supabase.from(table).select('*');
        if (error) {
          return { table, rows: [] as unknown[] };
        }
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

  const payload = {
    metadata: {
      version: '2.0',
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
    .upload(fileName, compressed, {
      contentType: 'application/gzip',
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(`Falha ao enviar snapshot para o Storage: ${uploadErr.message}`);
  }

  // Retenção automática dos últimos N snapshots
  let prunedCount = 0;
  const snapshots = await listBackupSnapshots();
  if (snapshots.length > BACKUP_RETENTION_LIMIT) {
    const toDelete = snapshots.slice(BACKUP_RETENTION_LIMIT).map((s) => s.name);
    if (toDelete.length > 0) {
      const { error: removeErr } = await supabase.storage
        .from(BACKUP_BUCKET)
        .remove(toDelete);
      if (!removeErr) {
        prunedCount = toDelete.length;
      }
    }
  }

  return {
    fileName,
    sizeBytes: compressed.byteLength,
    totalRecords,
    tablesCount: BACKUP_TABLES.length,
    prunedCount,
    generatedAt,
  };
}

/**
 * Lista os snapshots disponíveis no bucket privado em ordem decrescente de criação.
 */
export async function listBackupSnapshots(): Promise<BackupSnapshotItem[]> {
  const supabase = await ensureBackupBucket();
  const { data, error } = await supabase.storage.from(BACKUP_BUCKET).list('', {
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
      created_at: item.created_at || item.updated_at || new Date().toISOString(),
      size_bytes: Number(item.metadata?.size || 0),
    }))
    .sort((a, b) => b.name.localeCompare(a.name));
}

/**
 * Gera URL assinada temporária (120s) validando o nome do arquivo contra path traversal.
 */
export async function getBackupDownloadUrl(fileName: string): Promise<string> {
  if (!/^backup-[\w-]+\.json\.gz$/.test(fileName)) {
    throw new Error('Nome de arquivo de backup inválido.');
  }

  const supabase = await ensureBackupBucket();
  const { data, error } = await supabase.storage
    .from(BACKUP_BUCKET)
    .createSignedUrl(fileName, 120, { download: fileName });

  if (error || !data?.signedUrl) {
    throw new Error(error?.message || 'Não foi possível gerar o link de download.');
  }

  return data.signedUrl;
}
