import { promises as fs } from "fs";
import path from "path";
import { DatabaseShape, LogEntry } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const defaultDb: DatabaseShape = {
  trends: [],
  contents: [],
  scheduled: [],
  logs: [],
  settings: {},
  config: {
    defaultLanguage: "en",
    defaultRegion: "US",
    defaultTone: "informative",
  },
};

let memoryDb: DatabaseShape = structuredClone(defaultDb);

function isLocalWritable(): boolean {
  // In Vercel, filesystem is read-only at runtime. Use memory fallback.
  // Allow explicit opt-in to file persistence locally.
  return !process.env.VERCEL && process.env.LOCAL_PERSIST === "true";
}

async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch {
    // ignore
  }
}

export async function readDb(): Promise<DatabaseShape> {
  if (!isLocalWritable()) return memoryDb;
  try {
    await ensureDataDir();
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw) as DatabaseShape;
  } catch {
    return defaultDb;
  }
}

export async function writeDb(db: DatabaseShape): Promise<void> {
  if (!isLocalWritable()) {
    memoryDb = db;
    return;
  }
  await ensureDataDir();
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export async function withDb<T>(fn: (db: DatabaseShape) => T | Promise<T>): Promise<T> {
  const db = await readDb();
  const result = await fn(db);
  await writeDb(db);
  return result;
}

export function genId(prefix: string = "id"): string {
  const rnd = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rnd}`;
}

export async function log(level: LogEntry["level"], message: string, meta?: Record<string, unknown>) {
  await withDb((db) => {
    db.logs.unshift({
      id: genId("log"),
      level,
      message,
      meta,
      createdAt: new Date().toISOString(),
    });
    // Keep recent logs short
    db.logs = db.logs.slice(0, 500);
  });
}
