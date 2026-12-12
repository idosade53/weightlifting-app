// User data on the phone (IndexedDB). Never touched by content updates (PRD 5.8).
// Links to content only through stable string IDs.
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

export const DB_NAME = 'weightlifting';
export const DB_VERSION = 1;

export interface MaxEntry {
  lift: string; // content ID, e.g. "snatch"
  kg: number;
  updatedAt: string; // ISO date
}

export interface MaxHistoryEntry {
  id?: number;
  lift: string;
  kg: number;
  at: string;
  reason: 'manual' | 'test' | 'progression';
}

export interface LoggedSet {
  setId: string;
  exerciseId: string;
  prescribedKg: number | null;
  prescribedReps: number | string;
  kg: number | null; // null = no load entered (bodyweight, by feel)
  reps: number | string;
  made: boolean;
}

export interface SessionLog {
  id: string;
  date: string; // YYYY-MM-DD the session was done (local)
  startedAt: string;
  finishedAt: string;
  programId: string;
  workoutId: string;
  week: number;
  contentVersion: string;
  /** What was prescribed at the time, so history stays right after content edits. */
  snapshot: unknown;
  sets: LoggedSet[];
  challenge?: 'made' | 'missed' | 'skipped';
  bonusId?: string;
}

interface AppDb extends DBSchema {
  settings: { key: string; value: unknown };
  maxes: { key: string; value: MaxEntry };
  max_history: { key: number; value: MaxHistoryEntry; indexes: { by_lift: string } };
  sessions: { key: string; value: SessionLog; indexes: { by_date: string } };
  crossfit: { key: string; value: { date: string; note?: string } };
}

/**
 * Versioned migrations. Add a new entry and bump DB_VERSION for every change;
 * never edit an old one. The app exports a backup before running a migration
 * (stage 4).
 */
const migrations: Record<number, (db: IDBPDatabase<AppDb>) => void> = {
  1: (db) => {
    db.createObjectStore('settings');
    db.createObjectStore('maxes', { keyPath: 'lift' });
    db.createObjectStore('max_history', { keyPath: 'id', autoIncrement: true }).createIndex('by_lift', 'lift');
    db.createObjectStore('sessions', { keyPath: 'id' }).createIndex('by_date', 'date');
    db.createObjectStore('crossfit', { keyPath: 'date' });
  },
};

let dbPromise: Promise<IDBPDatabase<AppDb>> | null = null;

export function openAppDb(): Promise<IDBPDatabase<AppDb>> {
  dbPromise ??= openDB<AppDb>(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion, newVersion) {
      for (let v = oldVersion + 1; v <= (newVersion ?? DB_VERSION); v++) migrations[v]?.(db);
    },
  });
  return dbPromise;
}

/** For tests. */
export function resetDbConnection(): void {
  dbPromise = null;
}

export async function getSetting<T>(key: string): Promise<T | undefined> {
  return (await openAppDb()).get('settings', key) as Promise<T | undefined>;
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  await (await openAppDb()).put('settings', value, key);
}

export async function setMax(lift: string, kg: number, reason: MaxHistoryEntry['reason'] = 'manual'): Promise<void> {
  const db = await openAppDb();
  const at = new Date().toISOString();
  const tx = db.transaction(['maxes', 'max_history'], 'readwrite');
  await Promise.all([
    tx.objectStore('maxes').put({ lift, kg, updatedAt: at }),
    tx.objectStore('max_history').add({ lift, kg, at, reason }),
    tx.done,
  ]);
}

export async function getMaxes(): Promise<Record<string, number>> {
  const all = await (await openAppDb()).getAll('maxes');
  return Object.fromEntries(all.map((m) => [m.lift, m.kg]));
}

export async function saveSession(log: SessionLog): Promise<void> {
  await (await openAppDb()).put('sessions', log);
}

/** Sessions done on or after a date (YYYY-MM-DD), oldest first. */
export async function sessionsSince(date: string): Promise<SessionLog[]> {
  return (await openAppDb()).getAllFromIndex('sessions', 'by_date', IDBKeyRange.lowerBound(date));
}

export async function getSession(id: string): Promise<SessionLog | undefined> {
  return (await openAppDb()).get('sessions', id);
}

export async function deleteSetting(key: string): Promise<void> {
  await (await openAppDb()).delete('settings', key);
}

/** Everything the user has entered, for backup (export/import UI comes in stage 4). */
export async function exportAll() {
  const db = await openAppDb();
  const settingsKeys = await db.getAllKeys('settings');
  const settingsVals = await db.getAll('settings');
  return {
    format: 'weightlifting-backup',
    dbVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    settings: Object.fromEntries(settingsKeys.map((k, i) => [k, settingsVals[i]])),
    maxes: await db.getAll('maxes'),
    max_history: await db.getAll('max_history'),
    sessions: await db.getAll('sessions'),
    crossfit: await db.getAll('crossfit'),
  };
}

/** Ask Chrome not to evict our data when the phone is low on space. */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
