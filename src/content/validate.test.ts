import { describe, expect, it } from 'vitest';
import { bundledContent } from '.';
import { validateContent } from './validate';
import type { ContentDb } from './types';

const clone = (): ContentDb => structuredClone(bundledContent);

describe('validateContent', () => {
  it('accepts the bundled workout database', () => {
    expect(validateContent(bundledContent)).toEqual([]);
  });

  it('accepts the bundled database compared with itself', () => {
    expect(validateContent(bundledContent, bundledContent)).toEqual([]);
  });

  it('rejects a missing content_version', () => {
    const db = clone() as Partial<ContentDb>;
    delete db.content_version;
    expect(validateContent(db).join('\n')).toMatch(/content_version/);
  });

  it('rejects a workout that points at an unknown exercise', () => {
    const db = clone();
    db.workouts[0].blocks.find((b) => b.exercises)!.exercises![0].exercise_id = 'no_such_lift';
    expect(validateContent(db).join('\n')).toMatch(/unknown exercise "no_such_lift"/);
  });

  it('rejects a block ref that does not exist', () => {
    const db = clone();
    db.workouts[0].blocks.find((b) => b.type === 'mobility')!.ref = 'mobility_nope';
    expect(validateContent(db).join('\n')).toMatch(/unknown mobility "mobility_nope"/);
  });

  it('rejects a percentage of a max the program does not ask for', () => {
    const db = clone();
    const p = db.programs.find((x) => x.required_maxes.includes('clean'))!;
    p.required_maxes = p.required_maxes.filter((m) => m !== 'clean');
    expect(validateContent(db).join('\n')).toMatch(/not in the program's required_maxes/);
  });

  it('rejects a program that lists a missing workout', () => {
    const db = clone();
    db.programs[0].workout_ids.push('ghost_day');
    expect(validateContent(db).join('\n')).toMatch(/unknown workout "ghost_day"/);
  });

  it('rejects a by_week key outside the weeks the workout is done', () => {
    const db = clone();
    const w = db.workouts.find((x) => x.blocks.some((b) => b.exercises?.some((e) => e.by_week)))!;
    const ex = w.blocks.flatMap((b) => b.exercises ?? []).find((e) => e.by_week)!;
    ex.by_week!['99'] = ex.by_week![Object.keys(ex.by_week!)[0]];
    expect(validateContent(db).join('\n')).toMatch(/by_week has week 99/);
  });

  it('rejects duplicate IDs', () => {
    const db = clone();
    db.exercises.push({ ...db.exercises[0] });
    expect(validateContent(db).join('\n')).toMatch(/duplicate exercise id "snatch"/);
  });

  it('rejects an unsupported schema major version', () => {
    const db = clone();
    db.schema_version = '3.0.0';
    expect(validateContent(db).join('\n')).toMatch(/reads major version 2/);
  });
});

describe('compared with main', () => {
  const bump = (db: ContentDb) => {
    db.content_version = '2099.01.01-1';
    return db;
  };

  it('rejects a removed ID', () => {
    const db = bump(clone());
    db.challenges = db.challenges.slice(1);
    expect(validateContent(db, bundledContent).join('\n')).toMatch(/challenge ".*" was removed or renamed/);
  });

  it('rejects a renamed ID', () => {
    const db = bump(clone());
    const old = db.exercises.find((e) => e.id === 'plank')!;
    old.id = 'front_plank';
    expect(validateContent(db, bundledContent).join('\n')).toMatch(/exercise "plank" was removed or renamed/);
  });

  it('accepts a retired item that is kept', () => {
    const db = bump(clone());
    db.exercises.find((e) => e.id === 'plank')!.retired = true;
    expect(validateContent(db, bundledContent)).toEqual([]);
  });

  it('rejects changed content without a content_version bump', () => {
    const db = clone();
    db.programs[0].summary += ' Edited.';
    expect(validateContent(db, bundledContent).join('\n')).toMatch(/content_version was not bumped/);
  });

  it('accepts a change with a bumped content_version', () => {
    const db = bump(clone());
    db.programs[0].summary += ' Edited.';
    expect(validateContent(db, bundledContent)).toEqual([]);
  });
});
