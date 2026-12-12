import { MAX_LIFTS } from '../lifts';

/** One row per max: name and a kg input. Values are strings while typing. */
export function MaxInputs({
  values,
  onChange,
  lifts = MAX_LIFTS.map((l) => l.id),
}: {
  values: Record<string, string>;
  onChange: (lift: string, value: string) => void;
  lifts?: string[];
}) {
  return (
    <div className="stack">
      {MAX_LIFTS.filter((l) => lifts.includes(l.id)).map((l) => (
        <label key={l.id} className="card row between max-row">
          <span className="max-name">{l.name}</span>
          <span className="row muted">
            <input
              className="kg-input"
              type="number"
              inputMode="decimal"
              min={0}
              step={0.5}
              aria-label={`${l.name} max in kg`}
              value={values[l.id] ?? ''}
              onChange={(e) => onChange(l.id, e.target.value)}
            />
            kg
          </span>
        </label>
      ))}
    </div>
  );
}

export function toNumbers(values: Record<string, string>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(values)) {
    const n = parseFloat(v);
    if (n > 0) out[k] = n;
  }
  return out;
}

export function toStrings(maxes: Record<string, number>): Record<string, string> {
  return Object.fromEntries(Object.entries(maxes).map(([k, v]) => [k, String(v)]));
}
