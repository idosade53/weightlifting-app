// App-wide state: settings, maxes, this week's logs and the session in progress.
// Everything is read from and written straight to IndexedDB.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ContentIndex, bundledContent } from './content';
import type { Program } from './content/types';
import {
  deleteSetting,
  getMaxes,
  getSetting,
  saveSession,
  sessionsSince,
  setMax,
  setSetting,
  type SessionLog,
} from './db';
import { startForWeek, weekOfCycle, weekStart } from './logic/schedule';
import { toSessionLog, type ActiveSession } from './logic/active';

export interface ProgramSettings {
  programId: string;
  startMonday: string; // YYYY-MM-DD, week 1 of the first cycle
}

interface AppState {
  loaded: boolean;
  content: ContentIndex;
  settings: ProgramSettings | null;
  program: Program | null;
  week: number;
  maxes: Record<string, number>;
  weekLogs: SessionLog[];
  active: ActiveSession | null;
  saveMaxes: (next: Record<string, number>) => Promise<void>;
  chooseProgram: (programId: string, week: number) => Promise<void>;
  setActive: (s: ActiveSession | null) => void;
  finishActive: () => Promise<string | null>;
  refreshLogs: () => Promise<void>;
}

const Ctx = createContext<AppState | null>(null);

const ACTIVE_KEY = 'activeSession';
const PROGRAM_KEY = 'program';

const systemNow = () => new Date();

export function AppStateProvider({ children, now = systemNow }: { children: ReactNode; now?: () => Date }) {
  const content = useMemo(() => new ContentIndex(bundledContent), []);
  const [loaded, setLoaded] = useState(false);
  const [settings, setSettings] = useState<ProgramSettings | null>(null);
  const [maxes, setMaxes] = useState<Record<string, number>>({});
  const [weekLogs, setWeekLogs] = useState<SessionLog[]>([]);
  const [active, setActiveState] = useState<ActiveSession | null>(null);

  const refreshLogs = useCallback(async () => {
    setWeekLogs(await sessionsSince(weekStart(now())));
  }, [now]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [s, m, a] = await Promise.all([
        getSetting<ProgramSettings>(PROGRAM_KEY),
        getMaxes(),
        getSetting<ActiveSession>(ACTIVE_KEY),
      ]);
      const logs = await sessionsSince(weekStart(now()));
      if (cancelled) return;
      setSettings(s && content.programs.has(s.programId) ? s : null);
      setMaxes(m);
      setActiveState(a ?? null);
      setWeekLogs(logs);
      setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [content, now]);

  const program = settings ? content.programs.get(settings.programId) ?? null : null;
  const week = program && settings ? weekOfCycle(settings.startMonday, now(), program.cycle_weeks) : 1;

  const saveMaxes = useCallback(
    async (next: Record<string, number>) => {
      for (const [lift, kg] of Object.entries(next)) {
        if (kg > 0 && maxes[lift] !== kg) await setMax(lift, kg);
      }
      setMaxes(await getMaxes());
    },
    [maxes],
  );

  const chooseProgram = useCallback(
    async (programId: string, w: number) => {
      const s = { programId, startMonday: startForWeek(now(), w) };
      await setSetting(PROGRAM_KEY, s);
      setSettings(s);
    },
    [now],
  );

  const setActive = useCallback((s: ActiveSession | null) => {
    setActiveState(s);
    void (s ? setSetting(ACTIVE_KEY, s) : deleteSetting(ACTIVE_KEY));
  }, []);

  const finishActive = useCallback(async () => {
    if (!active) return null;
    const log = toSessionLog(active, now());
    await saveSession(log);
    setActive(null);
    await refreshLogs();
    return log.id;
  }, [active, now, setActive, refreshLogs]);

  const value: AppState = {
    loaded,
    content,
    settings,
    program,
    week,
    maxes,
    weekLogs,
    active,
    saveMaxes,
    chooseProgram,
    setActive,
    finishActive,
    refreshLogs,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside AppStateProvider');
  return v;
}
