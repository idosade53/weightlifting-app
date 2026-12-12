import raw from '../../content/workouts.json';
import type { ContentDb, Exercise, ItemBlock, Program, Prescription, SetSpec, Workout, WorkoutBlock } from './types';

/** The copy shipped inside the app, so it always works offline (PRD 5.8). */
export const bundledContent = raw as unknown as ContentDb;

/** Fast lookups over one content version. */
export class ContentIndex {
  readonly exercises: Map<string, Exercise>;
  readonly workouts: Map<string, Workout>;
  readonly programs: Map<string, Program>;
  private readonly itemBlocks: Map<string, ItemBlock>;

  constructor(readonly db: ContentDb) {
    this.exercises = new Map(db.exercises.map((e) => [e.id, e]));
    this.workouts = new Map(db.workouts.map((w) => [w.id, w]));
    this.programs = new Map(db.programs.map((p) => [p.id, p]));
    this.itemBlocks = new Map(
      [db.warmup.general, db.warmup.cooldown, ...db.mobility_blocks, ...db.technique_primers].map((b) => [b.id, b]),
    );
  }

  /** Programs to offer, the default (once-a-week) first. Retired ones are hidden. */
  activePrograms(): Program[] {
    const def = this.db.suggested_rotation?.default_program;
    const list = this.db.programs.filter((p) => !p.retired);
    return [...list.filter((p) => p.id === def), ...list.filter((p) => p.id !== def)];
  }

  isDefault(programId: string): boolean {
    return this.db.suggested_rotation?.default_program === programId;
  }

  /** Workouts done in a given week (1-based) of the program's cycle. */
  workoutsForWeek(program: Program, week: number): Workout[] {
    const ids = program.week_plan
      ? program.week_plan.filter((e) => e.week === week).map((e) => e.workout_id)
      : program.workout_ids;
    return ids.map((id) => this.workouts.get(id)).filter((w): w is Workout => !!w);
  }

  phaseForWeek(program: Program, week: number): string | undefined {
    return program.week_plan?.find((e) => e.week === week)?.phase;
  }

  exerciseName(id: string): string {
    return this.exercises.get(id)?.name ?? id;
  }

  itemBlock(id: string): ItemBlock | undefined {
    return this.itemBlocks.get(id);
  }

  blockTitle(b: WorkoutBlock): string {
    if (b.ref) return this.itemBlock(b.ref)?.name ?? b.ref;
    return BLOCK_LABELS[b.type];
  }
}

export const BLOCK_LABELS: Record<WorkoutBlock['type'], string> = {
  warmup: 'Warmup',
  mobility: 'Mobility',
  technique_primer: 'Technique primer',
  classic_lift: 'Classic lift',
  strength: 'Strength',
  pull: 'Pull',
  accessory: 'Accessory',
  cooldown: 'Cooldown',
};

/** The set list for a week: by_week[week] if the prescription varies by week, else its fixed sets. */
export function setsForWeek(p: Prescription, week: number): SetSpec[] | undefined {
  if (p.by_week) return p.by_week[String(week)];
  return p.sets;
}

const pct = (v: number) => `${Math.round(v * 1000) / 10}%`;

/** "5 × 2 @ 72%", "3 × 1+1 @ 80% of clean", "1 × 1, heavy single, cap 90%". */
export function formatSet(s: SetSpec, exercise: Exercise | undefined, idx: ContentIndex): string {
  let out = `${s.sets} × ${s.reps}`;
  if (s.intensity) {
    out += ` @ ${pct(s.intensity.value)}`;
    if (s.of_day_max) out += " of today's best";
    else if (s.intensity.of !== exercise?.default_pct_reference) out += ` of ${idx.exerciseName(s.intensity.of).toLowerCase()}`;
  }
  if (s.target) out += `, ${s.target}`;
  return out;
}
