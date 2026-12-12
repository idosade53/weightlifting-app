import { useState } from 'react';
import { useApp } from '../state';
import { MaxInputs, toNumbers, toStrings } from '../components/MaxInputs';

export function Maxes() {
  const { maxes, saveMaxes } = useApp();
  const [values, setValues] = useState(() => toStrings(maxes));
  const [saved, setSaved] = useState(false);
  const changed = Object.entries(toNumbers(values)).some(([k, v]) => maxes[k] !== v);
  return (
    <>
      <h1>Maxes</h1>
      <p className="muted">Changing a max updates every weight in your plan. A session already started keeps its weights.</p>
      <MaxInputs
        values={values}
        onChange={(lift, v) => {
          setValues({ ...values, [lift]: v });
          setSaved(false);
        }}
      />
      <button
        className="btn big"
        disabled={!changed}
        onClick={async () => {
          await saveMaxes(toNumbers(values));
          setSaved(true);
        }}
      >
        {saved && !changed ? 'Saved' : 'Save maxes'}
      </button>
    </>
  );
}
