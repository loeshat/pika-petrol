import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/sqlite-proxy';
import migrations from './migrations/migrations';
import * as schema from './schema';

// ---------------------------------------------------------------------------
// DB singleton
//
// We drive expo-sqlite through drizzle's async proxy driver rather than the
// synchronous `drizzle-orm/expo-sqlite` driver. On web, expo-sqlite's sync API
// marshals worker results through a SharedArrayBuffer whose length header is
// written one byte wide, so any result over 255 bytes comes back truncated and
// fails to parse — a list of fill-ups is well past that. The async API has no
// such path, needs no cross-origin isolation, and keeps queries off the main
// thread. Native uses the same code.
// ---------------------------------------------------------------------------
type DrizzleDB = ReturnType<typeof drizzle<typeof schema>>;

let connection: SQLite.SQLiteDatabase | null = null;
let instance: DrizzleDB | null = null;
let opening: Promise<DrizzleDB> | null = null;

function requireConnection(): SQLite.SQLiteDatabase {
  if (!connection) throw new Error('Database is not open yet — await openDb() first.');
  return connection;
}

const query = async (
  statement: string,
  params: unknown[],
  method: 'run' | 'all' | 'values' | 'get',
): Promise<{ rows: unknown[] }> => {
  const conn = requireConnection();
  if (method === 'run') {
    await conn.runAsync(statement, params as SQLite.SQLiteBindValue[]);
    return { rows: [] };
  }
  // The proxy driver wants positional rows, not column-keyed objects.
  const rows = await conn.getAllAsync<Record<string, unknown>>(
    statement,
    params as SQLite.SQLiteBindValue[],
  );
  const values = rows.map((row) => Object.values(row));
  return { rows: method === 'get' ? (values[0] ?? []) : values };
};

export async function openDb(): Promise<DrizzleDB> {
  if (instance) return instance;
  opening ??= (async () => {
    connection = await SQLite.openDatabaseAsync('pika_petrol.db');
    // WAL for concurrent reads on Android; a no-op on the web VFS.
    await connection.execAsync('PRAGMA journal_mode=WAL;');
    // SQLite disables FK enforcement by default.
    await connection.execAsync('PRAGMA foreign_keys=ON;');
    instance = drizzle(query, { schema });
    return instance;
  })();
  return opening;
}

/**
 * Query entry point. Every caller awaits its operations and runs after
 * `useDbMigrations` reports success, so the connection is open by then.
 */
export const db = new Proxy({} as DrizzleDB, {
  get(_target, prop, receiver) {
    if (!instance) throw new Error('Database is not open yet — await openDb() first.');
    return Reflect.get(instance, prop, receiver);
  },
});

export type DB = DrizzleDB;

/**
 * All-or-nothing execution. The proxy driver has no `db.transaction()`, so we
 * drive SQLite's own transaction statements. Callers get `db` back as `tx` so
 * the body reads the same as a drizzle transaction.
 */
export async function withTransaction<T>(fn: (tx: DrizzleDB) => Promise<T>): Promise<T> {
  const d = await openDb();
  await d.run(sql`BEGIN`);
  try {
    const result = await fn(d);
    await d.run(sql`COMMIT`);
    return result;
  } catch (error) {
    await d.run(sql`ROLLBACK`);
    throw error;
  }
}

/**
 * Applies pending migrations from the bundled manifest.
 *
 * Drizzle's own migrators are out for us: the expo one needs the sync driver we
 * just moved off, and the sqlite-proxy one reads the migrations folder off disk
 * at run time, which does not exist on a phone or in a browser. The journal is
 * bundled instead, so applying it is a short loop.
 */
async function runMigrations(): Promise<void> {
  const conn = requireConnection();
  await conn.execAsync(
    'CREATE TABLE IF NOT EXISTS __drizzle_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, hash TEXT NOT NULL, created_at NUMERIC)',
  );
  const applied = await conn.getAllAsync<{ hash: string }>('SELECT hash FROM __drizzle_migrations');
  const done = new Set(applied.map((row) => row.hash));

  for (const entry of migrations.journal.entries) {
    if (done.has(entry.tag)) continue;
    const sqlByKey: Record<string, string | undefined> = migrations.migrations;
    const statements = sqlByKey[`m${String(entry.idx).padStart(4, '0')}`];
    if (statements === undefined) {
      throw new Error(`Migration ${entry.tag} is in the journal but has no SQL bundled.`);
    }
    // Each migration is all-or-nothing; a half-applied schema is unrecoverable.
    await conn.withTransactionAsync(async () => {
      for (const statement of statements.split('--> statement-breakpoint')) {
        const trimmed = statement.trim();
        if (trimmed) await conn.execAsync(trimmed);
      }
      await conn.runAsync('INSERT INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)', [
        entry.tag,
        entry.when,
      ]);
    });
  }
}

// ---------------------------------------------------------------------------
// Migration hook — use in root layout before rendering routes.
// Returns { success, error } — show loading UI until success is true.
// ---------------------------------------------------------------------------
export function useDbMigrations(): { success: boolean; error?: Error } {
  const [state, setState] = useState<{ success: boolean; error?: Error }>({ success: false });

  useEffect(() => {
    let cancelled = false;
    openDb()
      .then(runMigrations)
      .then(() => !cancelled && setState({ success: true }))
      .catch((e: unknown) => {
        if (!cancelled) {
          setState({ success: false, error: e instanceof Error ? e : new Error(String(e)) });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
