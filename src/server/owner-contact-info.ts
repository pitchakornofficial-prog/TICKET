import type { Pool } from 'pg';
import { getDatabasePool, inTransaction } from './database.ts';
import { DEFAULT_OWNER_CONTACT_INFO } from '../lib/owner-contact-sync.ts';

export const CONTACT_FIELDS = [
  'hotline', 'hotlineBadge', 'hotlineNote', 'email', 'emailBadge', 'emailNote',
  'lineId', 'lineBadge', 'lineNote', 'operatingHours', 'operatingHoursNote', 'address', 'addressNote',
] as const;
export type SharedContactInfo = Record<(typeof CONTACT_FIELDS)[number], string>;

export function parseContactInfo(input: unknown): SharedContactInfo | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const data = input as Record<string, unknown>;
  if (CONTACT_FIELDS.some(key => typeof data[key] !== 'string' || (data[key] as string).length > 1000)) return null;
  return Object.fromEntries(CONTACT_FIELDS.map(key => [key, (data[key] as string).trim()])) as SharedContactInfo;
}

export async function ensureOwnerContactInfoSchema(pool: Pool): Promise<void> {
  await inTransaction(pool, async client => {
    await client.query('SELECT pg_advisory_xact_lock($1)', [945162032]);
    await client.query('CREATE TABLE IF NOT EXISTS owner_contact_info (id BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id), data JSONB NOT NULL, "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now())');
  });
}

export async function readOwnerContactInfo(pool: Pool): Promise<SharedContactInfo | null> {
  await ensureOwnerContactInfoSchema(pool);
  const result = await pool.query('SELECT data FROM owner_contact_info WHERE id = TRUE');
  return result.rows[0] ? parseContactInfo(result.rows[0].data) : null;
}

export async function writeOwnerContactInfo(pool: Pool, data: SharedContactInfo): Promise<void> {
  await ensureOwnerContactInfoSchema(pool);
  await pool.query('INSERT INTO owner_contact_info (id, data) VALUES (TRUE, $1::jsonb) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, "updatedAt" = now()', [JSON.stringify(data)]);
}

/**
 * Read owner contact info for public customer pages (/contact, /about),
 * falling back cleanly to DEFAULT_OWNER_CONTACT_INFO when unset or offline.
 */
export async function readPublicOwnerContactInfo(pool?: Pool): Promise<SharedContactInfo> {
  try {
    const saved = await readOwnerContactInfo(pool ?? getDatabasePool());
    if (!saved) {
      return DEFAULT_OWNER_CONTACT_INFO;
    }
    return Object.fromEntries(
      CONTACT_FIELDS.map(key => [key, saved[key] || DEFAULT_OWNER_CONTACT_INFO[key]]),
    ) as SharedContactInfo;
  } catch {
    return DEFAULT_OWNER_CONTACT_INFO;
  }
}
