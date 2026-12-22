/* Mood and light. Each map has an ambient colour; lamps, flames and muzzle flashes are added on top, and the sum is multiplied over the scene. */
const Light = (() => {
const MOOD = {
  street:  { amb: '#fff', rays: '#fff2c0', haze: '#d8f2fa', disc: ['#fff9d8', .8, .2, 13] },
  roofs:   { amb: '#e6c0c8', rays: '#ffb070', haze: '#ffc48a', disc: ['#fff0b8', .64, .47, 26], low: '#5d3a48' },
  train:   { amb: '#fff', rays: '#fff2c0', haze: '#e4f6f4', disc: ['#fff9d8', .2, .2, 12] },
  dock:    { amb: '#99a8cc', haze: '#7f90ae', rain: 1, low: '#2b3a58' },
  airport: { amb: '#a3abd8', haze: '#5a568e', stars: 1, disc: ['#f4f0d8', .82, .2, 12], low: '#22264e' },
  snow:    { amb: '#9fb0e6', haze: '#8aa4d8', stars: 1, aurora: 1, snow: 1, low: '#3a4a7a' },
  fair:    { amb: '#cdaed6', haze: '#f0909c', stars: .5, low: '#4a2a56' },
  desert:  { amb: '#fff', rays: '#fff0b0', haze: '#ffdca0', disc: ['#fffbe0', .3, .24, 15], low: '#b8683c' },
  jungle:  { amb: '#fff', rays: '#fff6b0', haze: '#d8f0c0', disc: ['#fffbe0', .72, .2, 13], low: '#4a7a56' },
  lava:    { amb: '#c8a0b0', haze: '#e0582c', low: '#8a2c1c' },
  cove:    { amb: '#fff', rays: '#fffbd0', haze: '#d0f8f0', disc: ['#fffbe0', .3, .2, 14], low: '#2a8a9a' },
  manor:   { amb: '#aca0d2', haze: '#8a6ab0', stars: .7, disc: ['#fff4cc', .74, .26, 25], low: '#2c2044' },
  castle:  { amb: '#fff', rays: '#ffe0c0', haze: '#ffd8d0', disc: ['#fff6e0', .22, .4, 17], low: '#6f9468' },
  moon:    { amb: '#b4b9dc', haze: '#23264a', stars: 2, earth: 1, low: '#4a4c68' }
};
/* [x, height, reach in metres, colour, cone?] */
const LAMPS = {
  street: [[18.6, 2.6, 2.4, '#ffb060'], [20, 2.6, 2.4, '#ffb060']],
  roofs: [[22.7, 2, 2.6, '#ffcf8a'], [41.5, 5.6, 4, '#ffe9a0'], [58.6, .8, 3.4, '#ffd98a'], [3.2, 2.5, 2.6, '#ffc070'], [17, 1.8, 2.4, '#ffc070']],
  train: [[60.8, 1.4, 3.4, '#ff9a3e']],
  dock: [[3.6, 4.5, 5, '#ffd890', 1], [22.9, 4.5, 5, '#ffd890', 1], [43.6, 4.5, 5, '#ffd890', 1], [54, 4.5, 5, '#ffd890', 1], [23.9, 1, 2.8, '#ffb050'], [45.3, 1, 2.8, '#ffb050'], [54.9, 1, 2.6, '#ffb050'], [32.6, 8, 3, '#ffe3a0'], [38.5, 1, 3, '#ffe3a0'], [15, 1, 3, '#ffd890'], [20.4, 5, 3, '#a89060'], [59.4, .6, 3, '#8fffb0']],
  airport: [[3.4, 5.7, 5.4, '#dfe9ff', 1], [9, 5.7, 5.4, '#dfe9ff', 1], [14.6, 5.7, 5.4, '#dfe9ff', 1], [3, 4.6, 3, '#ffcf6a'], [20.9, 6.4, 7, '#fff0c0', 1], [30, 3.4, 4.6, '#ffd890'], [41.1, 6.4, 7, '#fff0c0', 1], [49.5, 6.4, 7, '#fff0c0', 1], [53.6, 2, 4, '#8fb4ff'], [35, 1, 3, '#ffd890'], [60.8, 2, 4, '#ffcf6a'], [48, 8.4, 3, '#8fe0ff']],
  snow: [[9.7, 1.1, 3.2, '#ffb850'], [51, 2.2, 4, '#ffb850'], [58.9, .8, 3.4, '#ff8a6a'], [3.6, 1.2, 2.4, '#ffd8a0'], [33.6, 1.2, 2.4, '#ffd8a0'], [19, 1, 3, '#8fd8ff'], [41, 1, 3, '#8fd8ff']],
  fair: [[5, 5, 2.6, '#ffe27a'], [12.7, 5, 2.6, '#ffe27a'], [25.3, 5, 2.6, '#ffe27a'], [45.7, 5, 2.6, '#ffe27a'], [52.1, 5, 2.6, '#ffe27a'], [58.1, 5, 2.6, '#ffe27a'], [9.7, 1.8, 3.4, '#ffb0d0'], [27.7, 1, 2.6, '#ffe9a0'], [35, 4.9, 3, '#ffcf3f'], [48.9, .9, 2.6, '#ffe3a0'], [53.6, 1.8, 3, '#8fd8ff'], [41.6, 5.6, 3.4, '#ffcf3f'], [20, 2.4, 4, '#ff9ac0'], [61, .6, 4, '#ff8a8a'], [2.4, 1.4, 3, '#ffb0a0'], [30.9, .5, 2, '#8ad0ff']],
  desert: [[47.2, 1.8, 2.4, '#ffcf6a'], [20.6, 1.2, 2, '#ffd98a']],
  jungle: [[22, 4.4, 2.2, '#ffb050'], [28.3, 4.4, 2.2, '#ffb050'], [54.5, 2.6, 2, '#ffb050'], [2.8, 2.4, 2, '#ffb050']],
  lava: [[2.5, -.6, 5, '#ff6a2a'], [15, -1.2, 5.5, '#ff7a2a'], [35.6, -1.2, 6.5, '#ff7a2a'], [52, -1.2, 4, '#ff7a2a'], [8.5, 1, 2.4, '#8fe0ff'], [24, 1.5, 3.4, '#ffc080'], [46.8, 1.6, 3, '#ffc080'], [22, 4.2, 2.6, '#ff8a5a'], [26.4, 4.2, 2.6, '#ff8a5a'], [2.4, 3.4, 2.4, '#ff8a5a'], [7.6, 3.4, 2.4, '#ff8a5a'], [43.2, 3.4, 2.4, '#ff8a5a'], [57, 2.4, 2.6, '#ffcf6a']],
  cove: [[5, 1.2, 2, '#ffd98a']],
  manor: [[3.7, .4, 1.8, '#ffa040'], [10.3, .4, 1.8, '#ffa040'], [17.6, 6, 2.6, '#ffd070'], [24.1, 4.5, 3, '#ffd070'], [25, .7, 3.4, '#ff9a40'], [39.5, 3.8, 3, '#ffd070'], [47.4, 5.8, 2.6, '#ffd070'], [20.4, 2, 3, '#e8a878'], [43.6, 1.8, 3.4, '#b48af0'], [55.3, .4, 1.8, '#ffa040'], [58.5, .4, 1.8, '#ffa040'], [32.4, 2.4, 3, '#ffc070']],
  castle: [[3.1, 2.3, 2, '#ffb050'], [8.5, 2.3, 2, '#ffb050'], [42.7, 2.7, 2, '#ffb050'], [49.7, 2.7, 2, '#ffb050'], [53.7, 2.3, 2, '#ffb050']],
  moon: [[7.4, 1.2, 3, '#59d0e8'], [26.7, 2, 4, '#8ff0d0'], [43.4, 1.8, 3, '#ffcf6a'], [48.6, 1.4, 3, '#cfe0ff'], [53.5, .8, 2.6, '#5fe0a0'], [66, 1.6, 3, '#ffcf6a'], [68, 1.6, 3, '#ffcf6a'], [77.2, 5, 3.4, '#ff8a7a'], [81.4, 1.6, 4, '#ffcf6a']]
};
const made = new Map(), dim = k => { const n = parseInt(k.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255] };
function glow(k, cone) { // a soft pool of coloured light, in eight steps so it still looks like pixel art
  const id = k + (cone || 0); if (made.has(id)) return made.get(id); const [c, g] = Art.cv(64, 64), [r, gr, b] = dim(k), d = g.createImageData(64, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const X = (x - 31.5)/32, Y = (y - 31.5)/32; let v = cone ? Y < -.96 ? 0 : Math.max(0, 1 - Math.abs(X)/((Y + 1)*.42 + .05))*Math.max(0, 1 - (Y + 1)/2)**.6 : Math.max(0, 1 - Math.hypot(X, Y))**1.5; v = Math.ceil(v*10 - .4)/10; const i = (y*64 + x)*4; d.data[i] = r; d.data[i + 1] = gr; d.data[i + 2] = b; d.data[i + 3] = Math.max(0, v)*255 }
  g.putImageData(d, 0, 0); made.set(id, c); return c;
}
const buffers = [Art.cv(1, 1), Art.cv(1, 1)];
/* Multiplies the light over the pane, then adds a little of it back so bright things bloom. */
function shine(g, i, theme, list, x0, y0, vw, vh, z, flash) {
  const mood = MOOD[theme], T = Art.T, [c, q] = buffers[i], w = Math.ceil(vw/z/2) + 1, h = Math.ceil(vh/z/2) + 1; if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
  const put = (t, [x, H, r, k, cone], a) => { t.globalAlpha = Math.min(1, a); return [glow(k, cone), x, H, r, cone] }, all = [...slidAll(S.map.theme === theme ? S.map : {}, 'lamps', LAMPS[theme]).map(l => [...l.slice(0, 4), l[4] || 0, 1]), ...list], see = all.filter(l => l[0] + l[2] > x0 && l[0] - l[2] < x0 + vw/z/T && -l[1] + l[2]*2 > y0 && -l[1] - l[2] < y0 + vh/z/T), dark = mood.amb !== '#fff';
  if (dark) { q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.fillStyle = mood.amb; q.fillRect(0, 0, w, h); if (flash > 0) { q.globalAlpha = flash; q.fillStyle = '#fff'; q.fillRect(0, 0, w, h) } q.globalCompositeOperation = 'lighter';
    for (const l of see) { put(q, l, .8*l[5]); const s = T/2, r = l[2], cy = (-l[1] - y0)*s, cx = (l[0] - x0)*s; q.drawImage(glow(l[3], l[4]), cx - r*s, l[4] ? cy : cy - r*s, r*2*s, l[4] ? r*s*1.1 : r*2*s) }
    q.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(c, 0, 0, w*2*z, h*2*z) }
  g.globalCompositeOperation = 'lighter'; for (const l of see) { if (l[6]) continue; g.globalAlpha = Math.min(1, (dark ? .2 : .28)*l[5]); const s = T*z, r = l[2]*(l[4] ? 1 : .8), cy = (-l[1] - y0)*s, cx = (l[0] - x0)*s; g.drawImage(glow(l[3], l[4]), cx - r*s, l[4] ? cy : cy - r*s, r*2*s, l[4] ? r*s*1.1 : r*2*s) }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
/* Skies: stepped colour bands with a dithered edge, stars, sun or moon, aurora, and the Earth seen from the Moon. */
const skies = {}; function sky(theme) {
  if (skies[theme]) return skies[theme]; const [c, g, p] = Art.cv(480, 200), [a, b] = Art.SKY[theme].map(dim), m = MOOD[theme]; Art.reseed(9); const N = 14, col = t => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v)*t)).join()})`;
  for (let y = 0; y < 200; y++) { const f = y/200*N, n = Math.floor(f), r = f - n; g.fillStyle = col(n/(N - 1)); g.fillRect(0, y, 480, 1); if (r > .55 && n < N - 1) { g.fillStyle = col((n + 1)/(N - 1)); for (let x = (y % 2)*2 + (r > .8 ? 0 : (y >> 1) % 2); x < 480; x += r > .8 ? 2 : 4) g.fillRect(x, y, 1, 1) } }
  if (m.stars) for (let i = 0; i < 150*m.stars; i++) { const x = Art.rn()*480, y = Art.rn()*Art.rn()*170; p(x, y, 1, 1, ['#ffffff', '#c9d8ff', '#ffe9c0'][i % 3]); if (i % 17 === 0) { p(x - 1, y, 3, 1, '#ffffff'); p(x, y - 1, 1, 3, '#ffffff') } }
  if (m.stars > 1) for (let i = 0; i < 500; i++) { const t = Art.rn(), x = t*480, y = 90 - t*70 + (Art.rn() + Art.rn() - 1)*34; p(x, y, 1, 1, Art.rn() < .5 ? '#5a5f96' : '#7a74a8') }
  if (m.disc) { const [k, fx, fy, r] = m.disc, x = 480*fx, y = 200*fy; g.globalAlpha = .16; for (const e of [2.6, 1.9, 1.4]) { g.fillStyle = k; for (let j = -r*e; j < r*e; j++) { const w = Math.sqrt((r*e)**2 - j*j); g.fillRect(Math.round(x - w), Math.round(y + j), Math.round(w*2), 1) } } g.globalAlpha = 1; for (let j = -r; j < r; j++) { const w = Math.sqrt(r*r - j*j); p(x - w, y + j, w*2, 1, k) } if (theme === 'airport') { p(x - 5, y - 4, 4, 3, '#d8d0b0'); p(x + 2, y + 2, 5, 3, '#d8d0b0'); p(x - 3, y + 5, 3, 2, '#d8d0b0') } }
  if (m.earth) { const x = 356, y = 52, r = 26; for (let j = -r; j < r; j++) { const w = Math.sqrt(r*r - j*j); p(x - w, y + j, w*2, 1, '#3f8fd8'); p(x - w, y + j, w*.5, 1, '#6ab4f0') } for (const [a, b, w, h] of [[-12, -16, 14, 6], [-16, -10, 20, 8], [-10, -2, 10, 9], [4, 4, 12, 9], [8, -12, 9, 7]]) p(x + a, y + b, w, h, '#4fae62'); for (const [a, b, w] of [[-20, -6, 16], [-4, 1, 20], [-16, 13, 18], [2, -19, 12]]) p(x + a, y + b, w, 2, '#ffffff'); for (let j = -r; j < r; j++) { const w = Math.sqrt(r*r - j*j); p(x + w*.35, y + j, w*.65, 1, '#0a0e2699') } }
  return skies[theme] = c;
}
return { MOOD, LAMPS, glow, shine, sky };
})();
