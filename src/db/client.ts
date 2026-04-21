import * as SQLite from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from './migrations/migrations';
import * as schema from './schema';

// ---------------------------------------------------------------------------
// DB singleton
// ---------------------------------------------------------------------------
const expo = SQLite.openDatabaseSync('pika_petrol.db');

// Enable WAL mode for better concurrent read performance on Android.
// Must be called before any query runs.
expo.execSync('PRAGMA journal_mode=WAL;');

// Enforce FK constraints — SQLite disables them by default.
expo.execSync('PRAGMA foreign_keys=ON;');

export const db = drizzle(expo, { schema });

export type DB = typeof db;

// ---------------------------------------------------------------------------
// Migration hook — use in root layout before rendering routes.
// Returns { success, error } — show loading UI until success is true.
// ---------------------------------------------------------------------------
export function useDbMigrations() {
  return useMigrations(db, migrations);
}
