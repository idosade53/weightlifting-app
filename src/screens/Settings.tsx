import { useState } from 'react';
import { useApp } from '../state';
import { exportAll } from '../db';

export function Settings() {
  const { content, program, week, chooseProgram, active } = useApp();
  const [programId, setProgramId] = useState(program?.id ?? '');
  const [newWeek, setNewWeek] = useState(week);
  const [checking, setChecking] = useState<string | null>(null);
  const picked = content.programs.get(programId);
  const changed = programId !== program?.id || newWeek !== week;

  return (
    <>
      <h1>Settings</h1>
      <section className="card">
        <h2 className="block-h">Program</h2>
        <label className="field">
          <span className="small muted">Program</span>
          <select
            value={programId}
            onChange={(e) => {
              setProgramId(e.target.value);
              setNewWeek(1);
            }}
          >
            {content.activePrograms().map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        {picked && (
          <>
            <span className="small muted">This week is week</span>
            <div className="weeks" role="radiogroup" aria-label="Current week">
              {Array.from({ length: picked.cycle_weeks }, (_, i) => i + 1).map((w) => (
                <button key={w} role="radio" aria-checked={w === newWeek} className={w === newWeek ? 'week on' : 'week'} onClick={() => setNewWeek(w)}>
                  {w}
                </button>
              ))}
            </div>
          </>
        )}
        <p className="small muted">Missed a week? Set this week back by one so the snatch / C&amp;J order stays the same.</p>
        <button className="btn" disabled={!changed || !!active} onClick={() => chooseProgram(programId, newWeek)}>
          Save program
        </button>
        {active && <p className="small muted">Finish the session in progress before changing program.</p>}
      </section>

      <section className="card">
        <h2 className="block-h">Workouts</h2>
        <div className="row between">
          <span>Content version</span>
          <span className="muted">{content.db.content_version}</span>
        </div>
        <p className="small muted">{content.db.changelog}</p>
        <button
          className="btn outline"
          onClick={async () => {
            setChecking('Checking…');
            try {
              const reg = await navigator.serviceWorker?.getRegistration();
              await reg?.update();
              setChecking(reg?.waiting || reg?.installing ? 'Update found. Tap Update at the bottom.' : 'You have the latest version.');
            } catch {
              setChecking('Could not check. Are you offline?');
            }
          }}
        >
          Check for updates
        </button>
        {checking && <p className="small muted" aria-live="polite">{checking}</p>}
      </section>

      <section className="card">
        <h2 className="block-h">Your data</h2>
        <p className="small muted">Stored only on this phone. Export a backup file now and then.</p>
        <button
          className="btn outline"
          onClick={async () => {
            const data = await exportAll();
            const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = `lift-backup-${data.exportedAt.slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          Export backup
        </button>
      </section>

      <section className="card row between">
        <span>Units</span>
        <span className="muted">kg · 20 kg bar · plates 20 to 1.25 kg, so 2.5 kg steps</span>
      </section>
      <p className="small muted center">App {__APP_VERSION__}</p>
    </>
  );
}
