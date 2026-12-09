// Optional jobs run inside free roam. They never replace the title/roam session or its crime rules.
export function makeMissions(G, world) {
  const { AVE, ST } = G.level.grid || {};
  const jobs = AVE && ST ? [
    {
      id: 'midtown_circuit', title: 'Midtown Circuit',
      steps: [
        { objective: 'Get into a car', done: () => world.player.mode === 'car' },
        { objective: 'Drive to 8th Avenue and 46th Street', target: { x: AVE.eighth + 1.65, z: ST[46] }, done: nearTarget },
        { objective: 'Drive to 7th Avenue and 42nd Street', target: { x: AVE.seventh - 1.65, z: ST[42] }, done: nearTarget },
      ],
    },
    {
      id: 'heat_run', title: 'Heat Run',
      steps: [
        { objective: 'Get into a car', done: () => world.player.mode === 'car' },
        { objective: 'Drive to 8th Avenue and 46th Street', target: { x: AVE.eighth + 1.65, z: ST[46] }, enter: () => world.wanted.atLeast(2, 'mission'), done: nearTarget },
        { objective: 'Lose the police', done: () => world.wanted.level === 0 },
      ],
    },
  ] : [];
  const completed = new Set();
  let active = null, stepIndex = -1, lastFailed = null, pendingFailure = null;

  function nearTarget(step) {
    const p = world.player;
    return p.mode === 'car' && Math.hypot(p.pos.x - step.target.x, p.pos.z - step.target.z) < 22;
  }
  function showStep() {
    const step = active.steps[stepIndex];
    step.enter?.();
    world.hud.objective(step.objective);
  }
  const api = {
    jobs,
    get active() { return active; },
    get stepIndex() { return stepIndex; },
    get lastFailed() { return lastFailed; },
    completed,
    markedPos() { return active?.steps[stepIndex]?.target || null; },
    start(id) {
      const job = jobs.find((item) => item.id === id);
      if (!job || !world.session.live || !world.player.alive) return false;
      active = job; stepIndex = 0; lastFailed = null; pendingFailure = null;
      world.hud.banner(job.title, 'Mission started', 3);
      showStep();
      return true;
    },
    fail(reason) {
      if (!active) return;
      lastFailed = active.id;
      pendingFailure = reason === 'arrested' ? 'You were arrested' : 'You were taken down';
      active = null; stepIndex = -1;
      world.hud.objective('');
    },
    abandon() {
      if (!active) return;
      active = null; stepIndex = -1; pendingFailure = null;
      world.hud.objective('');
      world.hud.toast('Mission abandoned');
    },
    update() {
      if (pendingFailure && !world.downed.active && world.player.alive) {
        world.hud.banner('MISSION FAILED', pendingFailure, 4);
        pendingFailure = null;
      }
      if (!active || !world.session.live) return;
      const step = active.steps[stepIndex];
      if (!step.done(step)) return;
      stepIndex++;
      if (stepIndex < active.steps.length) { showStep(); G.audio?.play('ui_objective'); return; }
      completed.add(active.id);
      world.hud.objective('');
      world.hud.banner('MISSION PASSED', active.title, 5);
      G.audio?.play('mission_complete');
      active = null; stepIndex = -1;
    },
  };
  return api;
}
