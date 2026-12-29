// Which ready-made move goes with what a fighter is doing. Anything not named here keeps its hand-made pose.
import { length } from './motion.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = k => k*k*(3 - 2*k);
/* name, start, wound up, the blow begins, the blow ends, where it comes to rest (seconds inside the move) */
const LOW = ['Sword_Regular_A', .02, .14, .185, .3, .43], ACROSS = ['Sword_Regular_B', .06, .18, .215, .32, .53], LEAP = ['Sword_Regular_C', .12, .52, .61, .72, 1], CHOP = ['Sword_Attack', .1, .3, .36, .5, .85], JAB = ['Punch_Jab', .02, .1, .15, .22, .55], CROSS = ['Punch_Cross', .04, .13, .18, .27, .6], HOOK = ['Melee_Hook', 0, .18, .225, .32, .47], THROW = ['OverhandThrow', .05, .28, .36, .46, .9], BASH = ['Shield_Dash_RM', 0, .04, .1, .3, .75], FLASH = ['Sword_Dash_RM', .06, .24, .36, .75, 1.25];
const USE = {
  Shade: { jab: ACROSS, jab2: LOW, up: LOW, Up: LOW, Side: LEAP, fair: ACROSS, ledge: ACROSS, spn: THROW, spside: FLASH },
  Bjorn: { jab: ACROSS, jab2: LOW, side: CHOP, Side: CHOP, Up: LOW, fair: CHOP, uair: LOW, ledge: CHOP, spn: THROW, spdown: CHOP, spside: BASH },
  Duke: { jab: JAB, jab2: CROSS, side: CROSS, Side: HOOK, dash: HOOK, ledge: HOOK, fair: HOOK, spn: HOOK, spside: CROSS },
  Merlo: { ledge: ACROSS, down: LOW }, Volt: { jab: JAB, jab2: CROSS, side: CROSS, ledge: HOOK, fair: HOOK }, Dusty: { jab: JAB, jab2: CROSS, ledge: HOOK, spdown: THROW },
  Salty: { jab: ACROSS, jab2: LOW, side: CHOP, up: LOW, Side: LEAP, Up: LOW, uair: LOW, ledge: ACROSS }, Nova: { jab: JAB, jab2: CROSS, ledge: HOOK },
  'Sir Clank': { jab2: LOW, side: CHOP, up: LOW, Side: CHOP, Up: LOW, fair: CHOP, uair: LOW, ledge: CHOP }, Cookie: { jab2: LOW, side: CHOP, up: LOW, Side: CHOP, Up: LOW, fair: CHOP, uair: LOW, ledge: CHOP }
};
/* how they carry themselves: ninja, sword and heavy weapons, things held in one hand, or bare hands */
const TYPE = { Shade: 'ninja', Bjorn: 'heavy', Duke: 'box', Merlo: 'heavy', Volt: 'fist', Dusty: 'fist', Salty: 'sword', Nova: 'fist', 'Sir Clank': 'sword', Cookie: 'heavy' };
const HIPS = 0, ARM_R = [4, 5, 6], ARMS = [4, 5, 6, 7, 8, 9], LEGS = [10, 11, 12, 13, 14, 15];
/* time in the fight to time in the move: a smooth curve that never runs backwards */
function warp(f, m, [, c0, cw, h0, h1, c1]) { const s = Math.max(.001, m.s), T = [[0, c0], [s*.6, cw], [s, h0], [s + m.a, h1], [s + m.a + m.e, c1]], t = f.t; let i = 0; while (i < 3 && t > T[i + 1][0]) i++; const [a, x] = T[i], [b, y] = T[i + 1], u = clamp((t - a)/Math.max(1e-4, b - a), 0, 1); return x + (y - x)*(i === 0 ? sm(u) : i === 3 ? 1 - (1 - u)**2 : u) }
const SKY = { Shade: 'NinjaJump_Idle_Loop' };
function sky(f, t) { return { n: SKY[f.c.n] || 'Jump_Loop', t, loop: 1 } }
/* n: move, t: moment in it, id: changes whenever a new move begins, pin: feet stay on the floor, hand: bones that keep the hand-made pose, legs: another move for the legs, in: seconds to glide into it */
export function pick(f, t) {
  const who = f.c.n, kind = TYPE[who], bare = kind === 'box' || kind === 'fist', U = USE[who]; if (!U || f.held || f.won || f.reel || f.item) return null; const st = f.st, m = f.m, run = Math.abs(f.vx), g = !!f.ground;
  if (st === 'atk' && m && !m.seize) { const M = U[m.id]; if (!M || m.kind) return null; const o = { n: M[0], t: warp(f, m, M), id: 'atk' + m.id + g, pin: g, in: Math.min(.09, m.s*1.1), w: -1.57 }; if (!g) o.legs = sky(f, t); return o }
  if (st === 'charge') { const M = U[f.want === 'up' ? 'Up' : f.want === 'down' ? 'Down' : 'Side']; if (!M) return null; const k = Math.min(1, f.t/.14); return { n: M[0], t: M[1] + (M[2] - M[1])*sm(k) + Math.sin(t*60)*.004*k, id: 'charge', pin: 1, in: .08, w: -1.57 } }
  if (st === 'roll') return { n: 'Roll', t: .06 + clamp(f.t/.3, 0, 1)*1.0, id: 'roll', in: .05, low: 1, w: -1.2 };
  if (st === 'hurt' && !f.tumble) return { n: f.hurtN = f.t < .02 ? (f.hurtK = (f.hurtK || 0) + 1, ['Hit_Chest', 'Hit_Head'][f.hurtK >> 2 & 1]) : f.hurtN || 'Hit_Chest', t: .06 + f.t*.8, id: 'hurt' + g, pin: g, in: .035, w: -1.57, legs: g ? null : sky(f, t) };
  if (st === 'dizzy') return { n: 'Idle_Shield_Break', t: f.t % (length('Idle_Shield_Break')*2) < length('Idle_Shield_Break') ? f.t % length('Idle_Shield_Break') : length('Idle_Shield_Break')*2 - f.t % (length('Idle_Shield_Break')*2), id: 'dizzy', pin: 1, in: .15, w: -1.57 };
  if (st === 'shield' && !bare) return { n: 'Sword_Block', t: .2 + Math.min(.22, f.t*2), id: 'shield', pin: 1, in: .07, w: -1.57 };
  if (st === 'climb') return { n: 'ClimbUp_1m_RM', t: .2 + clamp(f.t/.3, 0, 1)*.45, id: 'climb', in: .08, w: -1 };
  if (st !== 'free' && st !== 'back') return null;
  if (!g) { if (f.flip > 0 || f.fast) return null; const o = sky(f, t), up = clamp((-f.vy - 4)/9, 0, 1); if (up > 0) { o.n2 = who === 'Shade' ? 'NinjaJump_Start' : 'Jump_Start'; o.t2 = who === 'Shade' ? .15 : .19; o.k = sm(up) } o.id = 'air'; o.in = .1; o.w = -1.57; if (kind === 'heavy') o.hand = ARM_R; if (kind === 'box') o.hand = ARMS; return o }
  if (f.land > .03 && run < 4) { const J = who === 'Shade' ? 'NinjaJump_Land' : 'Jump_Land'; return { n: J, t: .26 + (f.landT = f.landW === f.land ? f.landT : 0), id: 'land', pin: 1, in: .06, w: -1.57, hand: kind === 'heavy' ? ARM_R : null } }
  if (f.in.d && run < 1.5) return { n: 'Crouch_Idle_Loop', t, loop: 1, id: 'crouch', pin: 1, in: .09, w: -1.4, hand: bare ? ARMS : ARM_R };
  if (run > .8 && f.vx*f.dir > 0) { const dx = f.x - (f.stepX ?? f.x); if (Math.abs(dx) < 1) f.step = (f.step || 0) + dx*f.dir/5.2; f.stepX = f.x; const c = f.step || 0, fast = f.runK = (f.runK || 0) + (clamp((run - 3)/4, 0, 1) - (f.runK || 0))*.12, J = length('Jog_Fwd_Loop'), S = length('Sprint_Loop'); return { n: 'Jog_Fwd_Loop', t: c*J, loop: 1, n2: 'Sprint_Loop', t2: (c + .09)*S, k: fast, id: 'run', soft: 1, in: .11, w: -1.57, hand: who === 'Shade' ? ARMS : bare ? null : ARM_R } }
  f.stepX = undefined; if (kind === 'ninja' || kind === 'sword') return { n: 'Sword_Idle', t, loop: 1, id: 'idle', pin: 1, in: .16, w: -1.57 };
  if (kind === 'heavy' || kind === 'fist') return { n: 'Idle_Loop', t: t*(who === 'Nova' ? 1.25 : 1), loop: 1, id: 'idle', pin: 1, in: .18, hand: kind === 'fist' ? ARMS : ARM_R };
  return null;
}
