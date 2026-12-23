/* The airport, by day: a wide bright hall, a food court upstairs, a roof terrace and a billboard. 20 pixels to the metre; h counts up from the kerb. */
(() => {
const { T, cv, PAINT, BACK, FAR, LIFE, SKY, panel, grille, plant, words, bust, rn, O } = Art;
const each = (a, b, s, f) => { for (let i = a; i < b; i += s) f(i) };
SKY.airport = ['#22b0ee', '#7fdcf8']; LIFE.airport = {}; BACK.airport = () => {};
/* The city over the water: pale, so whoever is running always stands out against it. */
FAR.airport = n => { const [c, , p] = cv(640, 150); Art.reseed(57 + n);
  if (!n) { each(0, 640, 2, x => { const h = 74 + Math.sin(x/640*Math.PI*6)*9 + Math.sin(x/640*Math.PI*14)*5; p(x, 150 - h, 2, h, '#8adcf0') }); return c }
  const K = [['#cfe8c4', '#b6d8b4', '#e2f2d2'], ['#b4e2dc', '#9ad0d0', '#cdf0ea'], ['#dfe9b8', '#c8d8a4', '#eff6cc'], ['#a8d8e0', '#90c6d4', '#c0e8ee']]; let x = 0, i = 0;
  while (x < 640) { const w = Math.min(24 + Math.round(rn()*16), 640 - x), h = 44 + Math.round(rn()*56), [a, d, l] = K[i++ % 4], y = 138 - h; p(x, y, w, h, a); p(x, y, w, 2, l); p(x, y, 2, h, l); p(x + w - 2, y, 2, h, d); if (w > 16) { each(5, w - 6, 7, k => each(8, h - 8, 9, j => p(x + k, y + j, 4, 5, d))); if (i % 3 === 0) p(x + 6, y - 4, w - 12, 4, d); if (i % 5 === 0) { p(x + w/2, y - 13, 1, 13, d); p(x + w/2 - 3, y - 9, 7, 1, d) } } x += w + (rn() < .4 ? 4 : 0) }
  p(0, 136, 640, 5, '#6f9ea8'); p(0, 136, 640, 1, '#a8ccd2'); each(8, 640, 32, q => { p(q, 126, 1, 10, '#5a8a98'); p(q, 126, 4, 1, '#5a8a98') }); p(0, 141, 640, 9, '#46b2dc'); each(0, 640, 7, q => p(q, 141 + q % 3, 5, 1, '#c8f0f8')); return c };

const WALL = '#cbcccf', LINE = '#b4b5b9', LITE = '#d8d9dc', WHITE = '#f1f2f4';
/* ---------- the solid parts ---------- */
const slab = (p, x, y, w, h, body) => { p(x, y, w, h, body); p(x, y, w, 2, '#ffffff'); p(x, y + 2, w, 4, '#f1f2f4'); each(0, w, 16, i => p(x + i, y + 2, Math.min(8, w - i), 4, '#3c3f47')); p(x, y + 6, w, 1, '#a9abb1') };
PAINT.hall = (p, x, y, w, h) => { slab(p, x, y, w, h, '#dedfe2'); p(x, y + 26, w, 2, '#c9cace'); each(0, w, 80, i => p(x + i, y + 28, 1, h - 28, '#cfd0d4')) };
PAINT.terrace = (p, x, y, w, h) => { p(x, y, w, h, '#dedfe2'); p(x, y, w, 5, '#b98a5c'); p(x, y, w, 1, '#e0b684'); each(0, w, 12, i => p(x + i, y + 1, 1, 4, '#94683f')); p(x, y + 5, w, 2, '#6d4a2c'); p(x, y + 7, w, 9, WHITE); p(x, y + 16, w, 1, LINE); each(0, w, 40, i => p(x + i, y + 17, 1, h, '#cfd0d4')); p(x + w - 4, y + 7, 4, h, '#c3c5ca'); p(x + w - 1, y + 7, 1, h, '#8f9299') };
PAINT.roofw = (p, x, y, w, h) => { p(x, y, w, h, WHITE); p(x, y, w, 1, '#ffffff'); p(x, y + h - 3, w, 3, '#c3c5ca'); p(x, y, 1, h, '#a9abb1'); p(x + w - 1, y, 1, h, '#a9abb1'); each(14, w - 10, 28, i => p(x + i, y + 6, 1, h - 11, '#dcdde0')) };
PAINT.plaster = (p, x, y, w, h) => { p(x, y, w, h, '#e3e4e7'); p(x, y, w, 5, '#ffffff'); p(x, y + 5, w, 2, '#b4b5b9'); each(10, h, 14, j => each(j/14 % 2 | 0 ? 0 : 10, w, 20, i => { p(x + i, y + j, 18, 1, '#cfd0d4') })); p(x + w - 2, y, 2, h, '#b4b5b9') };
PAINT.fount = (p, x, y, w, h) => { p(x, y, w, h, '#e6eef8'); each(0, h, 6, j => { p(x, y + j + 5, w, 1, '#bccbe0'); each(j/6 % 2 ? 6 : 0, w, 12, i => p(x + i, y + j, 1, Math.min(5, h - j), '#bccbe0')) }); p(x, y, w, 2, '#2f6fb8'); p(x, y, w, 1, '#7db4ec'); p(x, y, 1, h, '#93a8c6'); p(x + w - 1, y, 1, h, '#93a8c6') };
PAINT.gantry = (p, x, y, w) => { p(x, y, w, 4, '#3c3f47'); p(x, y, w, 1, '#8f949f'); each(2, w - 2, 4, i => p(x + i, y + 2, 2, 1, '#8f949f')); each(8, w - 4, 26, i => p(x + i, y + 4, 2, 5, '#3c3f47')) };
PAINT.boardtop = (p, x, y, w) => { p(x, y, w, 4, '#4a3226'); p(x, y, w, 1, '#8a6248') };
PAINT.tarmac = (p, x, y, w, h) => { p(x, y, w, h, '#a9adb6'); p(x, y, w, 2, '#e4e6ea'); p(x, y + 2, w, 2, '#c5c8cf'); p(x, y + 12, w, 3, '#f2c230'); each(0, w, 60, i => p(x + i, y + 4, 1, h, '#979ba5')); p(x, y + 30, w, 1, '#979ba5'); each(0, w/5, 1, () => p(x + rn()*(w - 4), y + 17 + rn()*60, 3, 1, '#9ca0aa')) };
PAINT.bags = (p, x, y, w, h) => { const b = (i, j, a, c, k, d) => { panel(p, x + i, y + j, a, c, k, d, '#ffffff66'); p(x + i + 3, y + j + 1, 2, c - 2, d); p(x + i + a - 5, y + j + 1, 2, c - 2, d) }; b(0, 0, w, 11, '#d0453a', '#8f2822'); b(0, 11, w, h - 11, '#3f8fd0', '#2a659c') };

/* ---------- what stands behind ---------- */
const sheet = (p, a, t, w, h) => { p(a, t, w, h, WALL); each(0, w, 26, i => { p(a + i, t, 2, h, LINE); p(a + i + 2, t, 1, h, LITE) }) };
const glass = (p, a, t, w, h) => { p(a, t, w, h, '#ffffff1c'); each(0, w, 34, i => p(a + i, t, 1, h, '#2f7fa0')) };
const cornice = (p, a, t, w) => { p(a, t, w, 26, WHITE); p(a, t, w, 2, '#ffffff'); each(0, 12, 6, j => { p(a, t + 12 + j, w, 1, '#d3d5d9'); each(j ? 7 : 0, w, 14, i => p(a + i, t + 12 + j, 1, 6, '#d3d5d9')) }); p(a, t + 25, w, 8, '#26282e'); each(0, w, 4, i => p(a + i, t + 25, 1, 8, '#4a4d56')) };
const times = (p, g, x, y, rows) => { p(x, y, 92, 8 + rows.length*9, O); p(x + 2, y + 2, 88, 4 + rows.length*9, '#1d2026'); rows.forEach(([a, b, k], i) => { words(g, a, x + 5, y + 11 + i*9, '#ffcf3f', 44, 8); words(g, b, x + 44, y + 11 + i*9, k || '#5fd87a', 44, 8) }) };
const hang = (p, x, y, H) => { for (let j = 0; j < H; j++) p(x + Math.round(j*.12), y + j, 2, 1, '#23252b') };
const lamp = (p, X, Y, x, h) => { p(X(x), Y(h + 2.6), 2, 52, '#4b5160'); p(X(x), Y(h + 2.6), 9, 2, '#4b5160'); p(X(x) + 6, Y(h + 2.6) + 2, 5, 3, '#fff6c8') };
function shop(p, g, x, y, w, name, k, wall, kind) { // a counter with somebody behind it
  p(x, y, w, 66, wall); p(x, y, w, 21, '#e8e8ea'); p(x, y, w, 1, '#fff'); p(x, y + 20, w, 1, '#a9abb1'); words(g, name, Math.round(x + (w - name.length*9.6)/2), y + 15, k, w - 6, 16); p(x, y + 21, w, 9, '#4f8a5c'); each(0, w, 12, i => p(x + i, y + 21, 6, 9, '#f1ede4')); p(x, y + 30, w, 2, '#00000033');
  bust(g, kind, x + 16, y + 33, 0); p(x + 40, y + 38, 13, 11, '#8f949f'); p(x + 42, y + 40, 9, 6, '#c8d0dc'); each(60, w - 10, 13, i => { p(x + i, y + 43, 9, 6, i % 2 ? '#e2a552' : '#d0705c'); p(x + i, y + 42, 9, 1, '#ffffff66') }); p(x, y + 49, w, 17, '#6a5644'); each(0, 17, 6, j => { p(x, y + 49 + j, w, 1, '#54422f'); each(j % 12 ? 6 : 0, w, 13, i => p(x + i, y + 49 + j, 1, 6, '#54422f')) }); p(x, y + 48, w, 2, '#c9b18c') }
(PAINT.scene ||= {}).airport = (p, g, X, Y, px) => {
  // the kerb, with a rail along the water
  px(0, 1, 9*T, 2, '#4b5160'); each(0, 9, 1.5, i => px(i + .3, 1, 2, 20, '#4b5160')); lamp(p, X, Y, 2, 0); lamp(p, X, Y, 6.4, 0); px(6.9, .5, 34, 3, '#a5703c'); px(6.9, .85, 34, 3, '#c48d54'); px(7.1, .4, 2, 8, '#4b5160'); px(8.3, .4, 2, 8, '#4b5160');
  // the hall
  const a = X(9), w = X(40) - a; glass(p, a, Y(15), w, 9.6*T); cornice(p, a, Y(5.5), w); sheet(p, a, Y(3.85), w, 3.85*T);
  px(9, 6.9, 78, 46, WHITE); px(9, 6.9, 78, 2, '#fff'); px(9, 4.7, 78, 3, '#b4b5b9'); px(9, 4.6, 16, 92, '#aeb1b8'); px(9, 4.6, 3, 92, '#d3d5d9'); each(0, 92, 8, j => { for (let i = 0; i < 16; i++) p(a + i, Y(4.6) + j + (i >> 1), 1, 2, '#9ca0a8') }); words(g, 'ARRIVALS', X(9.35), Y(5.6), '#5a5e68', 66, 8);
  // a stunt plane and a sign on wires
  for (const x of [12.4, 14.2]) hang(p, X(x), 0, Y(6.3)); { const x = X(11.6), y = Y(6.2); p(x + 4, y + 8, 56, 14, '#e2563c'); p(x + 4, y + 8, 56, 3, '#f58a6c'); p(x + 4, y + 19, 56, 3, '#a8382a'); p(x + 56, y + 6, 10, 18, '#4b5160'); p(x + 66, y - 4, 2, 38, '#c8ccd4'); p(x, y - 4, 9, 14, '#f2c230'); p(x + 22, y - 6, 30, 4, '#f2c230'); p(x + 18, y + 24, 36, 4, '#f2c230'); for (const i of [24, 47]) p(x + i, y - 2, 2, 26, '#4b5160'); p(x + 32, y + 3, 9, 6, '#8fd8ee'); p(x + 40, y + 28, 7, 7, O); p(x + 14, y + 13, 14, 3, '#fff') }
  for (const x of [22, 24.4]) hang(p, X(x), 0, Y(5.6)); { const x = X(21.6), y = Y(5.6); p(x, y, 62, 22, '#fff'); p(x, y + 21, 62, 1, '#b4b5b9'); words(g, 'UP UP', x + 5, y + 10, '#2f6fb8', 40, 8); words(g, '& AWAY', x + 5, y + 19, '#3f9a5a', 46, 8); for (let i = 0; i < 6; i++) p(x + 50 - i, y + 5 + i, 1 + i*2, 1, '#3f9a5a'); p(x + 49, y + 11, 3, 7, '#3f9a5a') }
  times(p, g, X(21.4), Y(3.5), [['ROME', 'ON TIME'], ['OSLO', 'BOARD'], ['LIMA', 'LATE', '#ff6a5a']]);
  // upstairs: gates, scanner, food court
  const b = X(32.6), v = X(60.7) - b; glass(p, b, Y(15), v, 5.6*T); p(b, Y(9.4), v, 24, WHITE); p(b, Y(9.4), v, 2, '#fff'); p(b, Y(9.4) + 23, v, 1, '#b4b5b9'); sheet(p, b, Y(8.2), v, 4*T);
  px(35, 5.7, 26, 30, '#23252b'); px(35.1, 5.6, 22, 13, '#4aa3dc'); px(35.15, 5.55, 9, 5, '#fff'); px(35.2, 4.85, 16, 5, '#4b5160');
  px(38.2, 7, 5, 56, '#8f949f'); px(38.2, 7, 2, 56, '#c3c7cf'); px(40.6, 7, 5, 56, '#8f949f'); px(40.6, 7, 2, 56, '#c3c7cf'); px(38.1, 7.1, 58, 12, '#5a5e68'); px(38.2, 7, 54, 1, '#8f949f'); px(39.3, 6.85, 5, 5, '#5fd87a'); px(40, 6.85, 5, 5, '#7a2a24'); px(37, 4.75, 26, 2, '#8f949f'); each(37, 38.2, .4, i => px(i, 4.7, 1, 9, '#b4b5b9'));
  { const x = X(42.4), y = Y(9), W = X(54.4) - x; p(x, y, W, 96, '#9c9ea5'); each(0, 96, 10, j => each(j/10 % 2 ? 0 : 8, W, 16, i => { const c = (i*7 + j*3) % 5; p(x + i, y + j, Math.min(15, W - i), 9, ['#c9ab7c', '#b8966a', '#d6bd92', '#bfa074', '#ccb084'][c]); p(x + i, y + j, Math.min(15, W - i), 1, '#e4d0aa') })); p(x, y - 3, W, 4, '#6d6f77'); shop(p, g, x + 12, y + 22, 100, 'NOODLES', '#c23b32', '#6d3b40', 'cook'); shop(p, g, x + W - 112, y + 22, 100, 'TOASTY', '#d0782a', '#54503c', 'lady'); p(x, y + 88, W, 8, '#8a7a64') }
  // roof terrace: a glass rail, plants, a telescope
  px(60.9, 8.1, 8*T, 18, '#ffffff38'); px(60.9, 8.15, 8*T, 2, '#5a5e68'); each(61, 69, 1.9, i => px(i, 8.1, 2, 18, '#5a5e68')); plant(p, X(62), Y(7.2)); plant(p, X(67.6), Y(7.2)); px(65, 8.4, 14, 6, '#4b5160'); px(65, 8.45, 4, 8, '#8f949f'); px(65.3, 8.1, 3, 18, '#6d7484');
  // the harbour, and the billboard on its two legs
  px(69, -1.7, 2*T, 260, '#2f9cc8'); px(69, -1.7, 2*T, 3, '#d8f6fc'); each(0, 40, 9, i => px(69 + i/T, -2.1 - i % 3*.3, 6, 1, '#8fd8ee'));
  for (const x of [72.6, 75]) { px(x, 5, 10, 100, '#aeb1b8'); px(x, 5, 2, 100, '#d3d5d9'); each(0, 100, 8, j => { for (let i = 0; i < 10; i++) p(X(x) + i, Y(5) + j + (i >> 1), 1, 2, '#9ca0a8') }) }
  { const x = X(71.7), y = Y(8), W = 92, H = 56; p(x, y, W, H, '#4a3226'); p(x + 3, y + 3, W - 6, H - 6, '#f0a03c'); each(0, 7, 1, i => p(x + 3, y + 3 + i*7, W - 6, 3, '#f5b050')); const u = x + 9, t = y + 13; p(u + 2, t, 30, 5, '#d88a3c'); p(u, t + 4, 34, 8, '#e2a050'); for (const i of [6, 14, 23]) p(u + i, t + 2, 3, 1, '#fff2c8'); p(u - 1, t + 12, 36, 3, '#5fae4a'); p(u, t + 15, 34, 6, '#7a4028'); p(u - 1, t + 21, 36, 2, '#f2d23e'); p(u, t + 23, 34, 8, '#d88a3c'); for (const i of [9, 20]) { p(u + i, t + 5, 6, 7, '#fff'); p(u + i + 3, t + 8, 2, 3, O) } p(u + 12, t + 17, 11, 4, '#3a1a12'); words(g, 'BIG', x + 50, y + 24, '#fff', 34, 16); words(g, 'BUN', x + 50, y + 41, '#c23b32', 34, 16) }
  // the baggage shed: open sides, posts, a belt along the back
  px(81.3, 3.2, 8*T, 64, '#ffffff30'); for (const x of [81.4, 85, 88.9]) { px(x, 3.3, 8, 66, '#c3c5ca'); px(x, 3.3, 2, 66, '#f1f2f4'); px(x + .3, 3.3, 2, 66, '#9ca0a8') } px(82.2, 1, 2.4*T, 6, '#3c3f47'); px(82.2, 1, 2.4*T, 1, '#8f949f'); for (const x of [82.4, 84.2]) px(x, .7, 3, 14, '#6d7484'); px(86, 1.8, 40, 20, '#23252b'); px(86.1, 1.7, 36, 16, '#2f6fb8'); words(g, 'BAGS', X(86.2), Y(1.05), '#fff', 34, 8);
  px(91, 3, 2, 60, '#6d7484'); each(0, 5, 1, i => px(91.1 + i*.25, 2.95 - i*.02, 5, 9 - i, i % 2 ? '#fff' : '#e8703a'));
};
/* The ship's name goes on after its side is painted. */
/* Escalators: glass sides with a black hand rail, in front of the wall and behind the racers. */
const last = PAINT.finish; PAINT.finish = (m, p, g, X, Y, px) => { last?.(m, p, g, X, Y, px); if (m.theme === 'dock') words(g, 'NORTHERN GULL', X(23), Y(.95), '#e8f0f8', 150, 16); for (const [x, h, x2, h2, v, kind] of m.ramps || []) { const a = X(x), n = X(x2) - a, y = i => Math.round(Y(h) - (Y(h) - Y(h2))*Math.max(0, Math.min(1, i/n)));
  const lo = Math.max(Y(h), Y(h2));
  if (kind === 'gang') { for (let i = 0; i < n; i++) { const t = y(i); p(a + i, t, 1, lo - t, '#33425a'); p(a + i, t, 1, 4, i % 9 ? '#c48d54' : '#8a5e36'); p(a + i, t, 1, 1, '#eac08a'); p(a + i, t + 4, 1, 2, O); if ((i + t) % 12 < 2 && t + 8 < lo) p(a + i, t + 8, 1, lo - t - 8, '#4c6080'); p(a + i, t - 15, 1, 2, '#e6eef6'); if (i % 24 < 2) p(a + i, t - 14, 1, 14, '#b4c2d4') } continue }
  if (!v) { for (let i = 0; i < n; i++) { const t = y(i), H = lo - t + 10; if (t < lo) g.drawImage(g.canvas, a + i, lo, 1, H, a + i, t, 1, H) } continue } // a plain slope is the ground itself, pushed up
  for (let i = 0; i < n; i++) { p(a + i, y(i), 1, Y(h) - y(i) + 7, { street: '#d9b890', moon: '#d3d8ec' }[m.theme] || '#dedfe2'); p(a + i, y(i), 1, 5, '#c3c5ca') }
  for (let i = -12; i < n + 16; i++) { const t = y(i) - 17; p(a + i, t, 1, 17, '#cfe8ee9c'); p(a + i, t, 1, 3, '#23252b'); p(a + i, t + 3, 1, 1, '#ffffff'); if (i % 26 === 0) p(a + i, t + 4, 1, 13, '#8fb4be') } for (const [i, d] of [[-13, 0], [n + 15, 0]]) { p(a + i, y(i) - 15, 2, 15, '#23252b') } } };
})();
