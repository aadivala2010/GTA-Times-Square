# Manhattan Drive stage progress

## Stage 1A

### A1 — Baseline

- Original code commit: `46247fd70c84b1059c1e2bbf3e3291f36e0c8fdb` (`main`, clean before changes).
- A1 documentation commit: `26ca94c4acfbd515f83219cee5b7bc4c76f86ab5` (pushed to `main`).
- `pnpm install --frozen-lockfile`: passed with pnpm 12.26.0; lockfile unchanged.
- `pnpm build`: passed, 197 modules transformed; wall time 1.81 seconds; `dist` contains 245 files totaling 119,435,926 bytes.
- Fixed runtime comparison setup for a future approved measurement: `level=times_square_only`, player spawn at x=-10.9/z=-160.6, high quality, 1280×720, pixel ratio 1, clear weather, midday, adaptive resolution disabled.
- Browser gameplay and runtime FPS: not measured. The user explicitly ruled out visual testing for this stage; a production build does not establish runtime performance.

### A2 — Pedestrians

- Effective Times Square default changed from 420 to 210 by halving the level count in `makePeds()`; explicit `?peds=` overrides remain authoritative.
- `pnpm build`: passed; `git diff --check`: passed. Browser gameplay was not run at the user's request.
- Commit: `1885386bba91be3183ba76935e30c2b7dd5f1088` (pushed to `main`).

### A3 — Traffic

- Effective Times Square moving traffic default changed from 22 to 11 by halving the level count in `makeTraffic()`; explicit `?traffic=` overrides remain authoritative.
- `pnpm build`: passed; `git diff --check`: passed. Browser gameplay was not run at the user's request.
- Commit: `c732961da783aec7cf8b345f75f003a1a9186f4b` (pushed to `main`).

### Remaining

- Stage 1A implementation and production-build checks are complete. Browser gameplay verification and runtime performance measurement remain unperformed at the user's request.
- Runtime performance comparison awaits permission to run browser gameplay tests.

## Stage 1B

### B1 — Free-roam lifecycle

- Added `world.session` with title and roam phases, title start, controller start, autostart, restart, player/HUD activation, and the existing attract camera.
- Migrated pause, traffic, phone, wheel, weapons, police, and downed lifecycle consumers. The old mission runner remains initialized only until B2 removes it.
- `pnpm build` and `git diff --check`: passed. Browser gameplay: not verified because the user stopped browser testing.
- Commit: `147fab8c412990e4e2699789c33b7d45a3e82d91` (pushed to `main`).

### B2 — Mission removal

- Removed the unused mission runner, free-roam mission data, reward camera, objectives, dialogue, target markers, retry menu help, and the mission audio subscription. Kept the title and free-roam session, pause map, storefronts, decorative vehicles, camera anchors, and map.
- `pnpm build` and `git diff --check`: passed. Browser gameplay: not verified because the user stopped browser testing.
- Commit: `d8a2596bd672fbd66c199ae081a8c13843561352` (pushed to `main`).

### B3 — Police and crime removal

- Removed wanted and police runtime, crime reporting, police radar and stars, siren reactions, arrest and booked behavior. Ordinary traffic avoidance and the downed respawn remain.
- `pnpm build` and `git diff --check`: passed. Browser gameplay: not verified because the user stopped browser testing.
- Commit: `f089fec9ac98209484030c614b8ecc49ff44ce1b` (pushed to `main`).

### Remaining

- Stage 1B implementation and production-build checks complete; browser gameplay remains unverified at the user's request.

## Stage 1C

### C1 — Player combat removal

- Removed player weapon initialization, combat input and camera behavior, weapon HUD updates, weapon bindings, and weapon state from the phone controller. First-person hands now initialize empty. Walking, jumping, driving, cameras, and vehicle doors retain their existing paths.
- `pnpm build`: passed. Browser and visual gameplay tests were not run at the user's request.
- Commit: `7b395e6e1df51ad5dcecaef19c83bce0a6efa391` (pushed to `main`).

### C2 — Combat interface removal

- Removed desktop weapon, scope, crosshair, and hit-marker elements and their styling, plus the phone's fire, aim, reload, weapon selection, ammunition, and stale wanted-star controls. Kept driving readouts, health, map, prompts, and phone movement controls.
- `pnpm build` and `git diff --check`: passed. Browser and visual gameplay tests were not run at the user's request.
- Commit: `3939706f0a0064efab06ec93f4b5c13bbb226a57` (pushed to `main`).

### C3a — Combat runtime removal

- Deleted unused weapon, wheel, rocket, and hit-reaction modules. Removed gunfire reactions from pedestrians and combat equipment from placeholder characters; kept their traffic responses and movement. Removed shot audio subscriptions.
- `pnpm build` and `git diff --check`: passed. Browser and visual gameplay tests were not run at the user's request.
- Commit hash will be recorded in the next progress update.

### Remaining

- C3: remove combat-only animation, geometry, effects, and audio in further verified cleanup commits.
