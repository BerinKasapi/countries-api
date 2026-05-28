// ============================================================
// lib/db.ts  –  simple file-based "database" using JSON files
// No external database needed – perfect for a university project
// ============================================================

import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJSON<T>(filename: string, fallback: T): T {
  ensureDir();
  const file = path.join(DATA_DIR, filename);
  if (!fs.existsSync(file)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8")) as T;
  } catch {
    return fallback;
  }
}

function writeJSON(filename: string, data: unknown) {
  ensureDir();
  fs.writeFileSync(path.join(DATA_DIR, filename), JSON.stringify(data, null, 2));
}

// ── API Key store ──────────────────────────────────────────
export interface ApiKeyRecord {
  key: string;
  name: string;
  email: string;
  createdAt: string;
  requestCount: number;
  dailyCount: number;
  dailyReset: string; // ISO date string (YYYY-MM-DD)
}

export function getAllKeys(): Record<string, ApiKeyRecord> {
  return readJSON<Record<string, ApiKeyRecord>>("api_keys.json", {});
}

export function saveKey(record: ApiKeyRecord) {
  const all = getAllKeys();
  all[record.key] = record;
  writeJSON("api_keys.json", all);
}

export function getKey(key: string): ApiKeyRecord | null {
  const all = getAllKeys();
  return all[key] ?? null;
}

export function updateKey(record: ApiKeyRecord) {
  saveKey(record);
}

// ── Request log store ──────────────────────────────────────
export interface LogEntry {
  id: string;
  timestamp: string;
  apiKey: string;
  keyName: string;
  method: string;
  path: string;
  query: string;
  statusCode: number;
  latencyMs: number;
  cached: boolean;
}

export function appendLog(entry: LogEntry) {
  const logs = readJSON<LogEntry[]>("request_logs.json", []);
  logs.unshift(entry); // newest first
  // keep only last 500 entries to avoid huge file
  writeJSON("request_logs.json", logs.slice(0, 500));
}

export function getLogs(): LogEntry[] {
  return readJSON<LogEntry[]>("request_logs.json", []);
}

export function getLogsByKey(key: string): LogEntry[] {
  return getLogs().filter((l) => l.apiKey === key);
}
