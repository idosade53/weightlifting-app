import { beforeEach, describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { DB_VERSION, exportAll, getMaxes, getSetting, openAppDb, resetDbConnection, setMax, setSetting } from './db';

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  resetDbConnection();
});

describe('user data store', () => {
  it('creates every store at the current version', async () => {
    const db = await openAppDb();
    expect(db.version).toBe(DB_VERSION);
    expect([...db.objectStoreNames].sort()).toEqual(['crossfit', 'max_history', 'maxes', 'sessions', 'settings']);
  });

  it('keeps the latest max and the full history', async () => {
    await setMax('snatch', 80);
    await setMax('snatch', 82, 'test');
    expect(await getMaxes()).toEqual({ snatch: 82 });
    const backup = await exportAll();
    expect(backup.max_history.map((h) => h.kg)).toEqual([80, 82]);
  });

  it('stores settings', async () => {
    await setSetting('programId', 'p_oly_1x_week');
    expect(await getSetting('programId')).toBe('p_oly_1x_week');
    expect((await exportAll()).settings).toEqual({ programId: 'p_oly_1x_week' });
  });
});
