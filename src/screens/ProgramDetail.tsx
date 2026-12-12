import { useState } from 'react';
import { formatSet, setsForWeek, type ContentIndex } from '../content';
import type { Program, Workout } from '../content/types';

export function ProgramDetail({ content, program }: { content: ContentIndex; program: Program }) {
  const [week, setWeek] = useState(1);
  const weeks = Array.from({ length: program.cycle_weeks }, (_, i) => i + 1);
  const workouts = content.workoutsForWeek(program, week);
  const phase = content.phaseForWeek(program, week);

  return (
    <>
      <a className="back" href="#/programs">
        ← Programs
      </a>
      <h1>{program.name}</h1>
      <p className="muted">{program.summary}</p>

      <div className="weeks" role="tablist" aria-label="Week of the cycle">
        {weeks.map((w) => (
          <button
            key={w}
            role="tab"
            aria-selected={w === week}
            className={w === week ? 'week on' : 'week'}
            onClick={() => setWeek(w)}
          >
            Week {w}
          </button>
        ))}
      </div>
      {phase && <p className="small muted">Week {week}: {phase}</p>}

      <div className="stack">
        {workouts.map((w) => (
          <WorkoutCard key={w.id} content={content} workout={w} week={week} />
        ))}
      </div>

      {program.progression && program.progression.length > 0 && (
        <section className="card">
          <h2>Progression</h2>
          <ul className="list">
            {program.progression.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function WorkoutCard({ content, workout, week }: { content: ContentIndex; workout: Workout; week: number }) {
  const challengePct = workout.challenge?.pct_by_week
    ? workout.challenge.pct_by_week[String(week)]
    : workout.challenge?.pct;
  return (
    <article className="card">
      <div className="row between small muted">
        <span>{workout.estimated_minutes} min</span>
        <span>Day {workout.day_index}</span>
      </div>
      <h2>{workout.title}</h2>
      <ol className="blocks">
        {workout.blocks.map((b, i) => (
          <li key={i}>
            <div className="row between">
              <span className="block-title">{content.blockTitle(b)}</span>
              <span className="small muted nowrap">{b.minutes} min</span>
            </div>
            {b.exercises?.map((ex) => {
              const sets = setsForWeek(ex, week);
              const exercise = content.exercises.get(ex.exercise_id);
              return (
                <div key={ex.exercise_id} className="lift">
                  <span>{content.exerciseName(ex.exercise_id)}</span>
                  <span className="muted">
                    {sets ? sets.map((s) => formatSet(s, exercise, content)).join(', then ') : 'not this week'}
                  </span>
                </div>
              );
            })}
          </li>
        ))}
      </ol>
      {workout.challenge && (
        <p className="challenge">
          <strong>Challenge</strong>
          {challengePct === null && workout.challenge.pr_attempt_weeks?.includes(week)
            ? ' PR attempt week.'
            : ` ${workout.challenge.description}`}
        </p>
      )}
    </article>
  );
}
