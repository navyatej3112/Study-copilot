#!/usr/bin/env node
/**
 * Preflight check: ensures DATABASE_URL is set before running dev.
 * Run via: npm run predev (runs automatically before npm run dev)
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

const envPath = resolve(process.cwd(), ".env");
let DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL && existsSync(envPath)) {
  try {
    const content = readFileSync(envPath, "utf8");
    const match = content.match(/^\s*DATABASE_URL\s*=\s*["']?([^"'\n#]+)["']?/m);
    if (match) DATABASE_URL = match[1].trim();
  } catch {
    /* ignore */
  }
}

const isPlaceholder =
  !DATABASE_URL ||
  DATABASE_URL.includes("USER:PASSWORD") ||
  DATABASE_URL.includes("HOST:5432") ||
  DATABASE_URL === "postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public";

if (isPlaceholder) {
  console.error(`
  Missing or invalid DATABASE_URL

  Please set your PostgreSQL connection string in study-copilot/.env:

    DATABASE_URL="postgresql://user:pass@host:5432/dbname?schema=public"

  For Neon: paste your Direct connection string from the dashboard.
  See .env.example for more details.
`);
  process.exit(1);
}
