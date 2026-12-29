/* Rules, physics and maps. Units are metres, y points down and the street is y = 0. Needs planck. */
const Sim = (() => {
const pl = planck, V = pl.Vec2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a = 1, b = 0) => b + Math.random()*(a - b), DT = 1/120, G = 21;
/* How a jump works. A held key tips the whole body over, slowly at first (`w0`, radians a second) and then faster (`w1`), as far as `max`.
   Letting go leaps the way the body points at that moment, always at speed `v`. In the air the keys do nothing, and gravity is lighter (`g`).
   A landing tips you further forward, and you take a moment to straighten up; leap before that and you dash off low. */
const JUMP = { full: .437, spin: 4.89, wind: .5, max: .934, v: 9.7, g: .641 };
const GUNS = {
  pistol: { name: 'Pistol', ammo: 4, wait: .28, dmg: 34, speed: 30, kick: 1.2, snd: 'pop' }, uzi: { name: 'Uzi', ammo: 16, wait: .075, dmg: 10, speed: 30, kick: .5, auto: 1, spread: .09, snd: 'pop' },
  shotgun: { name: 'Shotgun', ammo: 3, wait: .7, dmg: 17, speed: 27, kick: 5, pellets: 6, spread: .2, life: .22, snd: 'shotgun' }, sniper: { name: 'Sniper', ammo: 2, wait: .9, dmg: 100, speed: 60, kick: 3.5, snd: 'shotgun' },
  rocket: { name: 'Rocket launcher', ammo: 1, wait: .9, dmg: 0, speed: 15, kick: 3, boom: 1, snd: 'launch' },
  blower: { name: 'Leaf blower', ammo: 18, wait: .075, auto: 1 },
  freeze: { name: 'Freeze ray', ammo: 1, wait: .6, dmg: 5, speed: 20, kick: 1, snd: 'zap' }, swap: { name: 'Swap ray', ammo: 1, wait: .8, dmg: 0, speed: 22, kick: 1, life: 1, snd: 'zap' }, bat: { name: 'Bat', ammo: 3, wait: .42 }, glove: { name: 'Boxing glove', ammo: 2, wait: .5, dmg: 14, speed: 17, kick: 1.5, life: .2, snd: 'swish' }, hook: { name: 'Grapple hook', ammo: 2, wait: .6, dmg: 0, speed: 27, kick: 0, life: .34, snd: 'swish' }, banana: { name: 'Banana skins', ammo: 2, wait: .35 }, medkit: { name: 'First aid', ammo: 1, wait: .2 }, bomb: { name: 'Bomb', ammo: 1, wait: .5 }, cannon: { name: 'Hand cannon', ammo: 1, wait: 1.5, dmg: 60, speed: 12.5, kick: 22, life: 3, snd: 'launch' }, rang: { name: 'Boomerang', ammo: 1, wait: .4, dmg: 20 }, shield: { name: 'Shield', ammo: 1, wait: .2 }, jetpack: { name: 'Jetpack', ammo: 1, wait: 0, auto: 1 }
};
const S = { phase: 'menu', t: 0, clock: 0, map: MAPS[0], n: 0, R: [], shots: [], guns: [], bits: [], score: [0, 0, 0, 0], tot: [], order: null, ride: { on: 0, t: 0 }, winner: -1, humans: 2, skill: 1, ev: [], need: 3, stats: { deaths: 0, falls: 0 } }, keys = {};
/* Duels: the same weapon for both, no health, only knocks. Fall off and the other one scores. */
const DUEL = ['pistol', 'shotgun', 'glove', 'bat', 'rocket', 'bomb', 'freeze', 'sniper', 'blower', 'uzi', 'hook', 'swap', 'banana', 'cannon', 'rang'];
/* How far a hit sends you in a duel: speed per hit, the most in one go, and how high. */
const KNOCK = { pistol: [3.2, 3.6, -2.4], uzi: [.45, 3.2, -.3], shotgun: [2, 9.5, -1.4], sniper: [6.6, 6.6, -3.8], glove: [9.5, 9.5, -5.8], bat: [9, 9, -6.8], freeze: [3.4, 3.4, -1], cannon: [8, 8, -4.8], rang: [7, 7, -4.6] };
/* What a hit adds to your damage. The more you have taken, the further the next one sends you. */
const HARM = { pistol: 9, uzi: 1.8, shotgun: 3.5, sniper: 20, glove: 14, bat: 13, freeze: 6, cannon: 19, rang: 11 }, fling = r => Math.min(2.6, .45 + (r.pct || 0)*.0105);
const PAUSE = { freeze: 1.8, sniper: 1.9, cannon: 1.9, swap: 2, hook: 1.1, banana: 1.1, rang: .3 };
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
    a.sunk = b; b.sunk = a; const d = (a.leg.getPosition().x + a.top.getPosition().x - b.leg.getPosition().x - b.top.getPosition().x || 1) > 0 ? 1 : -1, up = S.jam[k] > .9 && (a.y < b.y ? a : b); for (const [q, e] of [[a, d], [b, -d]]) if (!q.zip) for (const o of [q.rig]) { const v = o.getLinearVelocity(); o.setLinearVelocity(V(v.x*e < 3 ? v.x + e*50*DT : v.x, up === q ? Math.min(v.y, -3) : v.y)) } } }
function slide(r) { const z = r.zip, L = Math.hypot(z.x2 - z.x1, z.y2 - z.y1); z.v = Math.min(11, z.v + 7*DT); for (const q of S.R) if (q !== r && q.zip && q.zip.x1 === z.x1 && q.zip.k > z.k && (q.zip.k - z.k)*L < .72) { q.zip.v = Math.max(q.zip.v, z.v*.95); z.v = Math.min(z.v, q.zip.v*.9) } /* riders on one line queue up, and the one behind shoves */ z.k += z.v*DT/L; const x = z.x1 + (z.x2 - z.x1)*z.k, y = z.y1 + (z.y2 - z.y1)*z.k, a = -.16 - z.v*.03, vx = z.v*(z.x2 - z.x1)/L, vy = z.v*(z.y2 - z.y1)/L;
  r.rig.setTransform(V(x - Math.sin(a)*1.97, y + Math.cos(a)*1.97), a); r.rig.setLinearVelocity(V(vx, vy)); r.rig.setAngularVelocity(0); r.base = { vx: vx*.55, vy: 0 }; r.touch = .1; if (Math.random() < .25) ev('spark', x, y); if (z.k >= .97) { r.zip = null; r.zipT = .5; r.touch = 0; r.base = null } }

/* ---------- racers: one stiff body, a tall box standing on its feet ----------
   Everything it does comes from its weight and its feet: it topples when they stop, and pushes itself up again. leg and top are only places on it, for drawing and aiming. */
const WIDE = .23, TALL = 1.83, spotOn = (b, h) => ({ getPosition: () => b.getWorldPoint(V(0, -h)), getWorldCenter: () => b.getWorldPoint(V(0, -h)), getAngle: () => b.getAngle(), getWorldPoint: v => b.getWorldPoint(V(v.x, v.y - h)), getLocalPoint: p => { const q = b.getLocalPoint(p); return V(q.x, q.y + h) }, getLinearVelocity: () => b.getLinearVelocity() });
const low = a => WIDE*Math.abs(Math.sin(a)) + Math.max(0, -TALL*Math.cos(a)), turnTo = (r, a) => { const p = r.rig.getPosition(); r.rig.setTransform(V(p.x, p.y + low(r.rig.getAngle()) - low(a)), a) }; // turn, with the lowest corner staying on the floor
function build(r, x, y) { r.lean = 0; r.turn = 0; r.off = 0; r.heavy = 0;
  if (r.rig) world.destroyBody(r.rig); const f = { density: .8, friction: .4, restitution: 0, filterCategoryBits: 2 << r.i, filterMaskBits: 0xffff ^ (2 << r.i) }, e = .04, b = r.rig = world.createBody({ type: 'dynamic', bullet: true, angularDamping: .05, position: V(x, y) }); b.setUserData({ r });
  b.createFixture(pl.Polygon([V(-WIDE + e, 0), V(WIDE - e, 0), V(WIDE, -e), V(WIDE, e - TALL), V(WIDE - e, -TALL), V(e - WIDE, -TALL), V(-WIDE, e - TALL), V(-WIDE, -e)]), f); if (S.head === BIG) b.createFixture(pl.Circle(V(0, -1.8), BIG.r), { ...f, density: .1 });
  // As wide as the drawing, and only felt by other racers: people bump shoulders where you see their shoulders, while ledges and gaps keep using the slimmer body above.
  const wide = { density: 0, friction: 0, filterCategoryBits: 8, filterMaskBits: 8 }; b.createFixture(pl.Box(.27, .34, V(0, -.42)), wide); b.createFixture(pl.Box(.28, .32, V(0, -1.12)), wide); b.createFixture(pl.Box(S.head.r*1.3, S.head.r*.8, V(0, S.head.y - 1.12)), wide);
  r.leg = spotOn(b, .42); r.top = spotOn(b, 1.12);
  Object.assign(r, { dead: 0, hp: 100, ch: 0, dir: 0, touch: 0, air: 0, gun: null, ammo: 0, cool: 0, trip: 0, shield: 0, ice: 0, zip: null, zipT: 0, base: null, inv: 1, fuel: 0, fHeld: 0, kickA: 0, jet: 0, lock: 0, hops: 0, sunk: null, out: 0, pct: 0 }); const g = { rockets: 'rocket', brawl: 'bat' }[S.twist]; if (g && (g === 'bat' || !r.armed)) { r.armed = 1; r.gun = g; r.ammo = GUNS[g].ammo; r.fHeld = 1 } if (S.duel) { r.gun = S.arm; r.fHeld = 1 } sync(r);
}
function sync(r) { const a = r.leg.getWorldPoint(V(0, .42)), v = r.rig.getLinearVelocity(); r.x = a.x; r.y = a.y; r.vx = v.x; r.vy = v.y; r.a = norm(r.top.getAngle()) }
const racer = i => ({ i, kos: 0, hp: 100, face: 1, best: 0, bot: i >= S.humans || !!S.demo, brain: { wait: (i + S.n) % 4*.26 + rnd(.2), hold: 0, x: 0, stuck: 0 } });
function wall([x, top, w, h, kind, o]) { const b = world.createBody({ type: o?.move ? 'kinematic' : 'static', position: V(x + w/2, -top + h/2) }); b.createFixture(pl.Box(w/2, h/2), { friction: .7, filterCategoryBits: 1 }); const s = { ...o, x, y: -top, w, h, kind, b, x0: x, y0: -top, vx: 0, vy: 0, wx: x, wy: -top }; if (s.move) { [s.x, s.y] = spot(s, S.clock0); s.wx = s.x; s.wy = s.y; b.setPosition(V(s.x + w/2, s.y + h/2)) } b.setUserData({ s }); solids.push(s); return s }
/* A slope is one smooth wedge to stand on. For everything that only looks at boxes (shots, computer racers, coming back to life) it is also a row of thin columns under its surface. */
function slope([x, h, X, H, v = 0, kind]) { const one = kind === 'deckr' ? 1 : 0; /* a ramp you can walk under and jump up through */ const b = world.createBody({ type: 'static' }), k = Math.hypot(X - x, H - h), n = Math.round((X - x)/.25), w = (X - x)/n; b.createFixture(pl.Polygon([V(x, -h), V(X, -H), V(h < H ? X : x, -Math.min(h, H))]), { friction: .9, filterCategoryBits: 1 });
  b.setUserData({ s: { ramp: 1, thin: one, kind: 'ramp', x, y: -Math.max(h, H), w: X - x, h: Math.abs(H - h), tx: (X - x)/k, ty: (h - H)/k, vx: (X - x)/k*v, vy: (h - H)/k*v, at: q => -h - (H - h)*clamp((q - x)/(X - x), 0, 1) } }); for (let i = 0; i < n; i++) solids.push({ soft: 1, one, kind: 'step', x: x + i*w, y: -h - (H - h)*(i + .5)/n, w, h: Math.max(.2, h + (H - h)*(i + .5)/n - Math.min(h, H)), vx: 0, vy: 0 }) }
function round() {
  const m = S.map = S.big ? S.big.map : S.duel ? ARENAS[(S.n + (S.from || 0)) % ARENAS.length] : MAPS[S.order ? S.order[S.n % S.order.length] : S.n % MAPS.length]; const pool = Object.keys(TWISTS).filter(k => k !== S.twist && !(k === 'low' && m.grav) && !(k === 'ice' && ['jungle', 'snow'].includes(m.theme))); S.twist = S.big ? S.big.twist : S.duel && S.twists ? pool[Math.random()*pool.length | 0] : null; S.head = S.twist === 'heads' ? BIG : HEAD; S.traps = []; S.next = 2; S.free = []; world = new pl.World({ gravity: V(0, S.G = G*(S.twist === 'low' ? Math.min(.6, m.grav || 1) : m.grav || 1)) }); solids = S.solids = []; S.clock0 = 0; S.back = []; m.solids.forEach(wall); (m.duel ? [] : m.ramps || []).forEach(slope); if (!S.duel) wall([m.len + 4.6, 20, 2, 34, 'edge']); if (!S.duel) { for (const [x, h, w, k] of RIDES[m.ride].bed || []) wall([m.goal + x, h, w, k, 'bed']); if (RIDES[m.ride].gate) wall([m.goal + (m.ride === 'rocket' ? 2.9 : 5.1), 40, .2, 40, 'bed']) }
  world.on('pre-solve', c => { const a = c.getFixtureA().getBody().getUserData(), b = c.getFixtureB().getBody().getUserData(), s = a.s || b.s, r = a.r || b.r; if (a.r?.aboard || b.r?.aboard) return c.setEnabled(false); if (a.r && b.r) { if (a.r.ghost || b.r.ghost || a.r.dead > 0 || b.r.dead > 0 || a.r.zip && b.r.zip || a.r.sunk === b.r) return c.setEnabled(false); if (a.r.zip || b.r.zip) { const z = a.r.zip ? a.r : b.r, o = z === a.r ? b.r : a.r; if (!(S.clock - o.hitAt < .5 && o.last === z.i)) snd('bonk', o.x, .8); o.last = z.i; o.hitAt = S.clock } c.setFriction(0); c.setRestitution(.25); return } if (r && (r.zip || s?.gone)) return c.setEnabled(false); if (s?.thin && r && r.foot > s.at(r.x) + .28) return c.setEnabled(false); if (s && s.one && r && !kept(r, s) && (r.foot > s.y + .12 + Math.max(0, s.vy*.05) || r.vy - s.vy < -.5)) return c.setEnabled(false); if (s?.glass && r && Math.abs(r.vx) > 2.6) { S.brk.push(s); return c.setEnabled(false) } if (r) { const body = a.r ? c.getFixtureA().getBody() : c.getFixtureB().getBody(), up = lift(c, body) < -.8 && (!s || r.foot < (s.ramp ? s.at(r.x) + .3 : s.y + (s.one && kept(r, s) ? .42 : .16))); c.setFriction(up && !(r.ice > 0) && !s?.ramp ? s?.ice || S.twist === 'ice' && s && !s.move && !s.belt ? .02 : .4 : 0); const go = up ? (s?.belt || 0) : 0; if (go) c.setTangentSpeed((c.getFixtureA().getBody() === body ? 1 : -1)*go) } });
  if (S.duel) { S.arm = { rockets: 'rocket', brawl: 'bat' }[S.twist] || DUEL.filter(k => k !== S.arm)[Math.random()*(DUEL.length - 1) | 0]; S.R = [0, 1].map(racer); S.R.forEach((r, i) => { const side = (i + S.n) % 2, x = m.at[side]; /* sides swap every round */ r.face = side ? -1 : 1; build(r, x, Math.min(...solids.filter(s => x > s.x && x < s.x + s.w && !s.one).map(s => s.y)) - .02) }) } else {
  S.R = [0, 1, 2, 3].filter(i => i < S.humans || S.skill > 0).map(racer); const order = S.R.map(r => r.i).sort((a, b) => ((a + S.n) % 4) - ((b + S.n) % 4)); for (const r of S.R) build(r, m.start + order.indexOf(r.i)*1.05 - .9, -.02) }
  S.guns = m.guns.filter(q => !S.trial || S.easy || ['hook', 'jetpack'].includes(q[2])).map(([x, y, k]) => ({ x, y: -y - (S.duel ? .75 : 1.9), k, t: 0 })); S.shots = []; litter(m); S.brk = []; S.jam = {}; S.ride = { on: S.duel ? 0 : 2, t: 9, lt: 0, left: 0, near: 0, ox: 0, oy: 0, crew: [] }; S.winner = -1; S.phase = 'ready'; S.t = 0; S.big?.begin(); ev('round');
}

/* ---------- loose things ----------
   Boxes, cones, suitcases: they rest on the map and on each other. Racers go straight through and send them flying, so they never block a jump. */
function litter(m) {
  S.props = []; if (S.duel || typeof LITTER === 'undefined') return; for (const [x, h, ...ks] of (LITTER[m.name] || []).map(q => q[0] >= m.cut ? [q[0] + m.by, ...q.slice(1)] : q)) { let y = -h - .01; for (const k of ks) { const K = LOOSE[k], b = world.createBody({ type: 'dynamic', position: V(x, y - K.h/2), linearDamping: .15, angularDamping: K.round ? .7 : 1.4 }), f = { density: .4, friction: .55, restitution: .22, filterCategoryBits: 16, filterMaskBits: 17 }; b.setUserData({ prop: 1 }); b.createFixture(K.round ? pl.Circle(K.h/2) : pl.Box(K.w/2, K.h/2), f); S.props.push({ k, b, w: K.w, h: K.h, zip: K.zip, x, y: y - K.h/2, a: 0, wx: x, wy: y - K.h/2, wa: 0, cool: 0 }); y -= K.h + .01 } } }
function kick(p, vx, vy, spin) { p.b.setAwake(true); p.b.setLinearVelocity(V(clamp(vx*p.zip, -15, 15), clamp(vy*p.zip, -12, 9))); p.b.setAngularVelocity(clamp(spin, -14, 14)) }
function loose() {
  for (const p of S.props) { const q = p.b.getPosition(); p.wx = p.x; p.wy = p.y; p.wa = p.a; p.x = q.x; p.y = q.y; p.a = p.b.getAngle(); p.cool -= DT; if (p.y > 6) p.gone = 1; if (p.cool > 0) continue;
    for (const r of S.R) if (r.leg && !r.aboard && !(r.dead > 0) && Math.abs(r.x + Math.sin(r.a)*.6 - p.x) < .3 + p.w/2 && r.y > p.y - p.h/2 + .04 && r.y - 1.8 < p.y + p.h/2) { const u = p.b.getLinearVelocity(), v = Math.hypot(r.vx - u.x, r.vy - u.y); if (v < 2.2) continue; p.cool = 1.8; const d = Math.sign(r.vx) || r.face; kick(p, r.vx*rnd(.4, .25) + d*.6, -1.2 - Math.abs(r.vx)*rnd(.22, .1), r.vx*rnd(.6, .2)); ev('snd', 'knock', p.x, .35); break } }
  if (S.props.some(p => p.gone)) S.props = S.props.filter(p => { if (p.gone) world.destroyBody(p.b); return !p.gone }) }
const kept = (r, s) => r.perch === s && S.clock - r.perchT < .12 && r.foot < s.y + .45; // already standing or lying on this ledge: getting up must not push your feet through it
const blast = (x, y, far, push) => { for (const p of S.props) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy); if (d < far) { const k = push*(1 - d/far*.7); p.cool = .2; kick(p, dx/(d || 1)*k, dy/(d || 1)*k - k*.55, dx*4) } } };

/* ---------- jumping ---------- */
function leap(r, d) {
  // The push goes the way your head points, on top of the speed you already have. Upright that is a hop; tipped over it is a leap; nearly flat, tap after tap, it is a sprint along the ground.
  const v = r.rig.getLinearVelocity(), bx = r.base ? r.base.vx : 0, most = S.duel ? 6 : slopeBy(r) ? 10 : SKIM, [px, py] = toward(r.lean, r), h = Math.abs(r.lean), vx = clamp(v.x - bx + px, -most, most) + bx, vy = Math.max(-JUMP.v, Math.min(0, v.y) + py); r.run = Math.abs(vx);
  const up = r.cling > 0 && r.lean*r.side > -.12; if (up) turnTo(r, 0); r.cling = 0; /* off a wall: straight up it, or away from it */ r.rig.setFixedRotation(false); r.rig.setLinearVelocity(up ? V(r.side*1.2, -JUMP.v*(r.load ?? 1)) : V(vx, vy)); r.rig.setAngularVelocity(h > EVEN && !up ? -r.lean*.956 : 0); r.off = h > EVEN ? .02 : 0; /* the last touch of the floor sets you turning slowly upright */ r.turn = 0;
  if (r.zip) { r.zip = null; r.zipT = .45 } r.touch = 0; r.lock = .12; r.face = d; r.squash = -.13; r.heavy = 0; snd(h > .5 ? 'jump2' : 'jump', r.x, .5); ev('dust', r.x, r.y, 3 + Math.round(h*5)); S.tot[r.i].leap++;
}
const slopeBy = r => !S.duel && (S.map.ramps || []).find(([x, h, X, H]) => r.x > x - .6 && r.x < X + .6 && r.foot > -h - (H - h)*clamp((r.x - x)/(X - x), 0, 1) - .8 && r.foot < -Math.min(h, H) + .4); // on a slope or steps, or right at the end of one
const SKIM = 24; // the fastest you can go along the ground, metres a second
const EVEN = 7.2/57.3; // closer to upright than this counts as standing
const power = r => S.duel ? 7.2 : JUMP.v*(r?.load ?? 1); // duels are fought on platforms: shorter hops there
const toward = (a, r) => [Math.sin(a)*power(r), -Math.cos(a)*power(r)]; // the push for a lean
const aim = (d, h, from = 0, r) => { const t = h*JUMP.full; return toward(d*Math.max(from*d, Math.min(JUMP.max, from*d + JUMP.spin*t*t)), r) }; // the push after holding a key for a part h of the time a full lean takes
function tilt(r, d, live) {
  r.lean = norm(r.rig.getAngle()); if (r.ice > 0 || r.trip > 0 || r.zip || !live) { if (r.turn) { r.turn = 0; r.rig.setFixedRotation(false) } if (r.ice > 0 || r.zip) { r.lean = 0; return } if (r.trip > 0) return }
  if (r.turn && d !== r.turn) { r.turn = 0; r.rig.setFixedRotation(false) }
  if (!r.turn && d && live && r.touch > 0 && r.lock <= 0) { r.turn = d; r.turnT = 0; r.rig.setFixedRotation(true) } // a key takes hold once your feet are down; in the air it does nothing
  if (r.turn) { // tipping from the feet, slowly at first, then faster, up to a point
    r.turnT += DT; if (r.lean*d < JUMP.max) { r.lean += d*Math.min(r.turnT/JUMP.wind, 1)*JUMP.spin*DT; turnTo(r, r.lean) } return }
  const h = Math.abs(r.lean); if (h > EVEN) { if (held(r)) { r.off += DT; r.rig.setAngularVelocity(r.rig.getAngularVelocity() - clamp(r.lean, -1.571, 1.571)*(r.gear?.shoes ? 110 : 47.8)*clamp(Math.ceil(r.off/1.2), 1, 4)*DT); if (r.off > 2.5) { r.off = .02; r.rig.setLinearVelocity(V(-Math.sign(r.lean)*1.2, -5)); r.rig.setAngularVelocity(-r.lean*2) } /* wedged across a gap: wriggle free */ } } // off balance and touching something: push back up, harder the longer it takes
  else if (r.off > 0) { r.off = 0; r.rig.setAngularVelocity(r.rig.getAngularVelocity()/100) } // caught your balance
}
/* What The Big Score lets you buy, and what it does to the one who wears it. */
function worn(r, d, live) {
  const G = r.gear, set = (x, y) => r.rig.setLinearVelocity(V(x, y)); r.chute = Math.max(0, (r.chute || 0) - DT); if (r.touch > 0 && !(r.cling > 0)) r.clung = null; if (!live || r.zip) { r.cling = 0; return }
  if (G.glove && r.touch <= 0 && r.lock <= 0 && !(r.cling > 0) && r.vy > -7) for (let e = r.rig.getContactList(); e; e = e.next) { const s = e.other.getUserData()?.s; if (!s || s.one || s.glass || s.gone || s.ramp || !e.contact.isTouching() || Math.abs(lift(e.contact, r.rig)) > .4 || r.clung === s || r.y - 1.2 < s.y) continue; r.cling = .85; r.clung = s; r.side = s.x + s.w/2 > r.x ? 1 : -1; snd('knock', r.x, .6); ev('dust', r.x + r.side*.3, r.y - 1, 4); break } // a sticky glove holds a wall for a moment, each wall once
  if (r.cling > 0) { r.cling -= DT; if (r.clung?.gone) r.cling = 0; else { set(r.side*.6, (r.clung.vy || 0) + (r.cling < .3 ? 1.2 : 0)); r.touch = .1; r.air = 0; r.base = null; if (!d) turnTo(r, r.lean*Math.exp(-DT*14)); r.rig.setAngularVelocity(0) } return }
  if (G.chute && r.touch <= 0 && d && r.vy > .4) { const v = r.rig.getLinearVelocity(); if (!r.chute) snd('swish', r.x, .7); r.chute = .12; r.heavy = 0; set(v.x + (d*6.2 - v.x)*DT*3.2, v.y + (Math.min(v.y, 2.3) - v.y)*DT*14); r.rig.setAngularVelocity(-r.lean*5) } // hold a key on the way down
  if (G.soles && r.touch <= 0 && r.vy > 1.5) for (const q of S.R) if (q !== r && !(q.dead > 0) && !q.aboard && Math.abs(q.x - r.x) < .55 && Math.abs(r.foot - q.headY) < .3 && r.y < q.y - .9) { set(r.vx*.9, -8.6); r.lock = .1; hurt(q, r.i, 18, 0, 0, 'stomp'); if (!(q.dead > 0)) { q.trip = .8; q.turn = 0; q.rig.setFixedRotation(false) } snd('boing', r.x, .9); ev('word', r.x, r.y - 2.85, 'Boing!', r.i); break }
}
const held = r => { if (r.lock > 0) return false; for (let e = r.rig.getContactList(); e; e = e.next) if (e.contact.isTouching() && e.contact.isEnabled()) return true; return false };
const norm = a => { while (a > Math.PI) a -= 2*Math.PI; while (a < -Math.PI) a += 2*Math.PI; return a };
function pose(r) { // inside the block of ice: stood straight up on its feet in a moment and kept there
  if (!(r.ice > 0) || r.dead > 0) return; const a = norm(r.rig.getAngle()); turnTo(r, Math.abs(a) < .01 ? 0 : a*Math.exp(-DT*22)); r.rig.setAngularVelocity(0) }
// Which way a contact pushes the racer: -1 is straight up, 0 is sideways.
function lift(c, body) { const m = c.getWorldManifold(null); return m ? m.normal.y*(c.getFixtureA().getBody() === body ? -1 : 1) : 0 }
// You can only jump when something is holding you up from below and your feet are at that height. Walls, pit sides and a chest on a ledge don't count.
function touching(r) {
  for (const b of [r.rig]) for (let e = b.getContactList(); e; e = e.next) { const c = e.contact; if (!c.isTouching() || !c.isEnabled()) continue; const u = e.other.getUserData(); if (u.s && u.s.one && r.foot > u.s.y + .12 && !kept(r, u.s)) continue; if (lift(c, b) > (u.r ? -.5 : -.75)) continue; if (u.s ? r.foot < (u.s.ramp ? u.s.at(r.x) : u.s.y) + .2 - (u.s.ramp ? 0 : .04) + (u.s.one && kept(r, u.s) ? .25 : 0) : u.r && u.r.touch > 0) { if (u.s && u.s.one) { r.perch = u.s; r.perchT = S.clock }
    const s = u.s; r.slip = s?.ice || S.twist === 'ice' && s && !s.move && !s.belt; r.base = s ? s.ramp ? s : s.belt ? { vx: s.belt, vy: 0 } : s.move ? s : null : u.r.base; if (s?.crumble && !(s.step > 0)) { s.step = s.crumble; snd('knock', s.x, .4) } if (s?.bounce && r.lock <= 0 && r.air > .06) { r.lock = .14; s.boing = .3; r.hops = (r.hops || 0) + 1; const key = r.dir || (r.buf > 0 ? r.bd : 0), by = S.R.find(q => q !== r && !(q.dead > 0) && !q.aboard && Math.abs(q.x - r.x) < 1.3 && Math.abs(q.y - r.y) < 3), off = r.hops > 2 && by ? Math.sign(r.x - by.x || r.i - by.i) : 0; /* keys steer the bounce, and two who keep bouncing side by side are sent apart */ for (const b of [r.rig]) { const v = b.getLinearVelocity(); b.setLinearVelocity(V(s.fling ? Math.max(v.x, s.fling) : off ? off*3.4 : key && v.x*key < 2.6 ? key*2.6 : Math.abs(v.x) < 1.8 ? 1.8*(r.dir || r.face) : v.x*1.05, -s.bounce*.8)) } r.squash = -.2; r.air = .1; turnTo(r, clamp(r.lean, -.12, .12)); r.rig.setAngularVelocity(0); snd('boing', r.x, .8); ev('dust', r.x, r.y, 6); return false } r.hops = 0; return true } } return false }

function tick() {
  S.t += DT; S.clock += DT; const m = S.map; if (S.phase !== 'ready') S.clock0 += DT; for (const r of S.R) if (r.leg) r.headY = r.top.getWorldPoint(V(0, -S.head.top)).y; machines(); if (S.twist && S.phase === 'play') mayhem(); if (S.phase === 'ready' && S.t > (S.n || S.big ? 1.1 : 1.4)) { S.phase = 'play'; S.t = 0; snd('go', -1) }
  for (const r of S.R) {
    if (r.aboard) continue; if (r.ice > 0) { if ((keys[r.i + 'L'] || keys[r.i + 'R']) && !r.held0) r.ice -= .1; /* tap to shake yourself loose */ if ((r.ice -= DT) <= 0) thawed(r) } r.held0 = keys[r.i + 'L'] || keys[r.i + 'R']; r.thaw = (r.thaw || 0) - DT; r.trip -= DT; r.zipT -= DT; const live = S.phase === 'play' && r.dead <= 0 && !(r.ice > 0) && !(r.trip > 0); r.cool -= DT; r.inv -= DT; r.lock -= DT; r.shield -= DT; r.kickA *= Math.exp(-DT*10); r.swing = Math.max(0, (r.swing || 0) - DT*5); r.squash = (r.squash || 0)*Math.exp(-DT*11); r.jet = 0;
    if (S.duel) { r.ammo = 9; if (!r.gun) r.gun = S.arm; if (r.dead > 0) { r.dead = 9; continue } }
    if (r.dead > 0) { if ((r.dead -= DT) <= 0) { const [sp0, up] = m.back.filter(q => q[0] <= r.best + .5).pop() ?? m.back[0], home = -up, free = x => !S.R.some(q => q !== r && !(q.dead > 0) && !q.aboard && Math.abs(q.x - x) < .75 && Math.abs(q.y - home) < 2), sp = [0, .8, -.8, 1.6, -1.6, -2.4, 2.4, -3.2, 3.2, -4, -4.8].map(d => sp0 + d).find(x => free(x) && [-.35, 0, .35].every(q => m.floorAt(x + q) === up)) ?? sp0, y = home; build(r, sp, y - .1); r.buf = 0; r.mute = !r.bot && (keys[r.i + 'L'] || keys[r.i + 'R']) ? 1 : 0; /* a key still down from before the fall does nothing until it is let go */ r.inv = 1.6; r.ghost = 1; ev('puff', sp, y - 1) } continue }
    if (r.ghost && !(r.inv > .8) && !S.R.some(q => q !== r && !(q.dead > 0) && !q.aboard && Math.abs(q.x - r.x) < .7 && Math.abs(q.y - r.y) < 2)) r.ghost = 0; if (r.ghost && !(r.inv > .9)) for (const q of S.R) if (q !== r && !(q.dead > 0) && !q.aboard && Math.abs(q.x - r.x) < .7 && Math.abs(q.y - r.y) < 2) { const d = (r.x - q.x || r.i - q.i) > 0 ? 1 : -1; for (const [w, e] of [[r, d], [q, -d]]) for (const b of [w.rig]) b.applyForceToCenter(V(e*18, 0), true) } /* still inside somebody: ease the two apart */ if (live && r.bot) think(r);
    if (r.mute && !keys[r.i + 'L'] && !keys[r.i + 'R']) r.mute = 0; const L = live && !r.mute && keys[r.i + 'L'], Rr = live && !r.mute && keys[r.i + 'R'], d = Rr && !L ? 1 : L && !Rr ? -1 : 0; if (r.zip) slide(r); else { r.touch = r.lock <= 0 && touching(r) ? .1 : r.touch - DT; if (r.touch <= 0) { r.base = null; if (r.zipT <= 0 && live && m.zips) grab(r) } if (r.gear) worn(r, d, live) } r.air = r.touch > 0 ? 0 : r.air + DT; tilt(r, d, live); if (r.touch > 0 && r.lock <= 0 || r.zip || r.trip > 0 || r.ice > 0) r.heavy = 0; r.rig.setGravityScale(r.heavy ? 1 : JUMP.g);
    if (d) { if (d !== r.dir) { r.dir = d; r.ch = 0; (r.taps ||= []).push(S.clock); if (r.taps.length > 12) r.taps.shift() } r.face = d; r.ch = Math.min(1, r.ch + DT/JUMP.full); r.buf = 0 } else if (r.dir) { if (live) { r.buf = r.touch > 0 ? .22 : .07; /* let go a moment before the feet are down still counts; any earlier does nothing */ r.bd = r.dir; } r.dir = 0; r.ch = 0 }
    if (r.buf > 0) { r.buf -= DT; if (r.touch > 0 && live) { leap(r, r.bd); r.buf = 0 } }
    for (const w of m.winds || []) if (!w[2] && r.touch <= 0 && r.x > w[0] - 1.2 && r.x < w[1] && r.y > -6.6) { const to = clamp(r.lean + r.dir*.45, -.6, .6), v = r.rig.getLinearVelocity(); if (Math.abs(to) > .06 && (Math.abs(v.x) < 1.9 || v.x*to < 0)) r.rig.setLinearVelocity(V(v.x + to*26*DT, v.y)) } // up on the steam you drift the way you lean, and a key steers
    for (const w of m.winds || []) if (gust(w) && r.x > w[0] && r.x < w[1] && r.y < -w[2] + .2 && r.y > -w[3]) for (const b of [r.rig]) { const v = b.getLinearVelocity(); b.setLinearVelocity(V(Math.min(9, v.x + w[4]*DT), Math.max(w[5] ? -11.5 : -99, v.y - w[5]*DT))) }
    if (r.leg && !(r.dead > 0) && Math.hypot(r.vx, r.vy) > 10.5) { const e = slopeBy(r); if (e) for (const b of [r.rig]) { const v = b.getLinearVelocity(), n = Math.hypot(v.x, v.y); if (n > 10) b.setLinearVelocity(V(v.x*Math.max(10/n, 1 - DT*45), Math.max(-6, v.y))) } } // slopes and steps take the speed out of you: run at them and you stumble up, you are not thrown over the roof
    if (r.base?.ramp && r.touch > 0 && r.lock <= 0 && r.dead <= 0) for (const b of [r.rig]) { const v = b.getLinearVelocity(), k = 1 - Math.exp(-DT*14), s = r.base, up = S.G*JUMP.g*s.ty*DT; b.setLinearVelocity(V(v.x + (s.vx - v.x)*k - up*s.tx, v.y + (s.vy - v.y)*k - up*s.ty)) } // feet grip the steps
    point(r); if (!r.zip) pose(r); if (live) fire(r, keys[r.i + 'F']);
  }
  for (const r of S.R) if (r.leg) { r.foot = r.leg.getWorldPoint(V(0, .42)).y; r.headY = r.top.getWorldPoint(V(0, -S.head.top)).y; const a = r.leg.getPosition(), b = r.top.getPosition(); r.was = [a.x, a.y, r.leg.getAngle(), b.x, b.y, r.top.getAngle()] } try { world.step(DT, 8, 4); loose() } catch { return round() } /* never seen in a real race, but a broken step would freeze the match: start the round again */ for (const s of S.brk) shatter(s); S.brk.length = 0;
  for (const r of S.R) { if (r.aboard) continue; const vy = r.vy, was = r.air; sync(r); if (r.dead > 0) continue; r.best = Math.max(r.best, r.x);
    const still = r.touch <= 0 && !r.zip && Math.hypot(r.vx, r.vy) < .4; r.hang = still ? (r.hang || 0) + DT : 0; if (r.hang > .25) { const q = r.leg.getWorldCenter(), s = solids.find(s => !s.soft && !s.one && q.x > s.x - .5 && q.x < s.x + s.w + .5 && r.y > s.y + .16 && r.y - 1.9 < s.y), way = s ? (q.x < s.x + s.w/2 ? -1 : 1) : -r.face; for (const b of [r.rig]) b.setLinearVelocity(V(way*1.4, 1)); r.hang = 0 } // never balance on an edge you can't jump from
    if (was > .15 && vy > 4 && r.vy < 1.5) { snd('land', r.x, Math.min(.7, vy/14)); ev('dust', r.x, r.y, 5); r.squash = Math.min(.2, vy/50) }
    if (r.y > (m.water ? .7 - m.water : 3.4)) { S.stats.falls++; if (m.water) ev('splash', r.x, -m.water); kill(r, S.clock - (r.hitAt ?? -9) < (S.duel ? 4 : 1.8) ? r.last : -1, 1); continue }
    for (const g of S.guns) if (g.t <= 0 && !r.gun && S.phase === 'play' && Math.abs(g.x - r.x) < .55 && Math.abs(g.y - (r.y - .9)) < .95) { g.t = 9; if (g.k === 'medkit' && r.hp >= 100 && r.bot) { g.t = 0; continue } r.gun = g.k; r.ammo = GUNS[g.k].ammo; r.fuel = 1.7; r.cool = .15; r.fHeld = 1; snd('get', r.x, .7); ev('word', r.x, r.y - 2.85, GUNS[g.k].name, r.i) } }
  apart(); for (const g of S.guns) g.t -= DT; shots(); traps(); S.big?.tick(); ride();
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
const AIMED = new Set(['pistol', 'uzi', 'shotgun', 'sniper', 'rocket', 'freeze', 'swap', 'blower', 'bat', 'glove', 'bomb', 'cannon', 'rang']), REACH = 15;
const shoulder = r => { const p = r.top.getWorldPoint(V(0, -.18)); return [p.x, p.y] };
const clear = (x, y, X, Y) => !solids.some(s => { if (s.one || s.glass || s.hp) return 0; let a = 0, b = 1; for (const [p, d, lo, hi] of [[x, X - x, s.x, s.x + s.w], [y, Y - y, s.y, s.y + s.h]]) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return 0; continue } const u = (lo - p)/d, v = (hi - p)/d; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)) } return a < b });
function point(r) {
  const on = AIMED.has(r.gun) && r.dead <= 0 && !(r.ice > 0); r.mark = null; if (!on) { r.aim = null; return } const [x, y] = shoulder(r); let near = 1e9;
  for (const q of S.R) if (q !== r && !(q.dead > 0) && !q.aboard && q.top) { const p = q.top.getPosition(), d = Math.hypot(p.x - x, p.y - y); if (d > (S.duel ? 40 : REACH)) continue; const open = clear(x, y, p.x, p.y + .1), v = d + (open ? 0 : 40) - (r.pick === q.i ? .8 : 0) - (r.bot && S.big && q.i < S.humans ? r.mad ? 9 : q.bag ? 1 : 0 : 0); if (v < near) { near = v; r.mark = { i: q.i, x: p.x, y: p.y + .15, d, open } } }
  const m = r.mark; r.pick = m ? m.i : -1; let a = m ? Math.atan2(m.y - y, m.x - x) : (r.face > 0 ? 0 : Math.PI) + r.a;
  if (m && r.gun === 'bomb') { const f = Math.sign(m.x - x) || 1; a = f > 0 ? -lob(Math.abs(m.x - x), y - m.y) : Math.PI + lob(Math.abs(m.x - x), y - m.y) }
  r.aim = r.aim === null || r.aim === undefined ? a : r.aim + norm(a - r.aim)*Math.min(1, DT*16);
}
const LOB = 9.5, lob = (d, up) => { const v = LOB*LOB, q = v*v - S.G*(S.G*d*d + 2*up*v); return q < 0 ? .78 : clamp(Math.atan2(v - Math.sqrt(q), S.G*Math.max(d, .1)), -1.2, 1.2) }; // the flat throw that lands on them, or as far as it goes
const way = r => r.aim === null || r.aim === undefined ? r.face : Math.cos(r.aim) < 0 ? -1 : 1; // the side the gun is on
const hand = r => { if (r.aim === null || r.aim === undefined) { const p = r.top.getWorldPoint(V(r.face*.62, -.14)); return [p.x, p.y, (r.face > 0 ? 0 : Math.PI) + r.a] } const [x, y] = shoulder(r); return [x + Math.cos(r.aim)*.62, y + Math.sin(r.aim)*.62, r.aim] };
function fire(r, f) {
  const g = r.gun && GUNS[r.gun], tap = f && !r.fHeld; r.fHeld = f ? r.fHeld || 1 : 0; if (tap && !g && r.bag) S.big?.pass(r); if (!g || r.cool > 0 || !(g.auto ? f : tap)) return; const [x, y, a] = hand(r);
  if (r.gun === 'jetpack') { for (const b of [r.rig]) { const v = b.getLinearVelocity(); b.setLinearVelocity(V(v.x + (r.face*5.5 - v.x)*DT*3, Math.max(-6, v.y - 54*DT))) } r.fuel -= DT; r.jet = 1; ev('jet', r.x - r.face*.3, r.y - .9); if (r.fuel <= 0) r.gun = null; return }
  if (r.out) return; r.cool = S.duel && PAUSE[r.gun] ? PAUSE[r.gun] : S.duel && g.auto && (r.puff = (r.puff || 0) + 1) % (r.gun === 'uzi' ? 14 : 10) === 0 ? 1.1 : S.duel && !g.auto ? Math.max(.5, g.wait) : g.wait; if (r.gun === 'shield') { r.shield = 6; r.gun = null; snd('zap', r.x); return }
  if (r.gun === 'medkit') { if (r.hp >= 100) return; r.hp = 100; r.gun = null; snd('heal', r.x); ev('heal', r.x, r.y - 1); return }
  if (r.gun === 'blower') { // a cone of air: shoves racers, and turns bombs, rockets and banana skins round
    const ca = Math.cos(a), sa = Math.sin(a), [ox, oy] = shoulder(r), near = (X, Y) => { const dx = X - ox, dy = Y - oy, d = dx*ca + dy*sa; return d > 0 && d < 7 && Math.abs(dy*ca - dx*sa) < .75 + d*.25 && clear(ox, oy, X, Y) ? 1 - d/9 : 0 }; ev('wind', x, y, a); if (r.ammo % 3 === 0) snd('swish', r.x, .5);
    for (const q of S.R) if (q !== r && !(q.dead > 0) && !q.aboard && !(q.shield > 0)) { const k = near(q.x, q.y - 1); if (!k) continue; q.last = r.i; q.hitAt = S.clock; q.zip = null; const f = S.duel ? fling(q) : 1; if (S.duel) q.pct += 1.1; for (const [b, p] of [[q.rig, .88]]) { const v = b.getLinearVelocity(); const along = v.x*ca + v.y*sa, push = along > (S.duel ? 7*f : 8) ? 0 : k*p*(S.duel ? 1.3*f : 1.8); b.setLinearVelocity(V(v.x + ca*push, q.touch > 0 ? Math.min(v.y + sa*push, -2.1*k) : v.y + sa*push - k*.35)) } if (q.touch > 0) { q.touch = 0; q.base = null } }
    for (const s of S.shots) if (s.i !== r.i && ['bomb', 'rocket'].includes(s.k) && near(s.x, s.y)) { const sp = Math.max(9, Math.hypot(s.vx, s.vy)); s.vx = ca*sp; s.vy = sa*sp; s.i = r.i } for (const b of S.traps) if (near(b.x, b.y)) { b.on = null; b.vx = ca*7; b.vy = sa*7 - 1.5 }
    const v = r.top.getLinearVelocity(); if (r.touch <= 0) r.rig.setLinearVelocity(V(v.x - ca*.18, v.y - sa*.18)); if (--r.ammo <= 0) r.gun = null; return }
  if (r.gun === 'bat') { const f = way(r); r.swing = 1; snd('swish', r.x, .8); for (const q of S.R) if (q !== r && !(q.dead > 0) && !q.aboard && (q.x - r.x)*f > -.3 && (q.x - r.x)*f < 1.75 && Math.abs(q.y - r.y) < 1.4) { hurt(q, r.i, 30, f*11, -6.5, 'bat'); snd('bonk', q.x) } for (const s of [...solids]) if (s.hp && s.x + s.w > Math.min(r.x, r.x + f*1.6) && s.x < Math.max(r.x, r.x + f*1.6) && s.y < r.y + .1 && s.y + s.h > r.y - 1.8) { s.by = r.i; shatter(s) } if (--r.ammo <= 0) r.gun = null; return }
  if (r.gun === 'banana') S.traps.push({ x: r.x - r.face*.5, y: r.y - .5, vx: r.vx*.3 - r.face*1.6, vy: -2, i: r.i, safe: .8, t: 25 }), snd('get', r.x, .5), S.duel && S.traps.filter(b => b.i === r.i).length > 3 && (S.traps.find(b => b.i === r.i).t = 0);
  else if (r.gun === 'rang') { r.out = 1; S.shots.push({ k: 'rang', i: r.i, x, y, vx: Math.cos(a)*17, vy: Math.sin(a)*17, t: 4, age: 0, hit: {} }); snd('swish', x, .9) }
  else if (r.gun === 'bomb') S.shots.push({ k: 'bomb', i: r.i, x, y: y - .1, vx: Math.cos(r.mark ? a : a - way(r)*.55)*LOB, vy: Math.sin(r.mark ? a : a - way(r)*.55)*LOB, t: 1.5 });
  else { for (let n = g.pellets || 1; n--;) { const b = a + (Math.random() - .5)*2*(g.spread || 0); S.shots.push({ k: r.gun, i: r.i, x: x - Math.cos(a)*.35, y: y - Math.sin(a)*.35, vx: Math.cos(b)*g.speed, vy: Math.sin(b)*g.speed, t: g.life || 1.3, dmg: g.dmg }) } const kv = V(-Math.cos(a)*g.kick, -Math.sin(a)*g.kick*.7); r.rig.setLinearVelocity(V.add(r.rig.getLinearVelocity(), V.mul(kv, S.duel ? .12 : .75) /* the cannon throws you back as well */)); r.kickA = .7; snd(g.snd, x, .8); ev('flash', x + Math.cos(a)*.5, y + Math.sin(a)*.5, a); if (g.dmg && !['freeze', 'glove'].includes(r.gun)) ev('shell', x, y, way(r)) }
  if (--r.ammo <= 0) r.gun = null;
}
const thawed = r => { r.ice = 0; r.thaw = S.duel ? 4 : 2.5 }; // once out of the ice nobody can be frozen again for a while
function hurt(r, by, dmg, vx, vy, k0) {
  if (Math.abs(vx) + Math.abs(vy) > 5) r.heavy = 1;
  if (r.dead > 0 || r.aboard) return; if (r.shield > 0 || r.inv > 0 || S.lesson) { snd('clank', r.x, .5); ev('spark', r.x, r.y - 1); return }
  if (S.duel) { if (dmg) { const n = Math.abs(vx), c = KNOCK[k0] || [Math.min(8.6, n*.7 + 1), 8.6, Math.max(-6, vy)]; if (S.clock - (r.shoved ?? -9) >= .9) { r.shoved = S.clock; r.took = 0 } /* hits add up, but only so far: nobody is juggled off the edge */ const f = fling(r), k = Math.min(1, (c[1] - r.took)/c[0]); r.pct = Math.min(999, r.pct + (HARM[k0] ?? 5 + n)); if (k < .15) { snd('clank', r.x, .3); return } r.took += c[0]*k; vx = n < .1 ? 0 : Math.sign(vx)*c[0]*k*f/.75; vy = c[2]*k*Math.min(1.35, .7 + f*.3)/.75 } dmg = 0; r.hitAt = S.clock }
  for (const [b, k] of [[r.rig, .75]]) { const v = V.add(b.getLinearVelocity(), V(vx*k, vy*k)); if (S.duel) { v.x = Math.max(-15, Math.min(15, v.x)); v.y = Math.max(-8.5, v.y) } b.setLinearVelocity(v) } r.zip = null; r.zipT = .6; r.rig.setFixedRotation(false); r.turn = 0; r.off = .02; r.rig.setAngularVelocity(r.rig.getAngularVelocity() + clamp(vx*.35, S.duel ? -1 : -2.2, S.duel ? 1 : 2.2)); r.hp -= dmg; r.last = by; r.hitAt = S.clock; S.big?.hurt(r, by, dmg, k0); if (dmg) ev('dmg', r.x, r.y - 1.7, Math.min(100, Math.round(dmg)), by); if (r.ice > 0) { thawed(r); ev('smash', r.x - .4, r.y - 1.8, 'icebr', [.8, 1.8]) } r.hurtT = .15; ev('hit', r.x, r.y - 1.1, Math.sign(vx), S.duel ? Math.min(1.9, Math.abs(vx)/6) : 1); snd('hit1', r.x, .8); r.lock = .1; if (r.hp <= 0) kill(r, by);
}
function kill(r, by, fell) { if (r.dead > 0) return; if (fell && !S.duel) { const w = r.air*4 + Math.max(0, r.vy - 6)*.35 + (by >= 0 && by !== r.i ? 5 : 0) + (r.trip > 0 ? 3 : 0) + (S.R.some(q => q !== r && q.dead > .45) ? 4 : 0); if (w > 6) ev('tumble', r.i, w, r.x, r.y) } if (by >= 0 && by !== r.i && S.R[by]) { S.R[by].kos++; S.tot[by].ko++ } S.tot[r.i][fell ? 'fall' : 'out']++; ev('feed', by, r.i, fell ? 'fall' : 'ko'); r.zip = null; r.ice = 0; r.dead = S.easy ? .45 : fell ? .9 : 1.5; r.gun = null; r.dir = 0; r.ch = 0; S.stats.deaths++; S.big?.down(r, by, fell); snd(fell ? 'knock' : 'hit2', r.x); if (fell && by >= 0 && by !== r.i && !S.duel) ev('word', r.x, -.8, 'Shoved off!'); r.turn = 0; r.rig.setFixedRotation(false); if (!fell) { ev('ko', r.x, r.y - 1) } }
function boom(x, y, by) { snd('boom', x); ev('boom', x, y); blast(x, y, 3.6, 13); for (const r of S.R) { const dx = r.x - x, dy = r.y - .9 - y, d = Math.hypot(dx, dy); if (d < 2.7) { const k = 1 - d/3.4; hurt(r, by, d < 1.5 ? 100 : 60*k + 10, (dx/(d || 1))*13*k, -8*k - 2) } } for (const s of [...solids]) if (s.hp && !s.gone) { const dx = Math.max(s.x - x, 0, x - s.x - s.w), dy = Math.max(s.y - y, 0, y - s.y - s.h); if (Math.hypot(dx, dy) < 1.9) { s.by = by; shatter(s) } } }
// the hook pulls you to a wall, or pulls a racer to you
function hooked(me, s, r) {
  if (!me || me.dead > 0 || me.aboard) return; const pull = (q, x, y, k) => { const dx = x - q.x, dy = y - (q.y - 1), d = Math.hypot(dx, dy) || 1; q.zip = null; q.touch = 0; q.lock = .12; q.buf = 0; for (const b of [q.rig]) b.setLinearVelocity(V(dx/d*k, Math.min(dy/d*k, 0) - 4.5)) };
  if (r) { hurt(r, me.i, 6, 0, 0); if (!(r.dead > 0) && !(r.shield > 0)) pull(r, me.x, me.y - 1, S.duel ? 12.5 : 9) } else pull(me, s.x, s.y, 10.5); snd('clank', s.x, .7); ev('spark', s.x, s.y);
}
function swap(a, b) { const at = q => [q.rig].map(o => [o.getPosition().clone(), o.getAngle(), o.getLinearVelocity().clone()]), A = at(a), B = at(b), put = (q, p) => [q.rig].forEach((o, n) => { o.setTransform(p[n][0], p[n][1]); o.setLinearVelocity(p[n][2]) }); a.zip = b.zip = null; a.base = b.base = null; put(a, B); put(b, A); sync(a); sync(b); for (const q of [a, b]) { q.touch = 0; q.best = Math.max(q === a ? a.best : 0, q.x); q.was = null; ev('warp', q.x, q.y - 1) } snd('warp', a.x) }
function traps() { // banana skins lie where they land, and whoever steps on one goes over
  for (const b of S.traps) { b.t -= DT; b.safe -= DT; if (b.on?.gone) b.on = null; if (b.on) { b.x = b.on.x + b.dx; b.y = b.on.y } else { b.vy += S.G*DT; const y = b.y + b.vy*DT; b.x += b.vx*DT; const s = b.vy > 0 && solids.find(s => b.x > s.x && b.x < s.x + s.w && b.y <= s.y + .02 && y >= s.y); if (s) { b.on = s; b.y = s.y; b.dx = b.x - s.x } else b.y = y; if (y > 5) b.t = 0 }
    if (b.on) for (const r of S.R) if (!(r.dead > 0) && !r.aboard && !(r.trip > 0) && !(b.safe > 0 && r.i === b.i) && r.touch > 0 && Math.abs(r.x - b.x) < .38 && Math.abs(r.y - b.y) < .25) { b.t = 0; const d = Math.sign(r.vx) || r.face; hurt(r, b.i, 8, 0, 0); if (r.dead > 0) break; r.trip = .9; r.touch = 0; r.lock = .3; r.dir = 0; r.ch = 0; r.buf = 0; r.rig.setFixedRotation(false); r.turn = 0; r.off = .02; r.rig.setLinearVelocity(V(d*(S.duel ? 7*fling(r) : 4), -3.4)); r.rig.setAngularVelocity(-d*7); snd('boing', r.x, .9); ev('word', r.x, r.y - 2.85, 'Slip!', r.i); break } }
  S.traps = S.traps.filter(b => b.t > 0);
}
function shots() {
  for (const s of S.shots) { s.t -= DT; if (s.k === 'rang') { // out, round, and back to the hand: it can hit you both ways
      const me = S.R[s.i]; s.age += DT; const dx = me.x - s.x, dy = me.y - 1 - s.y, d = Math.hypot(dx, dy) || 1, back = s.age > .55 || s.turn; if (back) { if (!s.turn) { s.turn = 1; s.hit = {} } s.vx += (dx/d*18 - s.vx)*DT*7; s.vy += (dy/d*18 - s.vy)*DT*7 } s.x += s.vx*DT; s.y += s.vy*DT;
      if (!back && solids.some(b => !b.one && s.x > b.x && s.x < b.x + b.w && s.y > b.y && s.y < b.y + b.h)) { s.turn = 1; s.hit = {}; s.vx *= -.6; s.vy *= -.6; ev('spark', s.x, s.y); snd('knock', s.x, .5) }
      for (const r of S.R) if (r.i !== s.i && !(r.dead > 0) && !r.aboard && !s.hit[r.i] && Math.abs(r.x - s.x) < .5 && Math.abs(r.y - .95 - s.y) < 1) { s.hit[r.i] = 1; hurt(r, s.i, 20, Math.sign(s.vx)*7, -4, 'rang'); snd('bonk', r.x) }
      if (back && d < .8 || me.dead > 0) s.t = 0; if (s.t <= 0) { me.out = 0; me.cool = PAUSE.rang } continue }
    if (s.k === 'bomb') { s.vy += G*DT; const nx = s.x + s.vx*DT, ny = s.y + s.vy*DT; for (const b of [...solids]) { if (nx > b.x - .14 && nx < b.x + b.w + .14 && ny > b.y - .14 && ny < b.y + b.h + .14) { if (s.y <= b.y - .13) { s.vy *= -.4; s.vx *= .75; s.y = b.y - .15 } else if (!b.one) s.vx *= -.5 } } s.x += s.vx*DT; s.y += s.vy*DT; if (s.t < 1.42 && S.R.some(r => r.i !== s.i && !(r.dead > 0) && Math.abs(r.x - s.x) < .5 && Math.abs(r.y - .9 - s.y) < 1.1)) s.t = 0; if (s.t <= 0) boom(s.x, s.y, s.i); continue }
    const n = Math.ceil(Math.hypot(s.vx, s.vy)*DT/.15); for (let j = 0; j < n && s.t > 0; j++) { s.x += s.vx*DT/n; s.y += s.vy*DT/n; for (const b of solids) if (!b.one && s.x > b.x && s.x < b.x + b.w && s.y > b.y && s.y < b.y + b.h) { s.t = 0; ev('spark', s.x, s.y); if (s.k === 'hook') hooked(S.R[s.i], s); if (b.hp && s.k !== 'rocket' && s.dmg) { b.hp -= s.dmg; b.by = s.i; if (b.hp <= 0) shatter(b) } break }
      for (const p of S.props) if (s.t > 0 && !(p.cool > 0) && s.k !== 'hook' && s.k !== 'swap' && Math.abs(s.x - p.x) < p.w/2 + .06 && Math.abs(s.y - p.y) < p.h/2 + .06) { p.cool = .12; const d = Math.sign(s.vx); kick(p, d*rnd(6, 3.5), -rnd(4.5, 2.5), d*rnd(12, 5)); ev('spark', s.x, s.y); snd('knock', s.x, .4) }
      for (const r of S.R) if (r.i !== s.i && !(r.dead > 0) && !r.aboard) { const p = r.top.getLocalPoint(V(s.x, s.y)), q = r.leg.getLocalPoint(V(s.x, s.y)); if (Math.abs(p.x) < .27 && p.y > -S.head.top - .03 && p.y < .36 || Math.abs(q.x) < .24 && q.y > -.4 && q.y < .44) { s.t = 0; const me = S.R[s.i]; if (s.k === 'hook') hooked(me, s, r); else if (s.k === 'swap') { if (!(me.dead > 0) && !me.aboard && !(r.shield > 0)) swap(me, r) } else if (s.k === 'freeze') { if (!(r.shield > 0 || r.inv > 0)) { hurt(r, s.i, s.dmg, Math.sign(s.vx)*1.5, -.5, 'freeze'); if (!(r.dead > 0) && !(r.thaw > 0)) { r.ice = S.duel ? 1.2 : 2; r.turn = 0; r.dir = 0; r.ch = 0; r.buf = 0; snd('freeze', r.x); ev('chill', r.x, r.y - 1) } } } else if (s.k !== 'rocket') hurt(r, s.i, s.dmg, Math.sign(s.vx)*(s.k === 'glove' ? 15 : s.k === 'sniper' ? S.duel ? 6 : 9 : s.k === 'uzi' ? 1.3 : 3.2), s.k === 'glove' ? -5 : -1.6, s.k), s.k === 'glove' && snd('bonk', r.x) } }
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
  loco:    { gate: 5, at: t => [.08*t + .2*t*t, 0], inside: (x, y, d) => box(x, y, d, .6, 4.4, 3.2, -.3), seat: n => [2.3 - n*.95, .02] },
  chopper: { hang: 1, at: t => [.22*t*t, .08*t + .24*t*t], inside: (x, y, d) => Math.abs(x) < .6 && y < -.7 && y - 1.7 < -.15 - d.oy, seat: n => [n > .3 ? .12 : 0, 1.3 - n*1.75] },
  boat:    { gate: 3.4, bed: [[.2, -.35, 4.8, .5], [4.8, 3, .2, 3.4]], at: t => [.2*t + .42*t*t, 0], inside: (x, y, d) => box(x, y, d, .5, 4.6, 3, -.9), seat: n => [2.5 - n*1, -.35] },
  plane:   { gate: 3.4, at: t => [.15*t + .36*t*t, 0], inside: (x, y, d) => box(x, y, d, .9, 5, 3.4, -.3), seat: n => [3.4 - n*1.1, .5] },
  balloon: { at: t => [.08*t*t, .06*t + .11*t*t], inside: (x, y, d) => box(x, y, d, -1, 1, 3, .75), seat: n => [.35 - n*.7, 1.1], floor: .8 },
  coaster: { gate: 3.4, bed: [[.3, .65, 4.2, .65], [4.5, 2.6, .3, 2.6]], at: t => { const x = .2*t + .4*t*t; return [x, Math.max(0, x - 2.2)*.35] }, inside: (x, y, d) => box(x, y, d, .5, 4.4, 3.2, d.left ? .1 : -.3), seat: n => [2.8 - n*1.4, .66] },
  elephant: { gate: 3.4, bed: [[.3, .6, 4.6, .6], [4.6, 3.4, .3, 3.4]], at: t => [.25*t + .36*t*t, 0], inside: (x, y, d) => box(x, y, d, .6, 4.4, 3.2, d.left ? .2 : -.3), seat: n => [2.9 - n*1.3, .62] },
  drill:    { gate: 3.4, bed: [[.3, .65, 4.6, .65], [4.8, 3.4, .3, 3.4]], at: t => [.15*t + .4*t*t, 0], inside: (x, y, d) => box(x, y, d, .6, 4.6, 3.2, d.left ? .2 : -.3), seat: n => [2.9 - n*1.3, .66] },
  whale:   { gate: 3.4, bed: [[.2, -.35, 4.8, .5], [4.8, 3, .2, 3.4]], at: t => [.18*t + .36*t*t, 0], inside: (x, y, d) => box(x, y, d, .5, 4.6, 3, -.9), seat: n => [2.7 - n*1.1, -.35] },
  coach:   { gate: 3.4, bed: [[.3, .6, 4.6, .6], [4.6, 3.4, .3, 3.4]], at: t => [.25*t + .38*t*t, Math.max(0, t - 1.2)**2*.12], inside: (x, y, d) => box(x, y, d, .6, 4.4, 3.2, d.left ? .2 : -.3), seat: n => [2.9 - n*1.3, .62] },
  dragon:  { gate: 3.4, bed: [[.3, .65, 4.2, .65], [4.5, 2.2, .3, 2.2]], at: t => [.1*t + .16*t*t, .05*t + .15*t*t], inside: (x, y, d) => box(x, y, d, .5, 4.4, 3, d.left ? .1 : -.3), seat: n => [2.9 - n*1.4, .66] },
  ufo:     { at: t => [.05*t*t, .04*t + .16*t*t], inside: (x, y, d) => Math.abs(x) < 1.15 && y < -.9 && y > -5.4 - d.oy, seat: (n, r) => { const up = Math.min(1, (S.clock - r.since)/1.3); return [Math.sin(S.clock*2 + n*3)*.25 + (.4 - n*.9), 1 + up*(1.9 - n*.7)] } },
  rocket:  { gate: 4.4, floor: .4, at: t => [0, .1*t + .2*t*t], inside: (x, y, d) => box(x, y, d, .5, 2.6, 4.2, .1), seat: n => [1.9 - n*.85, .75] }
};
const rideAt = t => RIDES[S.map.ride].at(t*HASTE), inRide = (x, y, d = S.ride) => RIDES[S.map.ride].inside(x - S.map.goal - d.ox, y, d);
function board(r) { const d = S.ride; r.aboard = d.crew.push(r.i); if (r.aboard === 1) S.took = S.t; r.since = S.clock; { const p = r.rig.getPosition(); r.hop = [p.x - d.ox, p.y + d.oy, norm(r.rig.getAngle())] } r.trip = 0; r.gun = null; r.dir = 0; r.ch = 0; r.shield = 0; r.squash = 0; r.ice = 0; r.zip = null; S.tot[r.i][r.aboard > 1 ? 'second' : 'first']++; S.score[r.i]++; snd('win', -1); ev('win', r.x, r.y - 1); if (!S.trial) ev('feed', -1, r.i, 'win') }
function seat(r) { const m = S.map, d = S.ride, n = r.slot = (r.slot ?? r.aboard - 1) + ((r.aboard - 1)*(d.crew.length > 2 ? .6 : 1) - (r.slot ?? r.aboard - 1))*.08, sway = Math.sin(S.clock*4 + n*2), q = RIDES[m.ride].seat(n, r), x = m.goal + d.ox + q[0], y = -q[1] - d.oy, a = m.ride === 'chopper' ? sway*.08 : m.ride === 'ufo' ? sway*.35 : 0;
  // you hop from where you came in to your place, however far that is; nobody is moved in an instant
  const [hx, hy, ha] = r.hop, X = x - d.ox, Y = y + d.oy, far = Math.hypot(X - hx, Y - hy), t = Math.min(1, (S.clock - r.since)/(.34 + far*.13)), e = t*t*(3 - 2*t), up = Math.sin(t*Math.PI)*Math.min(m.ride === 'chopper' || m.ride === 'ufo' ? .15 : .6, far*.3);
  r.vx = r.vy = 0; if (t >= 1 && !r.sat) { r.sat = 1; r.squash = .16; snd('land', r.x, .5) } r.air = t < 1 ? .1 : 0; r.squash *= Math.exp(-DT*11);
  r.rig.setTransform(V(hx + (X - hx)*e + d.ox, hy + (Y - hy)*e - up - d.oy), ha*(1 - Math.min(1, t*1.6)) + a*e); r.rig.setLinearVelocity(V(0, 0)); r.rig.setAngularVelocity(0); r.face = 1; r.touch = 0; sync(r) }
function fallen() { // a short wait first, in case both go over together
  if (S.phase === 'play' && S.t > 45 && S.arm !== 'rocket') { S.arm = 'rocket'; for (const r of S.R) { r.gun = S.arm; r.out = 0; r.cool = .6; ev('word', r.x, r.y - 2.85, 'Rockets!', r.i) } snd('alarm', -1, .5) } // nobody down yet: time to finish it
  if (S.phase !== 'play' || !S.R.some(r => r.dead > 0)) { S.fell = 0; return } if ((S.fell += DT) < .07) return;
  const w = S.R.find(r => !(r.dead > 0)); S.winner = w ? w.i : -1; if (w) { S.score[w.i]++; S.tot[w.i].first++; snd('win', -1); ev('win', w.x, w.y - 1) } S.phase = 'over'; S.t = .4;
}
/* A match is only won by being ahead: level at the top means another round. */
function leader() { const top = Math.max(...S.score), at = S.R.filter(r => S.score[r.i] === top); return top >= S.need && at.length === 1 ? at[0] : null }
const empty = () => { for (const s of solids.filter(s => s.kind === 'bed' || s.kind === 'hide')) { world.destroyBody(s.b); solids.splice(solids.indexOf(s), 1) } }; // the ride drives off with its floor
function ride() {
  if (S.duel) fallen(); const m = S.map, d = S.ride; if (!S.duel && !d.near && S.phase === 'play' && S.R.some(r => !(r.dead > 0) && r.x > m.goal - 9)) { d.near = 1; snd({ chopper: 'heli', elephant: 'trumpet', dragon: 'roar', whale: 'whale', coach: 'neigh' }[m.ride] || 'alarm', m.goal, .7) }
  if (d.on === 2) { d.t += DT; if (d.left) { d.lt += DT; if (d.stay && d.lt >= 0) { d.stay = 0; empty() } [d.ox, d.oy] = rideAt(Math.max(0, d.lt)) } }
  if (S.big?.final) { Finale.ride(); return }
  if (d.on === 2 && S.phase === 'play') {
    for (const r of S.R) if (!(r.dead > 0) && !r.aboard && S.phase === 'play' && inRide(r.x, r.y)) { board(r); if (d.crew.length === 1) { S.winner = r.i; d.left = 1; d.lt = 0; if (S.big) { d.lt = -S.big.wait(r); d.stay = 1 } else if (S.easy && S.R.length > 1) { d.lt = -900; d.stay = 1 } else empty() } if (S.big) S.big.aboard(r); else if (d.crew.length === S.R.length) { S.phase = 'over'; S.t = 0; d.lt = Math.max(0, d.lt) } }
    if (d.left && d.lt > LEAVE && S.phase === 'play') { S.phase = 'over'; S.t = S.big || S.R.slice(0, S.humans).some(r => r.aboard) ? .6 : 1 } }
  for (const r of S.R) if (r.aboard) seat(r);
  if (S.phase === 'over') for (let i = 0; i < S.humans; i++) { const f = keys[i + 'F']; if (!f) S.free[i] = S.t > .9; else if (S.free[i]) S.t = 4 } // tap your weapon key to get on with it
  if (S.big) { if (S.phase === 'over' && S.t > 2.6) { S.phase = 'done'; S.big.over() } return }
  if (S.phase === 'over' && S.t > (S.duel ? 2.2 : 2.6)) { const champ = leader(); if (champ) { S.winner = champ.i; S.phase = 'done'; snd('match', -1); ev('done') } else { S.n++; round() } }
}

/* ---------- computer racers ---------- */
const ahead = (s, t) => { if (!s.move) return s; const [x, y] = spot(s, S.clock0 + t); return { ...s, x, y } }; // where a moving thing will be t seconds from now
let mind = null; // whoever is thinking: a heavy bag shortens the leap they plan as well
function fly(x, y, d, k, base, from, run = 0) {
  let [vx, vy] = aim(d, k, from, mind), h = 1/40, hitw = 0; const near = solids.filter(s => s.x < x + 22 && s.x + s.w > x - 22), wait = k*JUMP.full; if (base) { vx += base.vx; vy += Math.min(0, base.vy); x += base.vx*wait } if (run) { const slow = 5.4*wait, left = Math.max(0, Math.abs(run) - slow)*Math.sign(run); x += (run + left)/2*Math.min(wait, Math.abs(run)/5.4); vx = clamp(vx + left, -SKIM, SKIM) } // speed you already have goes into the jump, less what your feet lose while you lean
  for (let i = 0; i < 170; i++) {
    const ox = x, oy = y; if (S.ride.left && inRide(x, y)) return { x: x + 20, y, hitw, s: { x: x - 9, w: 60 } }; vy += S.G*JUMP.g*h; x += vx*h;
    if (vy > -3.5) for (const [x1, h1, x2, h2] of S.map.zips || []) { const q = (x - x1)/(x2 - x1); if (q > 0 && q < .8 && Math.abs(y - 1.95 + h1 + (h2 - h1)*q) < .3) return { x: x2, y: -h2 + 1.9, hitw, s: { x: x2 - 5, w: 10 } } }
    for (const q of near) { if (q.one || q.glass) continue; if (q.kind === 'step') { if (i > 5 && x > q.x && x < q.x + q.w && y >= q.y && y < q.y + .8) return { x, y: q.y, hitw, s: { x: x - 3, w: 6, kind: 'step' } }; continue } const s = ahead(q, wait + i*h); if (x + .22 > s.x && x - .22 < s.x + s.w && y > s.y + .03 && y - 1.75 < s.y + s.h) { x = ox; if (!hitw && y > s.y + .3) vx = 0; hitw = 1; break } }
    y += vy*h;
    for (const q of near) { const s = ahead(q, wait + i*h); if (x + .2 > s.x && x - .2 < s.x + s.w) { if (vy > 0 && oy <= s.y + .08 && y >= s.y) return { x, y: s.y, hitw, s }; if (!s.one && vy < 0 && y - 1.75 < s.y + s.h && y > s.y + s.h) { y = oy; vy = 0 } } }
    if (y > 4) return null } return null;
}
/* Where this racer comes down: if the key were let go now, or from where they are in the air. Same numbers as the leap itself. */
function lands(r) {
  const v = r.rig.getLinearVelocity(), up = r.touch > 0 && r.lock <= 0, bx = up && r.base ? r.base.vx : 0, most = S.duel ? 6 : slopeBy(r) ? 10 : SKIM, [px, py] = toward(r.lean, r), h = 1/60, c = r.rig.getWorldCenter(), lie = 1 - Math.max(.34, Math.cos(r.lean)); let vx = up ? clamp(v.x - bx + px, -most, most) + bx : v.x, vy = up ? Math.max(-JUMP.v, Math.min(0, v.y) + py) : v.y, x = c.x, y = c.y + .92*(1 - lie); const near = solids.filter(s => !s.soft && Math.abs(s.x + s.w/2 - x) < 26 + s.w/2), path = [];
  for (let i = 0; i < 260; i++) { const ox = x, oy = y; vy += S.G*(r.heavy && !up ? 1 : JUMP.g)*h; x += vx*h; if (i % 4 === 0) path.push(x, y - .9);
    for (const q of near) { if (q.one || q.glass) continue; const s = ahead(q, i*h); if (x + .24 > s.x && x - .24 < s.x + s.w && y > s.y + .12 && y - 1.75 < s.y + s.h) { x = ox; vx = 0; break } } y += vy*h + (i < 54 ? .92*lie/54 : 0); // the body stands up again on the way
    for (const [a, q, b, u] of S.duel ? [] : S.map.ramps || []) if (vy > 0 && x > a && x < b) { const Y = -q - (u - q)*(x - a)/(b - a); if (oy <= Y + .3 && y >= Y) return { x, y: Y, path, s: null } }
    for (const q of near) { const s = ahead(q, i*h); if (x + .2 > s.x && x - .2 < s.x + s.w) { if (vy > 0 && oy <= s.y + .1 && y >= s.y) return { x, y: s.y, path, s: q }; if (!s.one && vy < 0 && y - 1.75 < s.y + s.h && y > s.y + s.h) { y = oy; vy = 0 } } }
    if (y > 4) return { x, y, path, pit: 1 } } return null }
const walled = (r, d) => solids.some(s => !s.one && !s.move && (d > 0 ? s.x > r.x && s.x < r.x + .5 : s.x + s.w < r.x && s.x + s.w > r.x - .5) && s.y < r.y - 1 && s.y + s.h > r.y - 1); // is there a wall right on side d of him
function think(r) { mind = r;
  const b = r.brain, K = r.i, skill = r.skill ?? S.skill, hard = skill > 1, easy = skill < 1, set = (n, v) => keys[K + n] = v; if (b.hold > 0) { if ((b.hold -= DT) <= 0) { set('L', 0); set('R', 0); b.wait = hard ? rnd(.05, .02) : easy ? rnd(.45, .15) : rnd(.13, .02) } }
  set('F', 0); if (r.gun) { const foe = S.duel && S.R[1 - r.i]; b.aim = (b.aim || 0) - DT; if (b.aim <= 0) { b.aim = rnd(.25, .08); b.shoot = r.gun === 'hook' && foe ? !(foe.dead > 0) && (foe.x - r.x)*r.face > 0 && Math.abs(foe.x - r.x) < 8 && Math.abs(foe.y - r.y) < 1.6 && Math.abs(r.a) < .3 : r.gun === 'swap' && foe ? !(foe.dead > 0) && (r.touch <= 0 || Math.min(r.x - S.map.duel[0], S.map.duel[1] - r.x) < 3) && r.mark?.open && Math.random() < (easy ? .1 : .5) : r.gun === 'banana' ? S.R.some(q => q !== r && (r.x - q.x)*r.face > .5 && Math.abs(r.x - q.x) < 6) && r.touch > 0 : r.gun === 'shield' || r.gun === 'medkit' ? r.hp < 90 || Math.random() < .1 : r.gun === 'bat' ? r.mark && r.mark.d < 1.7 : r.gun === 'jetpack' ? r.x < S.map.goal - 5 && Math.random() < .75 : r.mark && r.mark.open && !(r.gun === 'swap' && r.mark.x < r.x) && r.mark.d < ({ shotgun: 5, glove: 3, rang: 8, blower: 5, bomb: S.duel ? 13 : 7 }[r.gun] || (S.duel && !easy ? 40 : 11)) && Math.random() < (S.duel ? hard ? 1 : easy ? .035 : .4 : hard ? .22 : easy ? .05 : .1) } if (b.shoot) { set('F', GUNS[r.gun].auto ? 1 : S.clock*8 % 1 < .5 ? 1 : 0) } }
  if (r.mad && b.lurk > 0 && r.touch > 0 && b.hold <= 0) { const q = S.R[S.big?.holder() ?? 0]; if (q && !q.aboard && r.x > q.x + 3.5 && r.x < q.x + 26 && r.x < S.map.goal - 4) { b.lurk -= DT; r.face = -1; return } } // somebody you robbed stops and waits for you
  if (b.wait > .12 && r.touch > 0 && solids.some(s => s.step > 0 && r.x > s.x - .2 && r.x < s.x + s.w + .2 && Math.abs(s.y - r.y) < .15)) b.wait = .12; // it's giving way: go
  if (S.duel) { // keep a sensible distance, face the other one, stay off the edges
    if (!easy && r.touch > 0) { const on = solids.find(s => r.x > s.x - .3 && r.x < s.x + s.w + .3 && Math.abs(s.y - r.y) < .2); if (on && on.w > 7 && Math.min(r.x - on.x, on.x + on.w - r.x) < (hard ? 3 : 2)) b.wait = Math.min(b.wait, hard ? .03 : .12) }
    if (b.hold > 0 || r.touch <= 0 || Math.abs(r.a) > 1.1 || (b.wait -= DT) > 0) return; const [e0, e1] = S.map.duel, q = S.R[1 - r.i], to = Math.sign(q.x - r.x) || 1, melee = ['bat', 'glove'].includes(r.gun); if (!easy && melee && !(q.dead > 0) && Math.abs(q.x - r.x) < (r.gun === 'bat' ? 1.5 : 2.4) && Math.abs(q.y - r.y) < 1.2) { b.wait = hard ? .12 : .3; return } want = Math.max(e0 + 2, Math.min(e1 - 2, q.x - to*(melee ? 1.2 : r.mark && !r.mark.open ? 1 : 4.5))); let best = null;
    for (const d of [1, -1]) for (let k = 0; k <= .8; k += .1) { const f = fly(r.x, r.y, d, k, r.base, r.lean, r.vx - (r.base?.vx || 0)); if (!f || f.x < e0 + .9 || f.x > e1 - .9) continue; const edge = Math.min(f.x - f.s.x, f.s.x + f.s.w - f.x), v = -Math.abs(f.x - want) + (d === to ? 2.4 : 0) + rnd(1.5) - (easy || r.mark && !r.mark.open ? 0 : Math.max(0, (hard ? 3.2 : 2) - edge)*(hard ? 2.5 : 1.5)); if (!best || v > best.v) best = { v, d, k } }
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
    if (what === 'vent' && Math.abs(r.x - tx) < 1.4) { const w = m.winds.find(w => r.x > w[0] && r.x < w[1] && !w[2]), to = up.go[1][0]; const q = w ? S.clock0 % w[6] : 0; if (q > .1 && q < w[6] - .12 || Math.abs(r.lean) > .3) { b.wait = .04; return } b.hold = rnd(.35, .85); set(to > r.x ? 'R' : 'L', 1); return } // the steam does the lifting: lean towards the walkway as it blows
    if (on && on.move[0] === 'wheel' && on.vy < .15) { b.wait = .12; return } // the wheel lifts you: get off once you are high enough
    if (what === 'ride' && on && Math.abs(on.x + on.w/2 - tx) < 2) { b.wait = .15; return } // it will carry you up by itself
    if (Math.abs(r.lean) > .15 && (b.held = (b.held || 0) + 1) < 14) { b.wait = .08; return } b.held = 0; b.hops = Math.abs(r.x - (b.hx ?? -99)) < .4 && Math.abs(r.y - b.hy) < .3 ? (b.hops || 0) + 1 : 0; b.hx = r.x; b.hy = r.y; const side = Math.sign(tx - r.x) || 1, nose = b.hops > 0 && walled(r, side); let best = null; const stand = -r.y > 2 && solids.find(s => s.one && r.x > s.x - .2 && r.x < s.x + s.w + .2 && Math.abs(s.y - r.y) < .3);
    for (const d of [1, -1]) for (let k = 0; k <= 1; k += .05) { if (what === 'vent' && d*(tx - r.x) < 0) continue; const f = fly(r.x, r.y, d, k, r.base, r.lean, r.vx - (r.base?.vx || 0)); if (!f) continue; const v = (f.x > up.x1 + .1 && -f.y >= th - .3 ? 2 : what === 'ride' && f.s.move ? 1 : stand && Math.abs(f.y - r.y) < .1 && (f.x - r.x)*Math.sign(tx - r.x) > .5 && f.x > stand.x + .35 && f.x < stand.x + stand.w - .35 ? .2 + Math.abs(f.x - r.x)*.2 /* step up to the edge first */ : -Math.abs(f.x - tx) - Math.abs(-f.y - th)*3) + rnd(.4) + (nose ? d*side < 0 && Math.abs(f.y - r.y) < .4 ? 20 - Math.abs(Math.abs(f.x - r.x) - 1.8)*3 : -20 : 0); if (!best || v > best.v) best = { v, d, k } }
    if ((on || what === 'ride') && (!best || best.v < -2.2) && Math.abs(r.x - tx) < 6 && (b.idle = (b.idle || 0) + 1) < 40) { b.wait = .1; return } b.idle = 0; // wait for the ride to come round
    const c = best || { d: tx > r.x ? 1 : -1, k: .3 }; b.hold = Math.max(.03, (c.k + rnd(1, -1)*(hard ? .02 : easy ? .04 : .03))*JUMP.full); set(c.d > 0 ? 'R' : 'L', 1); return
  }
  if (Math.abs(r.x - b.x) < .5) b.stuck++; else b.stuck = 0; b.x = r.x; let best = null; const nose = b.stuck > 0 && walled(r, 1); // up against a wall and a hop did not help: step back for a run-up
  for (const d of [1, -1]) for (let k = 0; k <= 1; k += .1) { const f = fly(r.x, r.y, d, k, r.base, r.lean, r.vx - (r.base?.vx || 0)); if (!f) continue; if (f.s.kind === 'ceiling') continue; const edge = Math.min(f.x - f.s.x, f.s.x + f.s.w - f.x); let v = f.x - f.y*.35 - (edge < .2 ? .8 : 0) - (easy && edge < .7 ? 1.5 : 0) - k*.2 + rnd(.5); if (['chopper', 'balloon', 'ufo'].includes(m.ride) && r.x > m.goal - 3) v = f.x > r.x + 15 ? 20 : -Math.abs(f.x - m.goal - S.ride.ox)*2 + k*1.4; else if (!r.gun) for (const g of S.guns) if (g.t <= 0 && Math.abs(g.x - f.x) < .6 && Math.abs(g.y + 1.9 - f.y) < .6) v += .5; if (b.stuck > 2) v = f.x*.25 + rnd(5); if (nose) v = d < 0 ? 9 + rnd(.6) - Math.abs(f.x - r.x + 2.4) - Math.abs(f.y - r.y) : -9; if (!best || v > best.v) best = { v, d, k, f: [f.x, f.y, f.s.kind] } }
  // nothing ahead to land on just now, but something is on its way back: stay put for it
  if ((!best || best.f[0] < r.x + .3) && !walled(r, 1) && solids.some(s => s.move && s.x > r.x && s.x < r.x + 9) && (b.idle = (b.idle || 0) + 1) < 50) { b.wait = .1; b.stuck = 0; return } b.idle = 0;
  if (Math.abs(r.lean) > .3) { // still tipped over: if a jump from upright would be a good deal better, or this one has nowhere to land, get up first
    let up = -99; for (let k = 0; k <= 1; k += .1) { const f = fly(r.x, r.y, 1, k, r.base, 0); if (f && f.s.kind !== 'ceiling') up = Math.max(up, f.x - f.y*.35 - (Math.min(f.x - f.s.x, f.s.x + f.s.w - f.x) < .2 ? .8 : 0) - k*.2) }
    if ((b.held = (b.held || 0) + 1) < 16 && (!best || up > best.v + 1.6)) { b.wait = .09; return }
  } b.held = 0;
  const c = best || { d: 1, k: 1 }; b.want = best && best.f; b.hold = Math.max(.03, (c.k + rnd(1, -1)*(hard ? .03 : easy ? .16 : .09))*JUMP.full); set(c.d > 0 ? 'R' : 'L', 1); if (b.stuck > 4) b.stuck = 0;
}
function start(humans, skill, score, n) { S.tot = [0, 1, 2, 3].map(() => ({ ko: 0, out: 0, fall: 0, first: 0, second: 0, leap: 0 })); S.humans = humans; S.skill = skill; S.score = score || [0, 0, 0, 0]; S.n = n || 0; for (const k in keys) keys[k] = 0; round() }
return { S, keys, TWISTS, fly, lands, spot, ground: (x, y) => { let t = 99; for (const s of solids) if (x > s.x && x < s.x + s.w && s.y >= y - .1 && s.y < t) t = s.y; return t }, MAPS, GUNS, RIDES, gust, DT, LEAVE, leader, JUMP, aim, start, round, tick, hand, way, kill, swap, boom, hurt, place: build, board, seat, turnTo, sync, drop, get world() { return world }, get solids() { return solids } };
})();
