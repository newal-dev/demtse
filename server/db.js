// Storage: Node's built-in SQLite (no native build step, one file on disk).
//
// What we keep, and only this (see docs/PRIVACY.md):
//   partners  - the services that receive reports: public key, passphrase-wrapped
//               private key, login password hash
//   reports   - a sealed envelope we cannot open, a keyed hash of the receipt
//               code, an optional keyed hash of her secret number, status, times
//   sessions  - hashed login tokens for service staff
// No names, phone numbers, regions or words are ever stored in readable form.

import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS partners (
  id TEXT PRIMARY KEY,
  directory_id TEXT NOT NULL,
  name TEXT NOT NULL,
  public_jwk TEXT NOT NULL,
  wrapped_private_key TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES partners(id),
  envelope TEXT NOT NULL,
  receipt_hmac TEXT NOT NULL UNIQUE,
  pin_hmac TEXT,
  status TEXT NOT NULL DEFAULT 'sent' CHECK (status IN ('sent','seen','contacted','referred','closed')),
  channel TEXT NOT NULL CHECK (channel IN ('web','ussd')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS reports_partner ON reports(partner_id, created_at);
CREATE INDEX IF NOT EXISTS reports_expiry ON reports(expires_at);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES partners(id),
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

export function openDb(file = ':memory:') {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON;');
  db.exec(SCHEMA);
  migrate(db);
  return db;
}

// Databases made before the 'referred' status existed: rebuild the reports
// table with the new status list, keeping every row.
function migrate(db) {
  const sql = db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'reports'").get()?.sql || '';
  if (sql.includes("'referred'")) return;
  db.exec(`BEGIN;
    DROP INDEX IF EXISTS reports_partner;
    DROP INDEX IF EXISTS reports_expiry;
    ALTER TABLE reports RENAME TO reports_old;`);
  db.exec(SCHEMA);
  db.exec(`INSERT INTO reports SELECT * FROM reports_old;
    DROP TABLE reports_old;
    COMMIT;`);
}

export function getSetting(db, key) {
  return db.prepare('SELECT value FROM settings WHERE key = ?').get(key)?.value ?? null;
}
export function setSetting(db, key, value) {
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, value);
}
