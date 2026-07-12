// PostgreSQL connection pool — the single database handle shared by every
// repository. Uses node-postgres against DATABASE_URL.

import { Pool } from 'pg';
import { env } from './env';

export const pool = new Pool({ connectionString: env.DATABASE_URL });

// Thin query helper so repositories don't each import Pool types.
export function query<T = unknown>(text: string, params?: unknown[]): Promise<{ rows: T[] }> {
  return pool.query(text, params as never[]) as unknown as Promise<{ rows: T[] }>;
}

// Waits for the database to accept connections — useful in Docker where the
// backend can start before Postgres is ready.
export async function waitForDb(retries = 15, delayMs = 2000): Promise<void> {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await pool.query('select 1');
      return;
    } catch (err) {
      if (attempt === retries) throw err;
      // eslint-disable-next-line no-console
      console.log(`[db] not ready (attempt ${attempt}/${retries}), retrying in ${delayMs}ms…`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}
