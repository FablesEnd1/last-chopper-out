/* Rules, physics and maps. Units are metres, y points down and the street is y = 0. Needs planck. */
const Sim = (() => {
const pl = planck, V = pl.Vec2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a = 1, b = 0) => b + Math.random()*(a - b), DT = 1/120, G = 21;
/* How a jump works. A held key tips the whole body over, slowly at first (`w0`, radians a second) and then faster (`w1`), as far as `max`.
   Letting go leaps the way the body points at that moment, always at speed `v`. In the air the keys do nothing, and gravity is lighter (`g`).
   A landing tips you further forward, and you take a moment to straighten up; leap before that and you dash off low. */
const JUMP = { full: .53, w0: .5, w1: 5.2, max: 1, v: 9.7, g: .624 };
const GUNS = {
  pistol: { name: 'Pistol', ammo: 6, wait: .28, dmg: 34, speed: 30, kick: 1.2, snd: 'pop' }, uzi: { name: 'Uzi', ammo: 22, wait: .075, dmg: 10, speed: 30, kick: .5, auto: 1, spread: .09, snd: 'pop' },
  shotgun: { name: 'Shotgun', ammo: 3, wait: .7, dmg: 17, speed: 27, kick: 5, pellets: 6, spread: .2, life: .22, snd: 'shotgun' }, sniper: { name: 'Sniper', ammo: 2, wait: .9, dmg: 100, speed: 60, kick: 3.5, snd: 'shotgun' },
  rocket: { name: 'Rocket launcher', ammo: 2, wait: .9, dmg: 0, speed: 15, kick: 3, boom: 1, snd: 'launch' },
  blower: { name: 'Leaf blower', ammo: 26, wait: .075, auto: 1 },
  freeze: { name: 'Freeze ray', ammo: 3, wait: .6, dmg: 5, speed: 20, kick: 1, snd: 'zap' }, swap: { name: 'Swap ray', ammo: 2, wait: .8, dmg: 0, speed: 22, kick: 1, life: 1, snd: 'zap' }, bat: { name: 'Bat', ammo: 5, wait: .42 }, glove: { name: 'Boxing glove', ammo: 4, wait: .5, dmg: 14, speed: 17, kick: 1.5, life: .2, snd: 'swish' }, hook: { name: 'Grapple hook', ammo: 4, wait: .6, dmg: 0, speed: 27, kick: 0, life: .34, snd: 'swish' }, banana: { name: 'Banana skins', ammo: 3, wait: .35 }, medkit: { name: 'First aid', ammo: 1, wait: .2 }, bomb: { name: 'Bomb', ammo: 2, wait: .5 }, shield: { name: 'Shield', ammo: 1, wait: .2 }, jetpack: { name: 'Jetpack', ammo: 1, wait: 0, auto: 1 }
};
const S = { phase: 'menu', t: 0, clock: 0, map: MAPS[0], n: 0, R: [], shots: [], guns: [], bits: [], score: [0, 0, 0, 0], tot: [], order: null, ride: { on: 0, t: 0 }, winner: -1, humans: 2, skill: 1, ev: [], need: 3, stats: { deaths: 0, falls: 0 } }, keys = {};
/* Duels: the same weapon for both, no health, only knocks. Fall off and the other one scores. */
const DUEL = ['pistol', 'shotgun', 'glove', 'bat', 'rocket', 'bomb', 'freeze', 'sniper', 'blower'];
/* Optional twists: one per round when they are switched on in the menu. */
const TWISTS = { low: 'Low gravity', heads: 'Big heads', ice: 'Slippery shoes', rockets: 'Rockets for all', brawl: 'Bat brawl', fast: 'Fast forward', peel: 'Banana rain', bombs: 'Bombs away', chairs: 'Musical chairs' };
const HEAD = { r: .21, y: -.5, top: .71 }, BIG = { r: .33, y: -.68, top: 1.01 };
let world, solids; const ev = (...a) => { if (S.ev.length < 300 || a[0] === 'done' || a[0] === 'round') S.ev.push(a) }, snd = (n, x, v = 1) => ev('snd', n, x, v);

/* ---------- things that move, break or give way ---------- */
function spot(s, t) { // where a moving thing is t seconds into the round
  const [k, a, b, c] = s.move; if (k === 'wheel') { const q = (t/b + c)*Math.PI*2; return [s.x0 - Math.cos(q)*a, s.y0 - Math.sin(q)*a] } if (k === 'swing') { const q = Math.sin(t/c*Math.PI*2)*b; return [s.x0 + Math.sin(q)*a, s.y0 + Math.cos(q)*a] }
  const u = .5 - .5*Math.cos((t + c)/b*Math.PI*2); return [s.x0 + k*u, s.y0 - a*u] }
const drop = s => { if (s.gone) return; s.gone = 1; world.destroyBody(s.b); solids.splice(solids.indexOf(s), 1) };
function shatter(s) { if (s.gone) return; drop(s); ev('smash', s.x, s.y, s.kind, [s.w, s.h]); if (s.kind === 'barrel' || s.kind === 'tankc') boom(s.x + s.w/2, s.y + s.h/2, s.by ?? -1); else snd(s.glass ? 'glass' : 'knock', s.x, 1) }
function machines() {
  for (const s of [...solids]) {
    if (s.move) { const [nx, ny] = spot(s, S.clock0 + DT); s.wx = s.x; s.wy = s.y; s.vx = (nx - s.x)/DT; s.vy = (ny - s.y)/DT; s.b.setLinearVelocity(V(s.vx, s.vy)); s.x = nx; s.y = ny }
    if (s.crumble && s.step > 0 && (s.step -= DT) <= 0) { drop(s); ev('smash', s.x, s.y, s.kind, [s.w, s.h]); snd('glass', s.x, .6); S.back.push({ t: 2.2, d: [s.x0, -s.y0, s.w, s.h, s.kind, { crumble: s.crumble }] }) }
  }
  for (const b of S.back) if ((b.t -= DT) <= 0 && !S.R.some(r => !(r.dead > 0) && !r.aboard && r.x > b.d[0] - .35 && r.x < b.d[0] + b.d[2] + .35 && r.y > -b.d[1] + .04 && r.y - 1.75 < b.d[3] - b.d[1])) { wall(b.d); b.done = 1; ev('puff', b.d[0] + b.d[2]/2, -b.d[1]) } S.back = S.back.filter(b => !b.done);
}
const gust = w => (S.clock0 % w[6]) < w[7]; // is this wind blowing now?
/* Ziplines: grab one in the air, slide down it, hold a key and let go to leap off. */
function grab(r) {
  for (const [x1, h1, x2, h2] of S.map.zips || []) { const y = r.headY - .12, k = (r.x - x1)/(x2 - x1); if (k < 0 || k > .93) continue; const ly = -(h1 + (h2 - h1)*k); if (Math.abs(y - ly) < .3 && r.vy > -3.5 && !S.R.some(q => q !== r && q.zip && q.zip.x1 === x1 && Math.abs(q.x - r.x) < .7)) { r.zip = { x1, y1: -h1, x2, y2: -h2, k, v: Math.max(2.5, r.vx) }; r.dir = 0; r.ch = 0; r.face = 1; snd('zip', r.x, .8); return } } }
const spine = r => { const a = r.leg.getWorldPoint(V(0, .25)), b = r.top.getWorldPoint(V(0, -.45)); return [a.x, a.y, b.x, b.y] };
function crossed(a, b) { // one body lying right across the other
  if (Math.abs(a.x - b.x) > 2.2 || Math.abs(a.y - b.y) > 2.2) return false; const [p, q, u, v] = spine(a), [x, y, m, n] = spine(b), side = (i, j, k, l, e, f) => (k - i)*(f - j) - (l - j)*(e - i);
  return side(p, q, u, v, x, y)*side(p, q, u, v, m, n) < 0 && side(x, y, m, n, p, q)*side(x, y, m, n, u, v) < 0 }
function apart() { // two racers who are truly jammed inside each other for a moment slide apart; a normal landing or shove never gets this far
  for (const a of S.R) for (const b of S.R) if (a.i < b.i) { const k = a.i*4 + b.i, off = a.dead > 0 || b.dead > 0 || a.aboard || b.aboard || a.ghost || b.ghost || a.zip && b.zip, dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y), was = a.sunk === b, over = !off && crossed(a, b);
    if (off || !over && !(dx < (was ? .56 : .3) && dy < (was ? 1.7 : .9))) { S.jam[k] = 0; if (was) a.sunk = b.sunk = null; continue } S.jam[k] = (S.jam[k] || 0) + DT; if (S.jam[k] < (over ? .15 : .33)) continue;
    a.sunk = b; b.sunk = a; const d = (a.leg.getPosition().x + a.top.getPosition().x - b.leg.getPosition().x - b.top.getPosition().x || 1) > 0 ? 1 : -1, up = S.jam[k] > .9 && (a.y < b.y ? a : b); for (const [q, e] of [[a, d], [b, -d]]) if (!q.zip) for (const o of [q.leg, q.top]) { const v = o.getLinearVelocity(); o.setLinearVelocity(V(v.x*e < 3 ? v.x + e*50*DT : v.x, up === q ? Math.min(v.y, -3) : v.y)) } } }
function slide(r) { const z = r.zip, L = Math.hypot(z.x2 - z.x1, z.y2 - z.y1); z.v = Math.min(11, z.v + 7*DT); for (const q of S.R) if (q !== r && q.zip && q.zip.x1 === z.x1 && q.zip.k > z.k && (q.zip.k - z.k)*L < .72) { q.zip.v = Math.max(q.zip.v, z.v*.95); z.v = Math.min(z.v, q.zip.v*.9) } /* riders on one line queue up, and the one behind shoves */ z.k += z.v*DT/L; const x = z.x1 + (z.x2 - z.x1)*z.k, y = z.y1 + (z.y2 - z.y1)*z.k, a = -.16 - z.v*.03, vx = z.v*(z.x2 - z.x1)/L, vy = z.v*(z.y2 - z.y1)/L;
  for (const [b, h] of [[r.leg, 1.55], [r.top, .85]]) { b.setTransform(V(x - Math.sin(a)*h, y + Math.cos(a)*h), a); b.setLinearVelocity(V(vx, vy)); b.setAngularVelocity(0) } r.base = { vx: vx*.55, vy: 0 }; r.touch = .1; if (Math.random() < .25) ev('spark', x, y); if (z.k >= .97) { r.zip = null; r.zipT = .5; r.touch = 0; r.base = null } }

/* ---------- racers: stiff legs, a torso with the head on it, and a hinge at the hip ---------- */
function build(r, x, y) { r.lean = 0; r.w = 0; r.wd = 0; r.was0 = 0; r.fly = 0;
  if (r.leg) { world.destroyBody(r.leg); world.destroyBody(r.top) } const o = { type: 'dynamic', bullet: true, linearDamping: .05, angularDamping: .6 }, u = { r }, f = { density: 1, friction: .25, restitution: .05, filterCategoryBits: 2 << r.i, filterMaskBits: 0xffff ^ (2 << r.i) };
  r.leg = world.createBody({ ...o, position: V(x, y - .42) }); r.leg.setUserData(u); r.leg.createFixture(pl.Circle(V(0, .22), .2), { ...f, friction: .9 }); r.leg.createFixture(pl.Box(.18, .3, V(0, -.08)), f);
  r.top = world.createBody({ ...o, position: V(x, y - 1.12) }); r.top.setUserData(u); r.top.createFixture(pl.Box(.2, .32, V(0, 0)), f); r.top.createFixture(pl.Circle(V(0, S.head.y), S.head.r), { ...f, density: S.head === BIG ? .25 : .5 });
  // As wide as the drawing, and only felt by other racers: people bump shoulders where you see their shoulders, while ledges and gaps keep using the slimmer body above.
  const wide = { density: 0, friction: 0, filterCategoryBits: 8, filterMaskBits: 8 }; r.leg.createFixture(pl.Box(.27, .34, V(0, 0)), wide); r.top.createFixture(pl.Box(.28, .32, V(0, 0)), wide); r.top.createFixture(pl.Box(S.head.r*1.3, S.head.r*.8, V(0, S.head.y)), wide);
  r.hip = world.createJoint(pl.RevoluteJoint({ enableLimit: true, lowerAngle: -.5, upperAngle: .5 }, r.leg, r.top, V(x, y - .8)));
  Object.assign(r, { dead: 0, hp: 100, ch: 0, dir: 0, touch: 0, air: 0, gun: null, ammo: 0, cool: 0, trip: 0, shield: 0, ice: 0, zip: null, zipT: 0, base: null, inv: 1, fuel: 0, fHeld: 0, kickA: 0, jet: 0, lock: 0, hops: 0, sunk: null }); const g = { rockets: 'rocket', brawl: 'bat' }[S.twist]; if (g && (g === 'bat' || !r.armed)) { r.armed = 1; r.gun = g; r.ammo = GUNS[g].ammo; r.fHeld = 1 } if (S.duel) { r.gun = S.arm; r.fHeld = 1 } sync(r);
}
function sync(r) { const a = r.leg.getWorldPoint(V(0, .42)), v = r.top.getLinearVelocity(); r.x = a.x; r.y = a.y; r.vx = v.x; r.vy = v.y; r.a = norm(r.top.getAngle()) }
const racer = i => ({ i, kos: 0, hp: 100, face: 1, best: 0, bot: i >= S.humans, brain: { wait: (i + S.n) % 4*.26 + rnd(.2), hold: 0, x: 0, stuck: 0 } });
function wall([x, top, w, h, kind, o]) { const b = world.createBody({ type: o?.move ? 'kinematic' : 'static', position: V(x + w/2, -top + h/2) }); b.createFixture(pl.Box(w/2, h/2), { friction: .7, filterCategoryBits: 1 }); const s = { ...o, x, y: -top, w, h, kind, b, x0: x, y0: -top, vx: 0, vy: 0, wx: x, wy: -top }; if (s.move) { [s.x, s.y] = spot(s, S.clock0); s.wx = s.x; s.wy = s.y; b.setPosition(V(s.x + w/2, s.y + h/2)) } b.setUserData({ s }); solids.push(s); return s }
/* A slope is one smooth wedge to stand on. For everything that only looks at boxes (shots, computer racers, coming back to life) it is also a row of thin columns under its surface. */
function slope([x, h, X, H, v = 0]) { const b = world.createBody({ type: 'static' }), k = Math.hypot(X - x, H - h), n = Math.round((X - x)/.25), w = (X - x)/n; b.createFixture(pl.Polygon([V(x, -h), V(X, -H), V(h < H ? X : x, -Math.min(h, H))]), { friction: .9, filterCategoryBits: 1 });
  b.setUserData({ s: { ramp: 1, kind: 'ramp', x, y: -Math.max(h, H), w: X - x, h: Math.abs(H - h), tx: (X - x)/k, ty: (h - H)/k, vx: (X - x)/k*v, vy: (h - H)/k*v, at: q => -h - (H - h)*clamp((q - x)/(X - x), 0, 1) } }); for (let i = 0; i < n; i++) solids.push({ soft: 1, kind: 'step', x: x + i*w, y: -h - (H - h)*(i + .5)/n, w, h: Math.max(.2, h + (H - h)*(i + .5)/n - Math.min(h, H)), vx: 0, vy: 0 }) }
function round() {
  const m = S.map = S.duel ? ARENAS[(S.n + (S.from || 0)) % ARENAS.length] : MAPS[S.order ? S.order[S.n % S.order.length] : S.n % MAPS.length]; const pool = Object.keys(TWISTS).filter(k => k !== S.twist && !(k === 'low' && m.grav) && !(k === 'ice' && ['jungle', 'snow'].includes(m.theme))); S.twist = S.duel && S.twists ? pool[Math.random()*pool.length | 0] : null; S.head = S.twist === 'heads' ? BIG : HEAD; S.traps = []; S.next = 2; S.free = []; world = new pl.World({ gravity: V(0, S.G = G*(S.twist === 'low' ? Math.min(.6, m.grav || 1) : m.grav || 1)) }); solids = S.solids = []; S.clock0 = 0; S.back = []; m.solids.forEach(wall); (m.duel ? [] : m.ramps || []).forEach(slope); if (!S.duel) wall([m.len + 4.6, 20, 2, 34, 'edge']); if (!S.duel) { for (const [x, h, w, k] of RIDES[m.ride].bed || []) wall([m.goal + x, h, w, k, 'bed']); if (RIDES[m.ride].gate) wall([m.goal + (m.ride === 'rocket' ? 2.9 : 5.1), 40, .2, 40, 'bed']) }
  world.on('pre-solve', c => { const a = c.getFixtureA().getBody().getUserData(), b = c.getFixtureB().getBody().getUserData(), s = a.s || b.s, r = a.r || b.r; if (a.r?.aboard || b.r?.aboard) return c.setEnabled(false); if (a.r && b.r) { if (a.r.ghost || b.r.ghost || a.r.dead > 0 || b.r.dead > 0 || a.r.zip && b.r.zip || a.r.sunk === b.r) return c.setEnabled(false); if (a.r.zip || b.r.zip) { const z = a.r.zip ? a.r : b.r, o = z === a.r ? b.r : a.r; if (!(S.clock - o.hitAt < .5 && o.last === z.i)) snd('bonk', o.x, .8); o.last = z.i; o.hitAt = S.clock } c.setFriction(0); c.setRestitution(.25); return } if (r && (r.zip || s?.gone)) return c.setEnabled(false); if (s && s.one && r && !kept(r, s) && (r.foot > s.y + .12 + Math.max(0, s.vy*.05) || r.vy - s.vy < -.5)) return c.setEnabled(false); if (s?.glass && r && Math.abs(r.vx) > 2.6) { S.brk.push(s); return c.setEnabled(false) } if (r) { const body = a.r ? c.getFixtureA().getBody() : c.getFixtureB().getBody(), up = lift(c, body) < -.8 && (!s || r.foot < (s.ramp ? s.at(r.x) + .3 : s.y + (s.one && kept(r, s) ? .42 : .16))); c.setFriction(up && !(r.ice > 0) && !s?.ramp ? s?.ice || S.twist === 'ice' && s && !s.move && !s.belt ? .02 : .75 : 0); const go = up ? (s?.belt || 0) : 0; if (go) c.setTangentSpeed((c.getFixtureA().getBody() === body ? 1 : -1)*go) } });
  if (S.duel) { S.arm = { rockets: 'rocket', brawl: 'bat' }[S.twist] || DUEL.filter(k => k !== S.arm)[Math.random()*(DUEL.length - 1) | 0]; S.R = [0, 1].map(racer); S.R.forEach((r, i) => { const side = (i + S.n) % 2, x = m.at[side]; /* sides swap every round */ r.face = side ? -1 : 1; build(r, x, Math.min(...solids.filter(s => x > s.x && x < s.x + s.w && !s.one).map(s => s.y)) - .02) }) } else {
  S.R = [0, 1, 2, 3].filter(i => i < S.humans || S.skill > 0).map(racer); const order = S.R.map(r => r.i).sort((a, b) => ((a + S.n) % 4) - ((b + S.n) % 4)); for (const r of S.R) build(r, m.start + order.indexOf(r.i)*1.05 - .9, -.02) }
  S.guns = m.guns.filter(q => !S.trial || ['hook', 'jetpack'].includes(q[2])).map(([x, y, k]) => ({ x, y: -y - .75, k, t: 0 })); S.shots = []; litter(m); S.brk = []; S.jam = {}; S.ride = { on: S.duel ? 0 : 2, t: 9, lt: 0, left: 0, near: 0, ox: 0, oy: 0, crew: [] }; S.winner = -1; S.phase = 'ready'; S.t = 0; ev('round');
}

/* ---------- loose things ----------
   Boxes, cones, suitcases: they rest on the map and on each other. Racers go straight through and send them flying, so they never block a jump. */
function litter(m) {
  S.props = []; if (S.duel || typeof LITTER === 'undefined') return; for (const [x, h, ...ks] of LITTER[m.name] || []) { let y = -h - .01; for (const k of ks) { const K = LOOSE[k], b = world.createBody({ type: 'dynamic', position: V(x, y - K.h/2), linearDamping: .15, angularDamping: K.round ? .7 : 1.4 }), f = { density: .4, friction: .55, restitution: .22, filterCategoryBits: 16, filterMaskBits: 17 }; b.setUserData({ prop: 1 }); b.createFixture(K.round ? pl.Circle(K.h/2) : pl.Box(K.w/2, K.h/2), f); S.props.push({ k, b, w: K.w, h: K.h, zip: K.zip, x, y: y - K.h/2, a: 0, wx: x, wy: y - K.h/2, wa: 0, cool: 0 }); y -= K.h + .01 } } }
function kick(p, vx, vy, spin) { p.b.setAwake(true); p.b.setLinearVelocity(V(clamp(vx*p.zip, -15, 15), clamp(vy*p.zip, -12, 9))); p.b.setAngularVelocity(clamp(spin, -14, 14)) }
function loose() {
  for (const p of S.props) { const q = p.b.getPosition(); p.wx = p.x; p.wy = p.y; p.wa = p.a; p.x = q.x; p.y = q.y; p.a = p.b.getAngle(); p.cool -= DT; if (p.y > 6) p.gone = 1; if (p.cool > 0) continue;
    for (const r of S.R) if (r.leg && !r.aboard && !(r.dead > 0) && Math.abs(r.x + Math.sin(r.a)*.6 - p.x) < .3 + p.w/2 && r.y > p.y - p.h/2 + .04 && r.y - 1.8 < p.y + p.h/2) { const u = p.b.getLinearVelocity(), v = Math.hypot(r.vx - u.x, r.vy - u.y); if (v < 2.2) continue; p.cool = 1.8; const d = Math.sign(r.vx) || r.face; kick(p, r.vx*rnd(.4, .25) + d*.6, -1.2 - Math.abs(r.vx)*rnd(.22, .1), r.vx*rnd(.6, .2)); ev('snd', 'knock', p.x, .35); break } }
  if (S.props.some(p => p.gone)) S.props = S.props.filter(p => { if (p.gone) world.destroyBody(p.b); return !p.gone }) }
const kept = (r, s) => r.perch === s && S.clock - r.perchT < .12 && r.foot < s.y + .45; // already standing or lying on this ledge: getting up must not push your feet through it
const blast = (x, y, far, push) => { for (const p of S.props) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy); if (d < far) { const k = push*(1 - d/far*.7); p.cool = .2; kick(p, dx/(d || 1)*k, dy/(d || 1)*k - k*.55, dx*4) } } };

/* ---------- jumping ---------- */
const FEEL = { a: 26, ad: 3.6, g: 58, gd: 5.8, m: 40 }; // how firmly the body is held at its lean: in the air (strength, damping), on the ground, and the most force
function leap(r, d) {
  // Straight off the back of another leap, the same way: you are still leaning, so it always throws you forward again, never just up.
  if (!r.bot && d === Math.sign(r.hop || 0) && Math.abs(r.hop) > .15 && S.clock - (r.landed ?? -9) < .55) r.lean = d*Math.max(r.lean*d, .36, Math.abs(r.hop)*.88);
  // Hammering the key gets you nowhere: with no time to lean into it you only bob up and down. One good press for each landing is never touched by this.
  r.taps = (r.taps || []).filter(t => S.clock - t < 1.05); const mash = r.lean*d > .6 ? 0 : r.taps.length; /* tipped well over it is another matter: quick taps then send you skimming along the ground */ if (mash > 2) r.lean = d*Math.min(r.lean*d, mash > 3 ? .1 : .26); else if (!r.bot && r.bump === d && r.taps.length < 2 && S.clock - r.bumpT < 3.5) r.lean = d*Math.min(r.lean*d, .27); r.bump = 0; r.hop = r.lean; // the leap after bumping into a wall goes high enough to clear it
  r.lean = clamp(r.lean, -1.2, 1.2); let [vx, vy] = toward(r.lean); const h = Math.abs(r.lean);
  // Tipped well over and tapping: every push adds to the speed you came down with, so you go faster and faster along the ground, and lower. A wall or a stop ends it.
  const had = S.clock - (r.airT ?? -9) < .16 ? r.airV : r.vx - (r.base ? r.base.vx : 0), run = r.bot || r.ice > 0 || r.base?.ramp ? 0 : Math.max(0, had*d)*.8*clamp((h - .5)/.3, 0, 1); if (run > .5) { vx = d*Math.min(S.duel ? 13 : SKIM, vx*d + run); vy /= 1 + run/11; if (run > 3) r.lean = r.hop = d*Math.max(h, 1.18) } r.run = Math.abs(vx);
  if (r.base) { vx += r.base.vx; vy += Math.min(0, r.base.vy) } if (r.zip) { r.zip = null; r.zipT = .45 }
  for (const b of [r.leg, r.top]) { b.setLinearVelocity(V(vx, vy)); b.setAngularVelocity(0) } r.touch = 0; r.lock = .12; r.w = 0; r.was0 = 0; r.face = d; r.squash = -.13; r.fly = 1; r.carry = vx; r.carryT = .75; r.stood = r.y; snd(h > .5 ? 'jump2' : 'jump', r.x, .5); ev('dust', r.x, r.y, 3 + Math.round(h*5)); S.tot[r.i].leap++;
}
const SKIM = 24; // the fastest you can go along the ground, metres a second
const toward = a => [Math.sin(a)*JUMP.v*(1.07 + Math.max(0, Math.abs(a) - .7)*.45), -Math.cos(a)*JUMP.v], tip = t => t*(JUMP.w0 + JUMP.w1*t/2); // the push for a lean, and how far a key held for t seconds tips you
const aim = (d, h, from = 0) => { const t = h*JUMP.full, back = from*d < 0 ? Math.abs(from)/3 : 0; return toward(back > t ? from + d*3*t : clamp((back ? 0 : from) + d*tip(t - back), -JUMP.max, JUMP.max)) };
function tilt(r, d, live) { // r.lean is the angle the body is held at, in radians from upright, and r.w is how fast that is changing
  const on = r.touch > 0; if (r.ice > 0) { r.lean = 0; r.w = 0; return } if (r.trip > 0) { r.lean = clamp(norm(r.a), -1.4, 1.4); r.w = 0; return }
  if (!on) { r.airV = r.vx; r.airT = S.clock; r.fall = 0; if (r.was0 === 0) r.w = -r.lean*.35; if (d && live && r.fly) { if (r.aird !== d) { r.aird = d; r.air0 = r.lean } r.w = r.lean*d > .75 ? 0 : d*Math.min(2.2, Math.max(.3, r.w*d + 4*DT)); r.lean += r.w*DT } else { if (r.aird) { /* let go before landing: that was only a tap, and it adds nothing */ if ((r.lean - r.air0)*r.aird > 0) r.lean = r.air0; r.w = 0; r.aird = 0 } r.w += (-r.lean*1.75 - r.w*.8)*DT; r.lean += r.w*DT } r.was0 = r.air; r.wd = 0; r.gone = Math.abs(r.vx) > Math.abs(r.gone || 0) ? r.vx : r.gone + (r.vx - r.gone)*DT*8; return } // in the air: the lean stays and only slowly comes up; a key held in the air already tips you for the next jump
  r.aird = 0; if (r.was0 > .12) r.landed = S.clock; if (r.was0 > .25) { const v = (r.gone || 0) - (r.base ? r.base.vx : 0); r.w = clamp(v*.47, -3.6, 3.6)*(floor(r.x + Math.sign(v)*.9, r.y, Math.sign(v)) ? 1 : .4); /* at the lip of a ledge you catch yourself */ if (Math.abs(v) > 1) { r.fall = Math.sign(v); r.lie = .14 } } r.was0 = 0; // landing: the feet stop and the rest keeps going, nearly flat on the face
  if (d) r.fall = 0; if (d && live) { if (r.wd !== d) { r.wd = d; r.w = d*Math.max(JUMP.w0, Math.min(1.5, r.w*d)) } r.w += d*JUMP.w1*DT; let to = r.lean + r.w*DT; if (r.lean*d < 0) { r.w = d*3; to = r.lean + r.w*DT; if (to*d >= 0) r.w = d*JUMP.w0 } /* leaning the wrong way: straighten up fast, then tip as if from upright */ if (r.lean*d > JUMP.max) { r.lean -= d*2*DT; r.w = 0 } else if (to*d > JUMP.max) { r.lean = d*JUMP.max; r.w = 0 } else r.lean = to }
  else if (r.fall) { // the feet have stopped: the rest tips over slowly, lies there a moment, then gets up faster and faster. A tap on the way throws you on at the angle you have tipped to
    const f = r.fall; r.wd = 0; if (r.w*f > 0) { r.w -= f*2.5*DT; r.lean += r.w*DT; if (r.lean*f > 1.42) { r.lean = f*1.42; r.w = 0 } } else if (r.lean*f > 1 && (r.lie -= DT) > 0) r.w = 0; else { r.w -= (r.lean*4.3 + f*1.3)*DT; r.lean += r.w*DT; if (r.lean*f <= 0) { r.fall = 0; r.w *= .3 } }
  }
  else { r.wd = 0; r.w += (-r.lean*11 - r.w*4.6)*DT; r.lean = clamp(r.lean + r.w*DT, -1.16, 1.16) } // free: falls forward, pushes itself up and rocks back a little
}
const norm = a => { while (a > Math.PI) a -= 2*Math.PI; while (a < -Math.PI) a += 2*Math.PI; return a };
// Is there still floor just ahead? Leaning out over a ledge never tips you off it.
const floor = (x, y, d) => solids.some(s => x + d*.45 > s.x && x + d*.45 < s.x + s.w && s.y > y - .3 && s.y < y + .35);
function pose(r, live) { // muscles: they balance the body on the ground, and hold it loosely in the air
  if (r.ice > 0 && !(r.dead > 0)) { // inside the block of ice: one stiff piece, stood straight up on its feet in a moment and kept there
    const a0 = norm(r.leg.getAngle()), a = Math.abs(a0) < .01 ? 0 : a0*Math.exp(-DT*22), k = Math.abs(a0) > 1.6 ? -.38 : .42, p = r.leg.getWorldPoint(V(0, k)), u = r.leg.getLinearVelocity(), w = r.top.getLinearVelocity(), v = V((u.x + w.x)/2, (u.y + w.y)/2);
    for (const [b, h] of [[r.leg, k], [r.top, k + .7]]) { b.setTransform(V(p.x + Math.sin(a)*h, p.y - Math.cos(a)*h), a); b.setLinearVelocity(v); b.setAngularVelocity(0) }
  }
  const on = r.touch > 0; r.lip = r.dir && on && !r.base?.ramp && !floor(r.x, r.y, r.dir); const want = r.lean;
  if (r.dead > 0 || r.trip > .15 && !(r.ice > 0)) return; if (!(r.ice > 0)) for (const [b, k, d] of [[r.leg, on ? FEEL.g : FEEL.a, on ? FEEL.gd : FEEL.ad], [r.top, on ? FEEL.g : FEEL.a, on ? FEEL.gd : FEEL.ad]]) b.applyTorque(clamp((norm(want - b.getAngle())*k - (b.getAngularVelocity() - (r.w || 0))*d)*.55, -FEEL.m, FEEL.m), true);
  if (r.lip && r.lock <= 0 && r.touch >= .09) for (const b of [r.leg, r.top]) { const v = b.getLinearVelocity(), bx = r.base ? r.base.vx : 0; if ((v.x - bx)*r.dir > -.25) b.setLinearVelocity(V(bx + (Math.abs(v.x - bx) > .5 ? (v.x - bx)*.75 : floor(r.x, r.y, -r.dir*.1) && !floor(r.x, r.y, r.dir*.6) ? -r.dir*.25 : 0), v.y)) } if (on && r.lock <= 0) { const v = r.leg.getLinearVelocity(); const sl = r.ice > 0 || r.slip ? .12 : 1, bx = (r.base ? r.base.vx : 0), f = r.lip ? 6 : r.dir ? .4 : 1; r.leg.applyForceToCenter(V((bx - v.x)*2.4*f*sl, 0), true); r.top.applyForceToCenter(V((bx - v.x)*1.6*f*sl, 0), true) }
}
// Which way a contact pushes the racer: -1 is straight up, 0 is sideways.
function lift(c, body) { const m = c.getWorldManifold(null); return m ? m.normal.y*(c.getFixtureA().getBody() === body ? -1 : 1) : 0 }
// You can only jump when something is holding you up from below and your feet are at that height. Walls, pit sides and a chest on a ledge don't count.
function touching(r) {
  for (const b of [r.leg, r.top]) for (let e = b.getContactList(); e; e = e.next) { const c = e.contact; if (!c.isTouching() || !c.isEnabled()) continue; const u = e.other.getUserData(); if (u.s && u.s.one && r.foot > u.s.y + .12 && !kept(r, u.s)) continue; if (lift(c, b) > (u.r ? -.5 : -.75)) continue; if (u.s ? r.foot < (u.s.ramp ? u.s.at(r.x) : u.s.y) + .2 - (u.s.ramp ? 0 : .04) + (u.s.one && kept(r, u.s) ? .25 : 0) : u.r && u.r.touch > 0) { if (u.s && u.s.one) { r.perch = u.s; r.perchT = S.clock }
    const s = u.s; r.slip = s?.ice || S.twist === 'ice' && s && !s.move && !s.belt; r.base = s ? s.ramp ? s : s.belt ? { vx: s.belt, vy: 0 } : s.move ? s : null : u.r.base; if (s?.crumble && !(s.step > 0)) { s.step = s.crumble; snd('knock', s.x, .4) } if (s?.bounce && r.lock <= 0 && r.air > .06) { r.lock = .14; s.boing = .3; r.hops = (r.hops || 0) + 1; const key = r.dir || (r.buf > 0 ? r.bd : 0), by = S.R.find(q => q !== r && !(q.dead > 0) && !q.aboard && Math.abs(q.x - r.x) < 1.3 && Math.abs(q.y - r.y) < 3), off = r.hops > 2 && by ? Math.sign(r.x - by.x || r.i - by.i) : 0; /* keys steer the bounce, and two who keep bouncing side by side are sent apart */ for (const b of [r.leg, r.top]) { const v = b.getLinearVelocity(); b.setLinearVelocity(V(off ? off*3.4 : key && v.x*key < 2.6 ? key*2.6 : Math.abs(v.x) < 1.8 ? 1.8*(r.dir || r.face) : v.x*1.05, -s.bounce)) } r.squash = -.2; r.air = .1; r.fly = 0; r.lean = 0; snd('boing', r.x, .8); ev('dust', r.x, r.y, 6); return false } r.hops = 0; return true } } return false }

function tick() {
  S.t += DT; S.clock += DT; const m = S.map; if (S.phase !== 'ready') S.clock0 += DT; for (const r of S.R) if (r.leg) r.headY = r.top.getWorldPoint(V(0, -S.head.top)).y; machines(); if (S.twist && S.phase === 'play') mayhem(); if (S.phase === 'ready' && S.t > 1.4) { S.phase = 'play'; S.t = 0; snd('go', -1) }
  for (const r of S.R) {
    if (r.aboard) continue; r.ice -= DT; r.trip -= DT; r.zipT -= DT; const live = S.phase === 'play' && r.dead <= 0 && !(r.ice > 0) && !(r.trip > 0); r.cool -= DT; r.inv -= DT; r.lock -= DT; r.shield -= DT; r.kickA *= Math.exp(-DT*10); r.swing = Math.max(0, (r.swing || 0) - DT*5); r.squash = (r.squash || 0)*Math.exp(-DT*11); r.jet = 0;
    if (S.duel) { r.ammo = 9; if (!r.gun) r.gun = S.arm; if (r.dead > 0) { r.dead = 9; continue } }
    if (r.dead > 0) { if ((r.dead -= DT) <= 0) { const tops = x => solids.filter(s => !s.one && !s.move && s.kind !== 'gate' && x > s.x && x < s.x + s.w && s.y > (m.high ? -m.high : m.ramps ? -7.6 : -2.7) && s.kind !== 'ceiling').map(s => s.y), sp0 = m.spawn.filter(x => x <= r.best + .5 && tops(x).length).pop() ?? m.spawn[0], home = Math.min(...tops(sp0), .6), free = x => !S.R.some(q => q !== r && !(q.dead > 0) && !q.aboard && Math.abs(q.x - x) < .75 && Math.abs(q.y - home) < 2), sp = [0, .8, -.8, 1.6, -1.6, -2.4, 2.4, -3.2, 3.2, -4, -4.8].map(d => sp0 + d).find(x => free(x) && Math.min(...tops(x), 9) === home && Math.min(...tops(x - .3), 9) === home && Math.min(...tops(x + .3), 9) === home) ?? sp0, y = home; build(r, sp, y - .1); r.buf = 0; r.mute = !r.bot && (keys[r.i + 'L'] || keys[r.i + 'R']) ? 1 : 0; /* a key still down from before the fall does nothing until it is let go */ r.inv = 1.6; r.ghost = 1; ev('puff', sp, y - 1) } continue }
    if (r.ghost && !(r.inv > .8) && !S.R.some(q => q !== r && !(q.dead > 0) && !q.aboard && Math.abs(q.x - r.x) < .7 && Math.abs(q.y - r.y) < 2)) r.ghost = 0; if (r.ghost && !(r.inv > .9)) for (const q of S.R) if (q !== r && !(q.dead > 0) && !q.aboard && Math.abs(q.x - r.x) < .7 && Math.abs(q.y - r.y) < 2) { const d = (r.x - q.x || r.i - q.i) > 0 ? 1 : -1; for (const [w, e] of [[r, d], [q, -d]]) for (const b of [w.leg, w.top]) b.applyForceToCenter(V(e*9, 0), true) } /* still inside somebody: ease the two apart */ if (live && r.bot) think(r);
    if (r.mute && !keys[r.i + 'L'] && !keys[r.i + 'R']) r.mute = 0; const L = live && !r.mute && keys[r.i + 'L'], Rr = live && !r.mute && keys[r.i + 'R'], d = Rr && !L ? 1 : L && !Rr ? -1 : 0; if (r.zip) slide(r); else { r.touch = r.lock <= 0 && touching(r) ? .1 : r.touch - DT; if (r.touch <= 0) { r.base = null; if (r.zipT <= 0 && live && m.zips) grab(r) } } r.air = r.touch > 0 ? 0 : r.air + DT; tilt(r, d, live); if (r.touch > 0 && r.lock <= 0 || r.zip || r.trip > 0 || r.ice > 0) r.fly = 0; for (const b of [r.leg, r.top]) b.setGravityScale(r.fly ? JUMP.g : 1);
    if (d) { if (d !== r.dir) { r.dir = d; r.ch = 0; (r.taps ||= []).push(S.clock); if (r.taps.length > 12) r.taps.shift() } r.face = d; r.ch = Math.min(1, r.ch + DT/JUMP.full); r.buf = 0 } else if (r.dir) { if (live) { r.buf = r.touch > 0 ? .22 : .4; r.bd = r.dir; } r.dir = 0; r.ch = 0 }
    if (r.buf > 0) { r.buf -= DT; if (r.touch > 0 && live) { leap(r, r.bd); r.buf = 0 } }
    // A jump keeps its push: if a wall holds you back on the way up, you still go over the top of it. A knock from somebody ends that.
    if (r.carryT > 0) { let hit; r.carryT -= DT; const v = r.top.getLinearVelocity().x; if (r.touch > 0 && r.lock <= 0 || r.zip || r.ice > 0 || r.trip > 0 || v*Math.sign(r.carry) < -1.6) r.carryT = 0; else if (Math.abs(v) < Math.abs(r.carry)*.55 && r.lock < .06 && (hit = solids.find(s => !s.soft && !s.one && !s.glass && !s.gone && r.foot > s.y + .3 && r.headY < s.y + s.h && (r.carry > 0 ? s.x - r.x > -.1 && s.x - r.x < .75 : r.x - s.x - s.w > -.1 && r.x - s.x - s.w < .75)))) { // straight into the side of something: you bump off it, you don't ride up it
      const e = -Math.sign(r.carry); r.carryT = 0; if (hit.y + hit.h > r.foot + .4 && r.stood - hit.y < 2.9) { r.bump = -e; r.bumpT = S.clock } /* a wall down to the floor that can be cleared, not the top of a doorway */ for (const b of [r.leg, r.top]) { const q = b.getLinearVelocity(); b.setLinearVelocity(V(e*2.5 + (r.base ? r.base.vx : 0), q.y < 0 ? q.y*.7 : q.y)) } snd('knock', r.x, .4); ev('dust', r.x - e*.3, r.y - .9, 3) } else if (Math.abs(v) < Math.abs(r.carry)*.9) { const up = r.top.getLinearVelocity().y; for (const b of [r.leg, r.top]) { const q = b.getLinearVelocity(), room = solids.find(s => !s.soft && !s.one && !s.glass && r.foot > s.y + .02 && r.foot < s.y + .24 && up < 1.5 && r.x + Math.sign(r.carry)*.34 > s.x && r.x + Math.sign(r.carry)*.34 < s.x + s.w && !(r.x > s.x && r.x < s.x + s.w)); b.setLinearVelocity(V(q.x + Math.sign(r.carry)*34*DT, room && r.vy < 1.5 ? Math.min(q.y, -2.2) : q.y)) } } }
    for (const w of m.winds || []) if (!w[2] && r.touch <= 0 && r.x > w[0] - 1.2 && r.x < w[1] && r.y > -6.6 && (r.fly = 1) && ((r.air0 = r.lean), Math.abs(r.lean) > .12)) for (const b of [r.leg, r.top]) { const v = b.getLinearVelocity(); if (Math.abs(v.x) < 4 || v.x*r.lean < 0) b.setLinearVelocity(V(v.x + clamp(r.lean, -.6, .6)*26*DT, v.y)) } // up on the steam you drift the way you lean
    for (const w of m.winds || []) if (gust(w) && r.x > w[0] && r.x < w[1] && r.y < -w[2] + .2 && r.y > -w[3]) for (const b of [r.leg, r.top]) { const v = b.getLinearVelocity(); b.setLinearVelocity(V(Math.min(9, v.x + w[4]*DT), Math.max(w[5] ? -11.5 : -99, v.y - w[5]*DT))) }
    if (r.leg && !(r.dead > 0) && Math.hypot(r.vx, r.vy) > 10.5) { const e = S.map.duel ? null : solids.find(q => q.ramp && r.x > q.x - .5 && r.x < q.x + q.w + .5 && r.foot > q.at(clamp(r.x, q.x, q.x + q.w)) - .7); if (e) for (const b of [r.leg, r.top]) { const v = b.getLinearVelocity(), n = Math.hypot(v.x, v.y); if (n > 10) b.setLinearVelocity(V.mul(v, Math.max(10/n, 1 - DT*30))) } } // slopes and steps take the speed out of you: run at them and you stumble up, you are not thrown over the roof
    if (r.base?.ramp && r.touch > 0 && r.lock <= 0 && r.dead <= 0) for (const b of [r.leg, r.top]) { const v = b.getLinearVelocity(), k = 1 - Math.exp(-DT*14), s = r.base, up = S.G*s.ty*DT; b.setLinearVelocity(V(v.x + (s.vx - v.x)*k - up*s.tx, v.y + (s.vy - v.y)*k - up*s.ty)) } // feet grip the steps
    point(r); if (!r.zip) pose(r, live); if (live) fire(r, keys[r.i + 'F']);
  }
  for (const r of S.R) if (r.leg) { r.foot = r.leg.getWorldPoint(V(0, .42)).y; r.headY = r.top.getWorldPoint(V(0, -S.head.top)).y; const a = r.leg.getPosition(), b = r.top.getPosition(); r.was = [a.x, a.y, r.leg.getAngle(), b.x, b.y, r.top.getAngle()] } try { world.step(DT, 8, 4); loose() } catch { return round() } /* never seen in a real race, but a broken step would freeze the match: start the round again */ for (const s of S.brk) shatter(s); S.brk.length = 0;
  for (const r of S.R) { if (r.aboard) continue; const vy = r.vy, was = r.air; sync(r); if (r.dead > 0) continue; r.best = Math.max(r.best, r.x);
    const still = r.touch <= 0 && !r.zip && Math.hypot(r.vx, r.vy) < .4; r.hang = still ? (r.hang || 0) + DT : 0; if (r.hang > .25) { const q = r.leg.getWorldCenter(), s = solids.find(s => !s.soft && !s.one && q.x > s.x - .5 && q.x < s.x + s.w + .5 && r.y > s.y + .16 && r.y - 1.9 < s.y), way = s ? (q.x < s.x + s.w/2 ? -1 : 1) : -r.face; for (const b of [r.leg, r.top]) b.setLinearVelocity(V(way*1.4, 1)); r.hang = 0 } // never balance on an edge you can't jump from
    if (was > .15 && vy > 4 && r.vy < 1.5) { snd('land', r.x, Math.min(.7, vy/14)); ev('dust', r.x, r.y, 5); r.squash = Math.min(.2, vy/50) }
    if (r.y > (m.water ? .7 - m.water : 3.4)) { S.stats.falls++; if (m.water) ev('splash', r.x, -m.water); kill(r, S.clock - (r.hitAt ?? -9) < (S.duel ? 4 : 1.8) ? r.last : -1, 1); continue }
    for (const g of S.guns) if (g.t <= 0 && !r.gun && S.phase === 'play' && Math.abs(g.x - r.x) < .55 && Math.abs(g.y - (r.y - .9)) < 1.05) { g.t = 9; if (g.k === 'medkit' && r.hp >= 100 && r.bot) { g.t = 0; continue } r.gun = g.k; r.ammo = GUNS[g.k].ammo; r.fuel = 1.7; r.cool = .15; r.fHeld = 1; snd('get', r.x, .7); ev('word', r.x, r.y - 2.85, GUNS[g.k].name, r.i) } }
  apart(); for (const g of S.guns) g.t -= DT; shots(); traps(); ride();
}

// the twists that happen during a round
function mayhem() {
  if (!['peel', 'bombs', 'chairs'].includes(S.twist) || S.ride.left) return; S.next = (S.next ?? 2) - DT; if (S.next > 0) return;
  const up = S.R.filter(r => !(r.dead > 0) && !r.aboard), any = up[Math.random()*up.length | 0]; if (!any) return; const x = any.x + rnd(6, -3);
  if (S.twist === 'peel') { S.next = .9; S.traps.push({ x, y: any.y - 6.5, vx: 0, vy: 0, i: -1, safe: 0, t: 14 }) }
  else if (S.twist === 'bombs') { S.next = 1.7; S.shots.push({ k: 'bomb', i: -1, x, y: any.y - 6.5, vx: rnd(2, -1), vy: 0, t: 2.3 }) }
  else { S.next = 6; const two = up.sort(() => Math.random() - .5).slice(0, 2); if (two.length > 1) { swap(...two); for (const r of two) ev('word', r.x, r.y - 2.85, 'Swap!', r.i) } }
}

/* ---------- weapons ---------- */
/* Anything you hit people with points itself at the nearest one: somebody in plain sight if there is one. The rest points the way you face. */
const AIMED = new Set(['pistol', 'uzi', 'shotgun', 'sniper', 'rocket', 'freeze', 'swap', 'blower', 'bat', 'glove', 'bomb']), REACH = 15;
const shoulder = r => { const p = r.top.getWorldPoint(V(0, -.18)); return [p.x, p.y] };
const clear = (x, y, X, Y) => !solids.some(s => { if (s.one || s.glass || s.hp) return 0; let a = 0, b = 1; for (const [p, d, lo, hi] of [[x, X - x, s.x, s.x + s.w], [y, Y - y, s.y, s.y + s.h]]) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return 0; continue } const u = (lo - p)/d, v = (hi - p)/d; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)) } return a < b });
function point(r) {
  const on = AIMED.has(r.gun) && r.dead <= 0 && !(r.ice > 0); r.mark = null; if (!on) { r.aim = null; return } const [x, y] = shoulder(r); let near = 1e9;
  for (const q of S.R) if (q !== r && !(q.dead > 0) && !q.aboard && q.top) { const p = q.top.getPosition(), d = Math.hypot(p.x - x, p.y - y); if (d > (S.duel ? 40 : REACH)) continue; const open = clear(x, y, p.x, p.y + .1), v = d + (open ? 0 : 40) - (r.pick === q.i ? .8 : 0); if (v < near) { near = v; r.mark = { i: q.i, x: p.x, y: p.y + .15, d, open } } }
  const m = r.mark; r.pick = m ? m.i : -1; let a = m ? Math.atan2(m.y - y, m.x - x) : (r.face > 0 ? 0 : Math.PI) + r.a;
  if (m && r.gun === 'bomb') { const f = Math.sign(m.x - x) || 1; a = f > 0 ? -lob(Math.abs(m.x - x), y - m.y) : Math.PI + lob(Math.abs(m.x - x), y - m.y) }
  r.aim = r.aim === null || r.aim === undefined ? a : r.aim + norm(a - r.aim)*Math.min(1, DT*16);
}
const LOB = 9.5, lob = (d, up) => { const v = LOB*LOB, q = v*v - S.G*(S.G*d*d + 2*up*v); return q < 0 ? .78 : clamp(Math.atan2(v - Math.sqrt(q), S.G*Math.max(d, .1)), -1.2, 1.2) }; // the flat throw that lands on them, or as far as it goes
const way = r => r.aim === null || r.aim === undefined ? r.face : Math.cos(r.aim) < 0 ? -1 : 1; // the side the gun is on
const hand = r => { if (r.aim === null || r.aim === undefined) { const p = r.top.getWorldPoint(V(r.face*.62, -.14)); return [p.x, p.y, (r.face > 0 ? 0 : Math.PI) + r.a] } const [x, y] = shoulder(r); return [x + Math.cos(r.aim)*.62, y + Math.sin(r.aim)*.62, r.aim] };
function fire(r, f) {
  const g = r.gun && GUNS[r.gun], tap = f && !r.fHeld; r.fHeld = f ? r.fHeld || 1 : 0; if (!g || r.cool > 0 || !(g.auto ? f : tap)) return; const [x, y, a] = hand(r);
  if (r.gun === 'jetpack') { for (const b of [r.leg, r.top]) { const v = b.getLinearVelocity(); b.setLinearVelocity(V(v.x + (r.face*5.5 - v.x)*DT*3, Math.max(-6, v.y - 62*DT))) } r.fuel -= DT; r.jet = 1; ev('jet', r.x - r.face*.3, r.y - .9); if (r.fuel <= 0) r.gun = null; return }
  r.cool = g.wait; if (r.gun === 'shield') { r.shield = 6; r.gun = null; snd('zap', r.x); return }
  if (r.gun === 'medkit') { if (r.hp >= 100) return; r.hp = 100; r.gun = null; snd('heal', r.x); ev('heal', r.x, r.y - 1); return }
  if (r.gun === 'blower') { // a cone of air: shoves racers, and turns bombs, rockets and banana skins round
    const ca = Math.cos(a), sa = Math.sin(a), [ox, oy] = shoulder(r), near = (X, Y) => { const dx = X - ox, dy = Y - oy, d = dx*ca + dy*sa; return d > 0 && d < 7 && Math.abs(dy*ca - dx*sa) < .75 + d*.25 && clear(ox, oy, X, Y) ? 1 - d/9 : 0 }; ev('wind', x, y, a); if (r.ammo % 3 === 0) snd('swish', r.x, .5);
    for (const q of S.R) if (q !== r && !(q.dead > 0) && !q.aboard && !(q.shield > 0)) { const k = near(q.x, q.y - 1); if (!k) continue; q.last = r.i; q.hitAt = S.clock; q.zip = null; for (const [b, p] of [[q.top, 1], [q.leg, .75]]) { const v = b.getLinearVelocity(); const along = v.x*ca + v.y*sa, push = along > 8 ? 0 : k*p*1.8; b.setLinearVelocity(V(v.x + ca*push, q.touch > 0 ? Math.min(v.y + sa*push, -2.1*k) : v.y + sa*push - k*.35)) } if (q.touch > 0) { q.touch = 0; q.base = null } }
    for (const s of S.shots) if (s.i !== r.i && ['bomb', 'rocket'].includes(s.k) && near(s.x, s.y)) { const sp = Math.max(9, Math.hypot(s.vx, s.vy)); s.vx = ca*sp; s.vy = sa*sp; s.i = r.i } for (const b of S.traps) if (near(b.x, b.y)) { b.on = null; b.vx = ca*7; b.vy = sa*7 - 1.5 }
    const v = r.top.getLinearVelocity(); if (r.touch <= 0) r.top.setLinearVelocity(V(v.x - ca*.35, v.y - sa*.35)); if (--r.ammo <= 0) r.gun = null; return }
  if (r.gun === 'bat') { const f = way(r); r.swing = 1; snd('swish', r.x, .8); for (const q of S.R) if (q !== r && !(q.dead > 0) && !q.aboard && (q.x - r.x)*f > -.3 && (q.x - r.x)*f < 1.75 && Math.abs(q.y - r.y) < 1.4) { hurt(q, r.i, 30, f*11, -6.5); snd('bonk', q.x) } for (const s of [...solids]) if (s.hp && s.x + s.w > Math.min(r.x, r.x + f*1.6) && s.x < Math.max(r.x, r.x + f*1.6) && s.y < r.y + .1 && s.y + s.h > r.y - 1.8) { s.by = r.i; shatter(s) } if (--r.ammo <= 0) r.gun = null; return }
  if (r.gun === 'banana') S.traps.push({ x: r.x - r.face*.5, y: r.y - .5, vx: r.vx*.3 - r.face*1.6, vy: -2, i: r.i, safe: .8, t: 25 }), snd('get', r.x, .5);
  else if (r.gun === 'bomb') S.shots.push({ k: 'bomb', i: r.i, x, y: y - .1, vx: Math.cos(r.mark ? a : a - way(r)*.55)*LOB, vy: Math.sin(r.mark ? a : a - way(r)*.55)*LOB, t: 1.5 });
  else { for (let n = g.pellets || 1; n--;) { const b = a + (Math.random() - .5)*2*(g.spread || 0); S.shots.push({ k: r.gun, i: r.i, x: x - Math.cos(a)*.35, y: y - Math.sin(a)*.35, vx: Math.cos(b)*g.speed, vy: Math.sin(b)*g.speed, t: g.life || 1.3, dmg: g.dmg }) } const kv = V(-Math.cos(a)*g.kick, -Math.sin(a)*g.kick*.7); r.top.setLinearVelocity(V.add(r.top.getLinearVelocity(), kv)); r.leg.setLinearVelocity(V.add(r.leg.getLinearVelocity(), V.mul(kv, .5))); r.kickA = .7; snd(g.snd, x, .8); ev('flash', x + Math.cos(a)*.5, y + Math.sin(a)*.5, a); if (g.dmg && !['freeze', 'glove'].includes(r.gun)) ev('shell', x, y, way(r)) }
  if (--r.ammo <= 0) r.gun = null;
}
function hurt(r, by, dmg, vx, vy) {
  if (Math.abs(vx) + Math.abs(vy) > 5) r.fly = 0;
  if (r.dead > 0 || r.aboard) return; if (r.shield > 0 || r.inv > 0) { snd('clank', r.x, .5); ev('spark', r.x, r.y - 1); return }
  if (S.duel) { const n = Math.abs(vx); vx = Math.sign(vx)*(n < .1 ? 0 : Math.min(8.5, n*1.1 + .6)); vy = Math.max(-6, vy*1.1); dmg = 0; r.hitAt = S.clock }
  for (const [b, k] of [[r.top, 1], [r.leg, .5]]) { const v = V.add(b.getLinearVelocity(), V(vx*k, vy*k)); if (S.duel) { v.x = Math.max(-8.5, Math.min(8.5, v.x)); v.y = Math.max(-7.5, v.y) } b.setLinearVelocity(v) } r.zip = null; r.zipT = .6; r.top.setAngularVelocity(r.top.getAngularVelocity() + Math.sign(vx)*5); r.hp -= dmg; r.last = by; r.hitAt = S.clock; if (dmg) ev('dmg', r.x, r.y - 1.7, Math.min(100, Math.round(dmg)), by); if (r.ice > 0) { r.ice = 0; ev('smash', r.x - .4, r.y - 1.8, 'icebr', [.8, 1.8]) } r.hurtT = .15; ev('hit', r.x, r.y - 1.1, Math.sign(vx)); snd('hit1', r.x, .8); r.lock = .1; if (r.hp <= 0) kill(r, by);
}
function kill(r, by, fell) { if (r.dead > 0) return; if (by >= 0 && by !== r.i && S.R[by]) { S.R[by].kos++; S.tot[by].ko++ } S.tot[r.i][fell ? 'fall' : 'out']++; ev('feed', by, r.i, fell ? 'fall' : 'ko'); r.zip = null; r.ice = 0; r.dead = fell ? .9 : 1.5; r.gun = null; r.dir = 0; r.ch = 0; S.stats.deaths++; snd(fell ? 'knock' : 'hit2', r.x); if (fell && by >= 0 && by !== r.i && !S.duel) ev('word', r.x, -.8, 'Shoved off!'); if (!fell) { r.hip.setLimits(-1.5, 1.5); ev('ko', r.x, r.y - 1) } }
function boom(x, y, by) { snd('boom', x); ev('boom', x, y); blast(x, y, 3.6, 13); for (const r of S.R) { const dx = r.x - x, dy = r.y - .9 - y, d = Math.hypot(dx, dy); if (d < 2.7) { const k = 1 - d/3.4; hurt(r, by, d < 1.5 ? 100 : 60*k + 10, (dx/(d || 1))*13*k, -8*k - 2) } } for (const s of [...solids]) if (s.hp && !s.gone) { const dx = Math.max(s.x - x, 0, x - s.x - s.w), dy = Math.max(s.y - y, 0, y - s.y - s.h); if (Math.hypot(dx, dy) < 1.9) { s.by = by; shatter(s) } } }
// the hook pulls you to a wall, or pulls a racer to you
function hooked(me, s, r) {
  if (!me || me.dead > 0 || me.aboard) return; const pull = (q, x, y, k) => { const dx = x - q.x, dy = y - (q.y - 1), d = Math.hypot(dx, dy) || 1; q.zip = null; q.touch = 0; q.lock = .12; q.buf = 0; for (const b of [q.leg, q.top]) b.setLinearVelocity(V(dx/d*k, Math.min(dy/d*k, 0) - 4.5)) };
  if (r) { hurt(r, me.i, 6, 0, 0); if (!(r.dead > 0) && !(r.shield > 0)) pull(r, me.x, me.y - 1, 9) } else pull(me, s.x, s.y, 10.5); snd('clank', s.x, .7); ev('spark', s.x, s.y);
}
function swap(a, b) { const at = q => [q.leg, q.top].map(o => [o.getPosition().clone(), o.getAngle(), o.getLinearVelocity().clone()]), A = at(a), B = at(b), put = (q, p) => [q.leg, q.top].forEach((o, n) => { o.setTransform(p[n][0], p[n][1]); o.setLinearVelocity(p[n][2]) }); a.zip = b.zip = null; a.base = b.base = null; put(a, B); put(b, A); sync(a); sync(b); for (const q of [a, b]) { q.touch = 0; q.best = Math.max(q === a ? a.best : 0, q.x); q.was = null; ev('warp', q.x, q.y - 1) } snd('warp', a.x) }
function traps() { // banana skins lie where they land, and whoever steps on one goes over
  for (const b of S.traps) { b.t -= DT; b.safe -= DT; if (b.on?.gone) b.on = null; if (b.on) { b.x = b.on.x + b.dx; b.y = b.on.y } else { b.vy += S.G*DT; const y = b.y + b.vy*DT; b.x += b.vx*DT; const s = b.vy > 0 && solids.find(s => b.x > s.x && b.x < s.x + s.w && b.y <= s.y + .02 && y >= s.y); if (s) { b.on = s; b.y = s.y; b.dx = b.x - s.x } else b.y = y; if (y > 5) b.t = 0 }
    if (b.on) for (const r of S.R) if (!(r.dead > 0) && !r.aboard && !(r.trip > 0) && !(b.safe > 0 && r.i === b.i) && r.touch > 0 && Math.abs(r.x - b.x) < .38 && Math.abs(r.y - b.y) < .25) { b.t = 0; const d = Math.sign(r.vx) || r.face; hurt(r, b.i, 8, 0, 0); if (r.dead > 0) break; r.trip = .9; r.touch = 0; r.lock = .3; r.dir = 0; r.ch = 0; r.buf = 0; r.leg.setLinearVelocity(V(d*6.5, -4)); r.top.setLinearVelocity(V(d*1.5, -4)); r.top.setAngularVelocity(-d*7); r.leg.setAngularVelocity(-d*7); snd('boing', r.x, .9); ev('word', r.x, r.y - 2.85, 'Slip!', r.i); break } }
  S.traps = S.traps.filter(b => b.t > 0);
}
function shots() {
  for (const s of S.shots) { s.t -= DT; if (s.k === 'bomb') { s.vy += G*DT; const nx = s.x + s.vx*DT, ny = s.y + s.vy*DT; for (const b of [...solids]) { if (nx > b.x - .14 && nx < b.x + b.w + .14 && ny > b.y - .14 && ny < b.y + b.h + .14) { if (s.y <= b.y - .13) { s.vy *= -.4; s.vx *= .75; s.y = b.y - .15 } else if (!b.one) s.vx *= -.5 } } s.x += s.vx*DT; s.y += s.vy*DT; if (s.t < 1.42 && S.R.some(r => r.i !== s.i && !(r.dead > 0) && Math.abs(r.x - s.x) < .5 && Math.abs(r.y - .9 - s.y) < 1.1)) s.t = 0; if (s.t <= 0) boom(s.x, s.y, s.i); continue }
    const n = Math.ceil(Math.hypot(s.vx, s.vy)*DT/.15); for (let j = 0; j < n && s.t > 0; j++) { s.x += s.vx*DT/n; s.y += s.vy*DT/n; for (const b of solids) if (!b.one && s.x > b.x && s.x < b.x + b.w && s.y > b.y && s.y < b.y + b.h) { s.t = 0; ev('spark', s.x, s.y); if (s.k === 'hook') hooked(S.R[s.i], s); if (b.hp && s.k !== 'rocket' && s.dmg) { b.hp -= s.dmg; b.by = s.i; if (b.hp <= 0) shatter(b) } break }
      for (const p of S.props) if (s.t > 0 && !(p.cool > 0) && s.k !== 'hook' && s.k !== 'swap' && Math.abs(s.x - p.x) < p.w/2 + .06 && Math.abs(s.y - p.y) < p.h/2 + .06) { p.cool = .12; const d = Math.sign(s.vx); kick(p, d*rnd(6, 3.5), -rnd(4.5, 2.5), d*rnd(12, 5)); ev('spark', s.x, s.y); snd('knock', s.x, .4) }
      for (const r of S.R) if (r.i !== s.i && !(r.dead > 0) && !r.aboard) { const p = r.top.getLocalPoint(V(s.x, s.y)), q = r.leg.getLocalPoint(V(s.x, s.y)); if (Math.abs(p.x) < .27 && p.y > -S.head.top - .03 && p.y < .36 || Math.abs(q.x) < .24 && q.y > -.4 && q.y < .44) { s.t = 0; const me = S.R[s.i]; if (s.k === 'hook') hooked(me, s, r); else if (s.k === 'swap') { if (!(me.dead > 0) && !me.aboard && !(r.shield > 0)) swap(me, r) } else if (s.k === 'freeze') { if (!(r.shield > 0 || r.inv > 0)) { hurt(r, s.i, s.dmg, Math.sign(s.vx)*1.5, -.5); if (!(r.dead > 0)) { r.ice = 2.2; r.dir = 0; r.ch = 0; r.buf = 0; snd('freeze', r.x); ev('chill', r.x, r.y - 1) } } } else if (s.k !== 'rocket') hurt(r, s.i, s.dmg, Math.sign(s.vx)*(s.k === 'glove' ? 15 : s.k === 'sniper' ? 9 : s.k === 'uzi' ? 1.3 : 3.2), s.k === 'glove' ? -5 : -1.6), s.k === 'glove' && snd('bonk', r.x) } }
      if (s.t <= 0 && s.k === 'rocket') boom(s.x, s.y, s.i) } if (s.k === 'rocket') ev('trail', s.x, s.y) }
  S.shots = S.shots.filter(s => s.t > 0);
}

/* ---------- the getaway ----------
   Its doors are open from the start. The first one in scores and sets it moving; it pulls straight off, and anybody quick enough to
   catch it scores as well. */
const LEAVE = 1.6, HASTE = 1.8;
/* Each getaway: gate height, how it moves off (right, up) after t seconds, where counts as aboard, and where the two winners stand. */
const box = (x, y, d, a, b, top, low) => x > a && x < b && y > -top - d.oy && y < -low - d.oy;
const RIDES = {
  truck:   { gate: 3.4, bed: [[.3, .6, 4.6, .6], [4.6, 3.4, .3, 3.4]], at: t => [.2*t + .42*t*t, 0], inside: (x, y, d) => box(x, y, d, .6, 4.4, 3.2, d.left ? .2 : -.3), seat: n => [2.9 - n*1.1, .62] },
  loco:    { gate: 5, at: t => [.12*t + .34*t*t, 0], inside: (x, y, d) => box(x, y, d, .6, 4.4, 3.2, -.3), seat: n => [2.3 - n*.95, .02] },
  chopper: { hang: 1, at: t => [.22*t*t, .08*t + .24*t*t], inside: (x, y, d) => Math.abs(x) < .6 && y < -.7 && y - 1.7 < -.15 - d.oy, seat: n => [n > .3 ? .12 : 0, 1.3 - n*1.75] },
  boat:    { gate: 3.4, bed: [[.2, -.35, 4.8, .5], [4.8, 3, .2, 3.4]], at: t => [.2*t + .42*t*t, 0], inside: (x, y, d) => box(x, y, d, .5, 4.6, 3, -.9), seat: n => [2.5 - n*1, -.35] },
  plane:   { gate: 3.4, at: t => [.15*t + .36*t*t, 0], inside: (x, y, d) => box(x, y, d, .9, 5, 3.4, -.3), seat: n => [3.4 - n*1.1, .5] },
  balloon: { at: t => [.08*t*t, .06*t + .11*t*t], inside: (x, y, d) => box(x, y, d, -1, 1, 3, .75), seat: n => [.35 - n*.7, 1.1], floor: .8 },
  coaster: { gate: 3.4, bed: [[.3, .65, 4.2, .65], [4.5, 2.6, .3, 2.6]], at: t => { const x = .2*t + .4*t*t; return [x, Math.max(0, x - 2.2)*.35] }, inside: (x, y, d) => box(x, y, d, .5, 4.4, 3.2, d.left ? .1 : -.3), seat: n => [2.8 - n*1.4, .66] },
  elephant: { gate: 3.4, bed: [[.3, .6, 4.6, .6], [4.6, 3.4, .3, 3.4]], at: t => [.25*t + .36*t*t, 0], inside: (x, y, d) => box(x, y, d, .6, 4.4, 3.2, d.left ? .2 : -.3), seat: n => [2.9 - n*1.3, .62] },
  drill:    { gate: 3.4, bed: [[.3, .65, 4.6, .65], [4.8, 3.4, .3, 3.4]], at: t => [.15*t + .4*t*t, 0], inside: (x, y, d) => box(x, y, d, .6, 4.6, 3.2, d.left ? .2 : -.3), seat: n => [2.9 - n*1.3, .66] },
  whale:   { gate: 3.4, bed: [[.2, -.35, 4.8, .5], [4.8, 3, .2, 3.4]], at: t => [.2*t + .42*t*t, 0], inside: (x, y, d) => box(x, y, d, .5, 4.6, 3, -.9), seat: n => [2.7 - n*1.1, -.35] },
  coach:   { gate: 3.4, bed: [[.3, .6, 4.6, .6], [4.6, 3.4, .3, 3.4]], at: t => [.25*t + .38*t*t, Math.max(0, t - 1.2)**2*.12], inside: (x, y, d) => box(x, y, d, .6, 4.4, 3.2, d.left ? .2 : -.3), seat: n => [2.9 - n*1.3, .62] },
  dragon:  { gate: 3.4, bed: [[.3, .65, 4.2, .65], [4.5, 2.2, .3, 2.2]], at: t => [.1*t + .16*t*t, .05*t + .15*t*t], inside: (x, y, d) => box(x, y, d, .5, 4.4, 3, d.left ? .1 : -.3), seat: n => [2.9 - n*1.4, .66] },
  ufo:     { at: t => [.05*t*t, .04*t + .16*t*t], inside: (x, y, d) => Math.abs(x) < 1.15 && y < -.9 && y > -5.4 - d.oy, seat: (n, r) => { const up = Math.min(1, (S.clock - r.since)/1.3); return [Math.sin(S.clock*2 + n*3)*.25 + (.4 - n*.9), 1 + up*(1.9 - n*.7)] } },
  rocket:  { gate: 4.4, floor: .4, at: t => [0, .1*t + .2*t*t], inside: (x, y, d) => box(x, y, d, .5, 2.6, 4.2, .1), seat: n => [1.9 - n*.85, .75] }
};
const rideAt = t => RIDES[S.map.ride].at(t*HASTE), inRide = (x, y, d = S.ride) => RIDES[S.map.ride].inside(x - S.map.goal - d.ox, y, d);
function board(r) { const d = S.ride; r.aboard = d.crew.push(r.i); if (r.aboard === 1) S.took = S.t; r.since = S.clock; r.trip = 0; r.gun = null; r.dir = 0; r.ch = 0; r.shield = 0; r.squash = 0; r.ice = 0; r.zip = null; S.tot[r.i][r.aboard > 1 ? 'second' : 'first']++; S.score[r.i]++; snd('win', -1); ev('win', r.x, r.y - 1); if (!S.trial) ev('feed', -1, r.i, 'win') }
function seat(r) { const m = S.map, d = S.ride, n = r.slot = (r.slot ?? r.aboard - 1) + ((r.aboard - 1)*(d.crew.length > 2 ? .6 : 1) - (r.slot ?? r.aboard - 1))*.08, sway = Math.sin(S.clock*4 + n*2), q = RIDES[m.ride].seat(n, r), x = m.goal + d.ox + q[0], y = -q[1] - d.oy, a = m.ride === 'chopper' ? sway*.08 : m.ride === 'ufo' ? sway*.35 : 0;
  for (const [b, h] of [[r.leg, -.42], [r.top, -1.12]]) { b.setTransform(V(x - Math.sin(a)*h, y + h), a); b.setLinearVelocity(V(0, 0)); b.setAngularVelocity(0) } r.face = 1; r.touch = 0; sync(r) }
function fallen() { // a short wait first, in case both go over together
  if (S.phase === 'play' && S.t > 30 && S.arm !== 'rocket') { S.arm = 'rocket'; for (const r of S.R) { r.gun = S.arm; r.cool = .6; ev('word', r.x, r.y - 2.85, 'Rockets!', r.i) } snd('alarm', -1, .5) } // nobody down yet: time to finish it
  if (S.phase !== 'play' || !S.R.some(r => r.dead > 0)) { S.fell = 0; return } if ((S.fell += DT) < .07) return;
  const w = S.R.find(r => !(r.dead > 0)); S.winner = w ? w.i : -1; if (w) { S.score[w.i]++; S.tot[w.i].first++; snd('win', -1); ev('win', w.x, w.y - 1) } S.phase = 'over'; S.t = .4;
}
/* A match is only won by being ahead: level at the top means another round. */
function leader() { const top = Math.max(...S.score), at = S.R.filter(r => S.score[r.i] === top); return top >= S.need && at.length === 1 ? at[0] : null }
function ride() {
  if (S.duel) fallen(); const m = S.map, d = S.ride; if (!S.duel && !d.near && S.phase === 'play' && S.R.some(r => !(r.dead > 0) && r.x > m.goal - 9)) { d.near = 1; snd({ chopper: 'heli', elephant: 'trumpet', dragon: 'roar', whale: 'whale', coach: 'neigh' }[m.ride] || 'alarm', m.goal, .7) }
  if (d.on === 2) { d.t += DT; if (d.left) { d.lt += DT; [d.ox, d.oy] = rideAt(d.lt) } }
  if (d.on === 2 && S.phase === 'play') {
    for (const r of S.R) if (!(r.dead > 0) && !r.aboard && S.phase === 'play' && inRide(r.x, r.y)) { board(r); if (d.crew.length === 1) { S.winner = r.i; d.left = 1; d.lt = 0; for (const s of solids.filter(s => s.kind === 'bed' || s.kind === 'hide')) { world.destroyBody(s.b); solids.splice(solids.indexOf(s), 1) } } if (d.crew.length === S.R.length) { S.phase = 'over'; S.t = 0 } }
    if (d.left && d.lt > LEAVE) { S.phase = 'over'; S.t = .6 } }
  for (const r of S.R) if (r.aboard) seat(r);
  if (S.phase === 'over') for (let i = 0; i < S.humans; i++) { const f = keys[i + 'F']; if (!f) S.free[i] = S.t > .9; else if (S.free[i]) S.t = 4 } // tap your weapon key to get on with it
  if (S.phase === 'over' && S.t > (S.duel ? 2.2 : 3)) { const champ = leader(); if (champ) { S.winner = champ.i; S.phase = 'done'; snd('match', -1); ev('done') } else { S.n++; round() } }
}

/* ---------- computer racers ---------- */
const ahead = (s, t) => { if (!s.move) return s; const [x, y] = spot(s, S.clock0 + t); return { ...s, x, y } }; // where a moving thing will be t seconds from now
function fly(x, y, d, k, base, from) {
  let [vx, vy] = aim(d, k, from), h = 1/40, hitw = 0; const near = solids.filter(s => s.x < x + 22 && s.x + s.w > x - 22), wait = k*JUMP.full; if (base) { vx += base.vx; vy += Math.min(0, base.vy); x += base.vx*wait }
  for (let i = 0; i < 170; i++) {
    const ox = x, oy = y; if (S.ride.left && inRide(x, y)) return { x: x + 20, y, hitw, s: { x: x - 9, w: 60 } }; vy += S.G*JUMP.g*h; x += vx*h;
    if (vy > -3.5) for (const [x1, h1, x2, h2] of S.map.zips || []) { const q = (x - x1)/(x2 - x1); if (q > 0 && q < .8 && Math.abs(y - 1.95 + h1 + (h2 - h1)*q) < .3) return { x: x2, y: -h2 + 1.9, hitw, s: { x: x2 - 5, w: 10 } } }
    for (const q of near) { if (q.one || q.glass) continue; if (q.kind === 'step') { if (i > 5 && x > q.x && x < q.x + q.w && y >= q.y && y < q.y + .8) return { x, y: q.y, hitw, s: { x: x - 3, w: 6, kind: 'step' } }; continue } const s = ahead(q, wait + i*h); if (x + .22 > s.x && x - .22 < s.x + s.w && y > s.y + .03 && y - 1.75 < s.y + s.h) { x = ox; if (!hitw && y > s.y + .3) { vx = -Math.sign(vx)*2.5; if (vy < 0) vy *= .7 } hitw = 1; break } }
    y += vy*h;
    for (const q of near) { const s = ahead(q, wait + i*h); if (x + .2 > s.x && x - .2 < s.x + s.w) { if (vy > 0 && oy <= s.y + .08 && y >= s.y) return { x, y: s.y, hitw, s }; if (!s.one && vy < 0 && y - 1.75 < s.y + s.h && y > s.y + s.h) { y = oy; vy = 0 } } }
    if (y > 4) return null } return null;
}
function think(r) {
  const b = r.brain, K = r.i, hard = S.skill > 1, easy = S.skill < 1, set = (n, v) => keys[K + n] = v; if (b.hold > 0) { if ((b.hold -= DT) <= 0) { set('L', 0); set('R', 0); b.wait = hard ? rnd(.05, .02) : easy ? rnd(.6, .25) : rnd(.22, .03) } }
  set('F', 0); if (r.gun) { b.aim = (b.aim || 0) - DT; if (b.aim <= 0) { b.aim = rnd(.25, .08); b.shoot = r.gun === 'banana' ? S.R.some(q => q !== r && (r.x - q.x)*r.face > .5 && Math.abs(r.x - q.x) < 6) && r.touch > 0 : r.gun === 'shield' || r.gun === 'medkit' ? r.hp < 90 || Math.random() < .1 : r.gun === 'bat' ? r.mark && r.mark.d < 1.7 : r.gun === 'jetpack' ? r.x < S.map.goal - 5 && Math.random() < .75 : r.mark && r.mark.open && !(r.gun === 'swap' && r.mark.x < r.x) && r.mark.d < ({ shotgun: 5, glove: 3, blower: 5, bomb: S.duel ? 13 : 7 }[r.gun] || (S.duel && !easy ? 40 : 11)) && Math.random() < (S.duel ? hard ? 1 : easy ? .035 : .4 : hard ? .22 : easy ? .05 : .1) } if (b.shoot) { set('F', GUNS[r.gun].auto ? 1 : S.clock*8 % 1 < .5 ? 1 : 0) } }
  if (b.wait > .12 && r.touch > 0 && solids.some(s => s.step > 0 && r.x > s.x - .2 && r.x < s.x + s.w + .2 && Math.abs(s.y - r.y) < .15)) b.wait = .12; // it's giving way: go
  if (S.duel) { // keep a sensible distance, face the other one, stay off the edges
    if (!easy && r.touch > 0) { const on = solids.find(s => r.x > s.x - .3 && r.x < s.x + s.w + .3 && Math.abs(s.y - r.y) < .2); if (on && on.w > 7 && Math.min(r.x - on.x, on.x + on.w - r.x) < (hard ? 3 : 2)) b.wait = Math.min(b.wait, hard ? .03 : .12) }
    if (b.hold > 0 || r.touch <= 0 || Math.abs(r.a) > 1.1 || (b.wait -= DT) > 0) return; const [e0, e1] = S.map.duel, q = S.R[1 - r.i], to = Math.sign(q.x - r.x) || 1, melee = ['bat', 'glove'].includes(r.gun); if (!easy && melee && !(q.dead > 0) && Math.abs(q.x - r.x) < (r.gun === 'bat' ? 1.5 : 2.4) && Math.abs(q.y - r.y) < 1.2) { b.wait = hard ? .12 : .3; return } want = Math.max(e0 + 2, Math.min(e1 - 2, q.x - to*(melee ? 1.2 : r.mark && !r.mark.open ? 1 : 4.5))); let best = null;
    for (const d of [1, -1]) for (let k = 0; k <= .8; k += .1) { const f = fly(r.x, r.y, d, k, r.base, r.lean); if (!f || f.x < e0 + .9 || f.x > e1 - .9) continue; const edge = Math.min(f.x - f.s.x, f.s.x + f.s.w - f.x), v = -Math.abs(f.x - want) + (d === to ? 2.4 : 0) + rnd(1.5) - (easy || r.mark && !r.mark.open ? 0 : Math.max(0, (hard ? 3.2 : 2) - edge)*(hard ? 2.5 : 1.5)); if (!best || v > best.v) best = { v, d, k } }
    if (!best && !easy) { const inw = r.x < (e0 + e1)/2 ? 1 : -1; if (r.lean*inw < .05 && (b.held = (b.held || 0) + 1) < 12) { b.wait = .1; return } } b.held = 0; // no safe landing from this lean: stand up first
    const c = best || { d: r.x < (e0 + e1)/2 ? 1 : -1, k: .2 }; b.hold = Math.max(.03, (c.k + rnd(1, -1)*(hard ? .03 : easy ? .16 : .09))*JUMP.full); set(c.d > 0 ? 'R' : 'L', 1); return
  }
  const m = S.map, up = (m.way || []).find(q => r.x > q.x0 && r.x < q.x1 && -r.y < q.top - .3);
  if (easy && b.wait > .45) b.wait = up ? .35 : Math.min(b.wait, .8);
  // tipped flat with a long clear run ahead: skim along it, as a player would
  if (!easy && !up && b.hold <= 0 && r.touch > 0 && r.lean > .8 && (b.wait -= DT) <= 0) { const on = solids.find(s => r.x > s.x && r.x < s.x + s.w && Math.abs(s.y - r.y) < .2);
    if (on && !on.move && on.x + on.w - r.x > 7 && r.x < m.goal - 6 && !(m.way || []).some(q => q.x0 > r.x - 1 && q.x0 < r.x + 4) && !solids.some(s => s !== on && !s.one && s.x > r.x && s.x < r.x + 6 && s.y < r.y - .2 && s.y + s.h > r.y - 2)) { b.hold = hard ? .04 : rnd(.1, .05); set('R', 1); return } }
  if (b.hold > 0 || r.touch <= 0 || Math.abs(r.a) > 1.1 || (b.wait -= DT) > 0) return;
  if (up) { // at the foot of a climb: the next step up is what counts, even if it is behind you
    const [tx, th, what] = up.go.find(q => q[1] > -r.y + .4 || q[2] === 'vent' && -r.y < 1 || q[2] === 'over' && r.x < q[0] - 2.6) || up.go.at(-1), on = solids.find(s => s.move && r.x > s.x - .2 && r.x < s.x + s.w + .2 && Math.abs(s.y - r.y) < .3);
    if (what === 'vent' && Math.abs(r.x - tx) < .75) { const w = m.winds.find(w => r.x > w[0] && r.x < w[1] && !w[2]), to = up.go[1][0]; const q = w ? S.clock0 % w[6] : 0; if (q > .1 && q < w[6] - .12 || Math.abs(r.lean) > .3) { b.wait = .04; return } b.hold = rnd(.35, .85); set(to > r.x ? 'R' : 'L', 1); return } // the steam does the lifting: lean towards the walkway as it blows
    if (what === 'ride' && on && Math.abs(on.x + on.w/2 - tx) < 2) { b.wait = .15; return } // it will carry you up by itself
    if (Math.abs(r.lean) > .15 && (b.held = (b.held || 0) + 1) < 14) { b.wait = .08; return } b.held = 0; let best = null; const stand = -r.y > 2 && solids.find(s => s.one && r.x > s.x - .2 && r.x < s.x + s.w + .2 && Math.abs(s.y - r.y) < .3);
    for (const d of [1, -1]) for (let k = 0; k <= 1; k += .05) { if (what === 'vent' && d*(tx - r.x) < 0) continue; const f = fly(r.x, r.y, d, k, r.base, r.lean); if (!f) continue; const v = (f.x > up.x1 + .1 && -f.y >= th - .3 ? 2 : what === 'ride' && f.s.move ? 1 : stand && Math.abs(f.y - r.y) < .1 && (f.x - r.x)*Math.sign(tx - r.x) > .5 && f.x > stand.x + .35 && f.x < stand.x + stand.w - .35 ? .2 + Math.abs(f.x - r.x)*.2 /* step up to the edge first */ : -Math.abs(f.x - tx) - Math.abs(-f.y - th)*3) + rnd(.4); if (!best || v > best.v) best = { v, d, k } }
    if ((on || what === 'ride') && (!best || best.v < -2.2) && Math.abs(r.x - tx) < 8 && (b.idle = (b.idle || 0) + 1) < 40) { b.wait = .1; return } b.idle = 0; // wait for the ride to come round
    const c = best || { d: tx > r.x ? 1 : -1, k: .3 }; b.hold = Math.max(.03, (c.k + rnd(1, -1)*(hard ? .02 : easy ? .04 : .03))*JUMP.full); set(c.d > 0 ? 'R' : 'L', 1); return
  }
  if (Math.abs(r.x - b.x) < .5) b.stuck++; else b.stuck = 0; b.x = r.x; let best = null;
  for (const d of [1, -1]) for (let k = 0; k <= 1; k += .1) { const f = fly(r.x, r.y, d, k, r.base, r.lean); if (!f) continue; if (f.s.kind === 'ceiling') continue; const edge = Math.min(f.x - f.s.x, f.s.x + f.s.w - f.x); let v = f.x - f.y*.35 - (edge < .2 ? .8 : 0) - k*.2 + rnd(.5); if (['chopper', 'balloon', 'ufo'].includes(m.ride) && r.x > m.goal - 3) v = f.x > r.x + 15 ? 20 : -Math.abs(f.x - m.goal - S.ride.ox)*2 + k*1.4; else if (!r.gun) for (const g of S.guns) if (g.t <= 0 && Math.abs(g.x - f.x) < .6 && Math.abs(g.y + .75 - f.y) < .6) v += 1; if (b.stuck > 2) v = f.x*.25 + rnd(5); if (!best || v > best.v) best = { v, d, k, f: [f.x, f.y, f.s.kind] } }
  if (Math.abs(r.lean) > .3) { // still tipped over: if a jump from upright would be a good deal better, or this one has nowhere to land, get up first
    let up = -99; for (let k = 0; k <= 1; k += .1) { const f = fly(r.x, r.y, 1, k, r.base, 0); if (f && f.s.kind !== 'ceiling') up = Math.max(up, f.x - f.y*.35 - (Math.min(f.x - f.s.x, f.s.x + f.s.w - f.x) < .2 ? .8 : 0) - k*.2) }
    if ((b.held = (b.held || 0) + 1) < 16 && (!best || up > best.v + 1.6)) { b.wait = .09; return }
  } b.held = 0;
  const c = best || { d: 1, k: 1 }; b.want = best && best.f; b.hold = Math.max(.03, (c.k + rnd(1, -1)*(hard ? .03 : easy ? .16 : .09))*JUMP.full); set(c.d > 0 ? 'R' : 'L', 1); if (b.stuck > 4) b.stuck = 0;
}
function start(humans, skill, score, n) { S.tot = [0, 1, 2, 3].map(() => ({ ko: 0, out: 0, fall: 0, first: 0, second: 0, leap: 0 })); S.humans = humans; S.skill = skill; S.score = score || [0, 0, 0, 0]; S.n = n || 0; for (const k in keys) keys[k] = 0; round() }
return { S, keys, TWISTS, fly, spot, ground: (x, y) => { let t = 99; for (const s of solids) if (x > s.x && x < s.x + s.w && s.y >= y - .1 && s.y < t) t = s.y; return t }, MAPS, GUNS, RIDES, gust, DT, LEAVE, leader, JUMP, FEEL, aim, start, round, tick, hand, way, kill };
})();
