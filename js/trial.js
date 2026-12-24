/* Time trial: alone against the clock, with the ghost of your fastest run beside you. */
const Trial = (() => {
  const GAP = 1/30, KEY = 'last-chopper-ghosts'; let run = [], fresh = false, was = 0, all = {};
  try { all = JSON.parse(localStorage.getItem(KEY)) || {} } catch {}
  if (typeof all !== 'object' || Array.isArray(all)) all = {}; for (const k in all) if (!all[k] || !(all[k].t > 0) || !Array.isArray(all[k].run) || all[k].run.some(v => !Number.isFinite(v))) delete all[k];
  // a run only counts on the very map it was set on: if the map is rebuilt, its old ghost goes
  const seals = {}, seal = name => seals[name] ??= (() => { const m = MAPS.find(m => m.name === name); let h = 7; for (const c of JSON.stringify(m ? [m.solids, m.ramps, m.winds, m.zips, m.goal] : 0)) h = (h*31 + c.charCodeAt(0)) | 0; return h })();
  const kept = name => { const q = all[name]; if (q && q.on !== seal(name)) delete all[name]; return all[name] };
  const best = name => kept(name)?.t || 0, N = 6;
  function tick() { // six numbers thirty times a second: where the legs and the body are, and how they are turned
    if (!S.trial) return; if (S.phase === 'ready') { run = []; fresh = false; was = best(S.map.name) } if (S.phase !== 'play') return; const r = S.R[0]; if (!r.leg || run.length/N > S.t/GAP) return;
    const a = r.leg.getPosition(), b = r.top.getPosition(); for (const v of [a.x, a.y, r.leg.getAngle(), b.x, b.y, r.top.getAngle()]) run.push(Math.round(v*200)/200);
  }
  function finish() { const t = Math.round(S.took*100)/100; if (!was || t < was) { fresh = true; all[S.map.name] = { t, on: seal(S.map.name), who: pick[0], run }; try { localStorage.setItem(KEY, JSON.stringify(all)) } catch {} } }
  function at(t) { const q = kept(S.map.name); if (!q || fresh) return null; const n = q.run.length/N, k = t/GAP, i = Math.min(n - 1, Math.floor(k)), j = Math.min(n - 1, i + 1), f = clampN(k - i, 0, 1); if (i < 0) return null; return [0, 1, 2, 3, 4, 5].map(c => { const a = q.run[i*N + c], b = q.run[j*N + c]; return Math.abs(b - a) > 2 ? b : a + (b - a)*f }) }
  const ghostX = () => at(S.phase === 'play' ? S.t : S.phase === 'ready' ? 0 : S.took)?.[0];
  function paint(z, ox, oy) {
    if (!S.trial || S.phase === 'over' || S.phase === 'done') return; const p = at(S.phase === 'play' ? S.t : 0); if (!p) return; const body = (x, y, a) => ({ getPosition: () => ({ x, y }), getAngle: () => a }), q = at(S.t + .03) || p, vx = (q[0] - p[0])/.03, vy = (q[1] - p[1])/.03, y = p[1] + Math.cos(p[2])*.42;
    const who = all[S.map.name].who, mine = pick[3]; pick[3] = Art.CAST[who] ? who : 0; g.save(); g.globalAlpha = .38; try { drawRacer({ i: 3, leg: body(p[0], p[1], p[2]), top: body(p[3], p[4], p[5]), x: p[0] - Math.sin(p[2])*.42, y, a: p[2], vx, vy, face: 1, dir: 0, ch: 0, touch: Math.hypot(vx, vy) < .6 ? .1 : 0, dead: 0, inv: 0, gun: null, aim: null, kickA: 0, swing: 0, ammo: 0, faint: .38 }, z, ox, oy) } finally { g.restore(); pick[3] = mine }
  }
  return { tick, finish, paint, best, ghostX, get fresh() { return fresh }, get was() { return was } };
})();
