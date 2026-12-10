/**
 * Local mock database.
 *
 * The whole database is one JSON-shaped object kept in the browser's
 * IndexedDB (no server, no network). It has the same seven collections
 * the app was designed around:
 *
 *   settings · admins · compliance · employees · submissions
 *   approvalHistory · auditLogs
 *
 * Every operation re-reads the stored copy, so a candidate submitting in
 * one tab shows up for an admin in another tab after a refresh. Writes are
 * queued so two quick actions never overwrite each other.
 */
import type {
  AdminUser,
  ApprovalHistoryItem,
  AuditLogItem,
  CompanySettings,
  ComplianceAgreement,
  ConsentRecord,
  DataRequest,
  EmployeeApplication,
  Grievance,
  SubmissionSnapshot,
} from '../types';

/** Admin record as stored: the public profile plus a hashed password (see crypto.ts). */
export interface StoredAdmin extends AdminUser {
  passwordHash: string;
}

export interface MockDatabase {
  schemaVersion: number;
  seededAt: string;
  settings: CompanySettings;
  admins: StoredAdmin[];
  compliance: ComplianceAgreement[];
  employees: EmployeeApplication[];
  submissions: SubmissionSnapshot[];
  approvalHistory: ApprovalHistoryItem[];
  auditLogs: AuditLogItem[];
  /** DPDP Act consent records, one per application */
  consents: ConsentRecord[];
  /** Candidates' access / correction / erasure requests */
  dataRequests: DataRequest[];
  grievances: Grievance[];
}

/** Bump when the seed shape changes; older stored data is re-seeded. */
export const SCHEMA_VERSION = 5;

const DB_NAME = 'apex-manpower-mock-db';
const STORE = 'kv';
const KEY = 'database';

// ---------- IndexedDB plumbing (falls back to memory if unavailable) ----------

let memoryFallback: MockDatabase | null = null;
let idbBroken = false;

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(): Promise<MockDatabase | undefined> {
  if (idbBroken) return memoryFallback ?? undefined;
  try {
    const db = await openIdb();
    return await new Promise((resolve, reject) => {
      const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(KEY);
      req.onsuccess = () => resolve(req.result as MockDatabase | undefined);
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn('[mock-db] IndexedDB unavailable, using in-memory data for this session.', e);
    idbBroken = true;
    return memoryFallback ?? undefined;
  }
}

async function idbPut(data: MockDatabase): Promise<void> {
  memoryFallback = data;
  if (idbBroken) return;
  try {
    const db = await openIdb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(data, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn('[mock-db] Could not persist to IndexedDB; changes kept in memory only.', e);
    idbBroken = true;
  }
}

// ---------- In-memory cache shared with other tabs ----------

/** This tab's copy of the database; dropped whenever another tab writes. */
let cache: MockDatabase | null = null;

const channel: BroadcastChannel | null =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('apex-mock-db') : null;
channel?.addEventListener('message', () => {
  cache = null;
});

// ---------- Public API ----------

let queue: Promise<unknown> = Promise.resolve();

/** Run operations one after another, never in parallel. */
function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

async function loadOrSeed(): Promise<MockDatabase> {
  if (cache) return cache;
  const existing = await idbGet();
  if (existing && existing.schemaVersion === SCHEMA_VERSION) {
    cache = existing;
    return existing;
  }
  const { buildSeedDatabase } = await import('./seed');
  const fresh = await buildSeedDatabase();
  await idbPut(fresh);
  cache = fresh;
  channel?.postMessage('changed');
  return fresh;
}

/** Read-only access. Returns a copy, so callers can't mutate stored data. */
export function readDb<T>(select: (db: MockDatabase) => T): Promise<T> {
  return enqueue(async () => structuredClone(select(await loadOrSeed())));
}

/** Read-modify-write. Throwing inside `mutate` aborts without saving. */
export function writeDb<T>(mutate: (db: MockDatabase) => T | Promise<T>): Promise<T> {
  return enqueue(async () => {
    // Work on a copy so a failed mutation never leaves the cache half-changed
    const db = structuredClone(await loadOrSeed());
    const result = await mutate(db);
    await idbPut(db);
    cache = db;
    channel?.postMessage('changed');
    return structuredClone(result);
  });
}

/** Wipe everything and restore the original sample data. */
export function resetDatabase(): Promise<void> {
  return enqueue(async () => {
    const { buildSeedDatabase } = await import('./seed');
    const fresh = await buildSeedDatabase();
    await idbPut(fresh);
    cache = fresh;
    channel?.postMessage('changed');
  });
}

/** Full copy of the database, e.g. for "Download as JSON". */
export function exportDatabase(): Promise<MockDatabase> {
  return readDb((db) => db);
}

/** Make sure the database exists (seeds on first visit). */
export function ensureDatabase(): Promise<void> {
  return enqueue(async () => {
    await loadOrSeed();
  });
}

// ---------- Small helpers shared by the service layer ----------

export const nowIso = () => new Date().toISOString();

export const makeId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
