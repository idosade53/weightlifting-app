import { useState } from 'react';
import { useApp } from '../state';
import {
  editSet,
  nextSetId,
  sessionExercises,
  setKg,
  setReps,
  tapSet,
  totals,
  type ActiveSession,
} from '../logic/active';
import type { PlannedExercise, PlannedSet } from '../logic/session';
import { LOAD_STEP_KG, formatPlates } from '../logic/plates';
import { liftName } from '../lifts';
import { RestTimer } from '../components/RestTimer';
import { useWakeLock } from '../useWakeLock';

const pctText = (set: PlannedSet) =>
  set.pct ? `${Math.round(set.pct * 1000) / 10}%${set.ofDayMax ? " of today's best" : ''}` : '';

export function Session() {
  const { active, setActive, finishActive } = useApp();
  useWakeLock(!!active);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  if (!active) {
    return (
      <>
        <h1>No session in progress</h1>
        <a className="btn big" href="#/">
          Back to this week
        </a>
      </>
    );
  }
  const s = active;
  const update = (next: ActiveSession) => setActive(next);
  const t = totals(s);
  const next = nextSetId(s);
  const exercisesById = new Map(sessionExercises(s).map((e) => [e.id, e]));

  return (
    <div className={s.rest ? 'session has-rest' : 'session'}>
      <div className="row between">
        <a className="back" href="#/">
          ← This week
        </a>
        <span className="small muted" aria-live="polite">
          {t.made + t.missed} of {t.total} sets
        </span>
      </div>
      <h1>
        {s.plan.title} · Week {s.plan.week}
      </h1>

      {s.plan.blocks.map((b) =>
        b.kind === 'prep' ? (
          <section key={b.id} className="card">
            <div className="row between">
              <h2 className="block-h">{b.title}</h2>
              <span className="small muted nowrap">{b.minutes} min</span>
            </div>
            <ul className="checklist">
              {b.items.map((it) => {
                const on = !!s.prepDone[it.id];
                return (
                  <li key={it.id}>
                    <button
                      className={on ? 'check on' : 'check'}
                      aria-pressed={on}
                      onClick={() => update({ ...s, prepDone: { ...s.prepDone, [it.id]: !on } })}
                    >
                      <span className="mark" aria-hidden="true">{on ? '✓' : ''}</span>
                      <span>{it.text}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : (
          b.exercises.map((ex) => (
            <ExerciseCard key={ex.id} label={`${b.title} · ${b.minutes} min`} ex={ex} s={s} next={next} update={update} />
          ))
        ),
      )}

      {s.plan.bonus.length > 0 && (
        <section className="card">
          <div className="row between">
            <h2 className="block-h">Bonus (optional)</h2>
            <span className="small muted">extra</span>
          </div>
          <div className="stack tight">
            {s.plan.bonus.map((b) => {
              const on = s.bonusId === b.id;
              return (
                <button
                  key={b.id}
                  className={on ? 'card pick on' : 'card pick'}
                  aria-pressed={on}
                  onClick={() => update({ ...s, bonusId: on ? undefined : b.id })}
                >
                  <span className="row between">
                    <span className="pick-name">{b.name}</span>
                    <span className="small muted nowrap">+{b.minutes} min</span>
                  </span>
                  <span className="small muted">{b.exercises.map((e) => e.name).join(' · ')}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}
      {s.bonusId &&
        s.plan.bonus
          .find((b) => b.id === s.bonusId)
          ?.exercises.map((ex) => (
            <ExerciseCard key={ex.id} label="Bonus" ex={exercisesById.get(ex.id) ?? ex} s={s} next={next} update={update} />
          ))}

      {s.plan.challenge && (
        <section className="card challenge-card">
          <h2 className="block-h accent">{s.plan.challenge.isPrAttempt ? 'PR attempt' : 'Challenge'}</h2>
          <p>{s.plan.challenge.text}</p>
          <div className="row">
            {(['made', 'missed'] as const).map((r) => (
              <button
                key={r}
                className={s.challenge === r ? 'btn grow' : 'btn grow outline'}
                aria-pressed={s.challenge === r}
                onClick={() => update({ ...s, challenge: s.challenge === r ? undefined : r })}
              >
                {r === 'made' ? 'Made it' : 'Missed'}
              </button>
            ))}
          </div>
        </section>
      )}

      <button
        className="btn big"
        onClick={async () => {
          const id = await finishActive();
          if (id) window.location.hash = `#/summary/${id}`;
        }}
      >
        Finish session
      </button>
      <button
        className="btn ghost"
        onClick={() => {
          if (confirmDiscard) {
            setActive(null);
            window.location.hash = '#/';
          } else setConfirmDiscard(true);
        }}
      >
        {confirmDiscard ? 'Tap again to discard this session' : 'Discard session'}
      </button>

      {s.rest && (
        <RestTimer
          endsAt={s.rest.endsAt}
          onAdd={(sec) => update({ ...s, rest: { endsAt: s.rest!.endsAt + sec * 1000, total: s.rest!.total + sec } })}
          onDone={() => update({ ...s, rest: undefined })}
        />
      )}
    </div>
  );
}

function ExerciseCard({
  label,
  ex,
  s,
  next,
  update,
}: {
  label: string;
  ex: PlannedExercise;
  s: ActiveSession;
  next: string | undefined;
  update: (s: ActiveSession) => void;
}) {
  const first = ex.sets[0];
  const sameScheme = ex.sets.every((x) => x.pct === first.pct && String(x.reps) === String(first.reps) && x.target === first.target);
  const scheme = sameScheme
    ? `${ex.sets.length} × ${first.reps}${first.pct ? ` @ ${pctText(first)}` : ''}`
    : `${ex.sets.length} sets`;
  const ofOther = first.of && first.of !== ex.exerciseId && !first.ofDayMax ? `% of your ${liftName(first.of).toLowerCase()}` : null;
  return (
    <section className="card">
      <p className="eyebrow small">{label}</p>
      <div className="row between baseline">
        <h2 className="block-h">{ex.name}</h2>
        <span className="small muted">{scheme}</span>
      </div>
      {(ex.notes || ofOther) && <p className="small muted">{[ofOther, ex.notes].filter(Boolean).join('. ')}</p>}
      <ol className="sets">
        {ex.sets.map((set) => (
          <SetRow key={set.id} ex={ex} set={set} s={s} isNext={set.id === next} update={update} showPct={!sameScheme} />
        ))}
      </ol>
    </section>
  );
}

function SetRow({
  ex,
  set,
  s,
  isNext,
  update,
  showPct,
}: {
  ex: PlannedExercise;
  set: PlannedSet;
  s: ActiveSession;
  isNext: boolean;
  update: (s: ActiveSession) => void;
  showPct: boolean;
}) {
  const r = s.results[set.id];
  const kg = setKg(s, ex, set);
  const reps = setReps(s, set);
  const needsKg = kg === null && (set.target !== undefined || set.ofDayMax);
  const [editing, setEditing] = useState(false);
  const open = editing || (isNext && needsKg);
  const label = r?.status === 'made' ? 'Made' : r?.status === 'missed' ? 'Missed' : isNext ? 'Tap when done' : '';
  const cls = ['set', r?.status ?? '', isNext ? 'next' : ''].join(' ').trim();
  const what = kg !== null ? `${kg} kg × ${reps}` : set.ofDayMax ? `× ${reps} @ ${pctText(set)}` : `× ${reps}`;

  return (
    <li className="set-li">
      <div className="row">
        <button className={cls} onClick={() => update(tapSet(s, ex, set))} aria-label={`Set ${set.n}: ${what}${label ? `, ${label}` : ''}`}>
          <span className="set-n">Set {set.n}</span>
          <span className="set-what">
            {what}
            {set.target && <span className="set-target">{set.target}</span>}
            {showPct && set.pct && !set.ofDayMax && <span className="set-target">{pctText(set)}</span>}
          </span>
          <span className="set-label">{label}</span>
        </button>
        <button className="edit" aria-expanded={open} aria-label={`Change weight or reps for set ${set.n}`} onClick={() => setEditing(!editing)}>
          ±
        </button>
      </div>
      {open && <SetEditor kg={kg} reps={reps} onChange={(c) => update(editSet(s, set, c))} />}
      {isNext && kg !== null && kg > 0 && <p className="plates">Plates: {formatPlates(kg)}</p>}
    </li>
  );
}

function SetEditor({
  kg,
  reps,
  onChange,
}: {
  kg: number | null;
  reps: number | string;
  onChange: (c: { kg?: number | null; reps?: number | string }) => void;
}) {
  const step = (d: number) => onChange({ kg: Math.max(0, (kg ?? 0) + d) });
  return (
    <div className="editor">
      <div className="row">
        <button className="btn outline sq" onClick={() => step(-LOAD_STEP_KG)} aria-label={`${LOAD_STEP_KG} kg less`}>
          −{LOAD_STEP_KG}
        </button>
        <label className="row grow center">
          <input
            className="kg-input"
            type="number"
            inputMode="decimal"
            step={LOAD_STEP_KG}
            min={0}
            aria-label="Weight in kg"
            value={kg ?? ''}
            placeholder="kg"
            onChange={(e) => onChange({ kg: e.target.value === '' ? null : Math.max(0, parseFloat(e.target.value)) })}
          />
          <span className="muted">kg</span>
        </label>
        <button className="btn outline sq" onClick={() => step(LOAD_STEP_KG)} aria-label={`${LOAD_STEP_KG} kg more`}>
          +{LOAD_STEP_KG}
        </button>
      </div>
      <label className="row center">
        <span className="muted">Reps</span>
        <input
          className="kg-input"
          type={typeof reps === 'number' ? 'number' : 'text'}
          inputMode={typeof reps === 'number' ? 'numeric' : 'text'}
          aria-label="Reps"
          value={reps}
          onChange={(e) => onChange({ reps: typeof reps === 'number' && e.target.value !== '' ? parseInt(e.target.value, 10) : e.target.value })}
        />
      </label>
    </div>
  );
}
