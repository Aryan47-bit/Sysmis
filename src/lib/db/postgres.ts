import { neon } from '@neondatabase/serverless';

let tableInitialized = false;

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

async function ensureTable() {
  const sql = getSql();
  if (!sql || tableInitialized) return sql;
  await sql`
    CREATE TABLE IF NOT EXISTS sysmis_users (
      email TEXT PRIMARY KEY,
      name TEXT,
      image TEXT,
      data JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
  tableInitialized = true;
  return sql;
}

export async function getUserRecord(email: string) {
  const sql = await ensureTable();
  if (!sql) return null;
  const rows = await sql`
    SELECT email, name, image, data, updated_at
    FROM sysmis_users
    WHERE email = ${email}
    LIMIT 1;
  `;
  return rows[0] ?? null;
}

export async function upsertUserRecord(
  email: string,
  name: string | null | undefined,
  image: string | null | undefined,
  data: unknown
) {
  const sql = await ensureTable();
  if (!sql) return false;
  const json = JSON.stringify(data ?? {});
  await sql`
    INSERT INTO sysmis_users (email, name, image, data, updated_at)
    VALUES (${email}, ${name ?? null}, ${image ?? null}, ${json}::jsonb, NOW())
    ON CONFLICT (email) DO UPDATE SET
      name = EXCLUDED.name,
      image = EXCLUDED.image,
      data = EXCLUDED.data,
      updated_at = NOW();
  `;
  return true;
}
