import { DatabaseSync } from "node:sqlite";
import { defaults } from "./content";
export function db() {
  if (!globalThis.sitDb) {
    const d = new DatabaseSync(process.env.DB_PATH || "sit.sqlite");
    d.exec(
      "CREATE TABLE IF NOT EXISTS photos(slot TEXT PRIMARY KEY, version TEXT, bytes BLOB); CREATE TABLE IF NOT EXISTS sections(k TEXT PRIMARY KEY,v TEXT); CREATE TABLE IF NOT EXISTS inbox(id INTEGER PRIMARY KEY,name TEXT,email TEXT,message TEXT,done INTEGER DEFAULT 0,created TEXT DEFAULT CURRENT_TIMESTAMP)",
    );
    globalThis.sitDb = d;
  }
  return globalThis.sitDb;
}
export function content() {
  const data = { ...defaults };
  for (const row of db().prepare("SELECT * FROM sections").all())
    data[row.k] = JSON.parse(row.v);
  data.site = { ...defaults.site, ...data.site };
  return data;
}
