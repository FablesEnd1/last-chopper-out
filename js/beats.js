/* The look of the second halves (more.js), the arrow boards, and what holds things up. 20 dots to the metre. */
(() => {
const { T, PAINT, panel, words, wheels, O } = Art, each = (a, b, s, f) => { for (let i = a; i < b; i += s) f(i) };
const post = (p, x, y, h, w, a, b) => { p(x, y, w, h, a); p(x, y, 1, h, b) };
const disc = (p, x, y, r, k) => { for (let j = -r; j <= r; j++) { const q = Math.round(Math.sqrt(r*r - j*j)); p(x - q, y + j, q*2, 1, k) } };
const slab = (p, x, y, w, h, a, top, low) => { p(x, y, w, h, a); p(x, y, w, 2, top); p(x, y + h - 2, w, 2, low) };
/* ---------- Downtown: the car park and the bus ---------- */
PAINT.park = (p, x, y, w, h) => { p(x, y, w, h, '#b9b6ae'); p(x, y, w, 2, '#f4f1e8'); p(x, y + 2, w, 5, '#d6d2c8'); p(x, y + 7, w, 2, '#86827a'); each(0, w, 40, i => p(x + i, y + 9, 1, h, '#a5a198')); each(12, w - 60, 74, i => { p(x + i, y + 22, 58, 36, '#5a5c66'); each(4, 36, 6, j => p(x + i, y + 22 + j, 58, 1, '#6e707a')) }) };
PAINT.parkdeck = (p, x, y, w, h) => { p(x, y, w, h, '#c9c5bb'); p(x, y, w, 2, '#f4f1e8'); p(x, y + h - 2, w, 2, '#86827a'); each(4, w - 6, 16, i => p(x + i, y + 4, 8, 3, '#e8b830')) };
PAINT.parkwall = (p, x, y, w, h) => { p(x, y, w, h, '#c9c5bb'); p(x, y, 2, h, '#f4f1e8'); p(x + w - 2, y, 2, h, '#86827a'); each(6, h - 4, 12, j => p(x + 3, y + j, w - 6, 5, '#e8b830')) };
PAINT.bus = (p, x, y, w, h) => { const b = y + h; p(x, y, w, h - 7, O); p(x + 1, y + 1, w - 2, h - 9, '#d8483c'); p(x + 1, y + 1, w - 2, 3, '#ff9a8a'); p(x + 1, y + 26, w - 2, 3, '#fff2d8'); each(6, w - 26, 19, i => { p(x + i, y + 8, 16, 15, O); p(x + i + 1, y + 9, 14, 13, '#8fd0e2'); p(x + i + 2, y + 10, 4, 4, '#ffffff99') }); p(x + w - 20, y + 8, 14, 36, O); p(x + w - 19, y + 9, 12, 34, '#bfe8f4'); for (const i of [16, w - 38]) { disc(p, x + i + 9, b - 8, 9, O); disc(p, x + i + 9, b - 8, 4, '#a3a7b0') } p(x + w - 3, b - 16, 3, 4, '#ffe99a') };
/* ---------- Rooftops ---------- */
PAINT.chim = (p, x, y, w, h) => { p(x + 2, y, w - 4, h, '#a8503f'); each(8, h, 7, j => { p(x + 2, y + j, w - 4, 1, '#7f3a30'); each((j - 8)/7 % 2 ? 6 : 0, w - 5, 12, i => p(x + 2 + i, y + j - 6, 1, 6, '#7f3a30')) }); p(x, y, w, 8, '#eceae4'); p(x, y, w, 1, '#fff'); p(x, y + 8, w, 2, '#8a5a50'); p(x + 2, y + 10, 2, h, '#c97060') };
PAINT.pane = (p, x, y, w, h) => { p(x, y, w, h, '#eceae4'); p(x + 1, y + 2, w - 2, h - 4, '#a9e4f5'); each(8, h - 6, 24, j => { p(x + 1, y + j, 2, 10, '#ffffff') }) };
PAINT.sofa = (p, x, y, w, h) => { p(x, y, w, h - 3, O); p(x + 1, y + 1, w - 2, h - 5, '#3f7f8f'); p(x + 1, y + 1, w - 2, 2, '#7fc4d0'); p(x + 8, y + 9, w - 16, 7, '#5fa4b2'); p(x + (w >> 1), y + 9, 1, 8, '#2c5c6a'); p(x + 4, y + h - 3, 4, 3, '#6d4a2c'); p(x + w - 8, y + h - 3, 4, 3, '#6d4a2c') };
/* ---------- Freight train ---------- */
PAINT.wagw = (p, x, y, w, h) => { p(x, y, w, h, O); p(x + 1, y + 1, w - 2, h - 1, '#b5643c'); p(x + 1, y + 1, w - 2, 3, '#f0a878'); each(8, h, 9, j => p(x + 1, y + j, w - 2, 1, '#7d3f22')) };
PAINT.silo = (p, x, y, w, h) => { p(x, y, w, h, O); p(x + 1, y + 1, w - 2, h - 2, '#c3ccd6'); p(x + 1, y + 1, 8, h - 2, '#eef3f8'); p(x + w - 12, y + 1, 11, h - 2, '#8f9bab'); each(16, h - 4, 18, j => p(x + 1, y + j, w - 2, 2, '#8f9bab')); p(x - 1, y, w + 2, 4, '#e2a02c'); p(x - 1, y, w + 2, 1, '#ffe0a0') };
/* ---------- Harbour and airport: belts and the machine round them ---------- */
PAINT.pile = (p, x, y, w, h) => { for (const [i, q] of [[0, 12], [13, 12], [26, 12]]) { p(x + i, y + 4, q, h, '#6d4a2c'); p(x + i, y + 4, 3, h, '#a5703c'); p(x + i + q - 2, y + 4, 2, h, '#4a3018') } p(x, y, w, 5, '#c48d54'); p(x, y, w, 1, '#f0c890'); p(x - 1, y + 16, w + 2, 5, '#d8c48c'); p(x - 1, y + 20, w + 2, 1, '#9a8450') };
PAINT.beltw = (p, x, y, w, h) => { p(x, y, w, h, '#3c4456'); p(x, y + h - 1, w, 1, O); each(3, w - 4, 10, i => p(x + i, y + 5, 3, Math.max(1, h - 7), '#8f9bab')) };
PAINT.machw = (p, x, y, w, h) => { p(x, y, w, h, '#8fa0b4'); p(x, y, w, 2, '#dfe8f0'); p(x, y, 2, h, '#c3d0dc'); p(x + w - 2, y, 2, h, '#5d6c80'); if (h > w) each(8, h - 6, 14, j => { p(x + 4, y + j, 3, 3, '#5d6c80'); p(x + w - 7, y + j, 3, 3, '#5d6c80') }); else each(0, w, 14, i => p(x + i, y + h - 6, Math.min(7, w - i), 5, '#f2c230')) };
/* ---------- Carnival ---------- */
PAINT.bouncer = (p, x, y, w, h) => { p(x + 3, y + 5, w - 6, h, '#8a3a72'); p(x + 3, y + 5, 4, h, '#c468a4'); each(16, h, 24, j => p(x + 3, y + j, w - 6, 8, '#f0dcd0')); p(x, y, w, 7, O); p(x + 2, y + 1, w - 4, 4, '#4bd0e8'); p(x + 2, y + 1, w - 4, 1, '#d0f8ff'); each(3, w - 4, 6, i => p(x + i, y + 5, 2, 3, '#f2c230')) };
PAINT.helter = (p, x, y, w, h) => { p(x, y, w, h, O); each(0, h, 1, j => { const o = Math.round(j*.55) % 28; each(-28, w, 28, i => { const a = Math.max(1, i + o), b = Math.min(w - 1, i + o + 14); p(x + 1, y + j, 0, 1, '#fff'); if (b > a) p(x + a, y + j, b - a, 1, '#f0dcd0'); const c = Math.max(1, i + o + 14), d = Math.min(w - 1, i + o + 28); if (d > c) p(x + c, y + j, d - c, 1, '#c23b5a') }) }); p(x - 2, y, w + 4, 5, '#f2c230'); p(x - 2, y, w + 4, 1, '#fff0a0'); p(x + 24, y + h - 40, 20, 40, O); p(x + 26, y + h - 38, 16, 38, '#4c3266') };
/* ---------- Desert ---------- */
PAINT.rope = (p, x, y, w) => { p(x - 1, y - 1, w + 2, 8, O); p(x, y, w, 6, '#8a5428'); p(x, y, w, 2, '#d89a58'); for (const i of [2, w - 4]) { p(x + i, y - 20, 2, 20, '#6a4a28') } p(x - 2, y - 21, w + 5, 3, '#6a4a28'); p(x - 2, y - 21, w + 5, 1, '#b08a54') };
PAINT.butte = (p, x, y, w, h) => { p(x, y, w, h, '#b86434'); p(x, y, w, 7, '#f2d48c'); p(x, y, w, 2, '#fff0bc'); each(12, h, 17, j => { p(x + 2, y + j, w - 6, 3, '#8f4a24'); p(x + 8, y + j + 7, w >> 1, 2, '#dc8c52') }); p(x, y + 7, 2, h, '#dc8c52'); p(x + w - 3, y + 7, 3, h, '#8f4a24') };
/* ---------- Jungle ---------- */
PAINT.bough = (p, x, y, w, h) => { p(x, y, w, 6, '#7d5a38'); p(x, y, w, 2, '#b98a58'); p(x, y + 5, w, 1, '#46301c'); each(6, w - 6, 15, i => p(x + i, y + 3, 7, 1, '#5d4228')); each(2, w - 6, 12, i => { p(x + i, y - 2, 6, 3, '#7fcf5c'); p(x + i + 1, y + 6, 4, 3 + i % 4, '#4f9a48') }) };
PAINT.stonec = (p, x, y, w, h) => { p(x, y, w, h, '#4d5744'); p(x + 1, y + 1, w - 2, h - 3, '#93a288'); p(x + 1, y + 1, w - 2, 3, '#8fd06c'); p(x + 8, y + 7, 9, 5, '#74836c'); p(x + w - 18, y + 7, 9, 5, '#74836c') };
PAINT.drumj = (p, x, y, w, h) => { p(x + 1, y + 3, w - 2, h - 3, '#8f4a24'); each(2, w - 4, 8, i => { for (let j = 0; j < h - 8; j++) p(x + i + (j >> 1) % 8, y + 6 + j, 1, 1, '#f0d890') }); p(x, y, w, 5, '#f4e4c0'); p(x, y, w, 1, '#ffffff'); p(x, y + 5, w, 2, '#4a2410'); p(x + 1, y + h - 3, w - 2, 3, '#4a2410') };
/* ---------- Castle ---------- */
PAINT.landing = (p, x, y, w, h) => { p(x, y, w, h, '#a5703c'); p(x, y, w, 2, '#e8b478'); p(x, y + h - 1, w, 1, '#4d3018'); each(10, w, 14, i => p(x + i, y + 2, 1, h - 3, '#6d4626')); each(4, w - 4, 22, i => p(x + i, y + h, 4, 5, '#6d4626')) };
/* ---------- Volcano ---------- */
PAINT.piston = (p, x, y, w, h) => { p(x + 14, y + 16, w - 28, h - 16, '#a8a4b4'); p(x + 14, y + 16, 4, h - 16, '#e4e0ee'); p(x + w - 19, y + 16, 5, h - 16, '#6d6878'); p(x, y, w, 17, O); p(x + 1, y + 1, w - 2, 15, '#6a6474'); each(0, w - 4, 12, i => p(x + 2 + i, y + 2, Math.min(6, w - 4 - i), 4, '#f2c230')); p(x + 1, y + 1, w - 2, 1, '#fff0a0'); p(x + 1, y + 12, w - 2, 3, '#4a4454') };
PAINT.rockc = (p, x, y, w, h) => { p(x, y, w, h, '#4a4048'); p(x, y, w, 3, '#a89aa0'); p(x, y, 2, h, '#7d7078'); p(x + w - 2, y, 2, h, '#2a2228'); for (let j = 8; j < h; j += 2) p(x + 14 + Math.round(Math.sin(j*.3)*5), y + j, 2, 2, j % 6 ? '#ff8a3a' : '#ffd23e'); p(x + w - 14, y + 6, 2, 14, '#ff8a3a') };
/* ---------- Cove ---------- */
PAINT.float = (p, x, y, w, h) => { for (let i = 1; i < w - 10; i += 15) { p(x + i, y + 4, 14, h - 4, '#a8703c'); p(x + i, y + 4, 14, 2, '#d09a5c'); p(x + i + 3, y + 4, 2, h - 4, '#5d5a66'); p(x + i + 10, y + 4, 2, h - 4, '#5d5a66') } p(x, y, w, 5, '#c48d54'); p(x, y, w, 1, '#f0c890'); p(x, y + 4, w, 1, '#5d3c1e') };
/* ---------- Manor ---------- */
PAINT.gear = (p, x, y, w) => { p(x, y, w, 6, '#b8862c'); p(x, y, w, 1, '#ffe08a'); p(x, y + 5, w, 1, '#5d4010'); each(3, w - 5, 9, i => p(x + i, y + 6, 5, 4, '#8f6620')); p(x + (w >> 1) - 3, y + 1, 6, 9, '#7a5418') };
PAINT.crypt2 = (p, x, y, w, h) => { p(x, y, w, h, '#74718e'); each(12, h, 13, j => p(x, y + j, w, 1, '#54516c')); p(x, y, 2, h, '#a19fba'); p(x - 1, y, w + 2, 7, '#a8a6c2'); p(x - 1, y, w + 2, 2, '#d8d6ea'); p(x + (w >> 1) - 1, y + 16, 3, 15, '#c8c6dc'); p(x + (w >> 1) - 5, y + 20, 11, 3, '#c8c6dc') };
/* ---------- slopes with a look of their own: (dots, left, how many, height at i, foot) ---------- */
PAINT.slope = {
  mast: (p, a, n, y, lo) => { for (let i = 0; i < n; i++) p(a + i, y(i) + 10, 1, Math.max(0, lo - y(i) - 10), i % 5 ? '#c8a262' : '#d8b678'); PAINT.fallen(p, a, n, y, lo) },
  park: (p, a, n, y, lo) => { for (let i = 0; i < n; i++) { const t = y(i); p(a + i, t, 1, lo - t, '#c9c5bb'); p(a + i, t, 1, 2, '#f4f1e8'); if (i % 16 < 8) p(a + i, t + 4, 1, 3, '#e8b830'); if (t + 10 < lo) p(a + i, t + 9, 1, 1, '#86827a') } },
  deckr: (p, a, n, y) => { for (let i = 0; i < n; i++) { const t = y(i); p(a + i, t, 1, 9, '#c9c5bb'); p(a + i, t, 1, 2, '#f4f1e8'); if (i % 16 < 8) p(a + i, t + 4, 1, 3, '#e8b830'); p(a + i, t + 9, 1, 1, '#86827a') } },
  run: (p, a, n, y, lo) => { for (let i = 0; i < n; i++) { const t = y(i); p(a + i, t, 1, lo - t + 90, '#6a7698'); if (i % 23 < 9) for (let j = 26 + i*0; j < lo - t + 84; j += 26) p(a + i, t + j + (i/23 | 0)*11 % 17, 1, 2, (i/23 | 0) % 2 ? '#56618a' : '#8794b8'); p(a + i, t, 1, 8, '#e8f4ff'); p(a + i, t, 1, 2, '#ffffff'); p(a + i, t + 8, 1, 3 + i*7 % 4, '#b4cdf0'); if (i % 40 < 3) { p(a + i, t - 14, 1, 14, i % 80 < 3 ? '#e0504a' : '#4a86e0') } } },
  chute: (p, a, n, y, lo) => { for (let i = 0; i < n; i++) { const t = y(i); p(a + i, t, 1, lo - t, '#aeb8c6'); p(a + i, t, 1, 5, '#e6eef6'); p(a + i, t, 1, 1, '#ffffff'); p(a + i, t + 5, 1, 2, '#5d6c80'); if (i % 24 < 2) p(a + i, t + 7, 1, Math.max(0, lo - t - 7), '#8792a4') } },
  slide: (p, a, n, y, lo) => { for (let i = 0; i < n; i++) { const t = y(i); p(a + i, t + 8, 1, Math.max(0, lo - t - 8), i % 30 < 4 ? '#c468a4' : '#7a3a68'); p(a + i, t, 1, 8, O); p(a + i, t + 1, 1, 6, '#f2c230'); p(a + i, t + 1, 1, 2, '#fff0a0') } }
};
/* ---------- behind the new parts ---------- */
const back = {
  street(p, g, X, Y) { const a = X(10), W = X(39) - a; p(a, Y(10), W, 200, '#a3a49f'); for (const h of [6.8, 3.4]) { p(a, Y(h - .5), W, 5, '#85867f') } each(0, W, 96, i => { p(a + i, Y(10), 10, 200, '#c2c2ba'); p(a + i, Y(10), 2, 200, '#dcdcd4') }); p(a, Y(10), W, 9, '#c2c2ba'); { const x = X(19), y = Y(9.6); p(x, y, 34, 34, '#2f6fb8'); words(g, 'P', x + 10, y + 26, '#fff', 20, 24) }
    const car = (x, y, k) => { p(x, y - 14, 52, 9, k); p(x + 10, y - 22, 28, 9, k); p(x + 12, y - 20, 11, 7, '#8fc0d0'); p(x + 25, y - 20, 11, 7, '#8fc0d0'); disc(p, x + 11, y - 4, 4, O); disc(p, x + 41, y - 4, 4, O) }; car(X(31.5), Y(6.8), '#6a9a78'); car(X(35), Y(6.8), '#b88a58'); car(X(24.8), Y(3.4), '#8a78a8') },
  roofs() {}, train() {}, snow(p, g, X, Y) { for (const x of [6.6, 10.6]) post(p, X(x), Y(8.6 - (x < 8 ? 2.2 : 0)), 30, 3, '#6d7ca8', '#a8b8dc') },
  dock(p, g, X, Y) { }, 
  airport(p, g, X, Y) { },
  moon(p, g, X, Y) { },
  fair(p, g, X, Y) { const x = X(33.5); for (let j = 0; j < 26; j++) p(x - j, Y(8.9) + j, j*2, 1, j % 8 < 4 ? '#c23b5a' : '#f0dcd0'); for (const i of [-24, 21]) p(x + i, Y(7.6), 4, 44, '#8a5a78'); p(x, Y(9.5), 2, 12, '#5d4066'); p(x + 2, Y(9.5), 12, 6, '#f2c230');
    { const a = X(5.4), W = X(24.6) - a; p(a, Y(-1.4), W, 200, '#5a3a6a'); each(0, W, 9, i => disc(p, a + i + 4, Y(-1.4) + (i*5 % 4), 5, ['#e0504a', '#4a86e0', '#f2c230', '#4fae62'][(i*7/9 | 0) % 4])) } },
  desert(p, g, X, Y) { for (const x of [5.4, 27.2]) { for (const i of [0, 9]) post(p, X(x) + i, Y(1.7), 34, 5, '#8a5e36', '#c08a50') } },
  jungle(p, g, X, Y) { const a = X(12), W = X(36.4) - a; p(a, Y(-.75), W, 200, '#3f7a5c'); p(a, Y(-.75), W, 2, '#8fd0a0'); each(6, W, 34, i => p(a + i, Y(-.95) - i % 5, 14, 1, '#6fb888')) },
  castle(p, g, X, Y) { for (const [a, W] of [[X(19), 180], [X(32.4), 188]]) { p(a, Y(7.4), W, 148, '#8a86a8'); each(0, W, 24, i => p(a + i, Y(8), 13, 12, '#8a86a8')); each(0, 148, 12, j => p(a, Y(7.4) + j, W, 1, '#7a769a')); } },
  lava(p, g, X, Y) { for (const x of [8.8, 14, 19.2]) p(X(x) - 34, Y(-1.2), 68, 60, '#3a3440') },
  cove(p, g, X, Y) { for (const x of [11.1, 18.9]) { p(X(x) - 4, Y(10.4), 8, 196, '#8a6238'); p(X(x) - 4, Y(10.4), 2, 196, '#c08a54') } for (let j = 0; j < 40; j++) p(X(11.1) - 40 + (j*j >> 6), Y(6.7) + j, 80 - (j*j >> 5), 1, j % 13 ? '#f0e8d0' : '#d8ccb0'); p(X(18.9) + 2, Y(10.3), 30, 18, '#33303f'); disc(p, X(18.9) + 17, Y(9.9), 5, '#e8e8f0'); for (let i = 0; i < 150; i++) { p(X(11.1) - i, Y(10) + Math.round(i*1.24), 1, 2, '#8a7a5c') } post(p, X(45), Y(2.6), 52, 6, '#6d4a2c', '#a5703c') },
  manor(p, g, X, Y) { const x = X(12.6), y = Y(11), R = 34; disc(p, x, y, R, '#c8923c'); disc(p, x, y, R - 3, '#f4ead0'); for (let i = 0; i < 12; i++) p(Math.round(x + Math.cos(i/12*6.283)*26) - 1, Math.round(y + Math.sin(i/12*6.283)*26) - 1, 3, 3, O); p(x - 1, y - 20, 3, 21, O); each(0, 15, 1, i => p(x + i, y + (i >> 1), 2, 2, O));
    { const c = X(12.6), t = Y(17.4); for (let j = 0; j < 60; j++) p(c - Math.round(j*2.7), t + j, Math.round(j*5.4), 1, j % 7 ? '#4a3a5e' : '#3a2c4c') } }
};
const scene = PAINT.scene; for (const th of Object.keys(scene)) { const old = scene[th]; scene[th] = (p, g, X, Y, px, m) => { if (!m?.cut) return old(p, g, X, Y, px, m); const cut = X(m.cut), H = g.canvas.height, W = g.canvas.width; // the old scenery on both sides of the cut, the new in between
  for (const [a, b, d] of [[0, cut, 0], [X(m.cut + m.by), W, m.by]]) { g.save(); g.beginPath(); g.rect(a, 0, b - a, H); g.clip(); const Z = x => X(x + d); old(p, g, Z, Y, (x, h, w, q, k) => p(Z(x), Y(h), w, q, k), m); g.restore() }
  back[th]?.(p, g, x => X(x + m.cut), Y, m) } }
if (!scene.roofs) scene.roofs = () => {}; if (!scene.train) scene.train = () => {};
/* ---------- arrow boards: always crisp, always the same yellow, standing on the ground or fixed to the wall ---------- */
const HEAD = { r: [1, 0], l: [-1, 0], u: [0, -1], d: [0, 1], ur: [.71, -.71], ul: [-.71, -.71], dr: [.71, .71] };
PAINT.boards = (m, p, X, Y) => { for (const [x, h, way] of m.signs || []) { const c = X(x), y = Y(h), [dx, dy] = HEAD[way], inside = (m.rooms || []).some(r => x > r[0] && x < r[1] && h > r[2] && h < r[3] + 1);
  if (!inside) { const top = Math.max(-9, ...m.solids.filter(s => !s[5]?.move && x >= s[0] && x <= s[0] + s[2] && s[1] < h - .3).map(s => s[1])); if (top > -9 && h - top < 5) { p(c - 2, y + 14, 5, Math.max(0, Y(top) - y - 14), O); p(c - 1, y + 14, 3, Math.max(0, Y(top) - y - 14), '#8a7a5c') } }
  p(c - 17, y - 14, 34, 28, O); p(c - 16, y - 13, 32, 26, '#ffcf3f'); p(c - 16, y - 13, 32, 2, '#fff2b0'); p(c - 16, y + 11, 32, 2, '#c8921c');
  const dot = (a, b) => p(Math.round(c + a - 1.5), Math.round(y + b - 1.5), 3, 3, O); for (let i = -8; i <= 8; i++) dot(dx*i, dy*i); for (let i = 0; i <= 7; i++) for (const s of [1, -1]) dot(dx*(8 - i*.8) - dy*i*.8*s, dy*(8 - i*.8) + dx*i*.8*s) } };
/* ---------- legs: a platform that belongs to nothing else stands on its own ---------- */
const LEGS = { planks: ['#7d5a3a', '#b98a58'], panelM: ['#6d7494', '#a9b1da'], loft: ['#5d3c22', '#8a5e36'], gantry: ['#6d7484', '#aab2c0'], gear: 0, books: 0 }, FIGHT = { scaff: ['#5d3c1e', '#8a5630'], grate: ['#3a3f4c', '#7d8596'] };
PAINT.legs = (m, p, X, Y) => { for (const [x, h, w, d, k, o] of m.solids) { const c = (m.duel ? FIGHT : LEGS)[k]; if (!c || !o?.one || o.move) continue; for (const q of [x + .15, x + w - .4]) { const under = Math.max(-9, ...m.solids.filter(s => !s[5]?.move && s[4] !== k && q >= s[0] && q <= s[0] + s[2] && s[1] < h).map(s => s[1])); if (under > -9) { p(X(q), Y(h) + 5, 5, Y(under) - Y(h) - 5, c[0]); p(X(q), Y(h) + 5, 1, Y(under) - Y(h) - 5, c[1]) } } } };
/* The toy plane that flies up and down on its strings: you stand on the top wing. */
PAINT.toyplane = (p, x, y, w) => { const m = x + (w >> 1); p(m - 24, y + 9, 46, 12, O); p(m - 23, y + 10, 44, 10, '#d8483c'); p(m - 23, y + 10, 44, 3, '#ff8a78'); p(m - 23, y + 17, 44, 3, '#96281f'); p(m - 34, y + 3, 14, 16, O); p(m - 33, y + 4, 12, 14, '#f2c230'); p(m - 33, y + 4, 12, 2, '#fff0a0'); p(m - 4, y + 6, 14, 6, O); p(m - 3, y + 7, 12, 5, '#8fd0f4');
  for (const i of [-16, 14]) p(m + i, y + 5, 2, 18, '#5d3c22'); p(m - 20, y + 22, 40, 4, O); p(m - 19, y + 23, 38, 2, '#4b8fe0'); p(m + 21, y + 8, 5, 14, O); p(m + 22, y + 9, 3, 12, '#f2c230'); p(m + 26, y + 1, 3, 27, '#c9ced6'); p(m + 26, y + 1, 1, 27, '#ffffff'); p(m - 12, y + 26, 3, 5, O); p(m + 8, y + 26, 3, 5, O);
  p(x, y, w, 6, O); p(x + 1, y + 1, w - 2, 4, '#4b8fe0'); p(x + 1, y + 1, w - 2, 1, '#c8e2ff'); each(6, w - 10, 16, i => p(x + i, y + 2, 6, 3, '#ffffff')) };
})();
