// Which week of the program cycle it is. Weeks start on Monday.

const DAY = 24 * 60 * 60 * 1000;

/** The Monday of the date's week, as YYYY-MM-DD (local time). */
export function weekStart(date: Date): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dow = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - dow);
  return toIsoDate(d);
}

export function toIsoDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function parseIsoDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Whole weeks between two Mondays (DST-safe). */
function weeksBetween(fromMonday: string, toMonday: string): number {
  return Math.round((parseIsoDate(toMonday).getTime() - parseIsoDate(fromMonday).getTime()) / (7 * DAY));
}

/** 1-based week of the cycle for `today`, given the Monday the program started. Repeats after cycleWeeks. */
export function weekOfCycle(startMonday: string, today: Date, cycleWeeks: number): number {
  const n = weeksBetween(startMonday, weekStart(today));
  return (((n % cycleWeeks) + cycleWeeks) % cycleWeeks) + 1;
}

/** Which wave/cycle this is (1 = first time through). */
export function cycleNumber(startMonday: string, today: Date, cycleWeeks: number): number {
  return Math.floor(weeksBetween(startMonday, weekStart(today)) / cycleWeeks) + 1;
}

/** The start Monday that makes `today` fall in `week` of the cycle. */
export function startForWeek(today: Date, week: number): string {
  const d = parseIsoDate(weekStart(today));
  d.setDate(d.getDate() - (week - 1) * 7);
  return toIsoDate(d);
}
