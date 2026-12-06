# Manhattan Drive stage progress

## Stage 1A

### A1 — Baseline

- Original code commit: `46247fd70c84b1059c1e2bbf3e3291f36e0c8fdb` (`main`, clean before changes).
- `pnpm install --frozen-lockfile`: passed with pnpm 12.26.0; lockfile unchanged.
- `pnpm build`: passed, 197 modules transformed; wall time 1.81 seconds; `dist` contains 245 files totaling 119,435,926 bytes.
- Fixed runtime comparison setup for a future approved measurement: `level=times_square_only`, player spawn at x=-10.9/z=-160.6, high quality, 1280×720, pixel ratio 1, clear weather, midday, adaptive resolution disabled.
- Browser gameplay and runtime FPS: not measured. The user explicitly ruled out visual testing for this stage; a production build does not establish runtime performance.

### A2 — Pedestrians

- Pending. Effective Times Square default target: 210; explicit `?peds=` overrides remain authoritative.

### A3 — Traffic

- Pending. Effective Times Square default target: 11; explicit `?traffic=` overrides remain authoritative.

### Remaining

- Finish A2 and A3, build each checkpoint, commit and push each to `main`.
- Runtime performance comparison awaits permission to run browser gameplay tests.
