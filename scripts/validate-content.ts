// Usage: tsx scripts/validate-content.ts content/workouts.json [--base path/to/main/workouts.json]
// Exits 1 if the content is broken, or (with --base) if an ID was removed/renamed
// or content_version was not bumped.
import { readFileSync } from 'node:fs';
import { validateContent } from '../src/content/validate';

const args = process.argv.slice(2);
const file = args[0] ?? 'content/workouts.json';
const baseIdx = args.indexOf('--base');
const basePath = baseIdx >= 0 ? args[baseIdx + 1] : undefined;

const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
const data = read(file);
let base: unknown;
if (basePath) {
  try {
    base = read(basePath);
  } catch {
    console.log(`No base content at ${basePath}; skipping the ID and version checks.`);
  }
}

const errors = validateContent(data, base);
if (errors.length) {
  console.error(`Content check failed (${errors.length} problem${errors.length > 1 ? 's' : ''}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(
  `Content OK: ${data.content_version} (schema ${data.schema_version}), ${data.programs.length} programs, ` +
    `${data.workouts.length} workouts, ${data.exercises.length} exercises${base ? ', no IDs removed' : ''}.`,
);
