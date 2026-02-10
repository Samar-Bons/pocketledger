import { getDb } from './connection.js';
import { migration001 } from './migrations/001_create_accounts.js';
import { migration002 } from './migrations/002_create_categories.js';
import { migration003 } from './migrations/003_create_transactions.js';

interface Migration {
  id: string;
  sql: string;
}

const migrations: Migration[] = [
  { id: '001_create_accounts', sql: migration001 },
  { id: '002_create_categories', sql: migration002 },
  { id: '003_create_transactions', sql: migration003 },
];

export function runMigrations() {
  const db = getDb();
  
  // Create migrations table if it doesn't exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id TEXT PRIMARY KEY,
      applied_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const appliedMigrations = db.prepare('SELECT id FROM _migrations').all() as { id: string }[];
  const appliedIds = new Set(appliedMigrations.map(m => m.id));

  const runMigration = db.transaction((migration: Migration) => {
    db.exec(migration.sql);
    db.prepare('INSERT INTO _migrations (id) VALUES (?)').run(migration.id);
  });

  for (const migration of migrations) {
    if (!appliedIds.has(migration.id)) {
      console.log(`Applying migration: ${migration.id}`);
      runMigration(migration);
    }
  }
}

export function initDb(dbPath?: string) {
  getDb(dbPath);
  runMigrations();
}
