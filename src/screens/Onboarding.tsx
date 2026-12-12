import { useState } from 'react';
import { useApp } from '../state';
import { MaxInputs, toNumbers, toStrings } from '../components/MaxInputs';
import { MAX_LIFTS } from '../lifts';

export function Onboarding() {
  const { content, maxes, saveMaxes, chooseProgram } = useApp();
  const programs = content.activePrograms();
  const [step, setStep] = useState<1 | 2>(1);
  const [values, setValues] = useState<Record<string, string>>(() => toStrings(maxes));
  const [programId, setProgramId] = useState(programs[0]?.id ?? '');
  const [week, setWeek] = useState(1);
  const program = content.programs.get(programId);

  const entered = toNumbers(values);
  const needed = program?.required_maxes ?? MAX_LIFTS.map((l) => l.id);
  const missing = needed.filter((m) => !entered[m]);

  if (step === 1) {
    return (
      <>
        <p className="eyebrow">Step 1 of 2</p>
        <h1>Your current maxes</h1>
        <p className="muted">Every weight in your workouts is calculated from these. You can change them any time.</p>
        <MaxInputs values={values} onChange={(lift, v) => setValues({ ...values, [lift]: v })} />
        <button
          className="btn big"
          disabled={Object.keys(entered).length === 0}
          onClick={async () => {
            await saveMaxes(entered);
            setStep(2);
          }}
        >
          Next
        </button>
      </>
    );
  }

  return (
    <>
      <p className="eyebrow">Step 2 of 2</p>
      <h1>Program</h1>
      <div className="stack" role="radiogroup" aria-label="Program">
        {programs.map((p) => (
          <button
            key={p.id}
            role="radio"
            aria-checked={p.id === programId}
            className={p.id === programId ? 'card pick on' : 'card pick'}
            onClick={() => {
              setProgramId(p.id);
              setWeek(1);
            }}
          >
            <span className="row between small muted">
              <span>
                {p.days_per_week === 1 ? '1 session a week' : `${p.days_per_week} days a week`} · {p.cycle_weeks}-week cycle
              </span>
              {content.isDefault(p.id) && <span className="badge">Default</span>}
            </span>
            <span className="pick-name">{p.name}</span>
          </button>
        ))}
      </div>
      {program && (
        <>
          <h2>Which week are you on?</h2>
          <p className="muted small">Start at week 1 unless you are already part way through.</p>
          <div className="weeks" role="radiogroup" aria-label="Starting week">
            {Array.from({ length: program.cycle_weeks }, (_, i) => i + 1).map((w) => (
              <button key={w} role="radio" aria-checked={w === week} className={w === week ? 'week on' : 'week'} onClick={() => setWeek(w)}>
                Week {w}
              </button>
            ))}
          </div>
        </>
      )}
      {missing.length > 0 && (
        <p className="note">This program also uses your {missing.map((m) => MAX_LIFTS.find((l) => l.id === m)?.name ?? m).join(', ')} max. Those weights stay blank until you add them on the Maxes tab.</p>
      )}
      <div className="row">
        <button className="btn ghost" onClick={() => setStep(1)}>
          Back
        </button>
        <button className="btn big grow" disabled={!program} onClick={() => chooseProgram(programId, week)}>
          Start program
        </button>
      </div>
    </>
  );
}
