// How everybody moves: the poses for every state and every attack, and the springs between them.
import { Brawl } from './rules.js';
const lerp = (a, b, k) => a + (b - a)*k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), F = Brawl.FIGHTERS;
const cloth = new Set(['glove', 'fist']);
/* ---------- poses ----------
   Arm A is in front, B behind; leg a in front, b behind. 0 hangs straight down, -1.57 points ahead, -3.1 points up.
   kA, kB bend the elbows (negative: forearm forward), na, nb the knees (positive: shin back). w turns what is held. hx shifts the whole body. */
const REST = { A: -.5, kA: -.9, B: -.35, kB: -.7, la: -.3, na: .38, lb: .32, nb: .34, lean: .06, w: 0, head: 0, spin: 0, turn: 1, hx: 0, up: 0, sx: 1, sy: 1 }, KEYSP = Object.keys(REST);
const GRIP = { none: [-.2, -.35, 0], blade: [-.35, -1.3, .1], axe: [-.25, -1.5, -1.5], staff: [-.55, -.75, -1.8], gun: [-.5, -.7, .1], cutlass: [-.5, -1, -.9], sword: [-.45, -.95, -1], pan: [-.45, -1.2, -.7], glove: [-.75, -1.4, 0], fist: [-.7, -1.3, 0] };
const cr = { la: -.75, na: 1.35, lb: .5, nb: 1.15 }, lunge = { la: -.85, na: .5, lb: .75, nb: .12 }, stand = { la: -.2, na: .25, lb: .25, nb: .3 };
/* For every kind of attack: wound up, at the first moment of the hit, at the last. limb: what leaves the trail. */
const L3 = (w, h0, h1, limb = 'A', o = {}) => ({ w, h0, h1: { ...h0, ...h1 }, limb, ...o });
const LOOK = {
  slash: L3({ A: -3.3, kA: -.9, B: -.9, kB: -.8, lean: -.22, w: -.2, ...stand }, { A: -2.7, kA: -.1, B: .4, kB: -1, lean: .1, w: 0, hx: 3, ...lunge }, { A: -.95, lean: .3, hx: 5 }),
  slash1: L3({ A: -2.6, kA: -1.2, lean: -.1 }, { A: -2.1, kA: -.2, lean: .1, w: 0, B: .3, kB: -1 }, { A: -1.05, kA: 0, lean: .2, hx: 2 }),
  slash2: L3({ A: .3, kA: -1.4, lean: .2 }, { A: -.2, kA: -.3, w: 0, lean: .16, B: .5, kB: -1 }, { A: -2.3, kA: 0, lean: .02, hx: 3 }),
  upslash: L3({ A: .5, kA: -.6, B: -.9, kB: -1, lean: .3, w: 0, ...cr }, { A: -.7, kA: 0, lean: .05, w: 0, B: .4, kB: -.8, ...stand }, { A: -3.75, lean: -.18, up: 2 }),
  lowslash: L3({ A: -1.9, kA: -1.2, lean: .3, ...cr }, { A: -1.5, kA: 0, w: 0, lean: .5, B: .6, kB: -.6, ...cr }, { A: -.72, lean: .62, hx: 3 }),
  bslash: L3({ A: -1.7, kA: -1.3, lean: .15 }, { A: -.4, kA: 0, w: 0, lean: .25, B: -1.2, kB: -.8 }, { A: 1.75, lean: .42 }),
  drop: L3({ A: -2.9, B: -2.8, kA: -.6, kB: -.5, lean: -.1, la: -1.3, na: 2, lb: -.6, nb: 1.9 }, { A: -.06, kA: 0, B: -.1, kB: -.1, w: 0, lean: 0, la: .15, na: .7, lb: .6, nb: 1.1 }, {}),
  slam: L3({ A: -3.7, B: -3.5, kA: -.5, kB: -.4, lean: -.32, w: -.3, hx: -3, ...stand }, { A: -3, B: -2.9, kA: 0, kB: 0, lean: .1, w: 0, hx: 3, ...lunge }, { A: -.72, B: -.8, lean: .62, hx: 7, la: -1.1, na: .95 }),
  cross: L3({ A: -2.9, kA: -1, lean: -.2, hx: -2 }, { A: -2.7, kA: 0, w: 0, lean: .2, B: .7, kB: -.5, hx: 4, ...lunge }, { A: -.3, lean: .35, hx: 8 }, 'A', { flick: 1 }),
  poke: L3({ A: .7, kA: -2.1, w: 0, lean: -.2, hx: -3 }, { A: -1.5, kA: -.07, w: 0, lean: .32, hx: 6, B: .6, kB: -.5, ...lunge }, { hx: 8 }),
  punch: L3({ A: .85, kA: -2.1, B: -1.3, kB: -1.2, lean: -.22, hx: -2, ...stand }, { A: -1.5, kA: -.07, B: .2, kB: -1.9, lean: .34, hx: 5, ...lunge }, { hx: 7 }),
  punchB: L3({ B: .7, kB: -2.1, A: -1, kA: -1.7, lean: -.08 }, { B: -1.52, kB: -.05, A: -.6, kA: -2.1, lean: .24, hx: 4 }, { hx: 5 }, 'B'),
  haymaker: L3({ A: 1.35, kA: -1.2, B: -1.4, kB: -.8, lean: -.5, hx: -6, la: -.5, na: .3, lb: .4, nb: .8 }, { A: -1.2, kA: -.1, B: .8, kB: -1.5, lean: .5, hx: 8, la: -1.1, na: .85, lb: .95, nb: .1 }, { A: -1.75, hx: 11 }),
  upper: L3({ A: .5, kA: -1.7, B: -.9, kB: -1.8, lean: .42, ...cr }, { A: -1.2, kA: -.8, lean: .05, B: .1, kB: -1.8, ...stand }, { A: -3.05, kA: -.05, lean: -.24, up: 4, la: -.1, na: .1, lb: .3, nb: .2 }),
  over: L3({ A: -3.6, kA: -.9, B: -1, kB: -1, lean: -.3 }, { A: -2.4, kA: 0, lean: .2, B: .5, kB: -1.2 }, { A: -.8, lean: .5 }),
  backfist: L3({ A: -1.9, kA: -1.9, lean: .1 }, { A: .6, kA: -.2, lean: .2, B: -1.2, kB: -1.4 }, { A: 1.6, kA: 0, lean: .3 }),
  splitpunch: L3({ A: -.8, B: .8, kA: -2.2, kB: 2.2, lean: .1, ...cr }, { A: -1.55, B: 1.55, kA: 0, kB: 0, lean: 0, la: -.8, na: .7, lb: .8, nb: .1 }, {}, 'both'),
  lowpunch: L3({ A: .7, kA: -2, lean: .4, ...cr }, { A: -1.15, kA: 0, lean: .6, hx: 3, B: .5, kB: -1.5, ...cr }, { hx: 6 }),
  palm: L3({ A: .2, B: .4, kA: -2.2, kB: -2.3, lean: -.2, hx: -3 }, { A: -1.5, B: -1.62, kA: 0, kB: 0, lean: .36, hx: 6, w: -.4, ...lunge }, { hx: 8 }, 'both'),
  headbutt: L3({ A: .4, B: .6, kA: -.8, kB: -.8, lean: -.55, hx: -3, ...stand }, { A: .7, B: .9, kA: -.6, kB: -.6, lean: .75, head: .3, hx: 6, ...lunge }, { hx: 9 }, 'head'),
  kick: L3({ la: -1.1, na: 2.1, lb: .1, nb: .4, lean: -.12, A: -.9, B: -.9, kA: -1, kB: -1.2 }, { la: -1.62, na: 0, lb: .12, nb: .25, lean: -.5, A: .5, B: -.9, hx: 4 }, { hx: 6 }, 'la'),
  kicklow: L3({ la: -.7, na: 1.6, lb: .4, nb: 1, lean: .1 }, { la: -1.35, na: 0, lb: .5, nb: 1.7, lean: -.3, B: .9, kB: -.2 }, {}, 'la'),
  slide: L3({ ...cr, lean: .2 }, { la: -1.5, na: .05, lb: .35, nb: 2.15, lean: -.75, A: .7, B: 1.1, kA: -.3, kB: -.2 }, {}, 'la'),
  spinkick: L3({ la: -.6, na: 1.9, lb: .2, nb: .4, lean: .1, turn: .2 }, { la: -1.7, na: 0, lb: .2, nb: .5, lean: -.35, A: .6, B: -1.2 }, {}, 'la', { whirl: 1 }),
  flipkick: L3({ ...cr, lean: .3, spin: .3 }, { la: -1, na: .3, lb: .4, nb: 1.5, lean: -.4, A: .8, B: -.7, spin: 0 }, { la: -2.95, na: 0, lean: -.5, spin: -.35, up: 11 }, 'la'),
  bkick: L3({ la: -.7, na: 1.9, lean: .1 }, { la: 1.5, na: 0, lb: -.1, nb: .5, lean: .62, A: -1.3, B: -.9 }, {}, 'la'),
  dkick: L3({ la: -1.7, na: 2.3, lb: -1.5, nb: 2.2, lean: -.3 }, { la: -1.6, na: 0, lb: -1.45, nb: .02, lean: -1.05, A: .6, B: .9, up: 5 }, { hx: 5 }, 'la'),
  splitkick: L3({ ...cr, lean: .1 }, { la: -1.55, na: 0, lb: 1.5, nb: 0, lean: 0, A: -.8, B: .9, up: 3 }, {}, 'legs'),
  stomp: L3({ la: -1.7, na: 2.4, lb: -1.5, nb: 2.3, A: -2.6, B: 2.4, lean: .05 }, { la: -.04, na: 0, lb: .05, nb: 0, A: -2.3, B: 2.2, kA: -.3, kB: .3, lean: 0 }, { up: -3 }, 'la', { pump: 1 }),
  sit: L3({ la: -1.9, na: 2.2, lb: -1.7, nb: 2.1, A: -2.7, B: -2.7, spin: .5 }, { la: -1.6, na: .1, lb: -1.45, nb: .1, A: -2.6, B: 2.4, kA: -.2, kB: .2, lean: -.35 }, { up: -4 }, 'sit'),
  dive: L3({ la: -1.3, na: 2.1, lb: -.6, nb: 1.9, lean: .3, spin: -.4 }, { la: -.72, na: 0, lb: -.3, nb: 1.9, lean: -.35, A: .9, B: 1.1, kA: -.2, kB: -.3, spin: -.12 }, {}, 'la'),
  splash: L3({ ...cr, A: -2.6, B: -2.4, lean: -.4 }, { spin: 1.2, A: -2.7, B: -2.5, kA: -.1, kB: -.1, la: .1, na: .4, lb: .3, nb: .7, lean: -.1 }, { spin: 1.45 }, 'body'),
  lunge: L3({ ...cr, lean: .3 }, { ...lunge, lean: .6, A: -.6, kA: -1.8, hx: 5 }, {}, 'body'),
  blast: L3({ A: .5, kA: -1.7, B: -1.1, kB: -1.2, w: -.6, lean: -.25, hx: -3 }, { A: -1.5, kA: 0, B: .6, kB: -.6, w: -.15, lean: .26, hx: 4, ...lunge }, { hx: 5 }, ''),
  raiseblast: L3({ A: -.3, kA: -1.8, lean: .25, w: -.4, ...cr }, { A: -2.95, kA: 0, w: 0, B: -2.4, kB: -.4, lean: -.1, ...stand, up: 2 }, {}, ''),
  zap: L3({ A: -.9, B: -.6, kA: -2, kB: -2.1, lean: .35, ...cr }, { A: -2.1, B: 2.1, kA: -.3, kB: .3, lean: -.1, la: -.7, na: .6, lb: .7, nb: .2, w: -.3 }, {}, ''),
  zapup: L3({ ...cr, A: .2, B: .4, kA: -1.7, kB: -1.8, lean: .3 }, { A: -2.95, B: -3.2, kA: 0, kB: 0, lean: 0, up: 2, ...stand }, {}, ''),
  drill: L3({ A: .8, kA: -2.1, lean: -.3, hx: -4 }, { A: -1.5, kA: 0, lean: .4, hx: 6, B: .3, kB: -1.7, ...lunge }, { hx: 9 }, 'A', { shake: 1 }),
  gunblast: L3({ A: -.4, kA: -1.9, B: -.9, kB: -1.4, lean: -.1 }, { A: -1.5, kA: -.05, w: 0, B: -1.3, kB: -.35, lean: .1, ...lunge }, { A: -1.95, lean: -.2, hx: -4 }, ''),
  gunup: L3({ A: -.4, kA: -1.8, ...cr, lean: .2 }, { A: -3.05, kA: 0, w: 0, lean: -.12, B: .5, kB: -.6, ...stand }, { A: -3.3 }, ''),
  gundown: L3({ A: -1.2, kA: -1.6, la: -1.3, na: 2, lb: -.8, nb: 1.9 }, { A: -.12, kA: 0, w: 0, B: -2.2, kB: -.4, la: -1.1, na: 1.7, lb: .6, nb: 1.2 }, { A: -.3, up: 2 }, ''),
  // the special moves
  throw: L3({ A: -3.5, kA: -1.2, B: -1.2, kB: -.4, lean: -.3 }, { A: -2.3, kA: 0, lean: .15, B: .5, kB: -.8, ...lunge }, { A: -.9, lean: .36, hx: 3 }, ''),
  aim: L3({ A: -.7, kA: -1.4, lean: -.05 }, { A: -1.52, kA: -.03, w: 0, B: -1, kB: -1, lean: .06, la: -.5, na: .4, lb: .5, nb: .2 }, { A: -1.95, lean: -.16, hx: -3 }, ''),
  cast: L3({ A: .4, kA: -1.6, w: -.5, lean: -.2 }, { A: -1.5, kA: 0, w: -.1, B: -1.3, kB: -.3, lean: .22, hx: 3, ...lunge }, {}, ''),
  raise: L3({ A: -.5, kA: -1.7, ...cr, lean: .25 }, { A: -2.95, kA: 0, w: 0, B: -2.5, kB: -.3, lean: -.14, ...stand, up: 1 }, {}, ''),
  drop2: L3({ A: -1, kA: -1.2, lean: .1 }, { A: -.75, kA: -.2, B: -.7, kB: -.3, lean: .5, ...cr }, {}, ''), pour: L3({ A: -1.8, kA: -.8, lean: -.1 }, { A: -1.4, kA: -.1, w: 1, lean: .35, ...lunge }, { w: 1.5 }, ''),
  rope: L3({ A: -3.3, kA: -.7, B: -.9, kB: -1, lean: -.25 }, { A: -1.55, kA: 0, w: 0, lean: .3, B: .4, kB: -.9, ...lunge }, {}, ''), hook: L3({ A: -.4, kA: -1.5 }, { A: -2.75, kA: 0, w: 0, B: .3, kB: -.5, lean: -.05, la: -.2, na: .8, lb: .4, nb: .9 }, {}, ''),
  rise: L3({ ...cr, A: .3, B: .5, lean: .3 }, { A: -2.8, B: -2.6, kA: -.1, kB: -.2, la: .05, na: .15, lb: .25, nb: .4, lean: 0, sy: 1.08 }, {}, ''),
  dash: L3({ A: .9, kA: -1, B: -1.3, kB: -.6, lean: .3, ...cr, w: .3 }, { A: -1.5, kA: 0, w: 0, B: .9, kB: -.2, lean: .72, hx: 5, la: -1.1, na: .4, lb: 1, nb: .1 }, {}, 'A'),
  ram: L3({ A: .6, kA: -1.9, lean: -.25, hx: -4, ...cr }, { A: -1.5, kA: -.05, B: .7, kB: -1.4, lean: .6, hx: 5, la: -1, na: .5, lb: 1, nb: .1 }, {}, 'A'),
  lance: L3({ A: .7, kA: -2, w: 0, lean: -.2, ...cr }, { A: -1.55, kA: 0, w: 0, B: -1.1, kB: -1.2, lean: .42, hx: 4 }, {}, 'A'),
  beam: L3({ A: .5, B: .7, kA: -2.1, kB: -2.2, lean: -.25, ...cr }, { A: -1.5, B: -1.62, kA: 0, kB: 0, lean: -.06, ...lunge }, {}, '', { shake: 1 }),
  noon: L3({ A: .1, kA: -.5, lean: .05, head: .15 }, { A: .15, kA: -.6, w: .4, head: .16, B: .1, kB: -.3, lean: .05, la: -.35, na: .2, lb: .4, nb: .2 }, {}, ''), cuts: L3({}, {}, {}, ''), fists: L3({}, {}, {}, ''), giant: L3({ A: -3.1, B: -3.1, kA: -.2, kB: -.2, lean: -.15 }, { A: -3.1, B: -3.1, kA: 0, kB: 0, w: 0, lean: -.12, ...stand }, {}, '')
};
LOOK.side = LOOK.slash; LOOK.jab = LOOK.slash1;
const mixP = (a, b, k) => { const o = { ...a }; for (const q of KEYSP) if (b[q] !== undefined) o[q] = a[q] + (b[q] - a[q])*k; return o }, snap = k => 1 - (1 - k)**3;
const arms = w => cloth.has(w) || w === 'gun';
/* tempo, how low the knees are, how much they bounce, how far forward, and how high they hop: everybody waits in their own way. */
const STANCE = [[6.4, .24, .24, .14, 0], [3.4, .08, .28, .05, 0], [2.8, .02, .2, -.02, 0], [5.4, .04, .2, 0, 0], [3.8, .04, .22, -.07, 0], [4.2, .08, .26, .03, 0], [2.8, .06, .3, 0, 2.4], [10.5, .16, .24, .1, 3], [3.6, .08, .26, .04, 0], [4.8, .06, .32, -.05, 0]], sm = k => k*k*(3 - 2*k);
function base(f, t) { // how they stand, run and fall
  const c = f.c, gr = GRIP[c.arm], p = { ...REST, A: gr[0], kA: gr[1], w: gr[2], face: 'head' }, run = Math.abs(f.vx), S1 = STANCE[f.who] || STANCE[5], beat = Math.sin(t*S1[0] + f.i*2), dip = S1[1] + (.5 - beat*.5)*S1[2];
  if (cloth.has(c.arm)) { p.B = -.95; p.kB = -1.1; p.lean = .1 } p.A += beat*.13; p.kA -= beat*.1; p.B -= beat*.12; p.la -= dip; p.na += dip*2.1; p.lb -= dip*.35; p.nb += dip*1.5; p.lean += S1[3] - beat*.03; p.head = beat*.05; p.w += Math.sin(t*S1[0] - .9 + f.i*2)*.09; p.up = S1[4] ? Math.max(0, beat)*S1[4] : 0; if ((t*.31 + f.i*.37) % 1 < .035) p.face = 'blink';
  if (f.ground && run > .8) { const k = Math.min(1, run/7), ph = f.x*f.dir*1.66, s = Math.sin(ph), q = Math.cos(ph), back = f.vx*f.dir < -1; const r = { la: s*1.02 - .12, na: .2 + Math.max(0, -q)*1.55, lb: -s*1.02 - .12, nb: .2 + Math.max(0, q)*1.55, A: -s*.75 - .1, kA: -1.25, B: s*.95, kB: -1.25, lean: .36 + run*.012, up: (1 - Math.abs(s))*3.4, head: -.1 + q*.05 }; if (cloth.has(c.arm) || c.arm === 'gun' || c.arm === 'none') Object.assign(p, mixP(p, r, k)); else { const o = c.arm === 'blade' ? { A: 1.15 - s*.12, kA: -.12, w: .1, B: 1.35 + s*.12, kB: -.1, lean: .56 } : { A: -.35 - s*.22, kA: -1.85, w: -1.95 + q*.12 }; Object.assign(p, mixP(p, { ...r, ...o }, k)) } if (back) p.lean = -.32 }
  if (!f.ground) { const up = { la: -.12, na: .3, lb: .62, nb: .42, B: -2.6, kB: -.25, lean: .2, A: p.A + .75, kA: p.kA*.6, up: 0 }, top = { la: -1.35, na: 2.05, lb: -.5, nb: 1.75, B: .95, kB: -.9, lean: .28, A: p.A - .45, up: 0 }, dn = { la: -.62, na: .42, lb: .5, nb: .75, B: -2.35, kB: -.5, lean: -.1, A: Math.min(p.A - .8, -1.35), kA: -.55, up: 0 }; Object.assign(p, mixP(mixP(mixP(p, up, 1), top, sm(clamp((f.vy + 13)/10, 0, 1))), dn, sm(clamp((f.vy - 1)/9, 0, 1)))); if (f.fast) { p.la = -.2; p.na = .3; p.lb = .1; p.nb = .3; p.B = -2.8 } if (f.flip > 0) { const k = 1 - f.flip/.4; p.spin = sm(k)*6.283; p.la = -1.6; p.na = 2; p.lb = -1.3; p.nb = 2.1 } }
  return p;
}
/* A curve that never overshoots a key and never changes speed in a jerk. */
function path(T, t) {
  let i = 0; while (i < T.length - 2 && t > T[i + 1][0]) i++; const A = T[i], B = T[i + 1], h = Math.max(1e-4, B[0] - A[0]), u = clamp((t - A[0])/h, 0, 1), P = T[i - 1], N = T[i + 2], o = { ...A[1] }, u2 = u*u, u3 = u2*u;
  for (const q of KEYSP) { const a = A[1][q], b = B[1][q], d = (b - a)/h, m = (x, y) => x*y <= 0 ? 0 : 2*x*y/(x + y), m0 = P ? m((a - P[1][q])/Math.max(1e-4, A[0] - P[0]), d) : clamp((A[2]?.[q] || 0)*h, -.7, .7)/h, m1 = N ? m(d, (N[1][q] - b)/Math.max(1e-4, N[0] - B[0])) : 0; o[q] = (2*u3 - 3*u2 + 1)*a + (u3 - 2*u2 + u)*h*m0 + (3*u2 - 2*u3)*b + (u3 - u2)*h*m1 } return o;
}
/* How far the whole body has turned in a spinning move: always whole turns, starting and stopping gently. */
function whirl(f) { const m = f.m; if (f.st !== 'atk' || !m) return 0; const { s, a, e } = m, go = (x, y, n) => { const u = clamp((f.t - x)/(y - x), 0, 1); return (u*.55 + u*u*(3 - 2*u)*.45)*6.2832*n }; if (m.look === 'whirl') return go(s*.6, s + a, 2); if (m.look === 'sweep') return go(s*.6, s + a + e*.25, 1); if (!LOOK[m.look]?.whirl) return 0; return a > .2 ? go(s*.3, s + a, 1) : go(0, s + a*.35, 1) }
function pose(f, t) {
  const p = base(f, t), m = f.m, st = f.st, c = f.c, w = c.arm;
  if (st === 'free' && f.ground && f.in.d && Math.abs(f.vx) < 1.5) Object.assign(p, cr, { lean: .3 }); if (st === 'squat' || st === 'lag' || f.land > .03 && f.ground && st === 'free' && Math.abs(f.vx) < 4) Object.assign(p, cr, { lean: st === 'squat' ? .3 : .25, B: .6 });
  if (st === 'lag' && f.clang > 0) Object.assign(p, stand, { A: -2.7, kA: -.5, B: .8, kB: -.6, lean: -.35, w: -.5, hx: -3 }); if (st === 'charge') { const up = f.want === 'up', d = f.want === 'down', K = LOOK[(c.m[up ? 'Up' : d ? 'Down' : 'Side'].look)] || LOOK.slash, s = Math.sin(t*60)*Math.min(1, f.t*1.4)*.8; Object.assign(p, mixP(p, K.w, 1)); if (!K.w.la) Object.assign(p, cr); p.hx += s; p.face = f.t > .14 ? 'yell' : 'head' }
  if (st === 'atk' && m) {
    const s = Math.max(.001, m.s), a = m.a, h = f.t < s ? 0 : clamp((f.t - s)/Math.min(a, m.sp && a > .3 ? .16 : a), 0, 1), e = f.t < s + a ? 0 : clamp((f.t - s - a)/m.e, 0, 1), name = m.look === 'drop' && m.sp ? 'drop2' : m.look, K = LOOK[name]; p.face = f.t > s*.5 && e < .6 ? 'yell' : 'head';
    if (K) { // one unbroken curve through every key pose: from wherever the body was, back, through the blow, on past it, and home
      const air = !f.ground && !m.sp, legs = o => { if (!air || !['A', 'B', 'both', ''].includes(K.limb)) return o; const { la, na, lb, nb, ...r } = o; return r }, far = m.big ? 1.9 : 1.5, sc = o => ({ ...o, hx: (o.hx || 0)*far }), a1 = m.sp && a > .3 ? .16 : a, base0 = { ...p }, from = { ...base0, ...f.from, spin: p.spin, turn: p.turn, face: p.face };
      const W = sc(mixP(p, legs(K.w), 1)), H0 = sc({ ...p, ...legs(K.h0) }), H1 = sc({ ...p, ...legs(K.h0), ...legs(K.h1) }), H2 = mixP(H0, H1, 1.13); if (m.big) W.lean *= 1.3; let q;
      if (K.flick) { const beat = t => mixP(H0, H1, .5 - Math.cos((t - s)/(m.every || .1)*Math.PI)*.5); q = f.t < s ? path([[0, from, f.fromV], [s*.6, W], [s, H0]], f.t) : f.t < s + a ? beat(f.t) : path([[s + a, beat(s + a)], [s + a + m.e*.35, H1], [s + a + m.e, base0]], f.t) }
      else { const T = [[0, from, f.fromV], [s*.62, W], [s + a1*.18, H0], [s + a1*.82, H1]]; if (a1 < a) T.push([s + a, H1]); T.push([s + a + m.e*.3, H2], [s + a + m.e, base0]); q = path(T, f.t) }
      const { face } = p; Object.assign(p, q); p.face = face; p.now = 1;
      if (K.pump && m.every && !e && h) { const j = Math.sin(f.t*40); p.la = j > 0 ? -.05 : -.7; p.na = j > 0 ? 0 : 1.2; p.lb = j > 0 ? -.7 : .05; p.nb = j > 0 ? 1.2 : 0 } if (K.shake && f.t > s && !e) p.hx += Math.sin(t*90)*1.6; if (h > 0 && !e || h && f.t < s + a + .04) p.trail = K.limb }
    const L = m.look;
    if (L === 'spin') { p.spin = h && !e ? (f.t - s)/a*6.283 : 0; p.A = -1.5; p.kA = 0; p.w = 0; p.B = 1.4; p.kB = 0; p.la = -.7; p.na = 1; p.lb = .5; p.nb = 1; if (h && !e) p.trail = 'round' } if (L === 'sweep') { Object.assign(p, cr); p.turn = h && !e ? Math.cos((f.t - s)/a*6.283) : 1; p.A = -1.45; p.kA = 0; p.B = 1.3; p.kB = 0; p.w = 0; p.lean = .2; if (h && !e) p.trail = 'ring' } if (L === 'whirl') { p.turn = f.t > s && !e ? Math.cos((f.t - s)*30) : 1; p.A = -1.65; p.kA = 0; p.B = 1.5; p.kB = 0; p.w = 0; p.la = -.1; p.na = .7; p.lb = .3; p.nb = 1; if (f.t > s && !e) p.trail = 'ring' }
    if (L === 'flurry' && f.t > s && !e) { const q = ((f.t - s)/m.every) % 1, down = Math.floor((f.t - s)/m.every) % 2; Object.assign(p, lunge); p.A = down ? lerp(-.2, -2.6, snap(q)) : lerp(-2.8, -.4, snap(q)); p.kA = 0; p.w = 0; p.lean = .28; p.B = .7; p.trail = 'A' }
    if (L === 'guard') { p.A = -1.5; p.kA = -1.4; p.B = -1.3; p.kB = -1.3; p.w = -.4; Object.assign(p, cr); p.glow = f.t < s + a ? '#b48cff' : 0 } if (L === 'wall') { Object.assign(p, cr); p.B = -1.4; p.kB = -.2; p.A = .5; p.kA = -.7; p.w = -2; p.wall = f.t < s + a; p.lean = .22 }
    if (L === 'weave') { if (f.t < s) Object.assign(p, cr, { lean: -.55, A: -1.6, kA: -1.7, B: -1.5, kB: -1.8 }); else { Object.assign(p, mixP(p, LOOK.haymaker.h1, 1 - e)); p.trail = h < 1 ? 'A' : 0 } } if (L === 'ride') { p.la = -1.35; p.na = 1.5; p.lb = -1.1; p.nb = 1.6; p.A = -1; p.kA = -.3; p.B = -1.1; p.kB = -.3; p.lean = .4; p.broom = f.t > s*.5 && e < .9; p.noArm = 1 }
    if (L === 'fly') { const go = f.t > s; if (!go) Object.assign(p, cr); else { p.la = .12; p.na = .3; p.lb = .3; p.nb = .5; p.A = f.aim ? -3 : .5; p.kA = 0; p.B = f.aim ? .4 : .7; p.kB = 0; p.lean = 0; p.spin = f.aim ? f.aim[0]*f.dir*.9 : .1; p.w = 0 } } if (L === 'vanish') { p.sy = f.t < s ? lerp(1, .1, Math.min(1, f.t/s*1.6)) : 1; Object.assign(p, cr) } if (m.n === 'Shoulder charge') { const q = Math.sin(f.t*32); p.A = -.4; p.kA = -2; p.w = -1.5; p.lean = .75; p.trail = 'body'; if (f.t > s) { p.la = q*1.1; p.na = .8 - q*.5; p.lb = -q*1.1; p.nb = .8 + q*.5 } }
    if (L === 'fists') { const q = Math.floor(f.t*24) % 2; Object.assign(p, lunge, { lean: .4 }); p.A = q ? -1.5 : .4; p.kA = q ? 0 : -2.1; p.B = q ? .4 : -1.5; p.kB = q ? -2.1 : 0; p.face = 'yell'; if (f.t > m.a - .32) Object.assign(p, LOOK.haymaker.w); if (f.t > m.a - .08) Object.assign(p, LOOK.upper.h1) } if (L === 'giant') { p.big = 1; if (c.arm === 'sword') { const w = clamp((f.t - s - .75)/.22, 0, 1); p.A = p.B = -1.57 - 1.75*Math.min(1, f.t/s) + w*w*1.95; p.lean = -.12 + w*.4; p.trail = 0; if (w > 0) Object.assign(p, lunge, { lean: p.lean }) } } if (L === 'noon' && f.t > s + .8) { const q = (f.t - s - .9)/.2 % 1; Object.assign(p, LOOK.aim.h0, q < .4 && f.t > s + .9 ? { A: -1.95, lean: -.16, hx: -3 } : {}); p.w = 0 }
  }
  if (st === 'fall') { p.A = -2.6 + Math.sin(t*20)*.3; p.kA = -.3; p.B = -2.4 - Math.sin(t*20)*.3; p.kB = -.3; p.la = Math.sin(t*20)*.6 - .2; p.na = .8; p.lb = -Math.sin(t*20)*.6; p.nb = .8; p.face = 'yell'; p.dim = Math.sin(t*26) > .2 ? .35 : 0 }
  if (st === 'shield') Object.assign(p, cr, { A: -1.3, kA: -1.2, B: -1.2, kB: -1.4, lean: .12, w: -.4 }); if (st === 'roll') Object.assign(p, { spin: clamp(f.t/.28, 0, 1)*6.283, A: -1.2, kA: -1.5, B: -1.2, kB: -1.5, la: -1.9, na: 2.2, lb: -1.7, nb: 2.2, lean: .5, up: -7 }); if (st === 'slip') Object.assign(p, { dim: f.inv > 0 ? .5 : 0, lean: -.4, A: .3, B: .7, kA: -.5, kB: -.5, la: -.6, na: .7, lb: .1, nb: .9 });
  if (st === 'reach') { const k = Math.sin(clamp(f.t/.25, 0, 1)*Math.PI); Object.assign(p, mixP(p, { A: -1.5, kA: 0, B: -1.6, kB: 0, lean: .4, hx: 5, w: -1.4, ...lunge }, k)) } if (st === 'hold') Object.assign(p, { A: -1.5, kA: -.2, B: -1.6, kB: -.2, lean: -.06, w: -1.4 });
  if (f.held) Object.assign(p, { lean: -.3 + Math.sin(t*34)*.1, A: Math.sin(t*30)*.6 - .8, kA: -.8, B: .8 - Math.sin(t*30)*.6, kB: -.8, face: 'out', la: -.7, na: .9, lb: .3, nb: .8, up: 3 });
  if (st === 'hurt' || f.reel) { const big = f.tumble || f.reel, k = Math.sin(t*13)*.3; if (st === 'hurt') f.tum = t - f.t; Object.assign(p, big ? { A: -2.2 + k, kA: -.4, B: 2.1 - k, kB: .3, la: -1 + k, na: .5, lb: .3 - k, nb: .7, lean: -.25, spin: -(t - (f.tum ?? t))*10 } : { A: -1.9, kA: -.5, B: .9, kB: -.5, la: -.7, na: .35, lb: .1, nb: .6, lean: -.5, hx: -3 }); p.face = 'out'; p.w = -.8; p.fast = 1 }
  if (st === 'ice') Object.assign(p, { face: 'yell', A: -2, kA: -.6, B: 1, kB: -.8, la: -.5, na: .4, lb: .4, nb: .5, spin: 0 }); if (st === 'down') Object.assign(p, { spin: -1.55, up: -15, face: 'out', A: -.5, kA: -.3, B: .5, kB: 0, la: -.1, na: .3, lb: .2, nb: .2, lean: 0, flat: 1 }); if (st === 'dizzy') Object.assign(p, { lean: Math.sin(t*5)*.28, face: 'out', A: .3, kA: -.3, B: -.3, kB: -.3, w: 0, head: Math.sin(t*5 + 1)*.3 });
  if (st === 'ledge') Object.assign(p, { A: -3, kA: -.15, B: -2.85, kB: -.15, la: Math.sin(t*3)*.12 - .1, na: .4, lb: .15, nb: .5, up: -3, w: 1.6, lean: 0 }); if (st === 'climb') Object.assign(p, { A: -2.2, kA: -.9, B: -2, kB: -.9, la: -1.6, na: 1.9, lb: .2, nb: .3, lean: .4, w: 1.2 }); if (st === 'back') Object.assign(p, { la: -.12, lb: .15, na: .2, nb: .2 });
  if (f.won) { const s = Math.sin(t*8), kind = cloth.has(c.arm) ? f.who === 7 ? 2 : 0 : f.who % 3; Object.assign(p, kind === 0 ? { A: -2.85 + s*.15, kA: -.2, B: .7, kB: -1.9, w: 0, up: Math.max(0, s)*6, la: -.2, na: .2 + Math.max(0, -s)*.5, lb: .3, nb: .2 + Math.max(0, -s)*.5 } : kind === 1 ? { A: -2.3 + s*.25, B: 2.3 - s*.25, kA: -.3, kB: .3, w: 0, up: Math.max(0, s)*5 } : { A: -1.9 + s*.3, kA: -1.6, B: -1.7 - s*.3, kB: -1.7, lean: s*.08, w: -.5, up: Math.max(0, s)*3 }); p.face = 'yell' }
  return p;
}
/* What was on screen a moment ago pulls towards what should be: no limb ever jumps. */
function ease(f, t, dt) {
  const atk0 = f.st === 'atk'; if (atk0 && f.vis && (f.mo?.m !== f.m || f.mo.st !== 'atk' || f.t < f.mo.t - .02)) f.fromV = { ...f.mo?.v }, f.from = Object.fromEntries(KEYSP.map(q => [q, f.vis[q]])); if (!atk0) f.from = null;
  const to = pose(f, t), v = f.vis, M = f.mo ||= { s: 0, sv: 0, h: 0, hv: 0, w: 0, wv: 0, c: 0, cv: 0, vx: 0, vy: 0, up: 0, dir: f.dir, tt: 0, st: '', m: null, struck: 0 }, atk = f.st === 'atk'; if (!v) { f.vis = to; return f.shown = to }
  const w = to.fast ? 44 : atk ? 50 : f.st === 'hurt' ? 44 : !f.ground ? 25 : 30, S = M.v ||= {}, o = { ...to }; for (const q of KEYSP) if (q !== 'spin' && q !== 'turn') { // springs that never start or stop with a jerk; an attack follows its own curve exactly
    if (dt <= 0) { o[q] = v[q]; continue } if (to.now) { o[q] = to[q]; S[q] = clamp((to[q] - v[q])/dt, -40, 40); continue } const x = v[q] - to[q], c = ((S[q] || 0) + w*x)*dt, e = Math.exp(-w*dt); S[q] = ((S[q] || 0) - w*c)*e; o[q] = to[q] + (x + c)*e }
  M.sp ??= to.spin; if (dt > 0) { let g = (to.spin - M.sp) % 6.2832; if (g > 3.1416) g -= 6.2832; if (g < -3.1416) g += 6.2832; const w2 = to.now ? 45 : 32, c = ((M.spv || 0) - w2*g)*dt, e = Math.exp(-w2*dt), was = M.sp; M.sp = M.sp + g + (-g + c)*e; M.spv = ((M.spv || 0) - w2*c)*e } o.spin = M.sp;
  f.vis = o; if (dt <= 0) return f.shown || o;
  // weight: a body stretches when it takes off, flattens when it lands, leans into a blow, and springs back
  const air = !f.ground, tall = atk && ['up', 'Up', 'uair'].includes(f.m.id), jerk = f.vx - M.vx;
  if (air && !M.up && f.vy < -5) M.sv += 7; if (!air && M.up) M.sv -= clamp(M.vy*.6, 3, 9); if (air && M.up && f.vy - M.vy < -7 && f.st !== 'hurt') M.sv += 9;
  if (atk && (M.st !== 'atk' || M.m !== f.m)) { M.sv += tall ? -5 : 2.5; M.struck = 0 } if (atk && !M.struck && f.t >= f.m.s) { M.struck = 1; M.sv += (tall ? 7 : -5)*(f.m.big ? 1.35 : 1) } if (f.st === 'hurt' && (M.st !== 'hurt' || f.t < M.t)) M.sv -= 7; if (f.st === 'squat' && M.st !== 'squat') M.sv -= 8;
  M.hv -= clamp(jerk*f.dir, -9, 9)*.42; M.hv += clamp(f.vy - M.vy, -9, 9)*.14; const swing = o.A + o.kA - v.A - v.kA; if (!atk) M.wv -= clamp(swing, -.5, .5)*7;
  const n = Math.max(1, Math.ceil(dt*120)), d = dt/n, drift = clamp(f.vx*f.dir*.075, -.35, .85) + clamp(f.vy*.06, -.5, 1.3); for (let i = 0; i < n; i++) { M.sv += (-560*M.s - 25*M.sv)*d; M.s += M.sv*d; M.hv += (-330*M.h - 17*M.hv)*d; M.h += M.hv*d; M.wv += (-420*M.w - 19*M.wv)*d; M.w += M.wv*d; M.cv += (150*(drift - M.c) - 12*M.cv)*d; M.c += M.cv*d }
  if (f.dir !== M.dir) M.tt = 1; M.tt = Math.max(0, M.tt - dt/.075); Object.assign(M, { vx: f.vx, vy: f.vy, up: air, dir: f.dir, st: f.st, m: f.m, t: f.t });
  const s = 1 + clamp(M.s, -.3, .28), still = f.st === 'ice'; return f.shown = still ? o : { ...o, sy: o.sy*s, sx: o.sx/Math.sqrt(s)*(s < 1 ? 1/Math.sqrt(s) : 1), head: o.head + clamp(M.h, -.4, .4), w: o.w + (atk ? 0 : clamp(M.w, -.6, .6)), turn: o.turn*(M.tt > 0 && !atk ? Math.sign(1 - 2*M.tt || 1)*Math.max(.25, Math.abs(1 - 2*M.tt)) : 1), flap: M.c + Math.sin(t*7 + f.i)*.07 };
}
export { whirl, ease, pose, mixP, LOOK, REST, GRIP, STANCE, lunge, stand, cr };
