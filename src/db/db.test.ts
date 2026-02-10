import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getDb, closeDb } from './connection.js';
import { runMigrations, initDb } from './migrations.js';
import fs from 'node:fs';
import path from 'node:path';

const TEST_DB = 'test_pocketledger.db';

describe('Database Initialization and Migrations', () => {
  beforeEach(() => {
    if (fs.existsSync(TEST_DB)) {
      fs.unlinkSync(TEST_DB);
    }
  });

  afterEach(() => {
    closeDb();
    if (fs.existsSync(TEST_DB)) {
      fs.unlinkSync(TEST_DB);
    }
  });

  it('should initialize the database and run migrations', () => {
    initDb(TEST_DB);
    const db = getDb(TEST_DB);

    // Check if _migrations table exists
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all() as { name: string }[];
    const tableNames = tables.map(t => t.name);

    expect(tableNames).toContain('_migrations');
    expect(tableNames).toContain('accounts');
    expect(tableNames).toContain('categories');
    expect(tableNames).toContain('transactions');
  });

  it('should enable WAL mode', () => {
    initDb(TEST_DB);
    const db = getDb(TEST_DB);
    const journalMode = db.pragma('journal_mode', { simple: true });
    expect(journalMode).toBe('wal');
  });

  it('should be idempotent (running twice does not error)', () => {
    initDb(TEST_DB);
    // Running again should not throw errors or re-apply
    expect(() => runMigrations()).not.toThrow();
  });

  it('should have correct columns in accounts table', () => {
    initDb(TEST_DB);
    const db = getDb(TEST_DB);
    const columns = db.prepare("PRAGMA table_info(accounts)").all() as { name: string, type: string }[];
    const columnNames = columns.map(c => c.name);

    expect(columnNames).toContain('id');
    expect(columnNames).toContain('name');
    expect(columnNames).toContain('type');
    expect(columnNames).toContain('currency');
    expect(columnNames).toContain('created_at');
  });

  it('should enforce CHECK constraint on account type', () => {
    initDb(TEST_DB);
    const db = getDb(TEST_DB);
    
    // Valid type
    expect(() => {
      db.prepare("INSERT INTO accounts (name, type) VALUES (?, ?)").run('Test Account', 'checking');
    }).not.toThrow();

    // Invalid type
    expect(() => {
      db.prepare("INSERT INTO accounts (name, type) VALUES (?, ?)").run('Invalid Account', 'invalid');
    }).toThrow();
  });

  it('should support hierarchical categories', () => {
    initDb(TEST_DB);
    const db = getDb(TEST_DB);

    // Parent category
    const result = db.prepare("INSERT INTO categories (name) VALUES (?)").run('Food');
    const parentId = result.lastInsertRowid;

    // Child category
    expect(() => {
      db.prepare("INSERT INTO categories (name, parent_id) VALUES (?, ?)").run('Groceries', parentId);
    }).not.toThrow();

    const child = db.prepare("SELECT * FROM categories WHERE name = ?").get('Groceries') as { parent_id: number };
    expect(child.parent_id).toBe(parentId);
  });
});
