import crypto from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;

function getEncryptionKey(): Buffer {
  const rawSecret =
    process.env.GATE_ENCRYPTION_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.STAGING_GATE_PASSWORD ||
    '';

  if (!rawSecret) {
    throw new Error(
      'Chave de criptografia do servidor não configurada (GATE_ENCRYPTION_KEY / SUPABASE_SERVICE_ROLE_KEY).'
    );
  }

  return crypto.createHash('sha256').update(rawSecret, 'utf8').digest();
}

export function encryptGatePassword(plainText: string): string {
  const trimmed = plainText.trim();
  if (!trimmed) return '';

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(trimmed, 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return [
    'v1',
    iv.toString('base64'),
    authTag.toString('base64'),
    encrypted.toString('base64'),
  ].join(':');
}

export function decryptGatePassword(
  payload: string | null | undefined
): string | null {
  if (!payload || typeof payload !== 'string') return null;

  const parts = payload.split(':');
  if (parts.length !== 4 || parts[0] !== 'v1') return null;

  try {
    const [, ivB64, tagB64, dataB64] = parts;
    const key = getEncryptionKey();
    const iv = Buffer.from(ivB64, 'base64');
    const authTag = Buffer.from(tagB64, 'base64');
    const encrypted = Buffer.from(dataB64, 'base64');

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);

    return decrypted.toString('utf8');
  } catch {
    return null;
  }
}
