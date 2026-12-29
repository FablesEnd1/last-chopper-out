// Game controllers. The first one touched is player 1, the second player 2. Read once a picture.
/* what each button does; Nintendo's have A and B the other way round, so the letters on the pad always match */
const nin = id => /nintendo|pro controller|joy-?con|057e/i.test(id), MAP = id => nin(id) ? { a: 1, b: 0 } : { a: 0, b: 1 };
const seats = [null, null], state = new Map; let api, blocked = false, asked = false;
export const seated = i => seats[i] !== null, off = () => blocked;
/* api: play(i) the fighter that seat i may steer now, or nothing; hold(f, key, down); menu(i, what); note() when somebody joins or leaves; pause() */
export const start = a => { api = a; addEventListener('gamepaddisconnected', e => leave(e.gamepad.index)) };
function leave(ix) { const s = seats.indexOf(ix); if (s < 0) return; free(s, state.get(ix)); seats[s] = null; state.delete(ix); api.note(s, 0) }
function free(s, q) { const f = api.play(s); if (f && q) for (const k in q.on) if (q.on[k]) k === 'u' ? f.in.u = 0 : api.hold(f, k, 0); if (q) q.on = {} }
export const letGo = () => { for (const q of state.values()) q.on = {} };
/* the other seat, for whoever would rather be player 2 */
function swap(s) { const o = 1 - s, t = seats[o]; seats[o] = seats[s]; seats[s] = t; api.note(o, 1) }
export function rumble(i, k, ms) { try { const p = seats[i] !== null && navigator.getGamepads()[seats[i]]; p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: k, weakMagnitude: Math.min(1, k*1.2) })?.catch?.(() => {}) } catch {} }
export function poll() {
  if (blocked) return; let list; try { list = navigator.getGamepads?.() || [] } catch { blocked = true; api.note(0, 0); return }
  for (const p of list) { if (!p || !p.connected) continue; const B = i => p.buttons[i]?.pressed || p.buttons[i]?.value > .4 ? 1 : 0, M = MAP(p.id), ax = i => p.axes[i] || 0; let q = state.get(p.index); if (!q) state.set(p.index, q = { on: {}, was: {} });
    const x = ax(0), y = ax(1), any = p.buttons.some(b => b.pressed) || Math.hypot(x, y) > .6; let s = seats.indexOf(p.index), joined = 0; if (s < 0) { if (!any) continue; s = seats.indexOf(null); if (s < 0) continue; seats[s] = p.index; joined = 1; api.note(s, 1) }
    const dl = B(14), dr = B(15), du = B(12), dd = B(13), l = dl || x < -.38 ? 1 : 0, r = dr || x > .38 ? 1 : 0, u = du || y < -.5 && -y > Math.abs(x)*.6 ? 1 : 0, d = dd || y > .55 && y > Math.abs(x)*.8 ? 1 : 0;
    const now = { l, r, u, d, a: B(M.a), b: B(M.b), x: B(2), y: B(3), s: B(6) || B(7), g: B(4) || B(5), start: B(9), back: B(8) }, hit = k => now[k] && !q.was[k];
    const f = api.play(s); if (joined) { q.was = now; q.wait = 1; continue } if (q.wait) { if (now.a || now.b || now.start) { q.was = now; continue } q.wait = 0 }
    if (hit('start')) { q.was = now; q.on = {}; api.menu(s, 'start'); continue }
    if (!f) { q.on = {}; if (hit('back')) { swap(s) } else for (const k of ['l', 'r', 'u', 'd', 'a', 'b', 'x', 'y']) if (hit(k)) { api.menu(s, k); break } q.was = now; q.held = 1; continue }
    if (q.held && (now.a || now.b || now.x || now.y)) { q.was = now; continue } q.held = 0; /* the button that started the match is not an attack */
    // the right stick is a direction and a strong attack in one: a flick lets it go at once, holding it charges
    const T = performance.now(), out = Math.hypot(ax(2), ax(3)) > .55; if (out) { if (!q.c) q.cT = T; q.c = [ax(2), ax(3)] } else if (T - (q.cT || 0) > 170) q.c = null; const [cx, cy] = q.c || [0, 0], c = !!q.c, side = Math.abs(cx) > Math.abs(cy); let want = { l, r, u, d, a: now.a, b: now.b, j: now.x || now.y, s: now.s };
    if (now.g) { want.s = 1; want.a = 1 } if (c) want = { ...want, l: side && cx < 0 ? 1 : 0, r: side && cx > 0 ? 1 : 0, u: !side && cy < 0 ? 1 : 0, d: !side && cy > 0 ? 1 : 0, a: 1 };
    for (const k of ['l', 'r', 'u', 'd', 's', 'j', 'b', 'a']) { const v = want[k] ? 1 : 0; if (v === (q.on[k] || 0)) continue; q.on[k] = v; if (k === 'u') f.in.u = v; else api.hold(f, k, v) } q.was = now }
}
