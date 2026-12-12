/** The maxes the programs are calculated from, in the order they are asked. */
export const MAX_LIFTS: { id: string; name: string; short: string }[] = [
  { id: 'snatch', name: 'Snatch', short: 'Snatch' },
  { id: 'clean_and_jerk', name: 'Clean & jerk', short: 'C&J' },
  { id: 'clean', name: 'Clean', short: 'Clean' },
  { id: 'jerk', name: 'Jerk', short: 'Jerk' },
  { id: 'front_squat', name: 'Front squat', short: 'Front squat' },
  { id: 'back_squat', name: 'Back squat', short: 'Back squat' },
];

export const liftName = (id: string) => MAX_LIFTS.find((l) => l.id === id)?.name ?? id;
export const liftShort = (id: string) => MAX_LIFTS.find((l) => l.id === id)?.short ?? id;
