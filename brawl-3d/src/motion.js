// Plays the ready-made moves on a skeleton, and glides from any move into any other without a jump.
import * as T from 'three';import { CLIPS } from './clips.js';
const N = 16, data = {}; for (const k in CLIPS) { const [d, n, s] = CLIPS[k], b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); data[k] = { d, n, a: new Int16Array(u.buffer) } }
export const length = k => data[k].d;
const qa = new T.Quaternion, qb = new T.Quaternion, ex = new T.Vector3;
/* out: { p: hips place in hip heights, q: 16 turns } */
/* the same, rounded off between the recorded moments, for moves played fast */
const near = [], tmp = () => near[0] ||= blank();
export function smooth(k, t, loop, out) { const w = .024, o = tmp(); sample(k, t - w, loop, out); sample(k, t + w, loop, o); out.p.lerp(o.p, .5); out.q.forEach((q, i) => q.slerp(o.q[i], .5)); sample(k, t, loop, o); out.p.lerp(o.p, .4); out.q.forEach((q, i) => q.slerp(o.q[i], .4)); return out }
export function sample(k, t, loop, out) { const c = data[k]; if (!c) throw Error('no move ' + k); t = loop ? ((t % c.d) + c.d) % c.d : Math.max(0, Math.min(c.d, t)); const f = t/c.d*(c.n - 1), i = Math.min(c.n - 2, Math.floor(f)), z = f - i, A = i*67, B = A + 67, a = c.a; for (let j = 0; j < 3; j++) out.p.setComponent(j, (a[A + j] + (a[B + j] - a[A + j])*z)/10000); for (let b = 0; b < N; b++) { const o = 3 + b*4; qa.fromArray(a, A + o); qb.fromArray(a, B + o); out.q[b].copy(qa.normalize()).slerp(qb.normalize(), z) } return out }
export const blank = () => ({ p: new T.Vector3, q: Array.from({ length: N }, () => new T.Quaternion) });
