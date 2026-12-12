import { useEffect, useRef, useState } from 'react';

/**
 * Floating rest timer. Counts down to an absolute time, so it stays right if the
 * phone sleeps or the app reloads. Vibrates once when the rest is over.
 */
export function RestTimer({
  endsAt,
  onAdd,
  onDone,
}: {
  endsAt: number;
  onAdd: (sec: number) => void;
  onDone: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const fired = useRef(false);
  useEffect(() => {
    fired.current = false;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [endsAt]);

  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));
  useEffect(() => {
    if (left === 0 && !fired.current) {
      fired.current = true;
      navigator.vibrate?.([300, 150, 300]);
      onDone();
    }
  }, [left, onDone]);

  return (
    <div className="rest" role="timer" aria-label="Rest timer">
      <div>
        <div className="rest-label">Rest</div>
        <div className="rest-time">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </div>
      </div>
      <div className="row">
        <button className="btn dark" onClick={() => onAdd(30)}>
          +30 s
        </button>
        <button className="btn dark" onClick={onDone}>
          Skip
        </button>
      </div>
    </div>
  );
}
