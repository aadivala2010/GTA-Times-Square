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
