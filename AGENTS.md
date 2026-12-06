# Manhattan Drive development rules (Stages 1A–1F)

- Work directly in this existing GTA-Times-Square repository on `main`. Do not clone the project or create a worktree.
- Before editing, confirm the checkout is clean, the current version is committed, and the production build passes.
- Split each stage into the smallest independently functional checkpoints.
- After each checkpoint, run `pnpm build` and test the relevant gameplay in the browser, unless the user explicitly opts out of browser or visual testing for that work. Record any omitted test honestly.
- Fix errors before committing. Commit and push each verified checkpoint to GitHub `main` before beginning the next checkpoint.
- Keep `STAGE_PROGRESS.md` current with completed checkpoints, commit hashes, actual test results, and remaining work. If a commit hash is not known until after committing, add it in the next progress update.
- Never push broken or unfinished code, force-push, or discard unrelated user changes. If interrupted, resume from the last completed checkpoint and leave incomplete edits uncommitted.
- Implement working changes in the existing architecture. Preserve existing city, graphics, environment, driving physics, functionality, GitHub remote, and Vercel integration unless a stage explicitly requires a change.
- Current game direction: retain GTA-style weapons, crime, wanted levels, police pursuits, and arrests in free roam. The earlier Stage 1B police-removal and Stage 1C combat-removal requests were superseded by the user.
- Do not deploy manually or claim a test passed unless it was performed.
