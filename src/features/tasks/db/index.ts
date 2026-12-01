import { mkdirSync } from "node:fs";
import path from "node:path";
import DatabaseConstructor, { type Database } from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

const dataDirectory = path.join(process.cwd(), "data");
mkdirSync(dataDirectory, { recursive: true });

const databasePath = path.join(dataDirectory, "server-actions-demo.db");

function createConnection() {
  const sqlite = new DatabaseConstructor(databasePath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  return sqlite;
}

const globalForDatabase = globalThis as unknown as {
  serverActionsSqlite?: Database;
};

const sqlite = globalForDatabase.serverActionsSqlite ?? createConnection();

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.serverActionsSqlite = sqlite;
}

export const db = drizzle(sqlite, { schema });
