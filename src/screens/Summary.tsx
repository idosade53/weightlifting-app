import { useEffect, useState } from 'react';
import { getSession, type SessionLog } from '../db';
import { repCount, type SessionPlan } from '../logic/session';
import { useApp } from '../state';

export function Summary({ id }: { id: string }) {
  const { content, program, week } = useApp();
  const [log, setLog] = useState<SessionLog | null | undefined>(undefined);
  useEffect(() => {
    void getSession(id).then((l) => setLog(l ?? null));
  }, [id]);

  if (log === undefined) return null;
  if (log === null) {
    return (
      <>
        <h1>Session not found</h1>
        <a className="btn big" href="#/">Back</a>
      </>
    );
  }
  const plan = log.snapshot as SessionPlan;
  const bonusIds = new Set(plan.bonus.flatMap((b) => b.exercises.map((e) => e.id)));
  const mainTotal = plan.blocks.reduce((n, b) => n + (b.kind === 'lifts' ? b.exercises.reduce((m, e) => m + e.sets.length, 0) : 0), 0);
  const isBonus = (setId: string) => [...bonusIds].some((e) => setId.startsWith(e + '.'));
  const main = log.sets.filter((x) => !isBonus(x.setId));
  const made = main.filter((x) => x.made).length;
  const missed = main.filter((x) => !x.made).length;
  const tonnage = log.sets.reduce((t, x) => t + (x.made && x.kg ? x.kg * (repCount(x.reps) ?? 0) : 0), 0);
  const nextWeek = program ? (week % program.cycle_weeks) + 1 : null;
  const nextWorkout = program && nextWeek ? content.workoutsForWeek(program, nextWeek)[0] : undefined;
  const challenge = log.challenge === 'made' ? 'Made it' : log.challenge === 'missed' ? 'Missed' : 'Skipped';

  return (
    <>
      <p className="eyebrow">Session done</p>
      <h1>Nice work</h1>
      <p className="muted">
        {plan.title} · Week {plan.week} · {log.date}
      </p>
      <div className="grid2">
        <div className="card stat">
          <span className="small muted">Sets made</span>
          <span className="stat-v">
            {made}/{mainTotal}
          </span>
        </div>
        <div className="card stat">
          <span className="small muted">Tonnage</span>
          <span className="stat-v">{Math.round(tonnage)} kg</span>
        </div>
        <div className="card stat">
          <span className="small muted">Challenge</span>
          <span className="stat-s">{challenge}</span>
        </div>
        <div className="card stat">
          <span className="small muted">Bonus</span>
          <span className="stat-s">{log.bonusId ? plan.bonus.find((b) => b.id === log.bonusId)?.name ?? 'Done' : 'Skipped'}</span>
        </div>
      </div>
      {missed >= 2 && (
        <p className="note">
          You missed {missed} work sets. The program says to repeat this session's loads next time instead of moving on.
        </p>
      )}
      {nextWorkout && log.week === week && (
        <p className="small muted">
          Next week: week {nextWeek}, {nextWorkout.title.toLowerCase()}.
        </p>
      )}
      <section className="card">
        <h2 className="block-h">Sets</h2>
        <ul className="log-list">
          {log.sets.map((x) => (
            <li key={x.setId} className="row between">
              <span>{content.exerciseName(x.exerciseId)}</span>
              <span className={x.made ? '' : 'muted'}>
                {x.kg !== null ? `${x.kg} kg × ${x.reps}` : `× ${x.reps}`} {x.made ? '' : '(missed)'}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <a className="btn big" href="#/">
        Done
      </a>
    </>
  );
}
