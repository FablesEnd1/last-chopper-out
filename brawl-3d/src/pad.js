// Thumb controls, the same as in the main game: a stick on the left, buttons on the right. They always steer player 1 and nobody else.
const BTN = [['a', 'Hit', '#ff4a52'], ['b', 'Special', '#ff9a3c'], ['j', 'Jump', '#3fbf4c'], ['s', 'Shield', '#59627a'], ['ult', 'Ultimate', '#e0a21c']], tall = () => innerHeight > innerWidth*1.05, hands = new Map; let box = null, els = [], stick, knob, api;
const layout = () => { const w = innerWidth, s = Math.min(58, w*.2, innerHeight*.17), r = Math.min(38, w*.115, innerHeight*.105), low = innerHeight - (tall() ? 34 : 12), bx = w - 10 - r, g = r*2 + 8; return { w, s, r, stick: [12 + s, low - s], at: [[bx - g, low - r], [bx, low - r - g], [bx, low - r], [bx - g, low - r - g], [bx - g*2, low - r - g*.55]], top: low - g - r*2 } };
export const foot = () => tall() ? (innerHeight - layout().top)/innerHeight : .17; export { tall };
const put = (e, x, y, r) => { e.style.width = e.style.height = r*2 + 'px'; e.style.transform = `translate(${x - r}px,${y - r}px)` };
function steer(dx, dy) { const f = api.me(); if (!f) return; const s = layout().s, a = Math.abs(dx), b = Math.abs(dy), side = a > s*.3 && a > b*.45, up = dy < -s*.42 && b > a*.6, down = dy > s*.5 && b > a*.8; api.hold(f, 'l', side && dx < 0); api.hold(f, 'r', side && dx > 0); f.in.u = up ? 1 : 0; api.hold(f, 'd', down) } // the stick only aims upwards, jumping is a button
const press = (k, v) => { const f = api.me(); if (f) for (const q of k === 'ult' ? ['a', 'b'] : [k]) api.hold(f, q, v) };
export function drop() { hands.clear() }
export function draw(show, full) {
  if (!box) return; box.hidden = !show; if (!show) return; const L = layout(), l = [...hands.values()], st = l.find(h => !h.k), o = st ? st.o : L.stick; let x = o[0], y = o[1]; if (st) { const dx = st.x - x, dy = st.y - y, d = Math.hypot(dx, dy) || 1, m = Math.min(d, L.s*.7); x += dx/d*m; y += dy/d*m } put(stick, ...o, L.s); put(knob, x, y, L.s*.46);
  els.forEach((e, i) => { put(e, ...L.at[i], L.r); e.style.fontSize = L.r*.42 + 'px'; e.className = l.some(h => h.k === BTN[i][0]) ? 'on' : ''; if (i === 4) e.hidden = !full });
}
/* api: me() is player 1, or nothing when thumbs should do nothing; hold(f, key, down); first() is called at the first touch */
export function start(a) {
  api = a; box = document.getElementById('pad'); stick = box.appendChild(document.createElement('i')); knob = box.appendChild(document.createElement('i')); knob.className = 'knob'; els = BTN.map(([, t, k]) => { const e = box.appendChild(document.createElement('b')); e.textContent = t; e.style.setProperty('--k', k); return e });
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; api.first(); const f = api.me(); if (!f || e.target.closest?.('button')) return; e.preventDefault(); const x = e.clientX, y = e.clientY, L = layout(); let best = -1, d = L.r*1.45; L.at.forEach(([a, b], i) => { if (i === 4 && f.meter < 100) return; const q = Math.hypot(a - x, b - y); if (q < d) { d = q; best = i } }); if (best >= 0) { hands.set(e.pointerId, { k: BTN[best][0] }); press(BTN[best][0], 1) } else if (x < L.w*.5 && y > innerHeight*.35 && ![...hands.values()].some(h => !h.k)) { const near = Math.hypot(x - L.stick[0], y - L.stick[1]) < L.s*1.25, o = near ? L.stick : [x, y]; hands.set(e.pointerId, { o, x, y }); steer(x - o[0], y - o[1]) } }, { passive: false });
  addEventListener('pointermove', e => { const h = hands.get(e.pointerId); if (!h || h.k) return; h.x = e.clientX; h.y = e.clientY; steer(h.x - h.o[0], h.y - h.o[1]) });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { const h = hands.get(e.pointerId); if (!h) return; hands.delete(e.pointerId); h.k ? press(h.k, 0) : steer(0, 0) });
  addEventListener('contextmenu', e => { if (hands.size) e.preventDefault() });
}
