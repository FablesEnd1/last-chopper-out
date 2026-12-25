/* Brawl: the rules of the platform fighter. Nothing here draws or makes a sound, it only reports what happened in `ev`.
   Metres and seconds. x to the right, y DOWN, the main floor is y = 0 and a fighter's y is their feet. */
const Brawl = (() => {
const DT = 1/60, HW = .42, TALL = 1.9, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), away = (v, d) => v > 0 ? Math.max(0, v - d) : Math.min(0, v + d);
const ev = [], say = (...a) => { ev.push(a) };

/* ---------- where you fight: one solid floor with open ends, and thin platforms you can jump up through ---------- */
const STAGES = [
  { name: 'Rooftops', theme: 'roofs', x0: -12, x1: 12, plats: [[-9, -4, -3.3], [4, 9, -3.3], [-2.6, 2.6, -6.4]] },
  { name: 'Castle', theme: 'castle', x0: -13, x1: 13, plats: [[-10.5, -5, -3.3], [5, 10.5, -3.3]] },
  { name: 'Pirate cove', theme: 'cove', x0: -13.5, x1: 13.5, plats: [[-4.6, 4.6, -3.4], [-2.2, 2.2, -6.8]] },
  { name: 'Volcano', theme: 'lava', x0: -10.5, x1: 10.5, plats: [[-10, -6, -3.3], [6, 10, -3.3], [-2.2, 2.2, -3.3]] },
  { name: 'Moon base', theme: 'moon', x0: -12, x1: 12, plats: [[-3, 3, -3.6]], lift: 0, low: .8 },
  { name: 'Jungle temple', theme: 'jungle', x0: -12.5, x1: 12.5, plats: [[-6, 6, -3.4]] }
];
const edge = s => ({ x: Math.max(-s.x0, s.x1) + 10, top: -17, bot: 9 });

/* ---------- the everyday attacks. s, a, e: wind up, dangerous, recover. d: damage. b, g: launch, and how much it grows. an: angle, 0 away, 90 up ----------
   hx, hy: middle of the dangerous box from the feet, hw, hh: half its size. */
const BASE = {
  jab: { s: .04, a: .07, e: .1, d: 2.5, b: 3.5, g: .06, an: 30, hx: .9, hy: 1.15, hw: .6, hh: .35, look: 'jab' },
  jab2: { s: .04, a: .07, e: .12, d: 2.5, b: 3.5, g: .06, an: 30, hx: .95, hy: 1.15, hw: .65, hh: .35, look: 'jab2' },
  jab3: { s: .06, a: .09, e: .2, d: 5, b: 9, g: .2, an: 42, hx: 1, hy: 1.1, hw: .75, hh: .45, look: 'side' },
  side: { s: .05, a: .09, e: .18, d: 8, b: 8, g: .23, an: 36, hx: 1, hy: 1.1, hw: .75, hh: .45, look: 'side' },
  up: { s: .05, a: .11, e: .16, d: 7, b: 9.5, g: .19, an: 86, hx: .15, hy: 2.25, hw: .85, hh: .7, look: 'up' },
  down: { s: .05, a: .08, e: .15, d: 6, b: 8, g: .16, an: 74, hx: .95, hy: .3, hw: .85, hh: .32, look: 'low' },
  Side: { s: .1, a: .1, e: .36, d: 15, b: 9, g: .275, an: 38, hx: 1.2, hy: 1.1, hw: .95, hh: .55, look: 'side', big: 1 },
  Up: { s: .09, a: .14, e: .34, d: 14, b: 9, g: .27, an: 88, hx: .1, hy: 2.45, hw: 1, hh: .9, look: 'up', big: 1 },
  Down: { s: .08, a: .16, e: .32, d: 12, b: 9, g: .25, an: 28, hx: 0, hy: .4, hw: 1.6, hh: .42, look: 'sweep', big: 1, both: 1 },
  nair: { s: .04, a: .24, e: .1, d: 6, b: 7, g: .17, an: 45, hx: 0, hy: 1, hw: .95, hh: .9, look: 'spin', both: 1 },
  fair: { s: .09, a: .1, e: .18, d: 10, b: 8, g: .235, an: 40, hx: 1, hy: 1.1, hw: .8, hh: .7, look: 'over' },
  bair: { s: .07, a: .09, e: .18, d: 11, b: 8.5, g: .25, an: 40, hx: -1, hy: 1, hw: .8, hh: .45, look: 'back', back: 1 },
  uair: { s: .06, a: .11, e: .17, d: 8, b: 8, g: .215, an: 84, hx: 0, hy: 2.3, hw: .8, hh: .65, look: 'up' },
  dair: { s: .14, a: .12, e: .24, d: 11, b: 7, g: .2, an: -80, hx: .05, hy: -.05, hw: .6, hh: .6, look: 'stomp' },
  ledge: { s: .1, a: .1, e: .2, d: 7, b: 9, g: .16, an: 42, hx: 1, hy: .8, hw: .95, hh: .7, look: 'side' }
};
const kit = ({ r = 0, p = 1, q = 1 }) => Object.fromEntries(Object.entries(BASE).map(([k, m]) => { const wide = !m.both && !['up', 'Up', 'uair', 'dair'].includes(k); return [k, { ...m, id: k, s: m.s*q, e: m.e*q, d: m.d*p, hx: m.hx + (wide ? Math.sign(m.hx)*r/2 : 0), hw: m.hw + r/2, hy: m.hy + (['up', 'Up', 'uair'].includes(k) ? r/3 : k === 'dair' ? -r/4 : 0), hh: m.hh + (['up', 'Up', 'uair', 'dair', 'nair'].includes(k) ? r/3 : 0) }] }));

/* ---------- things in the air and on the floor ---------- */
let G = null; // the match being played
function shot(f, o) { const s = { f: f.i, x: f.x + f.dir*.8, y: f.y - 1.1, vx: 0, vy: 0, g: 0, r: .3, life: 2, age: 0, d: 5, b: 6, gr: .1, an: 35, dir: f.dir, spin: 0, hit: [], ...o }; s.px = s.x; s.py = s.y; G.shots.push(s); return s }
const mine = (f, kind) => G.shots.filter(s => s.f === f.i && s.kind === kind && !s.gone);
function boom(x, y, r, o, who) { // everybody near it, the one who made it for half
  say('boom', x, y, r); for (const v of G.F) if (alive(v) && Math.hypot(v.x - x, v.y - .95 - y) < r + .5) { const self = v.i === who; strike(G.F[who], v, { ...o, d: o.d*(self ? .5 : 1), id: 'boom' }, Math.sign(v.x - x) || 1, 1) }
}
function floorUnder(x, y) { const s = G.stage; let best = x > s.x0 && x < s.x1 && y <= .2 ? 0 : 99; for (const [a, b, h] of G.plats) if (x > a && x < b && h >= y - .2 && h < best) best = h; return best }

/* ---------- the ten fighters. sp holds the four special moves: n (just the button), side, up, down ----------
   A move may carry: on(f) when it starts, fire(f) when it gets dangerous, tick(f, t) all the way through, off(f) at the end.
   lift: this one brings you back up, so only once until you land. fall: nothing else until you land. hold: keeps winding up while the button is down. */
const M = (n, o) => ({ s: .1, a: .1, e: .2, d: 0, b: 7, g: .15, an: 40, hx: 1, hy: 1.1, hw: .7, hh: .5, look: 'cast', sp: 1, n, ...o });
const FIGHTERS = [
  { n: 'Shade', tag: 'Fast and tricky', art: 15, arm: 'blade', w: 80, run: 10.8, air: 8.6, jump: 16.6, kit: { r: .22, p: .96, q: .86 }, sp: {
    n: M('Throwing star', { s: .07, a: .04, e: .16, look: 'throw', fire: f => shot(f, { kind: 'star', vx: f.dir*19, life: .75, d: 4, b: 5, gr: .06, r: .24 }) }),
    side: M('Flash cut', { s: .14, a: .16, e: .3, d: 9, b: 8, g: .22, an: 48, hx: 0, hw: 1.1, hh: .7, look: 'dash', tick: (f, t, m) => { if (t < m.s) { f.vx *= .7; f.vy = Math.min(f.vy, 1) } else if (t < m.s + m.a) { f.vx = f.dir*32; f.vy = 0; f.ghost = .05 } else if (t < m.s + m.a + .06) f.vx = f.dir*7 } }),
    up: M('Smoke jump', { s: .2, a: .1, e: .12, d: 6, b: 8, g: .15, an: 80, hx: 0, hy: 1, hw: 1, hh: 1, look: 'vanish', lift: 1, fall: 1, on: f => { say('smoke', f.x, f.y - 1) }, tick: (f, t, m) => { if (t < m.s) { f.vx = f.vy = 0; f.inv = Math.max(f.inv, .05); f.gone = 1 } else f.gone = 0 }, fire: f => { const h = f.in.r - f.in.l, k = h ? .72 : 0; leap(f, h*k*7.4, -(h ? .72 : 1)*7.4); f.vy = -6; f.vx = h*5; say('smoke', f.x, f.y - 1) } }),
    down: M('Shadow counter', { s: .05, a: .5, e: .26, look: 'guard', hw: 0, counter: 1.35 }) } },
  { n: 'Bjorn', tag: 'Slow and huge hits', art: 12, arm: 'axe', w: 118, run: 7, air: 6, jump: 15.6, kit: { r: .36, p: 1.14, q: 1.34 }, sp: {
    n: M('Axe throw', { s: .16, a: .05, e: .22, look: 'throw', can: f => !mine(f, 'axe').length, fire: f => shot(f, { kind: 'axe', vx: f.dir*15, life: 2.4, back: .5, d: 8, b: 8, gr: .17, r: .5, thru: 1 }) }),
    side: M('Shoulder charge', { s: .2, a: .36, e: .46, d: 12, b: 9, g: .24, an: 40, hx: .6, hy: .95, hw: .6, hh: .8, look: 'ram', armor: 1, stop: 1, tick: (f, t, m) => { f.vx = t < m.s ? f.vx*.7 : t < m.s + m.a ? f.dir*13 : f.vx*.86; if (t > m.s && t < m.s + m.a) f.vy = Math.min(f.vy, 1.5) } }),
    up: M('Axe whirl', { s: .08, a: .5, e: .1, d: 3, b: 5, g: .05, an: 82, hx: 0, hy: 1.1, hw: 1.35, hh: .8, every: .13, last: { d: 5, b: 9, g: .2, an: 60 }, look: 'whirl', lift: 1, fall: 1, both: 1, fire: f => leave(f, -20.5), tick: (f, t, m) => { if (t > m.s) steer(f, 7.5) } }),
    down: M('Ground slam', { s: .26, a: .08, e: .4, d: 12, b: 9, g: .22, an: 70, hx: 0, hy: .4, hw: 1.7, hh: .6, both: 1, look: 'slam', plunge: 1, fire: f => { if (f.ground) { say('slam', f.x, f.y); for (const k of [-1, 1]) shot(f, { kind: 'wave', x: f.x + k*1.4, y: f.y - .35, vx: k*11, dir: k, life: .42, d: 6, b: 9, gr: .12, an: 78, r: .42, floor: 1, thru: 1 }) } } }) } },
  { n: 'Merlo', tag: 'Magic from far away', art: 10, arm: 'staff', w: 86, run: 8, air: 7.2, jump: 16.2, fallK: .85, kit: { r: .4, p: 1.1, q: .94 }, sp: {
    n: M('Fireball', { s: .1, a: .05, e: .22, hold: 1, look: 'cast', fire: f => { const k = f.power; shot(f, { kind: 'fire', x: f.x + f.dir*1.1, vx: f.dir*(9 + k*5), life: 1.5, d: 5 + k*12, b: 6 + k*3, gr: .12 + k*.12, r: .28 + k*.34, big: k }) } }),
    side: M('Frost breath', { s: .16, a: .26, e: .3, d: 4, b: 3, g: .03, an: 20, hx: 1.9, hy: 1.1, hw: 1.5, hh: .6, freeze: 1, look: 'cast', tick: (f, t, m) => { if (t > m.s && t < m.s + m.a) say('frost', f.x + f.dir*.8, f.y - 1.1, f.dir) } }),
    up: M('Flying broom', { s: .1, a: .75, e: .06, d: 5, b: 7, g: .12, an: 60, hx: .2, hy: .7, hw: 1, hh: .6, look: 'ride', lift: 1, fall: 1, fire: f => leave(f, -14), tick: (f, t, m) => { if (t > m.s && t < m.s + m.a) { f.vy = -12.4 + (t - m.s)*4; steer(f, 9.5, 50); if (f.in.l !== f.in.r) f.dir = f.in.r ? 1 : -1 } } }),
    down: M('Lightning', { s: .1, a: .05, e: .32, look: 'raise', fire: f => shot(f, { kind: 'bolt', x: f.x + f.dir*3, y: Math.min(0, floorUnder(f.x + f.dir*3, f.y - 1)) , life: .75, wait: .42, d: 12, b: 9, gr: .22, an: 86, r: .1, still: 1, thru: 1 }) }) } },
  { n: 'Volt', tag: 'Heavy with gadgets', art: 11, arm: 'fist', w: 112, run: 7.6, air: 6.4, jump: 15.4, kit: { r: .16, p: 1.06, q: 1.04 }, sp: {
    n: M('Laser', { s: .16, a: .05, e: .24, look: 'aim', fire: f => shot(f, { kind: 'laser', x: f.x + f.dir*1.2, y: f.y - 1.55, vx: f.dir*34, life: .5, d: 6, b: 6, gr: .1, an: 25, r: .22 }) }),
    side: M('Rocket fist', { s: .15, a: .05, e: .3, look: 'aim', can: f => !mine(f, 'fist').length, fire: f => shot(f, { kind: 'fist', x: f.x + f.dir*1, vx: f.dir*20, life: 1.6, back: .3, d: 10, b: 9, gr: .22, an: 34, r: .36, thru: 1 }) }),
    up: M('Jet boots', { s: .08, a: .85, e: .06, d: 2.5, b: 5, g: .06, an: -60, hx: 0, hy: -.4, hw: .5, hh: .55, every: .2, look: 'fly', lift: 1, fall: 1, fire: f => leave(f, -9), tick: (f, t, m) => { if (t > m.s && t < m.s + m.a) { f.vy = Math.max(-13, f.vy - 74*DT); steer(f, 8.5, 45); say('flame', f.x, f.y) } } }),
    down: M('Shock mine', { s: .12, a: .05, e: .2, look: 'drop', fire: f => { for (const s of mine(f, 'mine')) s.gone = 1; shot(f, { kind: 'mine', x: f.x + f.dir*.7, y: f.y - .25, g: 34, life: 9, arm: .7, d: 12, b: 10, gr: .2, an: 80, r: .5, rest: 1 }) } }) } },
  { n: 'Dusty', tag: 'Quick shots and a rope', art: 13, arm: 'gun', w: 94, run: 9, air: 7.6, jump: 16, kit: { r: .16, p: 1.04, q: .93 }, sp: {
    n: M('Six shooter', { s: .06, a: .04, e: .2, look: 'aim', fire: f => shot(f, { kind: 'bullet', x: f.x + f.dir*1.1, y: f.y - 1.3, vx: f.dir*30, life: .34, d: 4, b: 4, gr: .06, an: 20, r: .15 }) }),
    side: M('Lasso', { s: .17, a: .14, e: .34, d: 6, b: 15, g: .02, an: 120, hx: 2.9, hy: 1.1, hw: 2.4, hh: .42, fix: 1, look: 'rope' }),
    up: M('Spring horse', { s: .06, a: .16, e: .22, d: 6, b: 8, g: .14, an: 70, hx: 0, hy: 0, hw: .8, hh: .6, look: 'rise', lift: 1, fall: 1, fire: f => { leave(f, -25); shot(f, { kind: 'horse', x: f.x, y: f.y - .3, vy: -4, g: 34, life: 1.8, d: 7, b: 8, gr: .1, an: 60, r: .5 }) }, tick: f => steer(f, 7.5) }),
    down: M('Dynamite', { s: .12, a: .05, e: .18, look: 'throw', can: f => mine(f, 'tnt').length < 2, fire: f => shot(f, { kind: 'tnt', x: f.x + f.dir*.6, vx: f.dir*(5 + Math.abs(f.vx)*.5), vy: -7, g: 34, life: 1.35, bang: 2.1, d: 14, b: 10, gr: .23, an: 58, r: .3, rest: 1, safe: 1 }) }) } },
  { n: 'Salty', tag: 'Sword, hook and powder', art: 9, arm: 'cutlass', w: 98, run: 8.4, air: 7.2, jump: 15.9, kit: { r: .3, p: 1.02, q: .98 }, sp: {
    n: M('Hand cannon', { s: .22, a: .05, e: .34, look: 'aim', fire: f => { f.vx -= f.dir*5; shot(f, { kind: 'ball', x: f.x + f.dir*1.2, vx: f.dir*17, vy: -5, g: 20, life: 1.8, d: 11, b: 9, gr: .22, an: 42, r: .32 }); say('puff', f.x + f.dir*1.4, f.y - 1.2) } }),
    side: M('Cutlass rush', { s: .1, a: .44, e: .24, d: 3, b: 3.4, g: .02, an: 24, hx: 1, hy: 1.1, hw: .95, hh: .55, every: .15, last: { d: 6, b: 9, g: .25, an: 40 }, look: 'flurry', tick: (f, t, m) => { if (t > m.s && t < m.s + m.a) { f.vx = f.dir*6.4; f.vy = Math.min(f.vy, 1.2) } } }),
    up: M('Grapple hook', { s: .12, a: .5, e: .08, d: 6, b: 8, g: .14, an: 70, hx: .2, hy: 1.2, hw: .8, hh: 1, look: 'hook', lift: 1, fall: 1, fire: f => { const s = G.stage, side = f.x > 0 ? 1 : -1, ex = side > 0 ? s.x1 : s.x0, d = Math.hypot(f.x - ex, f.y); f.tie = !f.ground && Math.abs(f.x) > Math.abs(ex) - .2 && f.y > -3 && d < 11 ? [ex, 0] : null; leave(f, f.tie ? -4 : -20) }, tick: (f, t, m) => { if (f.tie && t > m.s) { const [x, y] = f.tie, dx = x + Math.sign(x)*.75 - f.x, dy = y + 1.6 - f.y, d = Math.hypot(dx, dy) || 1; f.vx = dx/d*22; f.vy = dy/d*22; if (d < .6) { f.vx = f.vy = 0; f.tie = null } } else if (t > m.s) steer(f, 7.5) }, off: f => f.tie = null }),
    down: M('Powder keg', { s: .14, a: .05, e: .24, look: 'drop', can: f => !mine(f, 'keg').length, fire: f => shot(f, { kind: 'keg', x: f.x + f.dir*1, y: f.y - .45, vx: f.dir*6, g: 34, life: 2.2, bang: 2.3, d: 14, b: 10, gr: .24, an: 58, r: .45, roll: 1, touch: 1, safe: 1 }) }) } },
  { n: 'Nova', tag: 'Floats and flies', art: 8, arm: 'fist', w: 96, run: 8.6, air: 8.4, jump: 16.6, fallK: .86, kit: { r: .26, p: 1.06, q: .93 }, sp: {
    n: M('Star shot', { s: .12, a: .05, e: .2, look: 'aim', fire: f => shot(f, { kind: 'nova', vx: f.dir*11, vy: -2, g: 22, life: 1.7, d: 6, b: 7, gr: .12, an: 45, r: .3, hop: 8 }) }),
    side: M('Jet dash', { s: .12, a: .36, e: .26, d: 9, b: 8, g: .22, an: 44, hx: .7, hy: 1, hw: .7, hh: .7, look: 'ram', stop: 1, tick: (f, t, m) => { if (t > m.s && t < m.s + m.a) { f.vx = f.dir*17; f.vy = (f.in.d - f.in.u)*6; say('flame', f.x - f.dir*.5, f.y - 1) } else if (t > m.s) f.vx *= .9 } }),
    up: M('Rocket pack', { s: .24, a: .36, e: .1, d: 9, b: 8, g: .2, an: 72, hx: 0, hy: 1.2, hw: .8, hh: 1, look: 'fly', lift: 1, fall: 1, both: 1, tick: (f, t, m) => { if (t < m.s) { f.vx *= .8; f.vy = Math.min(f.vy, 0)*.8 } else if (t < m.s + m.a) { say('flame', f.x, f.y); if (f.aim) { f.vx = f.aim[0]*23; f.vy = f.aim[1]*23 } } }, fire: f => { const h = f.in.r - f.in.l; f.aim = h ? [h*.64, -.77] : [0, -1]; if (h) f.dir = h; f.ground = null }, off: f => { f.aim = null; f.vx *= .4; f.vy *= .4 } }),
    down: M('Gravity well', { s: .16, a: .05, e: .26, look: 'cast', can: f => !mine(f, 'well').length, fire: f => shot(f, { kind: 'well', x: f.x + f.dir*2.2, y: f.y - 1.2, life: 1.9, d: 6, b: 9, gr: .14, an: 70, r: .2, still: 1, pull: 4.2, bang: 1.6, safe: 1, kind2: 1 }) }) } },
  { n: 'Duke', tag: 'Fists only, hits hardest up close', look: { n: 'Duke', build: 'wide', brow: 1, ear: 1, skin: '#a9714a', top: '#a9714a', leg: '#a9714a', shoe: '#f2f2f2', hat: 'boxer', hc: '#c8322e', hair: '#241a1a', shorts: '#2f6fd8', bare: 1, belt: '#f2c230' }, arm: 'glove', w: 104, run: 9.2, air: 7, jump: 15.6, kit: { r: -.05, p: 1.07, q: .84 }, sp: {
    n: M('Knockout punch', { s: .12, a: .1, e: .34, hold: 1.1, d: 9, more: 15, b: 9, g: .25, an: 34, hx: 1.1, hy: 1.1, hw: .85, hh: .5, look: 'side', big: 1, fire: f => { f.vx = f.dir*(4 + f.power*9) } }),
    side: M('Dash straight', { s: .16, a: .2, e: .42, d: 10, b: 8, g: .22, an: 34, hx: .8, hy: 1.1, hw: .8, hh: .5, look: 'ram', armor: 1, stop: 1, tick: (f, t, m) => { if (t > m.s && t < m.s + m.a) { f.vx = f.dir*19; f.vy = Math.min(f.vy, 1) } else if (t > m.s) f.vx *= .84 } }),
    up: M('Rising uppercut', { s: .06, a: .28, e: .16, d: 11, b: 9, g: .22, an: 82, hx: .4, hy: 1.7, hw: .75, hh: 1, look: 'up', lift: 1, fall: 1, fire: f => leave(f, -23.5), tick: (f, t, m) => { if (t > m.s) steer(f, 7) } }),
    down: M('Slip and hook', { s: .3, a: .1, e: .2, d: 11, b: 8, g: .24, an: 50, hx: 1, hy: 1.1, hw: .9, hh: .55, look: 'weave', tick: (f, t, m) => { if (t < m.s) { f.inv = Math.max(f.inv, .03); f.vx = -f.dir*(t < .15 ? 7 : 0) } else if (t < m.s + .08) f.vx = f.dir*13 } }) } },
  { n: 'Sir Clank', tag: 'Long sword and a shield', look: { n: 'Sir Clank', skin: '#c3cbd8', top: '#c3cbd8', leg: '#8f99aa', shoe: '#5d6675', hat: 'knight', hc: '#c3cbd8', hair: '#c3cbd8', tabard: '#2f7d5c', sleeve: 1 }, arm: 'sword', w: 110, run: 7.6, air: 6.6, jump: 15.5, kit: { r: .36, p: 1.02, q: 1.14 }, sp: {
    n: M('Sword wave', { s: .16, a: .06, e: .28, look: 'over', fire: f => shot(f, { kind: 'cut', x: f.x + f.dir*1.2, vx: f.dir*15, life: .55, d: 7, b: 7, gr: .16, an: 36, r: .5 }) }),
    side: M('Lance rush', { s: .2, a: .3, e: .44, d: 11, b: 9, g: .235, an: 34, hx: 1.3, hy: 1.1, hw: 1, hh: .35, look: 'lance', stop: 1, tick: (f, t, m) => { f.vx = t < m.s ? f.vx*.7 : t < m.s + m.a ? f.dir*15 : f.vx*.86; if (t > m.s && t < m.s + m.a) f.vy = Math.min(f.vy, 1.4) } }),
    up: M('Tower climb', { s: .08, a: .36, e: .14, d: 9, b: 9, g: .19, an: 80, hx: .2, hy: 1.7, hw: 1, hh: 1.2, look: 'whirl', lift: 1, fall: 1, both: 1, fire: f => leave(f, -23), tick: (f, t, m) => { if (t > m.s) steer(f, 7) } }),
    down: M('Shield wall', { s: .05, a: .6, e: .22, look: 'wall', hw: 0, wall: 1, tick: (f, t, m) => { f.vx *= .8 } }) } },
  { n: 'Cookie', tag: 'Throws dinner at you', art: 1, arm: 'pan', w: 112, run: 7.8, air: 6.8, jump: 15.5, kit: { r: .15, p: 1.08, q: 1.06 }, sp: {
    n: M('Flying food', { s: .12, a: .05, e: .27, look: 'throw', fire: f => { const k = f.food = ((f.food ?? -1) + 1) % 3; shot(f, { kind: ['tomato', 'egg', 'melon'][k], vx: f.dir*[13, 15, 10][k], vy: [-6, -5, -8][k], g: 26, life: 2, d: [4, 5, 8][k], b: [5, 6, 8][k], gr: [.08, .1, .16][k], an: 48, r: [.25, .22, .42][k] }) } }),
    side: M('Pan swat', { s: .13, a: .14, e: .28, d: 11, b: 8.5, g: .23, an: 56, hx: 1, hy: 1.1, hw: .95, hh: .75, look: 'side', big: 1, reflect: 1 }),
    up: M('Pressure cooker', { s: .16, a: .1, e: .26, d: 9, b: 9, g: .16, an: -50, hx: 0, hy: -.1, hw: 1.1, hh: .8, look: 'rise', lift: 1, fall: 1, fire: f => { leave(f, -25.5); say('boom', f.x, f.y + .2, 1.1) }, tick: (f, t, m) => { if (t > m.s) steer(f, 7) } }),
    down: M('Hot soup', { s: .16, a: .05, e: .26, look: 'pour', can: f => !mine(f, 'soup').length, fire: f => shot(f, { kind: 'soup', x: f.x + f.dir*1.4, y: f.y - .3, vx: f.dir*3, g: 34, life: 4.6, d: 1.6, b: 0, gr: 0, an: 0, r: .3, rest: 1, spill: 1.5, thru: 1 }) }) } }
];
for (const c of FIGHTERS) { c.m = kit(c.kit); for (const k in c.sp) c.sp[k].id = 'sp' + k }

/* ---------- small helpers for moving ---------- */
const alive = f => f.st !== 'out' && f.st !== 'dead';
const leave = (f, vy) => { f.ground = null; f.vy = vy };
const steer = (f, top, k = 34) => { const h = f.in.r - f.in.l; if (h) f.vx = clamp(f.vx + h*k*DT, -top, top); else f.vx = away(f.vx, 12*DT) };
function leap(f, dx, dy) { // a jump through the air in one go: never into the solid floor
  const s = G.stage; f.ground = null; f.x += dx; f.y += dy; if (f.y > .05 && f.x > s.x0 - HW && f.x < s.x1 + HW) { if (f.y < 2.4) f.y = 0; else f.x = f.x < 0 ? s.x0 - HW : s.x1 + HW } f.px = f.x; f.py = f.y;
}
const set = (f, st, len = 0) => { f.st = st; f.t = 0; f.len = len };
const free = f => { f.m = null; f.armor = 0; f.gone = 0; f.power = 0; set(f, 'free') };

/* ---------- getting hit ---------- */
function strike(a, v, m, dir, far = 0, src = null) { // a: who did it, v: who takes it. Says whether it landed
  if (!alive(v) || v.st === 'back' || v.inv > 0 || G.over) return 0; const old = a.stale.filter(s => s === m.id).length, stale = m.id === 'boom' ? 1 : [1, .9, .82, .75, .7, .66][Math.min(5, old)], d = m.d*stale*(1 + (m.more || 0)/(m.d || 1)*(a.m === m ? a.power : 0));
  if (v.m?.counter && v.st === 'atk' && v.t > v.m.s && v.t < v.m.s + v.m.a) { // turned back on whoever threw it
    const k = v.m.counter; say('counter', v.x, v.y - 1); free(v); v.inv = .5; G.stop = .16; if (!far && a !== v) { v.dir = Math.sign(a.x - v.x) || v.dir; leap(v, a.x + v.dir*1.1 - v.x, a.y - v.y > 1 && v.ground ? 0 : a.y - v.y); v.dir *= -1; v.ground = null; strike(v, a, { d: Math.max(10, d*k), b: 9, g: .25, an: 40, id: 'counter', big: 1 }, v.dir); set(v, 'atk'); v.m = { ...v.c.m.side, d: 0, hw: 0 } } return 1 }
  if (v.m?.wall && v.st === 'atk' && v.t > v.m.s && v.t < v.m.s + v.m.a && Math.sign((src || a).x - v.x) === v.dir) { say('block', v.x + v.dir*.7, v.y - 1.1); if (!far) { strike(v, a, { d: 6, b: 10, g: .1, an: 30, id: 'wall' }, v.dir) } return 2 }
  if (v.st === 'shield') { v.shield -= d*1.15; v.lag = .08 + d*.012; v.vx += dir*(3 + d*.35); G.stop = Math.max(G.stop, .03); say('block', v.x - dir*.6, v.y - 1.1); if (v.shield <= 0) { v.shield = 0; set(v, 'dizzy', 2.2); v.vy = -9; v.ground = null; say('crack', v.x, v.y - 1) } return 2 }
  if (v.st === 'ice') { v.ice = Math.min(v.ice, .02) }
  a.stale.unshift(m.id); a.stale.length = Math.min(a.stale.length, 5); if (a !== v) { a.dealt += d; v.last = a.i; v.lastT = 5 } v.pct = Math.min(999, v.pct + d); if (m.freeze && !(v.cold > 0)) { say('ice', v.x, v.y - 1); if (v.m?.off) v.m.off(v); free(v); set(v, 'ice'); v.ice = .75 + Math.min(.75, v.pct*.006); v.cold = v.ice + 3.5; v.vx = dir*2; return 1 }
  const p = v.pct, V = m.fix ? m.b : (m.b + m.g*(p/10 + p*d/20))*200/(v.c.w + 100); if ((v.armor || v.m?.armor && v.st === 'atk' && v.t < v.m.s + v.m.a) && V < 13) { say('hit', v.x, v.y - 1, d, V, 0); return 1 }
  let an = m.an*Math.PI/180; if (v.ground && an < 0) an = Math.PI*.45; const di = (v.in.r - v.in.l)*dir; an -= di*.16*Math.sign(Math.cos(an)); if (v.m?.off) v.m.off(v); free(v); v.vx = Math.cos(an)*V*dir; v.vy = -Math.sin(an)*V; if (V > 5 || v.vy > 0) v.ground = null; if (v.held) v.held = 0; v.dir = m.an > 90 ? dir : -dir; set(v, 'hurt', .1 + Math.min(1.05, V*.021)); v.launch = V; v.tumble = V > 17; v.fast = 0; v.tie = null; v.lifted = Math.min(v.lifted, 0);
  G.stop = Math.max(G.stop, m.multi ? .02 : clamp(.03 + d*.005 + (V > 28 ? .07 : 0), 0, .2)); say('hit', v.x, v.y - 1, d, V, dir, m.big ? 1 : 0); return 1;
}

/* ---------- a move, from start to finish ---------- */
const overlap = (f, m, v) => { const x = f.x + f.dir*m.hx, y = f.y - m.hy; return Math.abs(v.x - x) < m.hw + HW && Math.abs(v.y - TALL/2 - y) < m.hh + TALL/2 };
function begin(f, m, power = 0) { if (m.can && !m.can(f) || m.lift && f.lifted) return 0; f.m = m; f.hit = []; f.fired = 0; f.power = power; f.n = 0; f.wind = 0; set(f, 'atk'); if (m.lift) f.lifted = 1; if (m.back) f.turn = 0; m.on?.(f); say(m.sp ? 'special' : m.big ? 'heavy' : 'swing', f.x, f.y - 1, m, f.i); return 1 }
function attacking(f) {
  const m = f.m, was = f.t; if (m.hold && !f.fired) { if (f.t >= m.s*.6 && f.t < m.s && f.in.b && f.wind < m.hold) { f.wind += DT; f.power = clamp(f.wind/m.hold, 0, 1); f.t = m.s*.6; if (f.ground) f.vx *= .8; return } }
  if (m.plunge && !f.ground && f.t > .12 && !f.fired) { f.vy = Math.max(f.vy, 24); f.vx *= .9; f.t = Math.min(f.t, m.s - .01) } // slams wait for the floor
  f.t += DT; m.tick?.(f, f.t, m); if (f.st !== 'atk' || f.m !== m) return; if (was < m.s && f.t >= m.s && !f.fired) { f.fired = 1; m.fire?.(f) }
  if (f.t >= m.s && f.t < m.s + m.a && m.hw && m.d) {
    if (m.every && Math.floor((f.t - m.s)/m.every) > f.n) { f.n++; f.hit = [] } const last = m.last && f.t > m.s + m.a - m.every, now = last ? { ...m, ...m.last } : m.every ? { ...m, multi: 1 } : m;
    for (const v of G.F) if (v !== f && alive(v) && !f.hit.includes(v.i) && overlap(f, m, v)) { f.hit.push(v.i); let dir = m.back ? -f.dir : f.dir; if (m.both && Math.abs(v.x - f.x) > .15) dir = Math.sign(v.x - f.x); const got = strike(f, v, now, dir); if (got) { if (m.stop) { f.t = Math.max(f.t, m.s + m.a); f.vx = -f.dir*3; f.vy = -4 } else if (m.look === 'rope' && got === 1) v.vx = -f.dir*Math.min(17, Math.abs(v.x - f.x)*3.4); if (m.id === 'dair' && got === 1) f.vy = -9 } }
    for (const s of G.shots) if (!s.gone && s.f !== f.i && Math.abs(s.x - f.x - f.dir*m.hx) < m.hw + s.r && Math.abs(s.y - f.y + m.hy) < m.hh + s.r) { if (m.reflect && !s.still) turnBack(s, f); else if (s.touch) blow(s) }
  }
  if (f.t >= m.s + m.a + m.e) { m.off?.(f); const fall = m.fall && !f.ground; free(f); if (fall) set(f, 'fall') }
}
const turnBack = (s, f) => { s.f = f.i; s.vx = Math.max(12, Math.abs(s.vx)*1.25)*f.dir; s.dir = f.dir; s.d *= 1.25; s.age = 0; s.hit = []; s.back = 0; s.home = 0; say('block', s.x, s.y) };
const blow = s => { if (s.gone) return; s.gone = 1; boom(s.x, s.y, s.bang, { d: s.d, b: s.b, g: s.gr, an: s.an, big: 1 }, s.f) };

/* ---------- a fighter, one step ---------- */
const refresh = f => { f.jumps = 1; f.lifted = 0; f.dodged = 0; f.fast = 0 };
function choose(f) { // what the buttons ask for, while nothing else is going on
  const i = f.in, p = f.pr, h = i.r - i.l, on = f.ground;
  if (p.b > 0) { p.b = 0; p.u = 0; if (i.u && !f.lifted) return begin(f, f.c.sp.up); if (h && !i.d) { f.dir = h; return begin(f, f.c.sp.side) } if (!i.u && begin(f, i.d ? f.c.sp.down : f.c.sp.n)) return 1 }
  if (p.a > 0) { p.a = 0; if (on) { if (i.s) { set(f, 'reach'); return 1 } if (h && !i.u) f.dir = h; const k = i.u ? 'up' : i.d ? 'down' : h ? 'side' : 'jab'; p.u = 0; if (k === 'jab') return begin(f, f.c.m[f.combo > 0 ? ['jab', 'jab2', 'jab3'][f.link = ((f.link || 0) + 1) % 3] : (f.link = 0, 'jab')]) && (f.combo = .5); f.want = k; set(f, 'charge'); return 1 }
    return begin(f, f.c.m[i.u ? 'uair' : i.d ? 'dair' : h ? h === f.dir ? 'fair' : 'bair' : 'nair']) }
  if (p.s > 0 || i.s && on) { if (on) { p.s = 0; if (f.shield > 6) { set(f, 'shield'); return 1 } } else if (p.s > 0 && !f.dodged) { p.s = 0; f.dodged = 1; set(f, 'slip', .42); f.inv = .32; f.vx = h*8; f.vy = (i.d - i.u)*7; say('dodge', f.x, f.y - 1); return 1 } }
  if (p.u > 0) { if (on) { p.u = 0; set(f, 'squat'); return 1 } if (f.jumps > 0) { p.u = 0; f.jumps--; f.vy = -f.c.jump*.94; f.fast = 0; f.flip = .4; if (h) { f.vx = h*Math.max(Math.abs(f.vx)*.6, f.c.air*.85); f.dir = h } say('jump2', f.x, f.y) } }
  return 0;
}
function step(f) {
  const s = G.stage, i = f.in, h = i.r - i.l, c = f.c; f.px = f.x; f.py = f.y; f.pct = f.pct; for (const k in f.pr) f.pr[k] = Math.max(0, f.pr[k] - DT); for (const k of ['inv', 'cold', 'combo', 'ghost', 'flip', 'nograb', 'drop', 'lastT', 'land']) f[k] = Math.max(0, (f[k] || 0) - DT); if (!f.lastT) f.last = -1; if (f.st !== 'shield') f.shield = Math.min(50, f.shield + 7*DT);
  if (f.st === 'out') return; if (f.st === 'dead') { if ((f.t += DT) > 1.1) { free(f); set(f, 'back'); f.x = f.px = f.spot; f.y = f.py = -13; f.vx = f.vy = 0; f.dir = f.x > 0 ? -1 : 1; f.ground = null; refresh(f) } return }
  if (f.st === 'back') { f.t += DT; f.y = -13 + Math.min(1, f.t/.7)*5; if (f.t > .8 && (h || i.d || Object.values(f.pr).some(v => v)) || f.t > 4) { free(f); f.inv = 1.6; f.vy = 0 } return }
  if (f.held) return; // somebody has hold of them
  let grav = 40*(s.low || 1)*(c.fallK || 1), top = 15.5*(c.fallK || 1), drag = 60, move = 0; const st = f.st;
  if (st === 'free') { if (!choose(f)) move = 1; if (f.st !== 'free') move = 0 } else if (st === 'fall') move = .75;
  else if (st === 'squat') { f.t += DT; move = 1; if ((f.pr.b > 0 || f.pr.a > 0) && !i.j) { set(f, 'free'); f.in.u ? choose(f) : (f.in.u = 1, choose(f), f.in.u = 0) } else if (f.t > .06) { free(f); leave(f, -c.jump*(i.u || i.j ? 1 : .74)*Math.sqrt(s.low ? .9 : 1)); f.vx = clamp(f.vx, -c.air*1.15, c.air*1.15); say('jump', f.x, f.y) } }
  else if (st === 'charge') { f.t += DT; f.power = clamp((f.t - .14)/.8, 0, 1); if (!f.ground) free(f); else if (!i.a || f.t > 1.3) { const k = f.want, hard = f.t > .14, pw = f.power; free(f); const m = c.m[hard ? k[0].toUpperCase() + k.slice(1) : k]; begin(f, hard ? { ...m, more: m.d*.4 } : m, hard ? pw : 0) } }
  else if (st === 'atk' && !f.cpu && f.t < .06 && !f.hit.length && ['jab', 'nair', 'spn'].includes(f.m.id) && f.wind < .06 && (h || i.u || i.d) && !(f.m.sp && f.fired)) { const k = f.m.sp ? 'b' : 'a'; free(f); f.combo = 0; f.pr[k] = .1; if (i.u) f.pr.u = 0; choose(f) } // the direction came a blink after the button: it still counts
  else if (st === 'atk') { attacking(f); if (f.st === 'atk' && !f.ground && !f.m.sp) move = .8; drag = f.m?.sp ? 18 : 46 }
  else if (st === 'shield') { f.shield -= 9*DT; f.lag = Math.max(0, (f.lag || 0) - DT); if (!f.ground) free(f); else if (f.shield <= 0) { set(f, 'dizzy', 2.2); f.vy = -9; f.ground = null; say('crack', f.x, f.y - 1) } else if (!f.lag) { if (f.pr.a > 0) { f.pr.a = 0; set(f, 'reach') } else if (f.pr.u > 0) { f.pr.u = 0; set(f, 'squat') } else if (h && f.fresh !== h) { set(f, 'roll', .38); f.dir = h; f.inv = .28; f.fresh = h; say('dodge', f.x, f.y - 1) } else if (f.pr.d > 0) { f.pr.d = 0; set(f, 'slip', .4); f.inv = .3; say('dodge', f.x, f.y - 1) } else if (!i.s) free(f) } if (!h) f.fresh = 0 }
  else if (st === 'roll') { f.t += DT; f.vx = f.dir*(f.t < .28 ? 14 : 3); if (f.t > f.len) { f.vx = 0; f.dir *= -1; free(f) } }
  else if (st === 'slip') { f.t += DT; if (!f.ground) { grav *= f.t < .25 ? .15 : 1; drag = 14 } if (f.t > f.len) free(f) }
  else if (st === 'reach') { f.t += DT; if (f.t > .08 && f.t < .17) { const v = G.F.find(v => v !== f && alive(v) && !v.held && v.st !== 'back' && !(v.inv > 0) && v.st !== 'ledge' && (v.x - f.x)*f.dir > -.2 && (v.x - f.x)*f.dir < 1.7 && Math.abs(v.y - f.y) < 1); if (v) { if (v.m?.off) v.m.off(v); free(v); v.held = 1; v.vx = v.vy = 0; f.grip = v.i; set(f, 'hold'); say('grab', v.x, v.y - 1) } } if (f.t > .42) free(f) }
  else if (st === 'hold') { const v = G.F[f.grip]; f.t += DT; f.vx = 0; v.x = f.x + f.dir*.95; v.y = f.y; v.dir = -f.dir; if (f.t > .16 && (h || i.u || i.d || f.pr.a > 0) || f.t > .55) { const k = i.u ? 'up' : i.d ? 'down' : h && h !== f.dir ? 'back' : 'fwd'; v.held = 0; v.ground = v.ground || null; f.pr.a = 0; const dir = k === 'back' ? -f.dir : f.dir; v.x = f.x + dir*.95; v.inv = 0; const p = { fwd: [8, 10, .17, 40], back: [9, 10, .2, 42], up: [7, 11, .17, 88], down: [6, 9, .1, 72] }[k]; strike(f, v, { d: p[0], b: p[1], g: p[2], an: p[3], id: 'throw' }, dir); f.dir = dir; begin(f, { ...c.m[k === 'up' ? 'up' : 'side'], d: 0, hw: 0, s: .02 }) } else if (!alive(v)) free(f) }
  else if (st === 'hurt') { f.t += DT; grav *= .62; top = 99; drag = 0; f.vx = away(f.vx, (f.ground ? 40 : 13)*DT); if (f.t > f.len) { const tb = f.tumble; free(f); f.reel = tb } else if (f.pr.s > 0 && f.tumble && f.t < f.len) f.tech = .2; f.tech = Math.max(0, (f.tech || 0) - DT) }
  else if (st === 'ice') { f.ice -= DT; drag = 9; if (f.ice <= 0) { say('shatter', f.x, f.y - 1); free(f); f.vy = -8; f.ground = null } }
  else if (st === 'dizzy' || st === 'down') { f.t += DT; drag = 26; if (f.t > f.len || st === 'down' && f.t > .22 && (h || i.u || f.pr.a > 0 || f.pr.s > 0)) { if (st === 'dizzy') f.shield = 25; else { f.inv = .25; if (h) { set(f, 'roll', .38); f.dir = h; f.inv = .28; return } } free(f) } }
  else if (st === 'ledge') { f.t += DT; f.vx = f.vy = 0; const side = f.dir; if (f.t > .14) { if (f.pr.a > 0) { f.pr.a = 0; f.up = 'hit' } else if (f.pr.u > 0 || i.u || h === side && f.t > .2) f.up = 'climb'; else if (f.pr.s > 0 || i.s) f.up = 'roll'; else if (h === -side || i.d || f.t > 4) { free(f); f.nograb = .45; return } if (f.up) { set(f, 'climb'); f.inv = Math.max(f.inv, .34); f.pr.u = f.pr.s = 0 } } return }
  else if (st === 'climb') { f.t += DT; const k = Math.min(1, f.t/.22), e = f.dir > 0 ? s.x0 : s.x1; f.y = 1.75*(1 - Math.min(1, k*1.5)); f.x = e + f.dir*(k < .5 ? -.45 : -.45 + (k - .5)*2*1.05); if (k >= 1) { f.y = 0; f.ground = s; f.vx = f.vy = 0; refresh(f); const up = f.up; f.up = 0; free(f); if (up === 'hit') begin(f, c.m.ledge); else if (up === 'roll') { set(f, 'roll', .38); f.inv = .28 } } return }
  // running and drifting
  if (move) { if (f.ground) { if (h) { f.dir = h; f.vx += clamp(h*c.run - f.vx, -90*DT, 90*DT) } else f.vx = away(f.vx, 70*DT); if (i.d && f.ground !== s && (f.hush = (f.hush || 0) + DT) > .13) { f.ground = null; f.drop = .22; f.y += .06; f.vy = 3; f.hush = 0 } else if (!i.d) f.hush = 0 } else { const cap = c.air*move; if (h && Math.abs(f.vx) > cap && Math.sign(f.vx) === h) f.vx = away(f.vx, 8*DT); else if (h) f.vx = clamp(f.vx + h*48*DT*move, -Math.max(cap, Math.abs(f.vx)), Math.max(cap, Math.abs(f.vx))); else f.vx = away(f.vx, 9*DT); if (f.pr.d > 0 && f.vy > -2) { f.pr.d = 0; f.fast = 1 } } } else if (f.ground && !['hurt', 'roll'].includes(f.st)) f.vx = away(f.vx, drag*DT);
  if (f.reel && (f.ground || h || f.st !== 'free')) f.reel = 0;
  const slip = G.shots.find(q => q.kind === 'soup' && q.set && q.f !== f.i && f.ground && Math.abs(q.x - f.x) < q.spill + .2 && Math.abs(q.y - f.y) < .8); if (slip) { f.burn = (f.burn || 0) + DT; if (f.burn > .3) { f.burn = 0; if (!(f.inv > 0) && f.st !== 'shield') { f.pct += slip.d; G.F[slip.f].dealt += slip.d; f.last = slip.f; f.lastT = 5; say('burn', f.x, f.y) } } f.vx *= .93 }
  if (!f.ground) { f.vy += grav*DT; const lim = f.fast ? 23 : top; if (f.vy > lim && f.st !== 'atk') f.vy = Math.max(lim, f.vy - 60*DT); if (f.st === 'atk' && f.vy > 26) f.vy = 26 }
  f.x += f.vx*DT; f.y += f.ground ? 0 : f.vy*DT; if (f.ground && f.ground !== s) f.y = f.ground[2];
  // floors, walls, ledges
  if (f.ground) { const [a, b] = f.ground === s ? [s.x0, s.x1] : f.ground; if (f.x < a - HW*.6 || f.x > b + HW*.6) { if (['shield', 'charge', 'dizzy'].includes(f.st) || f.st === 'atk' && !f.m.sp || f.st === 'roll') { f.x = clamp(f.x, a - HW*.6, b + HW*.6); f.vx = 0 } else { f.ground = null; f.vy = Math.max(0, f.vy) } } }
  else if (f.vy >= 0) {
    const onto = (a, b, y, what) => { if (f.x > a - HW*.7 && f.x < b + HW*.7 && f.py <= y + .06 && f.y >= y) { f.y = y; f.ground = what; touchDown(f); return 1 } };
    if (!onto(s.x0, s.x1, 0, s) && !(f.drop > 0)) for (const p of G.plats) if (!(i.d && (f.st === 'free' || f.st === 'fall') && f.fast) && onto(p[0], p[1], p[2], p)) break;
  }
  if (!f.ground && f.y > .06 && f.y - TALL < 30 && f.x > s.x0 - HW && f.x < s.x1 + HW) { const left = f.px < (s.x0 + s.x1)/2; if (f.vy >= 0 && f.y < .3 && f.py < .3) { f.y = 0; f.ground = s; touchDown(f) } else { f.x = left ? s.x0 - HW : s.x1 + HW; if (f.st === 'hurt' && Math.abs(f.vx) > 12) { f.vx *= -.6; say('bonk', f.x, f.y - 1) } else f.vx = 0 } }
  if (!f.ground && !(f.nograb > 0) && !i.d && (f.st === 'free' || f.st === 'fall' || f.st === 'atk' && f.m.lift && f.t > f.m.s) && (f.vy > -3 || f.st === 'atk' && f.vy > -14)) for (const d of [1, -1]) { const e = d > 0 ? s.x0 : s.x1, out = (e - f.x)*d; if (out > .2 && out < 1.15 && f.y > .75 && f.y < 2.7 && h !== -d && !G.F.some(v => v !== f && v.st === 'ledge' && v.dir === d)) { if (f.m?.off) f.m.off(f); free(f); set(f, 'ledge'); f.dir = d; f.x = e - d*.45; f.y = 1.75; f.vx = f.vy = 0; f.inv = f.hung ? .1 : .7; f.hung = 1; refresh(f); f.nograb = .3; say('catch', e, 0) } }
  const z = G.edge; if (f.x < -z.x || f.x > z.x || f.y > z.bot || f.y < z.top && f.st === 'hurt') { if (G.over) { f.x = f.px = 0; f.y = f.py = -8; f.vx = f.vy = 0; free(f) } else out(f) }
}
function touchDown(f) {
  const v = f.vy; f.vy = 0; refresh(f); f.hung = 0; f.land = .1; if (v > 6) say('land', f.x, f.y);
  if (f.st === 'atk') { if (!f.m.sp) free(f); else if (f.m.lift && f.t > f.m.s + .05) { f.m.off?.(f); free(f) } } else if (f.st === 'fall') free(f); else if (f.st === 'hurt' && f.tumble && f.t > .12) { if (f.tech > 0) { free(f); f.inv = .3; say('dodge', f.x, f.y - 1) } else if (v > 14) { f.vy = -v*.5; f.ground = null; f.vx *= .7; say('bonk', f.x, f.y) } else { free(f); set(f, 'down', .9) } } else if (f.reel) { f.reel = 0; free(f); set(f, 'down', .6) }
}
function out(f) {
  const z = G.edge, x = clamp(f.x, -z.x + 1, z.x - 1), y = clamp(f.y, z.top + 1, z.bot - 1); f.lives--; f.fell++; if (f.last >= 0 && f.last !== f.i) G.F[f.last].kos++; if (f.m?.off) f.m.off(f); for (const v of G.F) if (v.st === 'hold' && v.grip === f.i) free(v); free(f); f.pct = 0; f.held = 0; f.vx = f.vy = 0; f.stale = []; f.shield = 50; f.ice = f.cold = 0; f.reel = f.fast = 0; f.last = -1; f.outAt = G.t; set(f, f.lives > 0 ? 'dead' : 'out'); say('ko', x, y, f.i, f.lives); G.stop = Math.max(G.stop, .12);
}

/* ---------- shots, one step ---------- */
function fly(s) {
  s.px = s.x; s.py = s.y; s.age += DT; s.spin += DT; const own = G.F[s.f], S0 = G.stage; if (s.still) { if (s.pull) for (const v of G.F) if (v.i !== s.f && alive(v) && !(v.inv > 0) && v.st !== 'ledge') { const dx = s.x - v.x, dy = s.y - v.y + .95, d = Math.hypot(dx, dy); if (d < s.pull && d > .3) { v.vx += dx/d*46*DT; if (!v.ground) v.vy += dy/d*42*DT } } } else {
    s.vy += s.g*DT; if (s.back && s.age > s.back) { const dx = own.x - s.x, dy = own.y - 1.1 - s.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, (s.age - s.back)*4); s.vx += (dx/d*21 - s.vx)*k*.2; s.vy += (dy/d*21 - s.vy)*k*.2; if (!s.home) { s.home = 1; s.hit = []; s.dir *= -1 } if (d < .9 && s.age > s.back + .15 || !alive(own)) s.gone = 1 } if (s.set) { s.vx = s.vy = 0 } else { s.x += s.vx*DT; s.y += s.vy*DT }
    if (!s.set && s.kind !== 'axe' && s.kind !== 'fist') { // the floor
      if (s.floor && floorUnder(s.x, s.y - .3) > s.y + .7) s.gone = 1; if (s.g && s.vy > 0) { let y = null; if (s.x > S0.x0 - .1 && s.x < S0.x1 + .1 && s.py + s.r <= .15 && s.y + s.r >= 0) y = 0; for (const p of G.plats) if (s.x > p[0] && s.x < p[1] && s.py + s.r <= p[2] + .1 && s.y + s.r >= p[2]) y = p[2];
        if (y !== null) { s.y = y - s.r; if (s.hop) s.vy = -s.hop; else if (s.roll) s.vy = 0; else if (s.rest) { s.vy = 0; s.vx *= .5; if (Math.abs(s.vx) < 1 || s.kind !== 'tnt') { s.set = 1; if (s.kind === 'soup') { say('splash', s.x, y); s.y = y - .05; s.age = 0; s.thru = 1 } } } else { s.gone = 1; say('pop', s.x, s.y, s.kind) } } }
      if (s.y > .3 && s.x > S0.x0 && s.x < S0.x1 && !s.floor) { s.gone = 1; say('pop', s.x, s.y, s.kind) } } }
  if (s.gone) return; if (s.age > s.life) { s.gone = 1; if (s.bang) { s.gone = 0; blow(s) } else if (!['wave', 'laser', 'bullet', 'bolt', 'cut'].includes(s.kind)) say('pop', s.x, s.y, s.kind); return } if (Math.abs(s.x) > G.edge.x + 2 || s.y > G.edge.bot + 1) { s.gone = 1; return }
  if (s.kind === 'soup' || s.pull) return; if (s.wait && s.age < s.wait) return; if (s.wait && !s.did) { s.did = 1; say('bolt', s.x, s.y) } if (s.wait && s.age > s.wait + .14) return; if (s.arm && s.age < s.arm) return;
  for (const v of G.F) if (v.i !== s.f && alive(v) && !s.hit.includes(v.i)) { const near = s.wait ? Math.abs(v.x - s.x) < 1 && v.y < s.y + .3 && v.y > s.y - 7 : Math.abs(v.x - s.x) < HW + s.r && Math.abs(v.y - .95 - s.y) < .95 + s.r; if (!near || v.inv > 0) continue; if (s.bang) { if (s.touch) blow(s); continue } s.hit.push(v.i); const dir = s.still || s.set ? Math.sign(v.x - s.x) || 1 : Math.sign(s.vx) || s.dir, got = strike(own, v, { d: s.d, b: s.b, g: s.gr, an: s.an, id: s.kind }, dir, 1, s); if (got === 2 && v.st === 'atk') { turnBack(s, v); s.vx = Math.abs(s.vx)*v.dir; continue } if (got && !s.thru) { s.gone = 1; say('pop', s.x, s.y, s.kind); if (s.kind === 'mine') say('boom', s.x, s.y, 1) } }
  for (const o of G.shots) if (!o.gone && o.f !== s.f && !o.still && !s.still && !o.set && !s.set && Math.abs(o.x - s.x) < o.r + s.r && Math.abs(o.y - s.y) < o.r + s.r) { say('pop', s.x, s.y, s.kind); if (o.touch) { blow(o); s.gone = 1; break } if (s.touch) { blow(s); break } if (o.d <= s.d + 3) o.gone = !o.thru; if (s.d <= o.d + 3 && !s.thru) s.gone = 1; if (s.gone) break }
}

/* ---------- the computer ---------- */
function think(f) {
  const b = f.bot, i = { l: 0, r: 0, u: 0, d: 0, a: 0, b: 0, s: 0 }, s = G.stage, c = f.c, k = f.cpu, press = (...n) => { for (const q of n) i[q] = 1 }, go = x => { if (Math.abs(x) > .15) i[x > 0 ? 'r' : 'l'] = 1 }; b.t -= DT;
  const foe = G.F.filter(v => v !== f && alive(v)).sort((p, q) => Math.abs(p.x - f.x) + Math.abs(p.y - f.y)*1.4 - Math.abs(q.x - f.x) - Math.abs(q.y - f.y)*1.4)[0]; if (!foe || f.st === 'dead') return use(f, i);
  const off = f.x < s.x0 - .2 || f.x > s.x1 + .2, dx = foe.x - f.x, dy = foe.y - f.y, X = Math.abs(dx);
  if (f.st === 'back') { if (f.t > 1.2) go(-f.x || 1); return use(f, i) }
  if (off && !f.ground) { // back to the stage: drift, then the second jump, then the special that climbs
    const e = f.x < 0 ? s.x0 : s.x1, d = Math.sign(e - f.x), gap = Math.abs(e - f.x); if (f.st === 'ledge') { if (f.t > .25 + b.r*.5/k) press(b.r < .4 ? 'u' : b.r < .7 ? 'a' : 's'); return use(f, i) } i[d > 0 ? 'r' : 'l'] = 1; b.lift = f.st === 'atk' ? b.lift : 0;
    if (f.st === 'free' && f.vy > 0) { if (f.jumps > 0 && f.y > (gap > 5 ? -2 : .4) - b.r) { if (!f.old.u) press('u') } else if (!f.jumps && !f.lifted && f.vy > 3 && f.y > (gap > 4 ? 0 : 1.6) + b.r*1.2) { press('u'); if (f.old.u) press('b') } }
    if (f.st === 'atk' && f.m.lift) press('u'); if (c.n === 'Shade' && f.st === 'atk' && gap < 1.4) i.l = i.r = 0; return use(f, i) }
  if (f.st === 'ledge') { if (f.t > .3) press('u'); return use(f, i) } if (f.st === 'charge') { press(...(f.want === 'up' ? ['u'] : f.want === 'down' ? ['d'] : [])); if (b.keep > 0) { b.keep -= DT; press('a') } return use(f, i) } if (f.st === 'atk' && f.m.hold && b.keep > 0) { b.keep -= DT; press('b'); return use(f, i) }
  if (f.st === 'shield') { if (foe.st === 'atk' && foe.t < foe.m.s + foe.m.a && f.shield > 12) press('s'); else if (X < 1.6 && b.r < .5) press('s', 'a'); else if (b.r > .8) { press('s'); go(-dx) } return use(f, i) } if (f.st === 'hold') { const out = f.x > 0 ? 1 : -1; if (b.r < .25) press('u'); else go(out); return use(f, i) }
  if (b.t <= 0) { b.t = (.34 - k*.12)*(0.5 + Math.random()); b.r = Math.random(); b.mood = Math.random(); b.aim = (Math.random() - .5)*(2.2 - k) } // a new idea every so often: slower and vaguer on Easy
  const rush = foe.st === 'atk' && foe.m.stop && foe.dir === -Math.sign(dx), danger = foe.st === 'atk' && (rush ? X < 5.5 && foe.t < foe.m.s + foe.m.a : foe.t < foe.m.s + .03 && X < 2.6) && Math.abs(dy) < 2 || G.shots.some(q => q.f !== f.i && !q.set && !q.still && Math.abs(q.x - f.x) < 3 && (q.x - f.x)*q.vx < 0 && Math.abs(q.y + 1 - f.y + .1) < 1.4); if (danger && f.ground && f.st === 'free' && b.r < k*(rush ? .5 : .34) && f.shield > 20) { press('s'); return use(f, i) } if (danger && f.ground && b.r > (rush ? 1 : 1.02) - k*(rush ? .3 : .12)) press('u');
  if (['hurt', 'ice', 'dizzy', 'fall'].includes(f.st)) { go(-f.x); return use(f, i) } if (f.st === 'down') { go(-f.x); return use(f, i) }
  const can = f.st === 'free' && b.t < .06 + k*.05 && !f.old.a && !f.old.b, reach = c.kit.r + 1.95, vuln = !(foe.inv > 0) && foe.st !== 'back', edgy = Math.abs(f.x + Math.sign(dx)*3) > s.x1, facing = d => { if (Math.sign(d) !== f.dir) go(d) };
  if (can && vuln) {
    if (X < reach && Math.abs(dy) < 1.5 && f.ground) { const smash = foe.pct > 60 || b.r < .15; go(dx); if (b.mood < .16 && X < 1.7) press('s', 'a'); else if (b.mood < .3 && !smash) { i.l = i.r = 0; if (f.dir === Math.sign(dx)) press('a'); else go(dx) } else if (b.mood < .45) { i.l = i.r = 0; press('d', 'a'); f.dir = Math.sign(dx) || f.dir; b.keep = smash ? .16 + b.r*.2 : 0 } else { press('a'); b.keep = smash && b.r < .75 ? .16 + b.r*.35 : 0 } return use(f, i) }
    if (X < 1.7 && dy < -1.2 && dy > -3.6) { press('u', 'a'); b.keep = foe.pct > 70 ? .15 : 0; if (f.ground) f.old.u = 1; return use(f, i) }
    if (!f.ground && X < reach && Math.abs(dy) < 1.7) { go(dx); press('a'); return use(f, i) } if (!f.ground && X < 1 && dy > 1 && dy < 3 && Math.abs(f.x) < s.x1) { press('d', 'a'); return use(f, i) }
    if (b.mood > .5) { const n = c.n; if (f.ground && X < 1.6 && b.mood > .965) { press('u', 'b'); f.old.u = 1; return use(f, i) } if (X > 3.4 && X < 12 && Math.abs(dy) < 1.3 && b.mood > .72) { facing(dx); if (f.dir === Math.sign(dx)) { i.l = i.r = 0; press('b'); b.keep = (n === 'Merlo' ? .8 : .3)*b.r } return use(f, i) }
      if (X > 1.8 && X < (n === 'Dusty' ? 5 : 4.4) && Math.abs(dy) < 1.1 && b.mood < .62 && !(edgy && n !== 'Dusty' && n !== 'Merlo' && n !== 'Volt')) { go(dx); press('b'); return use(f, i) } if (X < 4.5 && b.mood > .62 && b.mood < .68 && f.ground && n !== 'Shade') { f.dir = Math.sign(dx) || f.dir; press('d', 'b'); return use(f, i) } if (n === 'Shade' && danger && b.r < .5*k) { press('d', 'b'); return use(f, i) } } }
  // walking up to them, staying over the floor
  let to = vuln ? foe.x + b.aim - Math.sign(dx)*(reach*.6) : f.x - Math.sign(dx)*2; to = clamp(to, s.x0 + 1, s.x1 - 1); go(Math.abs(to - f.x) > .5 ? to - f.x : 0); if (dy < -1.6 && X < 5 && Math.abs(foe.x) < s.x1 + 1) { if (f.ground ? b.r < .5 : f.vy > 0 && f.jumps && b.r < .35) if (!f.old.u) press('u') } else if (b.r < .1 && f.ground && X < 6) press('u'); if (f.old.u && !f.ground && f.vy < 0 && f.st === 'free') press('u'); if (dy > 1.6 && f.ground && f.ground !== s) press('d');
  use(f, i);
}
const KEYS = ['l', 'r', 'u', 'd', 'a', 'b', 's', 'j']; // j: a jump button of its own, for touch screens
function use(f, i) { for (const k of KEYS) hold(f, k, i[k]); f.old = { ...i } }
function hold(f, k, v) { v = v ? 1 : 0; const p = k === 'j' ? 'u' : k; if (v && !f.in[k] && p in f.pr) f.pr[p] = .13; f.in[k] = v }

/* ---------- a match ---------- */
/* who: which fighters, cpu: 0 for a person, else how good the computer is (.5, 1, 2) */
function start({ who, cpu, stage = 0, lives = 3 }) {
  const s = STAGES[stage], n = who.length, spots = n < 3 ? [-6, 6] : n < 4 ? [-7.5, 0, 7.5] : [-8, -3, 3, 8]; ev.length = 0;
  G = { stage: s, at: stage, edge: edge(s), plats: s.plats.map(p => [...p]), shots: [], F: [], t: 0, stop: 0, over: 0, winner: -1, count: 3, lives };
  G.F = who.map((w, i) => ({ i, who: w, c: FIGHTERS[w], cpu: cpu[i], x: spots[i], px: spots[i], y: 0, py: 0, vx: 0, vy: 0, dir: spots[i] > 0 ? -1 : 1, ground: s, spot: [-3, 3, 0, 0][i], st: 'free', t: 0, len: 0, m: null, hit: [], pct: 0, lives, shield: 50, jumps: 1, lifted: 0, stale: [], last: -1, dealt: 0, kos: 0, fell: 0, in: { l: 0, r: 0, u: 0, d: 0, a: 0, b: 0, s: 0 }, pr: { u: 0, d: 0, a: 0, b: 0, s: 0 }, old: {}, bot: { t: 0, r: Math.random(), mood: 0, aim: 0, keep: 0 } }));
  return G;
}
function tick() {
  if (G.count > 0) { const was = Math.ceil(G.count); G.count -= DT*1.35; if (Math.ceil(G.count) !== was) say(G.count > 0 ? 'count' : 'go'); for (const f of G.F) { f.px = f.x; f.py = f.y; for (const k in f.pr) f.pr[k] = 0 } return }
  if (G.stop > 0) { G.stop -= DT; for (const f of G.F) { f.px = f.x; f.py = f.y } for (const s of G.shots) { s.px = s.x; s.py = s.y } return }
  G.t += DT; if (G.stage.lift !== undefined) { const p = G.plats[G.stage.lift]; p[2] = G.stage.plats[G.stage.lift][2] - 1.5 + Math.cos(G.t*.55)*1.5 } // the lift on the moon
  for (const f of G.F) if (f.cpu && alive(f) && !G.over) think(f); else if (G.over) for (const k of KEYS) f.in[k] = 0;
  for (const f of G.F) step(f); for (const s of G.shots) if (!s.gone) fly(s); G.shots = G.shots.filter(s => !s.gone);
  // two people standing in the same place push each other apart
  for (let a = 0; a < G.F.length; a++) for (let b = a + 1; b < G.F.length; b++) { const p = G.F[a], q = G.F[b]; if (![p, q].every(f => alive(f) && f.ground && !f.held && !f.ghost && !['roll', 'hold', 'back'].includes(f.st)) || p.ground !== q.ground) continue; const d = q.x - p.x, o = HW*2 - Math.abs(d); if (o > 0) { const k = (d >= 0 ? 1 : -1)*Math.min(o/2, 6*DT); p.x -= k; q.x += k } }
  if (!G.over) { const left = G.F.filter(f => f.lives > 0); if (left.length < 2) { if (left.length) { G.over = DT; G.winner = left[0].i; say('end', left[0].x, left[0].y, left[0].i) } else { const last = Math.max(...G.F.map(f => f.outAt)); for (const f of G.F) if (f.outAt === last) { f.lives = 1; set(f, 'dead') } say('again') } } } else G.over += DT; // both gone in the same moment: nobody wins on a tie, they get one more life each
}
return { DT, STAGES, FIGHTERS, HW, TALL, ev, start, tick, hold, alive, get G() { return G }, stop: () => G = null };
})();
