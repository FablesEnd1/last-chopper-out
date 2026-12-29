/* The finale: when a match is won, the winning getaway is shown again in slow motion on the whole screen. Any key skips it. */
const Replay = (() => {
  const BEFORE = 2.3, AFTER = .55; let was = null, film = [], clip = null, title = '', at = 0, on = false, then = null, wait = 0;
  const still = b => { const p = b.getPosition(), a = b.getAngle(), q = { x: p.x, y: p.y }; return { getPosition: () => q, getAngle: () => a, getWorldPoint: v => ({ x: q.x + v.x*Math.cos(a) - v.y*Math.sin(a), y: q.y + v.x*Math.sin(a) + v.y*Math.cos(a) }) } };
  const shot = () => ({ time: S.clock, bits: bits.slice(-160).map(b => ({ ...b })), S: {
    R: S.R.map((r, i) => { const o = film.at(-1)?.S.R[i], a = r.leg.getPosition(), b = r.top.getPosition(); return { ...r, leg: still(r.leg), top: still(r.top), brain: null, was: null, now: [a.x, a.y, r.leg.getAngle(), b.x, b.y, r.top.getAngle()], old: o?.now } }),
    solids: S.solids.map(s => ({ ...s })), shots: S.shots.map(s => ({ ...s })), guns: S.guns.map(s => ({ ...s })), traps: S.traps.map(s => ({ ...s })), props: S.props.map(p => ({ ...p, b: null })), ride: { ...S.ride, crew: [...S.ride.crew] }, clock: S.clock, phase: 'play', t: 9 } });
  const record = () => { if (!S.mode || calm) return; if (S.phase === 'ready') film = []; else if (S.phase === 'play' || S.phase === 'over' && S.t < AFTER) { film.push(shot()); while (film.length && film[0].time < S.clock - BEFORE - AFTER - 4) film.shift() } };
  const keep = (i, w) => { if (S.mode && !calm && film.length > 60 && (!clip || w > clip.w)) clip = { w, i, map: S.map, film: film.slice(-200) } }; // the best fall of the match so far
  const start = f => { const c = clip; clip = null; first(!c || S.duel ? f : () => tumble(c, f)) };
  function tumble(c, f) { was = S.map; S.map = c.map; film = c.film; const end = film.at(-1).time; film = film.filter(k => k.time > end - 1.9); for (const k of film) for (const r of k.S.R) r.was = r.old; if (film.length < 20) return f(); at = film[0].time; on = true; then = f; wait = .3; who = c.i; title = 'Fall of the match'; cams[0].x = undefined; wipe = 1; document.body.classList.remove('on') }
  let who = -1; const first = f => { title = 'Replay'; who = S.winner; // the film runs from just before the winner climbed in
    const champ = S.winner, i = film.findIndex(k => k.S.R.some(r => S.duel ? r.i !== champ && r.dead > 0 : r.i === champ && r.aboard)); if (calm || i < 20) { film = []; return f() } const t0 = film[i].time; film = film.filter(k => k.time > t0 - BEFORE && k.time < t0 + AFTER); for (const k of film) for (const r of k.S.R) r.was = r.old; at = film[0].time; on = true; then = f; wait = .3; cams[0].x = undefined; wipe = 1; document.body.classList.remove('on');
  };
  const stop = () => { if (!on || wait > 0) return; on = false; if (was) { S.map = was; was = null } film = []; cams[0].x = undefined; document.body.classList.add('on'); then() };
  const show = dt => {
    wait -= dt; const end = film.at(-1).time, i = film.findIndex(k => k.time >= at), k = film[i < 0 ? film.length - 1 : i], p = film[Math.max(0, i - 1)]; mix = k.time > p.time ? clampN((at - p.time)/(k.time - p.time), 0, 1) : 1; wipe = Math.max(0, wipe - dt*1.7);
    const keep = {}; for (const n in k.S) keep[n] = S[n]; const real = bits.splice(0), said = words.splice(0), scr = shake; shake = 0; Object.assign(S, k.S); bits.push(...k.bits); try { draw(dt) } finally { Object.assign(S, keep); bits.length = 0; bits.push(...real); words.push(...said); shake = scr }
    at += dt*(end - at < .9 ? .32 : .6); if (at > end + .12) { wait = 0; stop() }
  };
  return { record, keep, get title() { return title }, get who() { return who }, forget() { clip = null }, start, stop, show, get on() { return on } };
})();
