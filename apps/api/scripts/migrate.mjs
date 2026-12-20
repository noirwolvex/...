import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Client } = pg;
const directory = dirname(fileURLToPath(import.meta.url));
const migrationPath = resolve(directory, "../database/migrations/001_auth.sql");
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required. Copy .env.example to .env and configure it.");
}

const sql = await readFile(migrationPath, "utf8");
const client = new Client({
  connectionString,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined
});

try {
  await client.connect();
  await client.query("BEGIN");
  await client.query(sql);
  await client.query("COMMIT");
  console.log("Auth database migration applied successfully.");
} catch (error) {
  await client.query("ROLLBACK").catch(() => undefined);
  console.error("Auth database migration failed.");
  throw error;
} finally {
  await client.end();
}