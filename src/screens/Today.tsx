import { useApp } from '../state';
import { buildSessionPlan, type SessionPlan } from '../logic/session';
import { startSession } from '../logic/active';
import { liftName } from '../lifts';

function liftSummary(plan: SessionPlan) {
  return plan.blocks.flatMap((b) =>
    b.kind === 'lifts'
      ? b.exercises.map((ex) => {
          const kgs = ex.sets.map((s) => s.kg).filter((k): k is number => k !== null);
          const top = kgs.length ? Math.max(...kgs) : null;
          const reps = [...new Set(ex.sets.map((s) => String(s.reps)))].join('/');
          return { id: ex.id, name: ex.name, scheme: `${ex.sets.length} × ${reps}${top ? ` · up to ${top} kg` : ex.sets[0]?.target ? ` · ${ex.sets[0].target}` : ''}` };
        })
      : [],
  );
}

export function Today() {
  const { content, program, week, maxes, weekLogs, active, setActive, settings } = useApp();
  if (!program || !settings) return null;
  const workouts = content.workoutsForWeek(program, week);
  const phase = content.phaseForWeek(program, week);

  return (
    <>
      <div className="row between">
        <div>
          <p className="small muted">
            Week {week} of {program.cycle_weeks}
            {phase ? ` · ${phase[0].toUpperCase()}${phase.slice(1)}` : ''}
          </p>
          <h1>This week</h1>
        </div>
      </div>
      {workouts.map((w) => {
        const plan = buildSessionPlan(content, w, week, maxes);
        const done = weekLogs.find((l) => l.workoutId === w.id && l.week === week);
        const isActive = active?.plan.workoutId === w.id && active.plan.week === week;
        const blocked = !!active && !isActive;
        return (
          <article key={w.id} className="card session-card">
            <div className="row between small muted">
              <span>Session · {w.estimated_minutes} min</span>
              <span className={done ? 'status done' : 'status'}>{done ? 'Done' : isActive ? 'In progress' : 'Not done yet'}</span>
            </div>
            <h2 className="session-title">{w.title}</h2>
            <ul className="lift-summary">
              {liftSummary(plan).map((l) => (
                <li key={l.id} className="row between">
                  <span>{l.name}</span>
                  <span className="muted">{l.scheme}</span>
                </li>
              ))}
            </ul>
            {plan.challenge && <p className="small muted">Challenge: {plan.challenge.text}</p>}
            {plan.missingMaxes.length > 0 && (
              <p className="note">
                Add your {plan.missingMaxes.map(liftName).join(', ')} max to get weights for every set. <a href="#/maxes">Maxes</a>
              </p>
            )}
            {done && !isActive ? (
              <a className="btn big ghost-border" href={`#/summary/${done.id}`}>
                View session
              </a>
            ) : (
              <button
                className="btn big"
                disabled={blocked}
                onClick={() => {
                  if (!isActive) setActive(startSession(plan));
                  window.location.hash = '#/session';
                }}
              >
                {isActive ? 'Continue session' : 'Start session'}
              </button>
            )}
            {blocked && <p className="small muted">Finish or discard the session in progress first.</p>}
          </article>
        );
      })}
      {active && !workouts.some((w) => w.id === active.plan.workoutId) && (
        <a className="card card-link" href="#/session">
          <span className="small muted">In progress from week {active.plan.week}</span>
          <h2>{active.plan.title}</h2>
        </a>
      )}
    </>
  );
}
