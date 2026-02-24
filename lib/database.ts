import Database from "better-sqlite3";
import path from "path";
import type { Lead, SearchRecord } from "./types";

const DB_PATH = path.join(process.cwd(), "leads.db");

let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.pragma("foreign_keys = ON");
    initDb(_db);
  }
  return _db;
}

function initDb(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS searches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_type TEXT NOT NULL,
      location TEXT NOT NULL,
      lead_count INTEGER NOT NULL DEFAULT 0,
      enriched INTEGER NOT NULL DEFAULT 0,
      scored INTEGER NOT NULL DEFAULT 0,
      emails_found INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      search_id INTEGER NOT NULL UNIQUE,
      leads_json TEXT NOT NULL,
      FOREIGN KEY (search_id) REFERENCES searches(id) ON DELETE CASCADE
    )
  `);
}

export interface SaveSearchOptions {
  enriched?: boolean;
  scored?: boolean;
  emailsFound?: boolean;
}

export function saveSearch(
  businessType: string,
  location: string,
  leads: Lead[],
  options: SaveSearchOptions = {}
): number {
  const db = getDb();

  const { enriched = false, scored = false, emailsFound = false } = options;

  const insertSearch = db.prepare(`
    INSERT INTO searches (business_type, location, lead_count, enriched, scored, emails_found)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const result = insertSearch.run(
    businessType,
    location,
    leads.length,
    enriched ? 1 : 0,
    scored ? 1 : 0,
    emailsFound ? 1 : 0
  );

  const searchId = result.lastInsertRowid as number;

  const insertLeads = db.prepare(`
    INSERT INTO leads (search_id, leads_json) VALUES (?, ?)
  `);

  insertLeads.run(searchId, JSON.stringify(leads));

  return searchId;
}

export function getSearchHistory(): SearchRecord[] {
  const db = getDb();

  const rows = db
    .prepare(
      `SELECT id, business_type, location, lead_count, enriched, scored, emails_found, created_at
       FROM searches
       ORDER BY id DESC`
    )
    .all() as SearchRecord[];

  return rows;
}

export function getLeadsForSearch(searchId: number): Lead[] | null {
  const db = getDb();

  const row = db
    .prepare(`SELECT leads_json FROM leads WHERE search_id = ?`)
    .get(searchId) as { leads_json: string } | undefined;

  if (!row) return null;

  return JSON.parse(row.leads_json) as Lead[];
}

export function deleteSearch(searchId: number): boolean {
  const db = getDb();

  const result = db
    .prepare(`DELETE FROM searches WHERE id = ?`)
    .run(searchId);

  return result.changes > 0;
}

export function deleteAllSearches(): void {
  const db = getDb();

  db.exec(`DELETE FROM leads`);
  db.exec(`DELETE FROM searches`);
}
