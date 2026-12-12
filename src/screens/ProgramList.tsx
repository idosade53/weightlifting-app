import type { ContentIndex } from '../content';

const LIFT_SHORT: Record<string, string> = {
  snatch: 'Snatch',
  clean_and_jerk: 'C&J',
  clean: 'Clean',
  jerk: 'Jerk',
  front_squat: 'Front squat',
  back_squat: 'Back squat',
};

export function ProgramList({ content }: { content: ContentIndex }) {
  const programs = content.activePrograms();
  return (
    <>
      <p className="eyebrow">Weightlifting</p>
      <h1>Programs</h1>
      <p className="muted">
        {programs.length} programs, all from your workout database. Pick one to see its weeks.
      </p>
      <ul className="stack" aria-label="Programs">
        {programs.map((p) => (
          <li key={p.id}>
            <a className="card card-link" href={`#/program/${p.id}`}>
              <div className="row between">
                <span className="small muted">
                  {p.days_per_week === 1 ? '1 session a week' : `${p.days_per_week} days a week`} · {p.cycle_weeks}-week cycle
                </span>
                {content.isDefault(p.id) && <span className="badge">Default</span>}
              </div>
              <h2>{p.name}</h2>
              <p className="muted clamp">{p.summary}</p>
              <div className="chips" aria-label="Maxes needed">
                {p.required_maxes.map((m) => (
                  <span key={m} className="chip">
                    {LIFT_SHORT[m] ?? content.exerciseName(m)}
                  </span>
                ))}
              </div>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
