/** Plates at ido's gym, kg, heaviest first (ido, 2026-12-12). */
export const PLATES = [20, 15, 10, 5, 2.5, 1.25] as const;
export const BAR_KG = 20;
/** Smallest jump the bar can make: the lightest plate on each side. */
export const LOAD_STEP_KG = PLATES[PLATES.length - 1] * 2;

/** Nearest weight that can be loaded on the bar (2.5 kg steps with 1.25 kg plates). */
export function roundToLoadable(kg: number): number {
  return Math.round(kg / LOAD_STEP_KG) * LOAD_STEP_KG;
}

/**
 * Plates for one side of the bar, heaviest first, using the fewest plates.
 * Null when the weight is below the bar or can't be loaded exactly.
 */
export function platesPerSide(totalKg: number, barKg = BAR_KG): number[] | null {
  if (totalKg < barKg) return null;
  const unit = 0.25;
  const target = Math.round((totalKg - barKg) / 2 / unit);
  const sizes = PLATES.map((p) => Math.round(p / unit));
  // best[n] = fewest plates to make n units; pick[n] = plate used last.
  const best = new Array<number>(target + 1).fill(Infinity);
  const pick = new Array<number>(target + 1).fill(-1);
  best[0] = 0;
  for (let n = 1; n <= target; n++) {
    for (let i = 0; i < sizes.length; i++) {
      const prev = n - sizes[i];
      if (prev >= 0 && best[prev] + 1 < best[n]) {
        best[n] = best[prev] + 1;
        pick[n] = i;
      }
    }
  }
  if (best[target] === Infinity) return null;
  const out: number[] = [];
  for (let n = target; n > 0; n -= sizes[pick[n]]) out.push(PLATES[pick[n]]);
  return out.sort((a, b) => b - a);
}

/** "25 + 10 + 2.5 per side", "empty bar", or "under the bar (20 kg)". */
export function formatPlates(totalKg: number, barKg = BAR_KG): string {
  const p = platesPerSide(totalKg, barKg);
  if (p === null) return totalKg < barKg ? `lighter than the ${barKg} kg bar` : 'not loadable exactly';
  if (p.length === 0) return 'empty bar';
  return `${p.join(' + ')} per side`;
}
