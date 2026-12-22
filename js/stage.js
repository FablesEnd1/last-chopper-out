/* Scenery for the stretches in acts.js: buildings with a proper inside. x counts from the start of the stretch, h is metres up. */
{
const { T, PAINT, words, bust, plant, O } = Art, step = (a, b, s, f) => { for (let i = a; i < b; i += s) f(i) };
/* What each place is built of: [pattern, face, joint, light edge, cap, cap edge, wall inside, line inside, lamp] */
const STUFF = {
  street: ['brick', '#b8504c', '#8d3a3a', '#cd6a60', '#eceae4', '#a3a09a', '#4a3a42', '#5c4852', '#ffcf8a'], roofs: ['brick', '#9c9fa8', '#7b7e88', '#b3b6be', '#eceae4', '#a3a09a', '#48605c', '#587570', '#ffe0a8'],
  train: ['plank', '#8a3a32', '#5f241c', '#b05a4a', '#d8b48a', '#8a6244', '#3a2a24', '#4a3630', '#ffcf8a'], dock: ['sheet', '#4f6a80', '#38505f', '#6f8ca2', '#a9b8c4', '#5d6c7a', '#2c3a48', '#384858', '#ffd890'],
  airport: ['panel', '#5563a4', '#38437c', '#7f8cc8', '#c3ccea', '#7f8cc8', '#262f5c', '#323d72', '#dfe9ff'], snow: ['plank', '#8a5a38', '#5d3a22', '#a87850', '#f4f9ff', '#c4d6ee', '#4a3224', '#5d4030', '#ffc880'],
  moon: ['panel', '#c9cfe6', '#8f95b8', '#eef1fb', '#f2b84a', '#a87f2c', '#3c4060', '#4c5178', '#9fe8ff'], fair: ['stripe', '#c23b5a', '#8a2440', '#f0dcd0', '#f2c230', '#a8801c', '#3a2450', '#4c3266', '#ffb0d8'],
  desert: ['rock', '#c06a38', '#8f4a24', '#dc8c52', '#e8a868', '#a8602f', '#3f281c', '#523626', '#ffc46a'], jungle: ['stone', '#74836c', '#4f5e4c', '#93a288', '#6fae54', '#47803c', '#2c382e', '#3b493c', '#ffb45a'],
  castle: ['stone', '#8a869c', '#625e76', '#a8a4b8', '#b8b4c6', '#77738a', '#37334a', '#48435e', '#ffc070'], lava: ['panel', '#54505f', '#35323f', '#777283', '#f2c230', '#2a2832', '#2a2430', '#3a3242', '#ff9a5a'],
  cove: ['plank', '#7d4f2c', '#54331a', '#a5703c', '#d09a5c', '#6d4424', '#3a2516', '#4d3320', '#ffc46a'], manor: ['stone', '#54465f', '#382d42', '#6f5e7c', '#7a6888', '#2c2338', '#33263f', '#443452', '#ffb070']
};
function skin(p, x, y, w, h, [kind, a, d, l]) { // the wall itself
  p(x, y, w, h, a);
  if (kind === 'brick') step(0, h, 5, j => { p(x, y + j + 4, w, 1, d); step(j/5 % 2 ? 5 : 0, w, 10, i => { p(x + i, y + j, 1, Math.min(5, h - j), d); if ((i*7 + j*3) % 11 < 2) p(x + i + 1, y + j, Math.min(9, w - i - 1), Math.min(4, h - j), l) }) });
  else if (kind === 'stone') step(0, h, 9, j => { p(x, y + j + 8, w, 1, d); step(j/9 % 2 ? 9 : 0, w, 18, i => { p(x + i, y + j, 1, Math.min(9, h - j), d); p(x + i + 1, y + j, Math.min(17, w - i - 1), 1, l); if ((i*5 + j) % 7 === 1) p(x + i + 6, y + j + 4, 4, 1, d) }) });
  else if (kind === 'plank') step(0, h, 6, j => { p(x, y + j, w, 1, l); p(x, y + j + 5, w, 1, d); step((j*7) % 38, w, 38, i => p(x + i, y + j, 1, Math.min(6, h - j), d)) });
  else if (kind === 'sheet') step(0, w, 6, i => { p(x + i, y, 2, h, d); p(x + i + 2, y, 1, h, l) });
  else if (kind === 'panel') { step(0, w, 24, i => { p(x + i, y, 1, h, d); p(x + i + 1, y, 1, h, l); step(4, h - 3, 9, j => p(x + i + 3, y + j + 4, 1, 1, d)) }); step(16, h, 16, j => p(x, y + j, w, 1, d)) }
  else if (kind === 'stripe') step(0, w, 20, i => { p(x + i, y, Math.min(10, w - i), h, l); p(x + i, y, 1, h, d) });
  else { step(0, h, 7, j => step((j*11) % 17, w - 4, 21, i => { p(x + i, y + j, Math.min(12, w - i), 2, d); p(x + i, y + j + 2, Math.min(9, w - i), 1, l) })) }
}
PAINT.mass = (p, x, y, w, h, th) => { // a solid piece of building: what you see is what you bump into
  const s = STUFF[th] || STUFF.street; skin(p, x, y, w, h, s); p(x, y, 1, h, O); p(x + w - 1, y, 1, h, O); p(x, y + h - 2, w, 2, O); p(x, y, w, 5, s[4]); p(x, y, w, 1, '#ffffff88'); p(x, y + 5, w, 2, s[5]);
  if (th === 'castle') step(6, w - 8, 16, i => p(x + i, y + 7, 8, 3, s[2])); if (th === 'jungle') step(3, w - 6, 11, i => p(x + i, y + 5, 4, 2 + i*7 % 6, s[4])); if (th === 'snow') step(2, w - 6, 9, i => p(x + i, y + 5, 5, 2 + i*5 % 5, s[4]));
  if (h > 44 && w > 50 && !['desert', 'jungle', 'train', 'cove'].includes(th)) step(14, w - 24, 34, i => { p(x + i - 1, y + 15, 18, 22, O); p(x + i, y + 16, 16, 20, (i/34 | 0) % 2 ? '#ffe3a0' : '#3f5a78'); p(x + i, y + 25, 16, 1, O); p(x + i + 7, y + 16, 2, 20, O); p(x + i - 2, y + 37, 20, 3, s[5]) }) };
PAINT.loft = (p, x, y, w, h, th) => { const s = STUFF[th] || STUFF.street, k = s[0] === 'panel' || s[0] === 'sheet'; p(x, y, w, 4, k ? '#a9b1bf' : '#a5703c'); p(x, y, w, 1, k ? '#e2e7ee' : '#dba868'); p(x, y + 3, w, 1, O); step(4, w - 6, 13, i => p(x + i, y + 1, 1, 2, '#00000044')); for (const [i, d] of [[3, 1], [w - 5, -1]]) for (let j = 0; j < 9; j++) p(x + i + (d > 0 ? j : -j), y + 12 - j, 2, 2, k ? '#5d6c7a' : '#5d3c22') };
/* things that stand against the back wall of a room; X, Y is the middle of the spot on the floor, H the height of the room in dots */
const PROP = {
  shelf: (p, g, x, y, H) => { for (const j of [26, 42]) { p(x - 20, y - j, 40, 3, '#8a5e42'); step(0, 38, 5, i => p(x - 19 + i, y - j - 5 - i*3 % 5, 4, 5 + i*3 % 5, ['#7fb0a0', '#c8923c', '#a85a50', '#c8bca0'][i % 4])) } },
  cook: (p, g, x, y) => bust(g, 'cook', x - 7, y - 40, 1), plant: (p, g, x, y) => { plant(p, x - 16, y); plant(p, x + 6, y); step(0, 4, 1, i => p(x - 12 + i*7, y - 22 - i % 2*4, 4, 14, i % 2 ? '#5f9a58' : '#4f8748')) },
  lamp: () => {}, window: (p, g, x, y, H, s, th) => { const k = { roofs: '#f0b890', dock: '#54708a', airport: '#1a2148', snow: '#bfe0ff', moon: '#14162a', castle: '#5a6a9a', manor: '#3a3a70' }[th] || '#8fcbe0', t = y - Math.min(H - 8, 48); p(x - 17, t, 34, 30, O); p(x - 15, t + 2, 30, 26, k); p(x - 15, t + 2, 30, 3, '#ffffff22'); p(x - 1, t + 2, 2, 26, O); p(x - 15, t + 14, 30, 1, O); p(x - 19, t + 30, 38, 3, s[5]); if (th === 'moon') for (const [i, j] of [[4, 6], [11, 18], [21, 9], [26, 21]]) p(x - 15 + i, t + 2 + j, 1, 1, '#fff') },
  crates: (p, g, x, y) => { for (const [i, j, k] of [[-20, 18, '#5d5040'], [-1, 18, '#665846'], [-11, 36, '#5d5040']]) { p(x + i, y - j, 18, 18, '#33291f'); p(x + i + 1, y - j + 1, 16, 16, k); p(x + i + 1, y - j + 8, 16, 2, '#4a3f32') } },
  screen: (p, g, x, y, H, s) => { p(x - 21, y - 46, 42, 24, O); p(x - 20, y - 45, 40, 22, '#1a2a3a'); step(0, 4, 1, i => { p(x - 17, y - 42 + i*5, 12 + i*7 % 9, 2, i % 2 ? '#ffcf4a' : '#5fd8c0'); p(x + 8, y - 42 + i*5, 8, 2, '#8fb8e0') }); p(x - 1, y - 22, 3, 22, '#00000055') },
  fire: (p, g, x, y) => { p(x - 2, y - 30, 4, 12, '#6d4a2c'); p(x - 4, y - 32, 8, 3, '#2b2d36'); p(x - 3, y - 39, 6, 7, '#ff8a3a'); p(x - 2, y - 42, 4, 8, '#ffd23e'); p(x - 1, y - 36, 2, 3, '#fff6c8') },
  mirror: (p, g, x, y, H) => { const t = Math.min(H - 6, 58); p(x - 12, y - t, 24, t - 8, '#c8923c'); step(0, t - 12, 1, j => { const o = Math.round(Math.sin(j*.16)*3); p(x - 9 + o, y - t + 2 + j, 18, 1, j % 9 < 2 ? '#d8ecf6' : '#9ab8d0') }) },
  beam: (p, g, x, y, H) => { p(x - 20, y - H, 6, H, '#6d4a2c'); p(x + 14, y - H, 6, H, '#6d4a2c'); p(x - 24, y - H, 48, 6, '#8a5e36'); p(x - 24, y - H, 48, 1, '#b8844c'); p(x - 20, y - H, 1, H, '#9a6c40') },
  carving: (p, g, x, y) => { p(x - 14, y - 44, 28, 34, '#1f2a22'); p(x - 12, y - 42, 24, 30, '#5a6a56'); p(x - 8, y - 36, 5, 5, '#ffcf4a'); p(x + 3, y - 36, 5, 5, '#ffcf4a'); p(x - 7, y - 24, 14, 6, '#1f2a22'); for (const i of [-5, 0, 5]) p(x + i - 1, y - 24, 3, 3, '#8a9a80') },
  banner: (p, g, x, y, H) => { const t = Math.min(H - 10, 74); p(x - 10, y - t, 20, 40, '#a83244'); p(x - 10, y - t, 20, 3, '#e2b32c'); p(x - 10, y - t + 40, 6, 5, '#a83244'); p(x + 4, y - t + 40, 6, 5, '#a83244'); p(x - 4, y - t + 12, 8, 12, '#f2c230') },
  tank: (p, g, x, y) => { p(x - 11, y - 46, 22, 46, O); p(x - 9, y - 42, 18, 36, '#3f9a5a'); p(x - 9, y - 42, 4, 36, '#8fe0a0'); for (const [i, j] of [[1, 14], [5, 24], [-2, 30]]) p(x + i, y - j, 3, 3, '#c8ffd0'); p(x - 12, y - 48, 24, 5, '#777283'); p(x - 12, y - 6, 24, 6, '#777283') },
  port: (p, g, x, y) => { for (let j = -9; j < 10; j++) for (let i = -9; i < 10; i++) { const d = Math.hypot(i, j); if (d < 9.5) p(x + i, y - 34 + j, 1, 1, d > 6.6 ? '#c8923c' : j > 2 ? '#3f8fb8' : '#a9e4f5') } },
  books: (p, g, x, y, H) => { const t = Math.floor((H - 6)/18)*18, B = ['#7a3444', '#3a5470', '#446044', '#7a5e36', '#523c66']; p(x - 28, y - t, 56, t, '#2a1e1c'); step(0, t, 18, j => { p(x - 28, y - j - 3, 56, 3, '#5d4434'); for (let i = 0, n = 0; i < 48; n++) { const w = 3 + (n*5 + j) % 3, h = 9 + (n*7 + j) % 5; p(x - 26 + i, y - j - 3 - h, w, h, B[(n*3 + j/18) % 5]); i += w + 1 } }) }
};
function room(p, g, X, Y, th, [x0, x1, h0, h1, sign, props]) {
  const s = STUFF[th], a = X(x0), w = X(x1) - a, t = Y(h1), b = Y(h0), H = b - t; p(a, t, w, H, s[6]);
  if (s[0] === 'brick' || s[0] === 'stone') step(0, H, 9, j => { p(a, t + j, w, 1, s[7]); step(j/9 % 2 ? 9 : 0, w, 18, i => p(a + i, t + j, 1, Math.min(9, H - j), s[7])) }); else if (s[0] === 'plank') step(0, H, 8, j => p(a, t + j, w, 1, s[7])); else step(0, w, 14, i => p(a + i, t, 2, H, s[7]));
  p(a, t, w, 7, '#00000044'); p(a, b - 12, w, 12, '#00000022'); p(a, b - 13, w, 1, s[7]); for (const x of [a, a + w - 6]) { p(x, t, 6, H, '#00000055'); p(x, t, 2, H, s[2]) }
  props.forEach((k, i) => { const x = Math.round(a + w*(i + .5)/props.length); if (k === 'lamp') { p(x, t, 1, 9, O); p(x - 5, t + 9, 11, 3, '#2b2d36'); p(x - 3, t + 12, 7, 2, '#fff2b8') } else PROP[k](p, g, x, b, H, s, th) });
}
const STAGE = {
  jungle(p, g, X, Y, px) { // the forest closes over the temple
    for (const [x, w] of [[3.4, 26], [19.2, 30], [25.4, 26]]) { px(x, 9, w, 180, '#4a3626'); px(x, 9, 4, 180, '#6b4e36'); px(x + w/T - .25, 9, 5, 180, '#33251a') }
    for (const [x, w, d] of [[-3, 130, 0], [2.4, 150, 8], [8.6, 120, 0], [13.6, 140, 6], [19, 150, 10], [24.6, 130, 0]]) { step(0, 9, 1, i => { const k = Math.min(w, w*(.62 + Math.sin(i/8*Math.PI)*.38)); p(X(x) + (w - k)/2, i*5 + d - 8, k, 6, i < 5 ? '#4f9e4a' : '#3f8a46') }); step(0, 16, 1, i => p(X(x) + 10 + i*37 % (w - 24), 2 + d + i*11 % 26, 5, 2, '#6fbe5e')) }
    for (const [x, n] of [[1.4, 70], [5.6, 54], [17.8, 60], [23.6, 76]]) for (let j = 34; j < 34 + n; j++) { p(X(x) + Math.sin(j*.12)*3, j, 2, 1, '#3f8a44'); if (j % 9 === 4) p(X(x) + Math.sin(j*.12)*3 - 2, j, 6, 2, '#5fae54') } },
  cove(p, g, X, Y, px) { // masts, sails and a bowsprit
    for (const [x, top, k] of [[8.6, 8.9, '#f0e4c8'], [12.4, 8.9, '#d8c8a4']]) { px(x, top, 7, (top - 4.4)*T, '#6d4628'); px(x, top, 2, (top - 4.4)*T, '#a5703c'); px(x - 1.5, 8.5, 67, 4, '#7d5230'); for (let j = 0; j < 38; j++) { const q = Math.round(Math.sin(j/38*Math.PI)*4); px(x - 1.4 - q/T*.5, 8.3 - j/T, 62 + q, 1, j % 13 < 1 ? '#b8a888' : k) } }
    for (let i = 0; i < 46; i++) p(X(5.8) - i, Y(4.2) - i*.42, 3, 5, i % 9 < 1 ? '#54331a' : '#7d4f2c'); for (let i = 0; i < 50; i++) p(X(18.8) + i/4, Y(3) + i, 5, 1, '#54331a') },
  train(p, g, X, Y, px) { // the cattle wagon: slatted sides you can see through, and its passengers
    const a = X(8), w = 8.4*T; p(a, Y(3.4), w, 68, '#6d4a34'); p(a, Y(3.4), w, 68, '#00000022'); step(0, 6, 1, i => { p(a, Y(3.05) + i*11, w, 6, '#8a6244'); p(a, Y(3.05) + i*11, w, 1, '#a87c58') });
    step(0, w, 28, i => { p(a + i, Y(3.4), 4, 68, '#54382a'); p(a + i, Y(3.4), 1, 68, '#8a6244') }); p(a + w - 4, Y(3.4), 4, 68, '#54382a');
    for (const x of [9, 11.8, 15]) { const u = X(x), v = Y(2.3); p(u - 7, v - 2, 22, 17, '#33241c'); p(u, v, 13, 12, '#f2ece0'); p(u, v, 5, 5, '#3a3038'); p(u + 9, v + 1, 4, 4, '#3a3038'); p(u - 3, v + 1, 3, 3, '#d8c8b8'); p(u + 13, v + 1, 3, 3, '#d8c8b8'); p(u + 1, v + 9, 11, 6, '#e8a8a0'); p(u + 3, v + 11, 2, 2, '#9a5a58'); p(u + 8, v + 11, 2, 2, '#9a5a58'); p(u + 2, v + 5, 2, 2, O); p(u + 9, v + 5, 2, 2, O) }
    step(0, 9, 1, i => { p(a + 5 + i*18, Y(0) - 2 - i % 3, 9, 2 + i % 3, '#d8b45a') }); words(g, 'MOO LINE', X(10.7), Y(2.72), '#f0d9b0', 60, 8);
    for (const x of [.1, 6.3, 17.6, 23.6]) px(x, .95, 2, 19, '#8b93a3') }
};
PAINT.stage = (m, p, g, X, Y, px) => { STAGE[m.theme]?.(p, g, X, Y, px); for (const r of ACTS[m.name].rooms || []) room(p, g, X, Y, m.theme, r) };
const finish = PAINT.finish; PAINT.finish = (m, p, g, X, Y, px) => { finish?.(m, p, g, X, Y, px); if (m.theme === 'train') words(g, 'MAIL', X(20.3), Y(.9), '#f0d9b0', 40, 16); for (const [x0, x1, h0, h1, sign] of ACTS[m.name].rooms || []) if (sign) { const w = sign.length*7 + 14, x = Math.round((X(x0) + X(x1) - w)/2), y = Y(h1) - 20; p(x - 1, y - 1, w + 2, 16, O); p(x, y, w, 14, '#f0e2c0'); p(x, y, w, 1, '#fff'); words(g, sign, x + 7, y + 10, O, w - 12, 8) } };
/* Lights: one under the ceiling every few metres of a room. [x, height, reach, colour, cone?] */
for (const m of MAPS) if (m.cut !== undefined) { const all = []; for (const [x0, x1, , h1, , props] of ACTS[m.name].rooms || []) props.forEach((k, i) => { const x = x0 + (x1 - x0)*(i + .5)/props.length; if (['lamp', 'fire', 'screen', 'tank'].includes(k)) all.push([x + m.cut, k === 'lamp' ? h1 - .6 : h1 - 1.3, k === 'lamp' ? 4.4 : 3, STUFF[m.theme][8]]) }); if (!all.length) for (const [x0, x1, , h1] of ACTS[m.name].rooms || []) all.push([(x0 + x1)/2 + m.cut, h1 - .6, 4.4, STUFF[m.theme][8]]); slidAll(m, 'lamps', Light.LAMPS[m.theme]).push(...all) }
}
