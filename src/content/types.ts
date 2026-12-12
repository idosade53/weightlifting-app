// Types for content/workouts.json. Kept to the fields the app reads; the JSON
// schema (content/schema/workouts.schema.json) is the source of truth.

export type Id = string;

export interface Intensity {
  type: 'pct_1rm';
  value: number; // 0.75 = 75%
  of: Id; // which max it is a percentage of
}

export interface SetSpec {
  sets: number;
  reps: number | string; // 3, "1+1", "5-10 s"
  intensity?: Intensity;
  target?: string; // load by feel, e.g. "heavy single, cap 90%"
  of_day_max?: boolean;
}

export interface Prescription {
  exercise_id: Id;
  rest_sec?: number;
  sets?: SetSpec[];
  by_week?: Record<string, SetSpec[]>;
  notes?: string;
}

export interface ItemBlock {
  id: Id;
  name: string;
  minutes: number | string;
  items: { exercise_id: Id; dose: string }[];
  retired?: boolean;
}

export interface BonusBlock {
  id: Id;
  name: string;
  minutes: number | string;
  goal?: string;
  items: Prescription[];
  retired?: boolean;
}

export type BlockType =
  | 'warmup'
  | 'mobility'
  | 'technique_primer'
  | 'classic_lift'
  | 'strength'
  | 'pull'
  | 'accessory'
  | 'cooldown';

export interface WorkoutBlock {
  type: BlockType;
  minutes: number | string;
  ref?: Id;
  exercises?: Prescription[];
}

export interface Challenge {
  type: string;
  exercise_id?: Id;
  description: string;
  pct?: number | null;
  pct_by_week?: Record<string, number | null>;
  pr_attempt_weeks?: number[];
}

export interface Workout {
  id: Id;
  program_id: Id;
  day_index: number;
  title: string;
  focus?: Id[];
  estimated_minutes: number;
  blocks: WorkoutBlock[];
  bonus_options?: Id[];
  challenge?: Challenge;
  notes?: string;
  retired?: boolean;
}

export interface WeekPlanEntry {
  week: number;
  workout_id: Id;
  phase?: string;
}

export interface Program {
  id: Id;
  name: string;
  author?: string;
  days_per_week: number;
  cycle_weeks: number;
  summary: string;
  required_maxes: Id[];
  workout_ids: Id[];
  week_plan?: WeekPlanEntry[];
  progression?: string[];
  deload?: string;
  retired?: boolean;
}

export interface Exercise {
  id: Id;
  name: string;
  category: string;
  default_pct_reference?: Id;
  retired?: boolean;
}

export interface ContentDb {
  schema_version: string;
  content_version: string;
  changelog: string;
  meta: { units: 'kg'; default_session_minutes: number; [k: string]: unknown };
  warmup: { general: ItemBlock; cooldown: ItemBlock; [k: string]: unknown };
  mobility_blocks: ItemBlock[];
  technique_primers: ItemBlock[];
  bonus_blocks: BonusBlock[];
  challenges: { id: Id; name: string; rule: string; retired?: boolean }[];
  programs: Program[];
  workouts: Workout[];
  exercises: Exercise[];
  suggested_rotation?: { default_program?: Id; [k: string]: unknown };
  [k: string]: unknown;
}
