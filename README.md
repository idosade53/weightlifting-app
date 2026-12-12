# Lift: weekly weightlifting

A personal, installable web app (PWA) for Android that hands out the week's Olympic
weightlifting session, logs results and tracks progress. It works fully offline: the
app and the workout database are cached on the phone, and all logged data stays in
the phone's IndexedDB.

Product spec: the PRD in the project files (`prd/weightlifting-app-prd.md`).
Stage 3 (MVP): enter your maxes, pick a program and week, and run this week's session
in the gym: warmup and mobility checklists, every set with kg and plates per side,
one-tap logging, a rest timer, the optional bonus block and the challenge. Sessions are
saved on the phone with a snapshot of what was prescribed.

## Install on the phone

1. Open https://idosade53.github.io/weightlifting-app/ in Chrome on Android.
2. Menu (⋮) → **Add to home screen** → **Install**.
3. Open it once while online; after "Ready to work offline" it works without signal.

New versions download in the background. They apply the next time the app is opened,
or right away with the **Update** button. They never reload the app by themselves.

## Develop

Needs Node 22+ and Python 3.

```sh
npm ci
npm run dev        # http://localhost:5173/weightlifting-app/
npm run check      # type check + tests + content check
npm run build && npm run preview   # production build with the service worker
```

## Layout

| Path | What |
|---|---|
| `content/workouts.json` | Workout database, bundled into the app. **Generated, don't edit by hand.** |
| `content/scripts/build2.py` | Source of the database. Edit this, then regenerate. |
| `content/scripts/readme2.py` | Writes the human-readable database README. |
| `content/schema/workouts.schema.json` | JSON schema for the database. |
| `scripts/validate-content.ts` | Content check run by CI. |
| `src/content/` | Types, loader, lookups and validator for the content. |
| `src/db.ts` | User data in IndexedDB (maxes, sessions, settings), with versioned migrations. |
| `src/logic/` | Pure logic: week of the cycle, session plan (kg, plates), session in progress. |
| `src/state.tsx` | App state on top of IndexedDB. |
| `src/screens/` | Screens. |

## Changing workouts

```sh
# 1. edit content/scripts/build2.py, and bump CONTENT_VERSION (YYYY.MM.DD-N) and CHANGELOG
python3 content/scripts/build2.py content/workouts.json
npm run validate-content
```

Rules, checked by CI on every pull request:

- The JSON matches the schema, and every reference resolves (exercises, blocks,
  workouts, bonus blocks, the max each % refers to, and the weeks in `by_week`).
- **IDs are permanent.** Logged history points at them. Never rename or delete an ID;
  set `"retired": true` instead and the app hides it.
- `content_version` goes up whenever the content changes.
- `workouts.json` is exactly what `build2.py` produces.

## Data safety

Content (read-only, replaced as a whole on update) and user data (IndexedDB, never
overwritten by content) are kept apart and link only by ID. Each logged session will
store a snapshot of what was prescribed. IndexedDB schema changes go through numbered
migrations in `src/db.ts`; never edit an old migration.
