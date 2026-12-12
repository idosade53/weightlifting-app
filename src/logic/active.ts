// State of a session in progress. Plain data, saved to IndexedDB after every
// change so a reload or a killed app resumes where you were.
import { repCount, roundKg, type PlannedExercise, type PlannedSet, type SessionPlan } from './session';
import type { LoggedSet, SessionLog } from '../db';

export type SetStatus = 'made' | 'missed';

export interface SetResult {
  status: SetStatus;
  kg: number | null;
  reps: number | string;
}

export interface ActiveSession {
  id: string;
  startedAt: string; // ISO
  plan: SessionPlan;
  results: Record<string, SetResult>;
  /** Weight/reps changed before logging ("edit only when different"). */
  edits: Record<string, { kg?: number | null; reps?: number | string }>;
  prepDone: Record<string, boolean>;
  bonusId?: string;
  challenge?: 'made' | 'missed';
  rest?: { endsAt: number; total: number };
}

export function startSession(plan: SessionPlan, now = new Date()): ActiveSession {
  return { id: `s_${now.getTime().toString(36)}`, startedAt: now.toISOString(), plan, results: {}, edits: {}, prepDone: {} };
}

/** Exercises in order: the workout's lift blocks, then the chosen bonus block. */
export function sessionExercises(s: ActiveSession): PlannedExercise[] {
  const main = s.plan.blocks.flatMap((b) => (b.kind === 'lifts' ? b.exercises : []));
  const bonus = s.plan.bonus.find((b) => b.id === s.bonusId)?.exercises ?? [];
  return [...main, ...bonus];
}

/** Best made weight before this set in the same exercise (for "% of today's best"). */
function dayBest(s: ActiveSession, ex: PlannedExercise, before: PlannedSet): number | null {
  let best: number | null = null;
  for (const set of ex.sets) {
    if (set.id === before.id) break;
    const r = s.results[set.id];
    if (r?.status === 'made' && r.kg != null && (best === null || r.kg > best)) best = r.kg;
  }
  return best;
}

/** The weight to show for a set: logged > edited > from today's best > prescribed. */
export function setKg(s: ActiveSession, ex: PlannedExercise, set: PlannedSet): number | null {
  const r = s.results[set.id];
  if (r) return r.kg;
  const e = s.edits[set.id];
  if (e && e.kg !== undefined) return e.kg;
  if (set.ofDayMax && set.pct) {
    const best = dayBest(s, ex, set);
    return best === null ? null : roundKg(best * set.pct);
  }
  if (set.kg === null) {
    // By feel: suggest the last weight entered for this exercise.
    for (let i = ex.sets.indexOf(set) - 1; i >= 0; i--) {
      const prev = s.results[ex.sets[i].id] ?? s.edits[ex.sets[i].id];
      if (prev?.kg != null) return prev.kg;
    }
  }
  return set.kg;
}

export function setReps(s: ActiveSession, set: PlannedSet): number | string {
  return s.results[set.id]?.reps ?? s.edits[set.id]?.reps ?? set.reps;
}

/** Tap on a set: not done -> made -> missed -> not done. Logging starts the rest timer. */
export function tapSet(s: ActiveSession, ex: PlannedExercise, set: PlannedSet, now = Date.now()): ActiveSession {
  const cur = s.results[set.id];
  const results = { ...s.results };
  let rest = s.rest;
  if (!cur) {
    results[set.id] = { status: 'made', kg: setKg(s, ex, set), reps: setReps(s, set) };
    if (ex.restSec > 0) rest = { endsAt: now + ex.restSec * 1000, total: ex.restSec };
  } else if (cur.status === 'made') {
    results[set.id] = { ...cur, status: 'missed' };
  } else {
    delete results[set.id];
  }
  return { ...s, results, rest };
}

export function editSet(s: ActiveSession, set: PlannedSet, change: { kg?: number | null; reps?: number | string }): ActiveSession {
  const edits = { ...s.edits, [set.id]: { ...s.edits[set.id], ...change } };
  const results = { ...s.results };
  if (results[set.id]) results[set.id] = { ...results[set.id], ...change } as SetResult;
  return { ...s, edits, results };
}

/** The first set not logged yet, for highlighting and plates. */
export function nextSetId(s: ActiveSession): string | undefined {
  for (const ex of sessionExercises(s)) for (const set of ex.sets) if (!s.results[set.id]) return set.id;
  return undefined;
}

export interface SessionTotals {
  total: number;
  made: number;
  missed: number;
  tonnage: number;
}

export function totals(s: ActiveSession): SessionTotals {
  let total = 0, made = 0, missed = 0, tonnage = 0;
  for (const ex of sessionExercises(s)) {
    for (const set of ex.sets) {
      total++;
      const r = s.results[set.id];
      if (r?.status === 'made') {
        made++;
        const reps = repCount(r.reps);
        if (r.kg && reps) tonnage += r.kg * reps;
      } else if (r?.status === 'missed') missed++;
    }
  }
  return { total, made, missed, tonnage };
}

export function toSessionLog(s: ActiveSession, finishedAt = new Date()): SessionLog {
  const sets: LoggedSet[] = [];
  for (const ex of sessionExercises(s)) {
    for (const set of ex.sets) {
      const r = s.results[set.id];
      if (!r) continue;
      sets.push({
        setId: set.id,
        exerciseId: ex.exerciseId,
        prescribedKg: set.kg,
        prescribedReps: set.reps,
        kg: r.kg,
        reps: r.reps,
        made: r.status === 'made',
      });
    }
  }
  const p = (n: number) => String(n).padStart(2, '0');
  const d = new Date(s.startedAt);
  return {
    id: s.id,
    date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`,
    startedAt: s.startedAt,
    finishedAt: finishedAt.toISOString(),
    programId: s.plan.programId,
    workoutId: s.plan.workoutId,
    week: s.plan.week,
    contentVersion: s.plan.contentVersion,
    snapshot: s.plan,
    sets,
    challenge: s.challenge ?? 'skipped',
    bonusId: s.bonusId,
  };
}
