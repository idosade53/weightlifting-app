import { describe, expect, it } from 'vitest';
import { ContentIndex, bundledContent } from '../content';
import { formatPlates, platesPerSide, roundToLoadable } from './plates';
import { cycleNumber, startForWeek, weekOfCycle, weekStart } from './schedule';
import { buildSessionPlan, repCount } from './session';
import { editSet, nextSetId, sessionExercises, setKg, startSession, tapSet, toSessionLog, totals } from './active';

const idx = new ContentIndex(bundledContent);
const maxes = { snatch: 80, clean_and_jerk: 100, clean: 105, jerk: 102, front_squat: 120, back_squat: 140 };
const program = idx.programs.get('p_oly_1x_week')!;
const snatchDay = idx.workouts.get('ow_snatch')!;
const cjDay = idx.workouts.get('ow_clean_jerk')!;

describe('plates', () => {
  it('splits a weight into plates per side', () => {
    expect(platesPerSide(100)).toEqual([20, 20]);
    expect(platesPerSide(57.5)).toEqual([15, 2.5, 1.25]);
    expect(platesPerSide(72.5)).toEqual([20, 5, 1.25]);
    expect(platesPerSide(58)).toBeNull(); // 19 kg a side can't be made with 1.25 kg plates
    expect(platesPerSide(20)).toEqual([]);
    expect(platesPerSide(105)).toEqual([20, 20, 2.5]);
    for (let kg = 20; kg <= 250; kg += 2.5) expect(platesPerSide(kg), String(kg)).not.toBeNull();
    expect(platesPerSide(15)).toBeNull();
  });
  it('formats', () => {
    expect(formatPlates(62.5)).toBe('20 + 1.25 per side');
    expect(formatPlates(20)).toBe('empty bar');
  });
});

describe('rounding', () => {
  it('rounds to the nearest 2.5 kg', () => {
    expect(roundToLoadable(57.6)).toBe(57.5);
    expect(roundToLoadable(72)).toBe(72.5);
    expect(roundToLoadable(68)).toBe(67.5);
    expect(roundToLoadable(105)).toBe(105);
  });
});

describe('schedule', () => {
  it('finds the Monday of a week', () => {
    expect(weekStart(new Date(2026, 11, 12))).toBe('2026-12-07'); // Saturday
    expect(weekStart(new Date(2026, 11, 14))).toBe('2026-12-14'); // Monday
    expect(weekStart(new Date(2026, 11, 13))).toBe('2026-12-07'); // Sunday
  });
  it('counts weeks of the cycle and wraps', () => {
    const start = '2026-12-07';
    expect(weekOfCycle(start, new Date(2026, 11, 12), 8)).toBe(1);
    expect(weekOfCycle(start, new Date(2026, 11, 14), 8)).toBe(2);
    expect(weekOfCycle(start, new Date(2027, 0, 31), 8)).toBe(8);
    expect(weekOfCycle(start, new Date(2027, 1, 1), 8)).toBe(1);
    expect(cycleNumber(start, new Date(2027, 1, 1), 8)).toBe(2);
  });
  it('can start part way through', () => {
    const today = new Date(2026, 11, 12);
    expect(weekOfCycle(startForWeek(today, 3), today, 8)).toBe(3);
  });
});

describe('session plan', () => {
  it('builds the week 1 snatch day with kg from the maxes', () => {
    const plan = buildSessionPlan(idx, snatchDay, 1, maxes);
    expect(plan.blocks.map((b) => b.type)).toEqual(['warmup', 'mobility', 'technique_primer', 'classic_lift', 'strength', 'pull', 'cooldown']);
    const lifts = plan.blocks.flatMap((b) => (b.kind === 'lifts' ? b.exercises : []));
    expect(lifts.map((e) => e.exerciseId)).toEqual(['snatch', 'back_squat', 'snatch_pull']);
    // snatch 5 x 2 @ 72% of 80 = 57.6 -> 57.5
    expect(lifts[0].sets).toHaveLength(5);
    expect(lifts[0].sets.every((s) => s.kg === 57.5 && s.reps === 2)).toBe(true);
    // back squat 4 x 4 @ 75% of 140 = 105
    expect(lifts[1].sets.map((s) => s.kg)).toEqual([105, 105, 105, 105]);
    // snatch pull 3 x 3 @ 90% of snatch = 72 -> 72.5
    expect(lifts[2].sets.map((s) => s.kg)).toEqual([72.5, 72.5, 72.5]);
    expect(plan.challenge).toEqual({ text: 'Make a clean single at 85% of your best snatch (67.5 kg).', kg: 67.5, isPrAttempt: false });
    expect(plan.missingMaxes).toEqual([]);
    expect(plan.phase).toBe('base');
  });

  it('marks the test week as a PR attempt and leaves by-feel sets open', () => {
    const plan = buildSessionPlan(idx, cjDay, 8, maxes);
    const cj = plan.blocks.flatMap((b) => (b.kind === 'lifts' ? b.exercises : []))[0];
    expect(cj.sets[0]).toMatchObject({ kg: null, target: expect.stringContaining('heavy single') });
    expect(cj.sets[1]).toMatchObject({ kg: null, ofDayMax: true, pct: 0.85 });
    expect(plan.challenge?.isPrAttempt).toBe(true);
  });

  it('lists maxes that are missing', () => {
    const plan = buildSessionPlan(idx, cjDay, 2, { clean_and_jerk: 100 });
    expect(plan.missingMaxes.sort()).toEqual(['clean', 'front_squat']);
  });

  it('every week of the once-a-week program has a plan', () => {
    for (let w = 1; w <= program.cycle_weeks; w++) {
      const ws = idx.workoutsForWeek(program, w);
      expect(ws).toHaveLength(1);
      expect(buildSessionPlan(idx, ws[0], w, maxes).blocks.length).toBeGreaterThan(0);
    }
  });

  it('counts reps', () => {
    expect(repCount(3)).toBe(3);
    expect(repCount('1+1')).toBe(2);
    expect(repCount('5-10 s')).toBeNull();
  });
});

describe('active session', () => {
  const plan = buildSessionPlan(idx, snatchDay, 1, maxes);

  it('logs a set in one tap and starts the rest timer', () => {
    let s = startSession(plan, new Date(2026, 11, 12, 10));
    const ex = sessionExercises(s)[0];
    s = tapSet(s, ex, ex.sets[0], 1000);
    expect(s.results[ex.sets[0].id]).toEqual({ status: 'made', kg: 57.5, reps: 2 });
    expect(s.rest).toEqual({ endsAt: 1000 + ex.restSec * 1000, total: ex.restSec });
    expect(nextSetId(s)).toBe(ex.sets[1].id);
    s = tapSet(s, ex, ex.sets[0]);
    expect(s.results[ex.sets[0].id].status).toBe('missed');
    s = tapSet(s, ex, ex.sets[0]);
    expect(s.results[ex.sets[0].id]).toBeUndefined();
  });

  it('logs an edited weight', () => {
    let s = startSession(plan);
    const ex = sessionExercises(s)[0];
    s = editSet(s, ex.sets[1], { kg: 60 });
    expect(setKg(s, ex, ex.sets[1])).toBe(60);
    s = tapSet(s, ex, ex.sets[1]);
    expect(s.results[ex.sets[1].id].kg).toBe(60);
  });

  it("works out % of today's best on test day", () => {
    const test = buildSessionPlan(idx, snatchDay, 7, maxes);
    let s = startSession(test);
    const ex = sessionExercises(s)[0];
    expect(setKg(s, ex, ex.sets[1])).toBeNull();
    s = editSet(s, ex.sets[0], { kg: 85 });
    s = tapSet(s, ex, ex.sets[0]);
    expect(setKg(s, ex, ex.sets[1])).toBe(72.5); // 85% of 85 = 72.25
  });

  it('adds the bonus block and totals tonnage', () => {
    let s = startSession(plan);
    const before = totals(s).total;
    s = { ...s, bonusId: plan.bonus[0].id };
    expect(totals(s).total).toBeGreaterThan(before);
    const ex = sessionExercises(s)[0];
    s = tapSet(s, ex, ex.sets[0]);
    s = tapSet(s, ex, ex.sets[1]);
    s = tapSet(s, ex, ex.sets[1]); // missed
    expect(totals(s)).toMatchObject({ made: 1, missed: 1, tonnage: 57.5 * 2 });
  });

  it('turns into a log with a snapshot of what was prescribed', () => {
    let s = startSession(plan, new Date(2026, 11, 12, 10));
    const ex = sessionExercises(s)[0];
    s = tapSet(s, ex, ex.sets[0]);
    s = { ...s, challenge: 'made' };
    const log = toSessionLog(s, new Date(2026, 11, 12, 11));
    expect(log).toMatchObject({ date: '2026-12-12', programId: 'p_oly_1x_week', workoutId: 'ow_snatch', week: 1, challenge: 'made' });
    expect(log.sets).toEqual([
      { setId: ex.sets[0].id, exerciseId: 'snatch', prescribedKg: 57.5, prescribedReps: 2, kg: 57.5, reps: 2, made: true },
    ]);
    expect(log.snapshot).toBe(plan);
  });
});
