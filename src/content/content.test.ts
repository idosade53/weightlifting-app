import { describe, expect, it } from 'vitest';
import { ContentIndex, bundledContent, formatSet, setsForWeek } from '.';

const idx = new ContentIndex(bundledContent);

describe('ContentIndex', () => {
  it('lists every program from the database, default first', () => {
    const list = idx.activePrograms();
    expect(list.map((p) => p.id).sort()).toEqual(bundledContent.programs.map((p) => p.id).sort());
    const def = bundledContent.suggested_rotation?.default_program;
    if (def) expect(list[0].id).toBe(def);
  });

  it('hides retired programs', () => {
    const db = structuredClone(bundledContent);
    db.programs[0].retired = true;
    expect(new ContentIndex(db).activePrograms().map((p) => p.id)).not.toContain(db.programs[0].id);
  });

  it('gives one workout per week for a program with a week plan, all workouts otherwise', () => {
    for (const p of bundledContent.programs) {
      const ws = idx.workoutsForWeek(p, 1);
      if (p.week_plan) expect(ws.map((w) => w.id)).toEqual(p.week_plan.filter((e) => e.week === 1).map((e) => e.workout_id));
      else expect(ws.map((w) => w.id)).toEqual(p.workout_ids);
    }
  });

  it('every planned week of every workout has sets for each by_week exercise', () => {
    for (const p of bundledContent.programs) {
      for (let week = 1; week <= p.cycle_weeks; week++) {
        for (const w of idx.workoutsForWeek(p, week)) {
          for (const ex of w.blocks.flatMap((b) => b.exercises ?? [])) {
            expect(setsForWeek(ex, week), `${p.id} week ${week} ${w.id} ${ex.exercise_id}`).toBeDefined();
          }
        }
      }
    }
  });
});

describe('formatSet', () => {
  const snatch = idx.exercises.get('snatch');
  it('writes a percentage set', () => {
    expect(formatSet({ sets: 5, reps: 2, intensity: { type: 'pct_1rm', value: 0.72, of: 'snatch' } }, snatch, idx)).toBe('5 × 2 @ 72%');
  });
  it('names the max when it is not the lift itself', () => {
    const pull = idx.exercises.get('clean_pull');
    expect(formatSet({ sets: 3, reps: 3, intensity: { type: 'pct_1rm', value: 0.9, of: 'clean' } }, pull, idx)).toBe('3 × 3 @ 90%');
    expect(formatSet({ sets: 3, reps: 3, intensity: { type: 'pct_1rm', value: 0.9, of: 'snatch' } }, pull, idx)).toBe('3 × 3 @ 90% of snatch');
  });
  it('writes a by-feel target', () => {
    expect(formatSet({ sets: 1, reps: 1, target: 'heavy single, cap 90%' }, snatch, idx)).toBe('1 × 1, heavy single, cap 90%');
  });
});
