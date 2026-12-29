/* The last roof: the end of The Big Score. The roofs come down behind you, a police helicopter hunts you with its light, and the chopper leaves on time, whoever is on it.
   On the ladder there is one seat. Who gets it is settled there, with the same three keys. */
const Finale = (() => {
const { S } = Sim, DT = Sim.DT, TIME = 66, rnd = (a, b) => a + Math.random()*(b - a), snd = (n, x, v = 1) => S.ev.push(['snd', n, x, v]);
/* Four roofs. For the picture each is one piece; to stand on they are cut into slices that fall one after another. */
const ROOFS = [[0, 0, 23, 12, 'red'], [25.4, .8, 21.6, 13, 'cream'], [53.4, -.2, 20.6, 12, 'red'], [76.4, .6, 32, 12.6, 'cream']], CUT = 4.6;
const REST = [[-3, 3.2, 3, 16, 'cream'], [12, 1.2, 1.7, 1.2, 'ac'], [16.5, 3, 4, .16, 'one', { one: 1 }], [31.5, 3.3, 3, 2.5, 'hut'], [38, 4.2, 4.4, .16, 'one', { one: 1 }], [47.5, .5, 1.65, .3, 'plankb', { crumble: .9 }], [49.5, .2, 1.65, .3, 'plankb', { crumble: .9 }], [51.5, 0, 1.5, .3, 'plankb', { crumble: .9 }], [57.6, 1.2, 1.7, 1.4, 'ac'], [60.7, 4, 7.6, 4.2, 'garden'], [82, 3.2, 4.2, .16, 'one', { one: 1 }], [105, 4, 3, 4, 'cream']];
const map = { name: 'The last roof', ride: 'chopper', theme: 'roofs', len: 102, goal: 94, start: 2.2, snap: 24, snapH: 7.6, look: [[.8, 4.9, 6], [39.2, 44.15, 87.2]], climbs: [[54, 60.7, 4, [[58.5, 1.2], [64, 4]]]], guns: [[18.5, 3, 'pistol'], [33, 3.3, 'uzi'], [40.2, 4.2, 'shotgun'], [64, 4, 'bat'], [84, 3.2, 'glove']], solids: [...ROOFS.flatMap(([x, h, w, d, k]) => { const n = Math.max(1, Math.round(w/CUT)); return [...Array(n).keys()].map(i => [x + w*i/n, h, w/n, d, k]) }), ...REST] };
act(map); const look = { ...map, solids: [...ROOFS, ...REST] }, back = map.back;
let front = 0, falling = [], cop = null, one = null, end = null, clock = 0, driver = null, ghost = null, done = 0, lastTick = 0, alt = 0, off = 0, blue = null, told = 0;
const run = () => Heist.run, team = () => S.R.slice(0, S.humans), live = r => !(r.dead > 0) && !r.aboard;

function begin() {
  levels.set(map, Art.level(look)); map.back = back; front = -4; falling = []; one = end = ghost = null; clock = TIME; done = alt = off = 0; told = 0; lastTick = 99; cop = { x: 20, y: -11, sx: 8, sy: 0, on: 0, lock: 0, wait: 6, seen: 0, who: null };
  const q = run().gang.filter(q => q.left >= 3).sort((a, b) => b.left - a.left)[0]; driver = q ? q.c : null; if (driver !== null) setTimeout(() => S.big && !one && Heist.say(-2, 'You left me behind three times!', 3.4), 2600);
  const spots = [[13, 1.2], [18.5, 3], [33, 3.3], [40.2, 4.2], [58.5, 1.2], [64, 4], [84, 3.2]]; for (const [x, h] of spots) for (const e of [-.3, .3]) Heist.money.push({ x: x + e, y: -h, vx: 0, vy: 0, v: 250, t: 999, safe: 0, by: -1, rest: 1 });
}
function crumble() { // the edge of what is still standing moves on; whole slices go, and take their share of the picture with them
  if (S.phase !== 'play') return; const last = Math.min(...team().map(r => r.aboard ? 99 : r.x)); if (S.t > 3 && front < 84) front += DT*Math.max(1.2, Math.min(driver !== null ? 2.9 : 2.6, (last - front - (driver !== null ? 5.5 : 7))*.55)); // always just behind whoever is last
  for (const s of [...Sim.solids]) if (!s.soft && !s.gone && s.kind !== 'edge' && s.x + s.w < front + .4 && s.x < 86) { Sim.drop(s); cutOut(s) }
  if (map.back[0] && map.back[0][0] < front + 3 && map.back.length > 1) map.back = map.back.filter(q => q[0] >= front + 3);
  for (const f of falling) { f.vy += 13*DT; f.y += f.vy*DT; f.a += f.spin*DT } falling = falling.filter(f => f.y < 26);
}
function cutOut(s) { // lift this slice out of the painted map
  const pic = levels.get(map), top = Math.round((Art.Y0 + 3.4)*T - 0) - Math.round(-s.y*T), big = s.h > 5, y0 = big ? Math.max(0, Math.round((Art.Y0 + s.y)*T) - 66) : Math.round((Art.Y0 + s.y)*T), x0 = Math.round((s.x - Art.X0)*T), w = Math.round(s.w*T) + (big ? 0 : 2), h = big ? pic.height - y0 : Math.round(s.h*T) + 2; if (w < 1 || h < 1) return; const v = document.createElement('canvas'); v.width = w; v.height = h; v.getContext('2d').drawImage(pic, x0, y0, w, h, 0, 0, w, h); pic.getContext('2d').clearRect(x0, y0, w, h);
  falling.push({ v, x: s.x + s.w/2, y: y0/T - Art.Y0 + h/T/2, vy: .5, a: 0, spin: rnd(-.25, .25) }); S.ev.push(['quake', s.x + s.w/2, s.y, s.w]); snd('knock', s.x, 1); if (big) snd('boom', s.x, .55);
}
/* The police helicopter: its light follows somebody, turns red and stops, and half a second later it shoots at that spot. */
function police() {
  if (S.phase !== 'play' || one) { cop.x += (cop.x > map.goal - 20 ? 9 : 6)*DT; cop.y -= 1.2*DT; cop.on = 0; return } const c = cop; c.wait -= DT; const t = team().filter(live).sort((a, b) => (b.bag || 0) - (a.bag || 0))[0]; if (!t) return;
  c.x += (t.x + 5 + Math.sin(S.clock*.6)*3 - c.x)*DT*.9; c.y += (Math.min(-9.5, t.y - 8.5) - c.y)*DT; if (c.wait > 0) { c.on = Math.max(0, c.on - DT*3); c.sx += (t.x - c.sx)*DT*2; return } c.on = Math.min(1, c.on + DT*3); if (!told) { told = 1; Heist.say(-3, 'Put the bag down!', 2.4) }
  if (c.lock > 0) { if ((c.lock -= DT) <= 0) { c.wait = rnd(2.6, 4.2); c.seen = 0; snd('shotgun', c.sx, .9); S.ev.push(['shotAt', c.x, c.y, c.sx, c.sy]); for (const r of S.R) if (live(r) && Math.abs(r.x - c.sx) < 1.15 && r.y > c.sy - 2 && r.y - 1.9 < c.sy + .4) { Sim.hurt(r, -1, 24, (r.x < c.sx ? -1 : 1)*6.5, -5, 'police'); if (r.i < S.humans) Heist.moment(8, r, 'robbed', -1) } } return }
  const far = t.x + t.vx*.12 - c.sx; c.sx += Math.max(-6.4, Math.min(6.4, far*5))*DT; c.sy = Sim.ground(c.sx, Math.min(t.y, 0) - 2.2); if (c.sy > 3) c.sy = t.y; if (Math.abs(t.x - c.sx) < 1) c.seen += DT; else c.seen = Math.max(0, c.seen - DT*2); if (c.seen > .85) { c.lock = .62; c.seen = 0; snd('alarm', c.sx, .5) }
}
function tick() {
  crumble(); police(); if (S.phase === 'ready') return; if (end) return ending(); if (one) return fight();
  clock -= DT; const n = Math.ceil(clock); if (n !== lastTick) { lastTick = n; if (n <= 10 && n > 0) snd('tick', -1, 1) }
  const up = team().filter(r => r.aboard), near = team().some(r => live(r) && r.x > map.goal - 12);
  if (clock <= 0 || up.length && clock < TIME && ghost?.wait && (ghost.wait -= DT) <= 0) { if (up.length) return alone(up[0]); finish('left'); S.ride.left = 1; S.ride.lt = 0 }
}
/* Who is on the ladder. The first of you to grab it throws any other crook off, or has to settle it with them. */
function ride() {
  const d = S.ride; if (S.phase === 'play' && !one && !end) for (const r of S.R) if (live(r) && Math.abs(r.x - map.goal) < .75 && r.y < -.95 && r.y - 1.8 < -.25) {
    const me = r.i < S.humans, on = S.R.filter(q => q.aboard); if (!me && on.length) continue; Sim.board(r); r.side0 = on.length ? 1 : -1; if (d.crew.length === 1) S.winner = r.i; if (!me) { Heist.say(r, 'My seat!', 1.6); continue }
    if (S.humans < 2) { const rival = on.find(q => q.i >= S.humans) || challenger(); if (rival === null) { r.side0 = 0; Heist.say(-1, 'Hold on tight!', 2); finish('solo') } else square(r, rival) }
    else { for (const q of on) if (q.i >= S.humans) { fling(q, r); Heist.say(-1, 'Not you!', 1.5) } const p = S.R[1 - r.i]; if (p.aboard) square(r, p); else { ghost = { wait: Math.min(14, Math.max(6, clock)) }; Heist.say(-1, 'Where is the other one?', 2.2) } } }
  if (one || end && end.up) { d.left = 1; alt = Math.min(one && !end ? 3.4 + Math.sin(S.clock*1.3)*.25 : 40, alt + DT*(end ? 2.6 : 1.5)); off += end ? DT*3.4 : 0; d.oy = alt; d.ox = off }
  for (const r of S.R) if (r.aboard) { Sim.seat(r); hang(r) }
}
function fling(r, by) { r.aboard = 0; const c = S.ride.crew; c.splice(c.indexOf(r.i), 1); r.rig.setTransform({ x: map.goal + S.ride.ox - 1.2*(by?.side0 || 1), y: r.y }, 0); r.rig.setLinearVelocity({ x: -5, y: -4 }); r.trip = 1.5; r.lock = .5; r.sat = 0; snd('bonk', -1, 1) }
function challenger() { // the one with the best reason. Somebody you never robbed, in all those races, lets you go
  const l = S.R.filter(r => r.i >= S.humans), clean = l.find(r => { const q = Heist.who(r); return q.met >= 3 && !q.robbed && !q.hits }); if (clean) { ghost = { friend: run().cast[clean.i] }; return null }
  const r = l.sort((a, b) => Heist.who(b).robbed - Heist.who(a).robbed)[0]; if (!r) return null; Sim.place(r, map.goal + 2.6, -1.2); Sim.board(r); return r
}
function alone(r) { finish(r.i === run().by && !Heist.loose ? 'ditched' : 'empty', r.i) }
/* ---------- one seat ---------- */
const WIND = .5, LONG = 1, SECONDS = 10;
function square(a, b) { a.side0 = -1; b.side0 = 1; if (b.i < a.i) { a.side0 = 1; b.side0 = -1 } one = { t: SECONDS, a, b, open: 1.1 }; for (const r of [a, b]) r.L = { st: 'hold', t: 0, slips: 0, lean: 0, wait: rnd(.7, 1.5), rest: 0, bot: r.i >= S.humans || S.demo }; S.R.forEach(r => { r.mad = r.inv = 0 }); Heist.says.length = 0; snd('heli', -1, .8); Loot.reset(run().bag) }
function mind(r, q) { // how a computer crook fights for its seat
  const L = r.L, M = q.L; L.wait -= DT; const o = { F: 0, d: 0 }; if (M.st === 'wind') { if (L.eye !== M.n) { L.eye = M.n; L.dodge = Math.random() < (r.i < S.humans ? .6 : .5) ? rnd(.12, .3) : 9 } if ((L.dodge -= DT) < 0) { o.d = 1; return o } } if (L.st === 'lean' && L.lean < .35) o.d = 1; else if (L.wait < 0 && L.st === 'hold' && (M.st !== 'wind' || Math.random() < .004)) { o.F = 1; L.wait = rnd(1, 2.2) } return o }
function fight() {
  const o = one; if ((o.open -= DT) > 0) return; o.t -= DT; const n = Math.ceil(o.t); if (n !== o.n) { o.n = n; if (n > 0 && n < 6) snd('tick', -1, 1) }
  const who = [o.a, o.b], move = (r, q) => { const L = r.L, K = Sim.keys, bot = L.bot ? mind(r, q) : null, F = bot ? bot.F : K[r.i + 'F'], d = bot ? bot.d : (K[r.i + 'L'] || K[r.i + 'R'] ? 1 : 0), tap = F && !L.was; L.was = F; L.t += DT; L.rest -= DT;
    if (L.st === 'hold') { L.lean = Math.max(0, L.lean - DT*5); if (tap) { L.st = 'wind'; L.t = 0; L.n = (L.n || 0) + 1; snd('swish', -1, .5) } else if (d && L.rest <= 0) { L.st = 'lean'; L.t = 0 } }
    else if (L.st === 'lean') { L.lean = Math.min(1, L.t/.16); L.hold = Math.min(1, L.t/LONG); if (L.t > 2.8) return finish('hero', q.i, r); if (!d) { if (L.t >= LONG) { if (L.bot) { L.st = 'hold' } else return finish('hero', q.i, r) } L.st = 'hold'; L.rest = .35; L.hold = 0 } }
    else if (L.st === 'slip' && L.t > 1.05) { L.st = 'hold'; L.rest = .1 } };
  for (const [r, q] of [who, [...who].reverse()]) { move(r, q); if (end) return }
  for (const [r, q] of [who, [...who].reverse()]) { const L = r.L, M = q.L; if (L.st !== 'wind' || L.t < WIND) continue; r.boot = 1;
    if (M.st === 'wind' && WIND - M.t < .2) { snd('bonk', -1, 1); return finish('fallen') } if (M.st === 'lean' && M.lean > .5) { L.st = 'slip'; L.t = 0; L.slips++; snd('swish', -1, 1); S.ev.push(['word', r.x, r.y - 2.6, L.slips > 2 ? 'Oh no' : 'Missed!', undefined]); if (L.slips > 2) return finish('kick', q.i, r); continue } snd('bonk', -1, 1); snd('hit2', -1, .8); return finish('kick', r.i, q) }
  if (o.t <= 0) finish('shared');
}
function hang(r) { // each on a side of the ladder, facing the other
  if (!one && !end || !r.side0 && !r.L) return; const L = r.L, s = r.side0 || 0, up = Math.min(1, (S.clock - r.since)/.6); if (up < 1 && !L) return; let a = Math.sin(S.clock*2.2 + r.i)*.05, x = s*.46, y = 1.15, b = 0; if (L) { if (L.st === 'lean') { a = s*L.lean*(.75 + (L.hold || 0)*.35); x += s*L.lean*.22 } else if (L.st === 'wind') { a = s*.35*Math.min(1, L.t/WIND); b = -.5*Math.min(1, L.t/WIND) } else if (L.st === 'slip') { a = Math.sin(L.t*13)*.4*(1 - L.t); y -= .35; b = L.t < .22 ? 1 : 0 } y -= L.slips*.32; if (r.boot > 0) { r.boot -= DT*3.4; b = 1; a = -s*.25 } } r.kick0 = b; r.face = s ? -s : 1;
  r.rig.setTransform({ x: map.goal + S.ride.ox + x, y: -y - S.ride.oy }, a); r.rig.setLinearVelocity({ x: 0, y: 0 }); Sim.sync(r) }
function finish(how, hero = 0, out = null) { // the end, whichever it is
  if (end) return; const R = run(); R.ending = how; R.hero = hero; end = { how, t: 0, up: how !== 'left', out }; clock = Math.max(0, clock);
  const solo = S.humans < 2; if (one) { const go = r => { const v = { x: r.side0*(how === 'hero' ? 4.4 : 7), y: how === 'hero' ? -4 : -2.4 }; r.aboard = 0; r.rig.setTransform({ x: r.x, y: r.y }, 0); r.rig.setFixedRotation(false); r.rig.setLinearVelocity(v); r.rig.setAngularVelocity(r.side0*(how === 'hero' ? 1 : 6)); r.dead = 9; r.L = null; r.kick0 = 0 };
    if (how === 'fallen') { go(one.a); go(one.b); R.bag0 = R.bag; R.bag = 0 } else if (out) { go(out); if (solo) { if (out.i === 0) { R.ending = how === 'hero' ? 'gaveup' : 'pulled'; R.bag0 = R.bag; R.bag = 0 } else { R.ending = 'solo'; R.rival = R.cast[out.i] } } } else if (how === 'shared') { if (solo) { R.ending = 'split'; R.rival = R.cast[(one.a.i ? one.a : one.b).i]; R.bag = Heist.tidy(R.bag/2) } else { R.bag0 = R.bag; R.bag = Heist.tidy(R.bag*.1); Heist.spill(map.goal + S.ride.ox, -S.ride.oy - .5, R.bag0*.9, 9, 0) } } }
  if (R.ending === 'empty' || R.ending === 'left') { R.bag0 = R.bag; R.bag = 0 } if (ghost?.friend !== undefined) { R.ending = 'friend'; R.rival = ghost.friend } snd(R.bag > 0 ? 'match' : 'warp', -1, 1); for (const r of S.R) if (r.aboard) r.L = r.L && null; Heist.moment(50, out || S.R[hero] || S.R[0], 'end', -1);
}
function ending() { end.t += DT; if (end.t > 1.1) for (let i = 0; i < S.humans; i++) if (Sim.keys[i + 'F'] && end.t > 3.4) end.t = 9; if (end.t > 5 && S.phase === 'play') { S.phase = 'done'; Heist.over() } }
const SAID = { kick: r => [`${nameOf(r.hero)} takes the seat!`, `Kicked off with ${Heist.cash(r.bag)} on board`, '#f0483e'], hero: r => [`${nameOf(1 - r.hero)} lets go!`, `So that ${nameOf(r.hero)} gets away`, '#ffd93b'], fallen: () => ['Both of you fall!', 'And the pigeons get the bag', '#5d4a66'], shared: () => ['Nobody lets go!', 'So the bag has to', '#5be04a'], solo: r => ['You got away!', `${Heist.cash(r.bag)}, and nobody else on the ladder`, '#5be04a'], friend: r => ['You got away!', `${Art.CAST[r.rival].n} holds the ladder. You never robbed them`, '#5be04a'], split: r => ['Half each!', `You share the seat with ${Art.CAST[r.rival].n}`, '#ffd93b'], pulled: () => ['Kicked off!', 'Your bag leaves without you', '#f0483e'], gaveup: () => ['You let go!', 'Why did you let go?', '#5d4a66'], ditched: r => [`${nameOf(r.hero)} got away!`, `${nameOf(1 - r.hero)} is still on the roof`, '#ff9a3c'], empty: r => [`${nameOf(r.hero)} got away!`, 'Without the bag', '#5d4a66'], left: () => ['It left without you!', 'The bag goes back to the bank', '#f0483e'] };

/* ---------- drawing ---------- */
function paint(z, ox, oy, vis, vw, vh) {
  for (const f of falling) if (vis(f.x - 4, 8)) { g.save(); g.translate(Math.round(f.x*T*z - ox), Math.round(f.y*T*z - oy)); g.rotate(f.a); g.drawImage(f.v, -f.v.width/2*z, -f.v.height/2*z, f.v.width*z, f.v.height*z); g.restore() }
  if (driver !== null && front < 84 && S.phase !== 'ready' && vis(front - 6, 8)) { const gy = Math.min(1, Sim.ground(front + 1.4, -6)), s = Math.round(Math.sin(S.clock*40)*z*.5), X = Math.round((front - 3.6)*T*z - ox), Y = Math.round((end?.gy ?? (end || {}, dozerY += ((gy > .9 ? dozerY : gy) - dozerY)*.12))*T*z - oy) + s; img(DOZER, X, Y - 56*z, z); g.drawImage(people[Math.max(0, driver)].yell[0], X + 24*z, Y - 54*z, 16*z, 18*z) }
  const c = cop; if (c && (c.on > 0 || !end)) { const X = Math.round(c.x*T*z - ox), Y = Math.round(c.y*T*z - oy + Math.sin(S.clock*2)*3*z); if (c.on > 0) { const sx = c.sx*T*z - ox, sy = c.sy*T*z - oy, red = c.lock > 0, blink = red && (S.clock*14 | 0) % 2; g.globalAlpha = c.on*(red ? .34 : .2); g.fillStyle = red ? '#ff5a4a' : '#fff6c8'; g.beginPath(); g.moveTo(X - 4*z, Y + 40*z); g.lineTo(X + 4*z, Y + 40*z); g.lineTo(sx + 24*z, sy); g.lineTo(sx - 24*z, sy); g.fill(); g.globalAlpha = c.on*(red ? .8 : .45); for (let j = -2; j < 3; j++) { const w = [14, 21, 24, 21, 14][j + 2]; rect(Math.round(sx - w*z), Math.round(sy + j*z), 2*w*z, z, blink ? '#fff' : red ? '#ff5a4a' : '#fff6c8') } g.globalAlpha = 1 }
    if (X > -130*z && X < vw + 130*z) { blue ||= policeHeli(); img(blue, X - 50*z, Y, z); const a = 26 + 24*Math.abs(Math.cos(S.clock*31)); g.globalAlpha = 1; rect(Math.round(X + 4*z - a*z), Y - z, Math.round(a*2*z), 2*z, Art.O); const f = (S.clock*5 | 0) % 2; rect(X - 6*z, Y + 34*z, 5*z, 3*z, f ? '#ff4a3a' : '#5a1a18'); rect(X + 1*z, Y + 34*z, 5*z, 3*z, f ? '#1a2a5a' : '#4b8dff') } }
  if (one && !end || end && run().bag > 0 && end.how !== 'left') { const im = Loot.sackOf(run().bag), X = Math.round((map.goal + S.ride.ox)*T*z - ox), Y = Math.round((-.1 - S.ride.oy)*T*z - oy); rect(X - z, Y - 12*z, 2*z, 12*z, '#e8d9b0'); img(im, X - Math.round(im.width/2)*z, Y, z) }
}
let dozerY = 0;
const pix = (w, h, f) => { const v = document.createElement('canvas'); v.width = w; v.height = h; const x = v.getContext('2d'); f((a, b, c, d, k) => { x.fillStyle = k; x.fillRect(a, b, c, d) }, x); return v }, rim = v => pix(v.width + 2, v.height + 2, (b, x) => { for (const [a, c] of [[0, 1], [2, 1], [1, 0], [1, 2]]) x.drawImage(v, a, c); x.globalCompositeOperation = 'source-in'; x.fillStyle = Art.O; x.fillRect(0, 0, v.width + 2, v.height + 2); x.globalCompositeOperation = 'source-over'; x.drawImage(v, 1, 1) });
const DOZER = rim(pix(82, 56, b => { // a big yellow machine with a blade in front
  b(18, 0, 28, 3, '#f2c230'); b(18, 0, 28, 1, '#ffe27a'); b(20, 3, 3, 22, '#c8961c'); b(42, 3, 3, 22, '#c8961c'); b(23, 3, 19, 20, '#7fb6d8'); b(23, 3, 19, 3, '#b8def0'); b(4, 24, 58, 14, '#f2c230'); b(4, 24, 58, 2, '#ffe27a'); b(4, 35, 58, 3, '#c8961c'); b(48, 17, 13, 8, '#f2c230'); b(48, 17, 13, 1, '#ffe27a'); b(54, 6, 4, 12, '#5a5f70'); b(54, 6, 4, 2, '#8a90a4'); for (let i = 0; i < 5; i++) b(8 + i*8, 28, 5, 4, i % 2 ? '#33303a' : '#ffe27a');
  b(2, 40, 58, 15, '#33303a'); b(0, 43, 62, 9, '#33303a'); for (let i = 0; i < 6; i++) { b(4 + i*9.6 | 0, 43, 8, 8, '#5a5f70'); b(6 + i*9.6 | 0, 45, 4, 4, '#8a90a4') } b(60, 38, 10, 4, '#8a90a4'); b(68, 22, 5, 33, '#aeb6c4'); b(68, 22, 2, 33, '#dfe5ec'); b(72, 50, 8, 5, '#aeb6c4'); b(72, 22, 5, 3, '#aeb6c4') }));
const policeHeli = () => rim(pix(100, 40, b => { b(48, 0, 3, 5, '#33405c'); b(30, 5, 38, 22, '#2f5cb0'); b(26, 9, 48, 15, '#2f5cb0'); b(30, 5, 38, 2, '#6f9ae8'); b(26, 22, 46, 3, '#1f3d7a'); b(56, 8, 14, 11, '#bfe6f8'); b(56, 8, 14, 2, '#f0fbff'); b(69, 11, 6, 8, '#bfe6f8'); b(26, 15, 30, 4, '#fff'); b(0, 10, 28, 6, '#2f5cb0'); b(0, 10, 28, 1, '#6f9ae8'); b(0, 2, 5, 14, '#fff'); b(1, 0, 4, 3, '#2f5cb0'); b(34, 27, 3, 5, '#33405c'); b(60, 27, 3, 5, '#33405c'); b(26, 32, 46, 2, '#33405c'); b(72, 30, 3, 2, '#33405c'); b(43, 27, 10, 6, '#ffe9a0'); b(43, 32, 10, 1, '#c8961c');}));
function over(z, ox, oy, vw, vh, i) { // the clock, and at the end the two of you and what each key does
  for (const q of Heist.says) { if (q.i === -2) Loot.bubble(q.s, Math.max(20*z, (front - 1.6)*T*z - ox), (dozerY - 4.2)*T*z - oy, Math.max(1, z - 1), vw); if (q.i === -3) Loot.bubble(q.s, cop.x*T*z - ox, Math.max(34*z, cop.y*T*z - oy + 44*z), Math.max(1, z - 1), vw) }
  if (S.phase === 'play' && !one && !end) { if (clock < 10) text(String(Math.ceil(clock)), vw/2, vh*.2, 24*z, '#ff6a55', 'center', 2); const me = S.R[i]; if (me?.aboard && S.humans > 1) text('Waiting for the other one', vw/2, vh*.3, 8*z, '#ffd93b') }
  if (one && !end) { const Z = Math.max(1, Math.floor(Math.min(z, vw/330))); text(one.open > 0 ? 'One seat!' : String(Math.max(0, Math.ceil(one.t))), vw/2, 40*Z, 24*Z, one.t < 4 ? '#ff6a55' : '#fff', 'center', 2); text('Too heavy for two', vw/2, 66*Z, 8*Z, '#ffd93b');
    for (const r of [one.a, one.b]) { const left = r.side0 < 0, x = left ? 8*Z : vw - 104*Z, L = r.L, y = vh - 70*Z; text(nameOf(r.i), left ? x : vw - 8*Z, y - 12*Z, 8*Z, COL[r.i], left ? 'left' : 'right'); for (let k = 0; k < 3; k++) rect((left ? x + k*11*Z : vw - (18 + k*11)*Z), y - 3*Z, 9*Z, 4*Z, k < 3 - L.slips ? '#5be04a' : '#3a3844');
      if (L.hold > .15 && L.st === 'lean') { const w = 40*Z, hx = Math.round(r.x*T*z - ox - w/2), hy = Math.round(r.headY*T*z - oy - 16*z); rect(hx - Z, hy - Z, w + 2*Z, 6*Z, Art.O); rect(hx, hy, Math.round(w*L.hold), 4*Z, L.hold >= 1 ? '#ff6a55' : '#ffd93b'); if (L.hold >= 1) text('Let go and you fall', hx + w/2, hy - 8*Z, 8*Z, '#ff6a55') } if (L.st === 'wind' && (S.clock*16 | 0) % 2) text('!', r.x*T*z - ox, r.headY*T*z - oy - 14*z, 16*Z, '#ff6a55', 'center', 2);
      if (r.i >= S.humans || S.demo) continue; const rows = [[[Input.cap(r.i, 'F')], 'Kick'], [[Input.cap(r.i, 'L'), Input.cap(r.i, 'R')], 'Dodge it'], [null, 'Hold long and let go: jump off']]; rows.forEach(([ks, t], n) => { let X = x; const Y = y + (6 + n*17)*Z; if (!ks) { const w = Type.width(t)*Z; text(t, left ? x : vw - 8*Z - w, Y + 6*Z, 8*Z, '#ffe6bf', 'left'); return } for (const k of ks) X += keycap(k, X, Y, Z, COL[r.i])*Z + 3*Z; text(t, X + 2*Z, Y + 6*Z, 8*Z, '#fff', 'left') }) } }
  if (end) words.length = 0; if (end && end.t > .5) { const f = SAID[run().ending]; if (f) { const [a, b, k] = f(run()); banner(a, b, k, z, vw, vh*.22, end.t - .5) } }
}
return { map, begin, tick, ride, paint, over, busy: () => !!one || !!end, verdict: ['', '', '#fff'], get cam() { if (!one && !(end && end.up)) return null; const k = end?.out && end.t < 1.3 ? end.out : null; return k && end.how !== 'fallen' ? [(k.x + map.goal + S.ride.ox)/2, Math.max(-S.ride.oy - 2.4, Math.min(k.y - 1, -1))] : [map.goal + S.ride.ox - (end ? 0 : 0), -S.ride.oy - 2.4] }, get clock() { return clock }, get front() { return front }, get one() { return one }, get end() { return end }, get driver() { return driver }, set driver(v) { driver = v }, get cop() { return cop } };
})();
