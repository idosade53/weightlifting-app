// Turns a workout from the database into a concrete session for one week:
// every set with its kg (from the maxes) and plates. The result is also the
// snapshot saved with the log, so history stays right if the workout changes.
import { BLOCK_LABELS, setsForWeek, type ContentIndex } from '../content';
import type { Prescription, SetSpec, Workout } from '../content/types';
import { roundToLoadable } from './plates';

export type Maxes = Record<string, number>;

/** Weights are rounded to the nearest weight the gym's plates can make (2.5 kg steps). */
export function roundKg(kg: number): number {
  return roundToLoadable(kg);
}

export interface PlannedSet {
  id: string; // stable within the session, e.g. "b3.e0.s2"
  n: number; // 1-based set number within the exercise
  reps: number | string;
  pct?: number; // 0.75
  of?: string; // max id
  ofDayMax?: boolean; // % of the best made weight earlier in this exercise today
  target?: string; // by feel
  kg: number | null; // null = by feel / bodyweight / depends on the day's max
}

export interface PlannedExercise {
  id: string; // "b3.e0"
  exerciseId: string;
  name: string;
  restSec: number;
  notes?: string;
  sets: PlannedSet[];
}

export type PlannedBlock =
  | { kind: 'prep'; id: string; type: string; title: string; minutes: number | string; items: { id: string; text: string }[] }
  | { kind: 'lifts'; id: string; type: string; title: string; minutes: number | string; exercises: PlannedExercise[] };

export interface PlannedBonus {
  id: string;
  name: string;
  minutes: number | string;
  goal?: string;
  exercises: PlannedExercise[];
}

export interface PlannedChallenge {
  text: string;
  kg: number | null;
  isPrAttempt: boolean;
}

export interface SessionPlan {
  programId: string;
  workoutId: string;
  title: string;
  week: number;
  phase?: string;
  minutes: number;
  contentVersion: string;
  blocks: PlannedBlock[];
  bonus: PlannedBonus[];
  challenge: PlannedChallenge | null;
  missingMaxes: string[];
}

function planSets(prefix: string, specs: SetSpec[], maxes: Maxes, missing: Set<string>): PlannedSet[] {
  const out: PlannedSet[] = [];
  for (const s of specs) {
    for (let i = 0; i < s.sets; i++) {
      const of = s.intensity?.of;
      let kg: number | null = null;
      if (s.intensity && !s.of_day_max) {
        const max = maxes[s.intensity.of];
        if (max) kg = roundKg(max * s.intensity.value);
        else if (of) missing.add(of);
      }
      out.push({
        id: `${prefix}.s${out.length}`,
        n: out.length + 1,
        reps: s.reps,
        pct: s.intensity?.value,
        of,
        ofDayMax: s.of_day_max || undefined,
        target: s.target,
        kg,
      });
    }
  }
  return out;
}

function planExercise(
  id: string,
  p: Prescription,
  week: number,
  idx: ContentIndex,
  maxes: Maxes,
  missing: Set<string>,
): PlannedExercise | null {
  const specs = setsForWeek(p, week);
  if (!specs) return null;
  return {
    id,
    exerciseId: p.exercise_id,
    name: idx.exerciseName(p.exercise_id),
    restSec: p.rest_sec ?? 90,
    notes: p.notes,
    sets: planSets(id, specs, maxes, missing),
  };
}

export function buildSessionPlan(idx: ContentIndex, workout: Workout, week: number, maxes: Maxes): SessionPlan {
  const program = idx.programs.get(workout.program_id)!;
  const missing = new Set<string>();
  const blocks: PlannedBlock[] = workout.blocks.map((b, bi) => {
    const id = `b${bi}`;
    if (b.ref) {
      const ib = idx.itemBlock(b.ref);
      return {
        kind: 'prep',
        id,
        type: b.type,
        title: ib?.name ?? BLOCK_LABELS[b.type],
        minutes: b.minutes,
        items: (ib?.items ?? []).map((it, ii) => ({ id: `${id}.i${ii}`, text: `${idx.exerciseName(it.exercise_id)}: ${it.dose}` })),
      };
    }
    return {
      kind: 'lifts',
      id,
      type: b.type,
      title: BLOCK_LABELS[b.type],
      minutes: b.minutes,
      exercises: (b.exercises ?? [])
        .map((p, ei) => planExercise(`${id}.e${ei}`, p, week, idx, maxes, missing))
        .filter((e): e is PlannedExercise => !!e),
    };
  });

  const bonus: PlannedBonus[] = (workout.bonus_options ?? [])
    .map((bid) => idx.db.bonus_blocks.find((b) => b.id === bid))
    .filter((b) => !!b && !b.retired)
    .map((b) => ({
      id: b!.id,
      name: b!.name,
      minutes: b!.minutes,
      goal: b!.goal,
      exercises: b!.items
        .map((p, ei) => planExercise(`x.${b!.id}.e${ei}`, p, week, idx, maxes, new Set()))
        .filter((e): e is PlannedExercise => !!e),
    }));

  let challenge: PlannedChallenge | null = null;
  const c = workout.challenge;
  if (c) {
    const pct = c.pct_by_week ? c.pct_by_week[String(week)] : c.pct;
    const isPrAttempt = !!c.pr_attempt_weeks?.includes(week);
    const name = c.exercise_id ? idx.exerciseName(c.exercise_id) : '';
    const max = c.exercise_id ? maxes[idx.exercises.get(c.exercise_id)?.default_pct_reference ?? c.exercise_id] : undefined;
    if (isPrAttempt) {
      challenge = { text: `New best ${name.toLowerCase()} today${max ? ` (more than ${max} kg)` : ''}.`, kg: null, isPrAttempt };
    } else if (c.type === 'single_at_pct' && pct) {
      const kg = max ? roundKg(max * pct) : null;
      challenge = {
        text: `Make a clean single at ${Math.round(pct * 100)}% of your best ${name.toLowerCase()}${kg ? ` (${kg} kg)` : ''}.`,
        kg,
        isPrAttempt,
      };
    } else if (pct !== null) {
      challenge = { text: c.description, kg: null, isPrAttempt };
    }
  }

  return {
    programId: program.id,
    workoutId: workout.id,
    title: workout.title,
    week,
    phase: idx.phaseForWeek(program, week),
    minutes: workout.estimated_minutes,
    contentVersion: idx.db.content_version,
    blocks,
    bonus,
    challenge,
    missingMaxes: [...missing],
  };
}

/** Reps as a number for tonnage: 3 -> 3, "1+1" -> 2, "5-10 s" -> null. */
export function repCount(reps: number | string): number | null {
  if (typeof reps === 'number') return reps;
  if (/^\d+(\+\d+)*$/.test(reps)) return reps.split('+').reduce((a, b) => a + Number(b), 0);
  return null;
}
