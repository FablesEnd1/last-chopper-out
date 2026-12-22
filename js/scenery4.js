/* Extra dressing for the finish areas, painted behind everything the other scenery files draw. */
(() => {
const { BACK, words, T } = Art, each = (from, to, step, f) => { for (let i = from; i < to; i += step) f(i) };
const add = (name, f) => { const old = BACK[name]; BACK[name] = (p, g, X, Y, px) => { f(p, g, X, Y, px); old(p, g, X, Y, px) } };
const oval = (p, cx, cy, rx, ry, k) => { for (let j = -ry; j < ry; j++) { const w = Math.sqrt(1 - ((j + .5)/ry)**2)*rx; p(Math.round(cx - w), Math.round(cy + j), Math.round(w*2), 1, k) } };
const line = (p, x1, y1, x2, y2, k, w = 2) => { const n = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))); for (let i = 0; i <= n; i++) p(x1 + (x2 - x1)*i/n, y1 + (y2 - y1)*i/n, w, w, k) };

add('moon', (p, g, X, Y, px) => {
  // a radio dish by the second crater, and an old lander with its ladder down
  const dx = X(54.2), dy = Y(3.2); line(p, dx - 14, Y(0), dx, dy, '#6d748f', 3); line(p, dx + 14, Y(0), dx, dy, '#6d748f', 3); p(dx - 9, Y(1.2), 19, 2, '#6d748f');
  for (let j = 0; j < 30; j++) { const w = Math.sqrt(1 - ((j - 15)/15)**2)*9; p(dx - 4 + j*.35 - w/2, dy - 24 + j, w + 6, 1, j < 9 ? '#eef2fa' : '#c2c8de') } line(p, dx + 2, dy - 9, dx + 20, dy - 18, '#8b93b0'); p(dx + 19, dy - 20, 4, 4, '#ff5a4d');
  const lx = X(71.2), ly = Y(.4); for (const [a, b] of [[-26, -13], [26, 13]]) { line(p, lx + a, ly - 2, lx + b, ly - 24, '#8b93b0', 3); p(lx + a - 5, ly - 3, 12, 3, '#6d748f') } p(lx - 19, ly - 32, 38, 18, '#a87a2c'); p(lx - 19, ly - 32, 38, 3, '#f2cc6a'); each(-19, 19, 8, i => p(lx + i, ly - 29, 1, 14, '#7d5a20')); p(lx - 7, ly - 14, 14, 6, '#4a4e66');
  p(lx - 15, ly - 54, 30, 22, '#c2c8de'); p(lx - 15, ly - 54, 30, 3, '#eef2fa'); p(lx - 10, ly - 49, 8, 8, '#2c3452'); p(lx + 3, ly - 49, 8, 8, '#2c3452'); p(lx - 9, ly - 48, 3, 2, '#7fd0f0'); p(lx + 4, ly - 48, 3, 2, '#7fd0f0'); p(lx, ly - 66, 2, 12, '#8b93b0'); each(0, 5, 1, i => p(lx - 25 + i*2, ly - 4 - i*5, 9, 1, '#dfe6fa'));
  // a glass garden past the rocket
  const gx = X(90), gy = Y(.4); oval(p, gx, gy, 62, 46, '#5f7fa8'); oval(p, gx, gy, 59, 43, '#2c4a6c'); each(-50, 50, 13, i => { p(gx + i, gy - 13, 2, 13, '#4c8a50'); oval(p, gx + i + 1, gy - 16, 6, 6, '#6fbf5a') }); each(-1, 2, 1, i => p(gx + i*28, gy - 44 + Math.abs(i)*7, 2, 44, '#8fb4d8')); p(gx - 62, gy - 4, 124, 4, '#aab2cc');
});
add('castle', (p, g, X, Y, px) => {
  // the tilting yard: a low wall, striped tents, an archery target and a cannon
  const w0 = X(58), w = 24*T, y = Y(1.5); p(w0, y, w, 30, '#8a889f'); each(0, 30, 10, j => each(j % 20 ? 0 : -9, w, 18, i => { p(w0 + Math.max(0, i), y + j, 17, 9, '#9c9ab0'); p(w0 + Math.max(0, i), y + j, 17, 1, '#b4b2c6') })); each(0, w, 16, i => { p(w0 + i, y - 7, 10, 7, '#9c9ab0'); p(w0 + i, y - 7, 10, 2, '#c4c2d2') });
  for (const [x, a, b] of [[63.6, '#c23b4a', '#f0e4d0'], [70.2, '#4a5ac0', '#f0e4d0']]) { const c = X(x), t = Y(4); for (let j = 0; j < 34; j++) each(-j - 2, j + 2, 1, i => p(c + i, t + j, 1, 1, Math.floor((i/(j + 2) + 1)*3.5) % 2 ? a : b)); p(c - 36, t + 34, 72, 46, b); each(-36, 36, 18, i => p(c + i, t + 34, 9, 46, a)); each(-36, 36, 9, i => p(c + i, t + 34, 9, 5 + (i/9 & 1)*2, i/9 & 1 ? a : b)); p(c - 7, t + 46, 14, 34, '#3a2c3c'); p(c, t - 14, 2, 15, '#6d4224'); p(c + 2, t - 14, 12, 7, a); p(c + 26, t + 34, 10, 46, '#00000022') }
  const tx = X(66.9), ty = Y(1.1); line(p, tx - 9, Y(0), tx, ty - 10, '#6d4224'); line(p, tx + 9, Y(0), tx, ty - 10, '#6d4224'); [[14, '#f0e4d0'], [11, '#4a5ac0'], [8, '#c23b4a'], [4, '#ffcf3f']].forEach(([r, k]) => oval(p, tx, ty, r, r, k)); p(tx + 3, ty - 4, 14, 2, '#8a5630'); p(tx + 14, ty - 6, 4, 6, '#fff');
  const cx = X(60.2), cy = Y(.55); p(cx - 12, cy - 7, 34, 11, '#33323e'); p(cx - 12, cy - 7, 34, 2, '#6a687c'); p(cx + 19, cy - 9, 5, 15, '#23222e'); oval(p, cx, cy + 5, 7, 7, '#6d4224'); oval(p, cx, cy + 5, 3, 3, '#a5703c'); for (const [a, b] of [[34, 3], [42, 3], [38, 9]]) oval(p, cx + a, Y(0) - b - 1, 4, 4, '#33323e');
});
add('lava', (p, g, X, Y, px) => {
  // tanks, pipes and a drilling tower behind the bay
  for (const [x, w, h] of [[59.8, 40, 3], [62.2, 34, 2.4]]) { px(x, h, w, h*T, '#4a4a60'); px(x, h, 5, h*T, '#6d6b86'); px(x + w/T - .35, h, 7, h*T, '#33323f'); px(x - .1, h, w + 4, 3, '#8a88a4'); px(x - .1, h*.5, w + 4, 2, '#6d6b86'); px(x + .35, h - .6, 14, 12, '#f2c230'); words(g, '!', X(x + .55), Y(h - 1.12), '#26262d', 8, 11); px(x + w/T/2, h + .4, 3, 8, '#8a88a4') }
  px(59.8, 1, 4.2*T, 5, '#7a4a42'); px(59.8, 1, 4.2*T, 1, '#b8705c');
  const a = X(69), b = X(72.6), t = Y(7.4), y0 = Y(0), m = (a + b)/2; line(p, a, y0, m - 7, t, '#565470', 4); line(p, b, y0, m + 5, t, '#565470', 4); for (let j = 0; j < 6; j++) { const q = j/6, r = (j + 1)/6, L = k => a + (m - 7 - a)*k, Rr = k => b + (m + 5 - b)*k, yy = k => y0 + (t - y0)*k; line(p, L(q), yy(q), Rr(r), yy(r), '#45435a'); line(p, Rr(q), yy(q), L(r), yy(r), '#45435a'); p(L(r), yy(r), Rr(r) - L(r) + 3, 2, '#6d6b86') } p(m - 14, t - 8, 28, 9, '#6d6b86'); p(m - 14, t - 8, 28, 2, '#a09ec0'); p(m - 2, t, 4, 118, '#8a88a4'); each(0, 118, 9, i => p(m - 4, t + i, 8, 3, '#b0aec8')); p(m - 5, y0 - 30, 10, 14, '#f2c230');
  px(75, 1.2, 60, 24, '#33323f'); px(75, 1.2, 60, 3, '#f2c230'); each(0, 60, 12, i => px(75 + i/T, 1.2, 6, 3, '#26262d'));
});
add('jungle', (p, g, X, Y, px) => {
  // the elephant stable: bamboo fence, thatched roof, a trough
  each(0, 11*T, 9, i => { const x = X(66.5) + i, h = 26 + (i*7 % 5); p(x, Y(0) - h, 6, h, '#a8a050'); p(x, Y(0) - h, 2, h, '#d2ca78'); p(x, Y(0) - h + 9, 6, 1, '#6f6a30'); p(x, Y(0) - h + 19, 6, 1, '#6f6a30') }); px(66.5, .95, 11*T, 3, '#7d5a34');
  for (const x of [61.2, 66.2]) { px(x, 3.4, 6, 68, '#7d5a34'); px(x, 3.4, 2, 68, '#a8804c') } px(61.4, 3, 5*T, 60, '#3a4a34'); for (let j = 0; j < 26; j++) px(63.9 - (j*2.2 + 14)/T, 4.7 - j/T, j*4.4 + 28, 1, j % 5 < 1 ? '#8f7030' : '#c8a04c'); each(0, 7*T - 16, 5, i => px(60.7 + i/T, 3.4, 3, 4 + i % 3, '#c8a04c'));
  px(62.4, .6, 44, 12, '#7d5a34'); px(62.4, .6, 44, 2, '#a8804c'); px(62.5, .75, 40, 4, '#8fc858'); oval(p, X(65.6), Y(0), 14, 12, '#d8b050'); oval(p, X(65.6), Y(0) - 2, 11, 9, '#ecc868');
});
add('dock', (p, g, X, Y, px) => {
  // a lighthouse on its rock, out past the last pier
  const x = X(71), b = Y(-1); oval(p, x, b + 14, 66, 34, '#33414e'); oval(p, x - 8, b + 12, 48, 28, '#465768'); for (let j = 0; j < 96; j++) { const w = 17 + j*.11; p(x - w/2, b - 112 + j, w, 1, j % 38 < 19 ? '#c8d2dc' : '#b04a44'); p(x + w/2 - 5, b - 112 + j, 5, 1, '#00000030') } p(x - 13, b - 116, 26, 4, '#2b3340'); p(x - 8, b - 130, 16, 14, '#ffe3a0'); p(x - 1, b - 130, 2, 14, '#2b3340'); p(x - 10, b - 134, 20, 4, '#b04a44'); p(x - 5, b - 138, 10, 4, '#b04a44'); p(x - 3, b - 60, 6, 8, '#2b3340'); p(x - 4, b - 28, 8, 13, '#2b3340');
});
Art.LIFE.dock.lamp.push([71, 6.2, '#fff2b8']); Art.LIFE.lava.lamp.push([70.8, 7.9, '#ff5a4d']); Art.LIFE.moon.lamp.push([55.2, 4.15, '#ff5a4d'], [71.25, 3.75, '#ff5a4d']); Art.LIFE.moon.steam.length = 1;
})();
