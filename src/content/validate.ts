// Content validator, used by CI (scripts/validate-content.ts), by the tests,
// and later by the app before it accepts downloaded content (PRD 5.8).
import Ajv2020 from 'ajv/dist/2020.js';
import schema from '../../content/schema/workouts.schema.json';
import type { ContentDb, Prescription, SetSpec } from './types';

/** The app reads content whose schema_version has this major version. */
export const SUPPORTED_SCHEMA_MAJOR = 2;

const ajv = new Ajv2020({ allErrors: true, strict: false });
const checkSchema = ajv.compile(schema);

/** Every kind of item that user data may point at. IDs here are never renamed or removed. */
export function collectIds(db: ContentDb): Record<string, string[]> {
  return {
    exercise: db.exercises.map((e) => e.id),
    workout: db.workouts.map((w) => w.id),
    program: db.programs.map((p) => p.id),
    warmup: [db.warmup.general.id, db.warmup.cooldown.id],
    mobility: db.mobility_blocks.map((b) => b.id),
    primer: db.technique_primers.map((b) => b.id),
    bonus: db.bonus_blocks.map((b) => b.id),
    challenge: db.challenges.map((c) => c.id),
  };
}

function setLists(p: Prescription): [string | null, SetSpec[]][] {
  const out: [string | null, SetSpec[]][] = [];
  if (p.sets) out.push([null, p.sets]);
  for (const [week, sets] of Object.entries(p.by_week ?? {})) out.push([week, sets]);
  return out;
}

export function parseContentVersion(v: string): [number, number] {
  const m = /^(\d{4})\.(\d{2})\.(\d{2})-(\d+)$/.exec(v);
  if (!m) throw new Error(`bad content_version ${v}`);
  return [Number(m[1] + m[2] + m[3]), Number(m[4])];
}

function compareContentVersion(a: string, b: string): number {
  const [ad, an] = parseContentVersion(a);
  const [bd, bn] = parseContentVersion(b);
  return ad !== bd ? ad - bd : an - bn;
}

function semverMajor(v: string): number {
  return Number(v.split('.')[0]);
}

function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
  return 0;
}

/** Strips fields that change on every build so "did content change?" is meaningful. */
function comparable(db: ContentDb): string {
  const { generated: _g, content_version: _c, changelog: _l, ...rest } = db as ContentDb & { generated?: string };
  return JSON.stringify(rest);
}

/**
 * Returns a list of problems; an empty list means the content is valid.
 * With `base` (the version currently on main), also checks that no ID was
 * removed or renamed and that content_version was bumped.
 */
export function validateContent(data: unknown, base?: unknown): string[] {
  const errors: string[] = [];
  if (!checkSchema(data)) {
    for (const e of checkSchema.errors ?? []) errors.push(`schema: ${e.instancePath || '/'} ${e.message}`);
    return errors; // integrity checks assume the shape is right
  }
  const db = data as unknown as ContentDb;

  if (semverMajor(db.schema_version) !== SUPPORTED_SCHEMA_MAJOR) {
    errors.push(`schema_version ${db.schema_version}: this app reads major version ${SUPPORTED_SCHEMA_MAJOR}`);
  }

  // Unique IDs inside each kind.
  const ids = collectIds(db);
  for (const [kind, list] of Object.entries(ids)) {
    const seen = new Set<string>();
    for (const id of list) {
      if (seen.has(id)) errors.push(`duplicate ${kind} id "${id}"`);
      seen.add(id);
    }
  }
  const has = (kind: string, id: string) => ids[kind].includes(id);

  const exercises = new Set(ids.exercise);
  const liftRefs = new Set<string>(db.programs.flatMap((p) => p.required_maxes));
  for (const e of db.exercises) if (e.default_pct_reference) liftRefs.add(e.default_pct_reference);

  const checkExercise = (where: string, id: string) => {
    if (!exercises.has(id)) errors.push(`${where}: unknown exercise "${id}"`);
  };
  const checkPrescription = (where: string, p: Prescription, allowedMaxes: Set<string> | null, weeks: Set<string> | null) => {
    checkExercise(where, p.exercise_id);
    for (const [week, sets] of setLists(p)) {
      if (week !== null && weeks && !weeks.has(week)) {
        errors.push(`${where} ${p.exercise_id}: by_week has week ${week}, which is not a week this workout is planned`);
      }
      for (const s of sets) {
        const of = s.intensity?.of;
        if (!of) continue;
        if (!liftRefs.has(of)) errors.push(`${where} ${p.exercise_id}: % of unknown max "${of}"`);
        else if (allowedMaxes && !allowedMaxes.has(of)) {
          errors.push(`${where} ${p.exercise_id}: % of "${of}", which is not in the program's required_maxes`);
        }
      }
    }
  };

  for (const b of [db.warmup.general, db.warmup.cooldown, ...db.mobility_blocks, ...db.technique_primers]) {
    for (const it of b.items) checkExercise(`block ${b.id}`, it.exercise_id);
  }
  for (const b of db.bonus_blocks) for (const p of b.items) checkPrescription(`bonus ${b.id}`, p, null, null);

  const programs = new Map(db.programs.map((p) => [p.id, p]));
  const workouts = new Map(db.workouts.map((w) => [w.id, w]));

  for (const p of db.programs) {
    for (const wid of p.workout_ids) {
      const w = workouts.get(wid);
      if (!w) errors.push(`program ${p.id}: unknown workout "${wid}"`);
      else if (w.program_id !== p.id) errors.push(`program ${p.id}: workout "${wid}" belongs to ${w.program_id}`);
    }
    for (const e of p.week_plan ?? []) {
      if (!p.workout_ids.includes(e.workout_id)) errors.push(`program ${p.id}: week_plan week ${e.week} uses "${e.workout_id}", not in workout_ids`);
      if (e.week > p.cycle_weeks) errors.push(`program ${p.id}: week_plan week ${e.week} is past cycle_weeks ${p.cycle_weeks}`);
    }
  }

  const refKind: Record<string, string> = { warmup: 'warmup', cooldown: 'warmup', mobility: 'mobility', technique_primer: 'primer' };
  for (const w of db.workouts) {
    const p = programs.get(w.program_id);
    if (!p) {
      errors.push(`workout ${w.id}: unknown program "${w.program_id}"`);
      continue;
    }
    if (!p.workout_ids.includes(w.id)) errors.push(`workout ${w.id}: not listed in program ${p.id} workout_ids`);
    // Weeks this workout is done: from week_plan if the program has one, else every week of the cycle.
    const weeks = new Set<string>(
      p.week_plan
        ? p.week_plan.filter((e) => e.workout_id === w.id).map((e) => String(e.week))
        : Array.from({ length: p.cycle_weeks }, (_, i) => String(i + 1)),
    );
    const maxes = new Set(p.required_maxes);
    for (const [i, b] of w.blocks.entries()) {
      const where = `workout ${w.id} block ${i + 1} (${b.type})`;
      if (b.ref) {
        const kind = refKind[b.type];
        if (!kind) errors.push(`${where}: a ${b.type} block can't use ref`);
        else if (!has(kind, b.ref)) errors.push(`${where}: unknown ${kind} "${b.ref}"`);
      }
      for (const ex of b.exercises ?? []) checkPrescription(where, ex, maxes, weeks);
    }
    for (const bid of w.bonus_options ?? []) if (!has('bonus', bid)) errors.push(`workout ${w.id}: unknown bonus block "${bid}"`);
    if (w.challenge?.exercise_id) checkExercise(`workout ${w.id} challenge`, w.challenge.exercise_id);
    for (const wk of Object.keys(w.challenge?.pct_by_week ?? {})) {
      if (!weeks.has(wk)) errors.push(`workout ${w.id} challenge: pct_by_week has week ${wk}, which is not a week this workout is planned`);
    }
  }

  if (base !== undefined) errors.push(...compareWithBase(db, base as ContentDb));
  return errors;
}

/** Rules for a change against the version on main (PRD 5.8). */
export function compareWithBase(db: ContentDb, base: ContentDb): string[] {
  const errors: string[] = [];
  const now = collectIds(db);
  const before = collectIds(base);
  for (const [kind, list] of Object.entries(before)) {
    for (const id of list) {
      if (!now[kind]?.includes(id)) {
        errors.push(`${kind} "${id}" was removed or renamed. IDs are permanent: keep it and set "retired": true instead`);
      }
    }
  }
  if (compareSemver(db.schema_version, base.schema_version) < 0) {
    errors.push(`schema_version went down (${base.schema_version} -> ${db.schema_version})`);
  }
  if (comparable(db) !== comparable(base) && compareContentVersion(db.content_version, base.content_version) <= 0) {
    errors.push(`content changed but content_version was not bumped (still ${db.content_version}, main has ${base.content_version})`);
  }
  return errors;
}
