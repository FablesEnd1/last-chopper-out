/* Learning the leap by doing it, in about half a minute: the start of Downtown, nobody else, nothing to lose. Each player goes at their own speed. */
const Lesson = (() => {
const { S } = Sim; let on = false, then = null, at = [], gone = 0;
/* What to do, which keys to show, and when it has been done. */
const STEPS = [
  { t: r => 'Hold to lean', k: 'R', ok: (r, q) => r.ch > .35 },
  { t: r => 'Now let go to leap', k: 'R', up: 1, ok: (r, q) => r.air > .12 && r.touch <= 0 },
  { t: r => 'Lean further, leap further', k: 'R', ok: (r, q) => q.far >= 3.2 },
  { t: r => 'The mark is where you land. Get on the taxi', k: 'R', ok: (r, q) => r.touch > 0 && r.y < -.6 && r.x > 10 || r.x > 15 },
  { t: r => 'Shoot. It aims by itself', k: 'F', go: r => { r.gun = 'pistol'; r.ammo = 4; r.fHeld = 1 }, ok: (r, q) => r.gun !== 'pistol' || r.ammo < 4 },
  { t: r => 'Tap, tap, tap: small quick leaps', k: 'R', ok: (r, q) => q.hops >= 3 || r.x > 20 }
];
function start(h, f) { on = true; then = f; gone = 0; at = [0, 1].map(() => ({ n: 0, t: 0, far: 0, hops: 0, x0: 0, was: 1 })); S.big = null; S.mode = h; S.duel = S.trial = false; S.easy = 1; S.need = 99; S.order = [0]; paused = false; show(''); hold = slow = 0; Sim.start(h, 0); S.lesson = 1; for (const r of S.R) Sim.place(r, 3 + r.i*1.4, -.02); music() }
function tick() {
  if (!on || S.phase !== 'play') return; let done = 0; for (const r of S.R) { const q = at[r.i]; q.t += Sim.DT; r.ghost = 1; r.hp = 100; const air = r.touch <= 0; if (air && !q.air) { q.x0 = r.x; q.hops = S.clock - (q.last ?? -9) < 1.9 ? q.hops + 1 : 1; q.last = S.clock } if (!air && q.air) q.far = Math.abs(r.x - q.x0); q.air = air; const s = STEPS[q.n]; if (!s) { done++; if (r.x > 21) { Sim.place(r, 19, -.02) } continue }
    if (s.ok(r, q) && q.t > .25 || q.t > 18) { q.n++; q.t = 0; q.far = 0; q.hops = 0; blip('get', .6); STEPS[q.n]?.go?.(r) } if (r.x > 21.4) Sim.place(r, 19, -.02) }
  if (done === S.R.length && (gone += Sim.DT) > .9) stop();
}
function stop() { if (!on) return; on = false; S.easy = S.lesson = 0; Save.put({ learned: true }); const f = then; then = null; f() }
function label(i, z, vw, vh) { // one line at the bottom of each player's view
  if (!on) return; const r = S.R[i], q = at[i], s = STEPS[q.n], p = Math.max(1, Math.min(z, Math.floor(vw/250))), y = Math.round(vh*.24); if (S.phase !== 'play') { text('Thirty seconds of practice', vw/2, y, 8*p, '#ffd93b'); return }
  if (!s) { text(gone ? 'You have got it!' : 'Good! Wait for the other one', vw/2, y, (gone ? 16 : 8)*p, '#5be04a', 'center', gone ? 2 : 1); return } const t = s.t(r), keys = (touch ? [s.k === 'F' ? 'Use' : '→'] : [Input.cap(i, s.k)]), kw = keys.reduce((a, k) => a + capW(k) + 3, 0), w = Type.width(t) + kw, x = Math.round(vw/2 - w*p/2), down = !s.up && (S.clock*1.6 | 0) % 2 ? p : 0; rect(x - 6*p, y - 9*p, (w + 12)*p, 21*p, '#0d0b14c0'); let X = x; for (const k of keys) { keycap(k, X, y - 6*p + down, p, COL[i]); X += (capW(k) + 5)*p } text(t, X, y, 8*p, '#fff', 'left');
  for (let k = 0; k < STEPS.length; k++) rect(Math.round(vw/2 + (k - STEPS.length/2)*9*p), y + 17*p, 7*p, 3*p, k < q.n ? '#5be04a' : k === q.n ? '#ffd93b' : '#0d0b1480');
}
return { start, tick, stop, label, get on() { return on }, STEPS, at: () => at };
})();
