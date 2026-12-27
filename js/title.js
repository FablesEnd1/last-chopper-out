/* The pictures behind and inside the menus: the logo with the gang on top of it, a crook in any pose, the map cards, the crooks to choose from and the podium. */
/* A crook, 20 by 44 art pixels, feet at y. pose: 'stand', 'cheer' (arms up), 'hang' (one hand holding on) or 'aim' (holding out the gun). */
function drawCrook(x, who, left, foot, s, { flip = 0, pose = 'stand', look = pose === 'stand' ? 'head' : 'yell', kick = 0, gun = '', up = 0, t = performance.now()/1000 } = {}) {
  const b = Math.sin((calm ? 0 : t)*3.4 + who)*.05, P = pose === 'cheer' ? { A: -2.2 + b*4, kA: -.3, B: 2.2 - b*4, kB: .3, la: -.18, na: .2, lb: .2, nb: .2, lean: 0 } : pose === 'aim' ? { A: -1.5 - up, kA: -.05, w: 0, B: gun === 'pistol' ? -.5 : -1.25 - up, kB: gun === 'pistol' ? -1 : -.6, la: -.3 - kick, na: .28 + kick, lb: .3 + kick, nb: .22 + kick, lean: .05 - up*.12 } : pose === 'hang' ? { A: -2.95, kA: -.1, B: -2.7, kB: -.35, la: -.15 - kick, na: .5 + kick, lb: .3 + kick, nb: .8, lean: 0 } : pose === 'run' ? BrawlArt.still(BrawlArt.CROOK + who, t, { vx: 8, x: t*6 + who*1.3 }) : { A: -.15 + b, kA: -.3, B: .12 - b, kB: -.3, la: -.1 - kick, na: .12 + b, lb: .16 + kick, nb: .16 + b, lean: .03 };
  x.save(); x.translate(left + 10*s, foot); x.scale((flip ? -1 : 1)*s, s); BrawlArt.sprite(x, BrawlArt.CROOK + who, { ...P, face: look }, { item: gun && 'gun_' + gun }); x.restore();
}

function drawHeli(z, hx, hy, rungs, t) { // the chopper with its ladder down; hx, hy is where the ladder starts
  const r = (a, b, w, h, k) => rect(Math.round(a), Math.round(b), Math.round(w), Math.round(h), k), a = t*31, tx = hx - 91*z, ty = hy + 12*z, blade = (30 + 66*Math.abs(Math.cos(t*30)))*z;
  for (const e of [-6, 5]) r(hx + e*z, hy + 64*z, 2*z, rungs*7*z, '#e8d9b0');
  for (let j = 0; j < rungs; j++) r(hx - 5*z, hy + (67 + j*7)*z, 11*z, 2*z, '#c7b27c');
  img(Art.chopper, Math.round(hx - 96*z), Math.round(hy), z);
  g.globalAlpha = .25; r(hx - 89*z, hy, 192*z, 3*z, '#fff'); g.globalAlpha = 1; r(hx + 7*z - blade, hy, blade*2, 3*z, Art.O);
  for (const s of [-1, 1]) { r(hx + 7*z + s*(blade - 7*z) - (s < 0 ? 0 : 0), hy, 7*z*1, 3*z, '#ffcf3f'); for (let k = 1; k < 9; k++) r(tx + Math.cos(a)*k*s*z, ty + Math.sin(a)*k*s*z, 2*z, 2*z, Art.O) }
}


/* ---------- the street behind the menus ---------- */
const Scene = (() => {
  const mod = (a, n) => (a % n + n) % n, unit = () => (W > H ? Math.min(W/1280, H/720) : Math.min(W/620, H/900)), px = n => Math.max(1, Math.round(n*unit()));
  const logo = ['LAST CHOPPER', 'OUT'].map((w, i) => { // white on top, colour running up from the bottom, a fat black edge and a thin white one
    const low = i ? ['#ff6a4a', '#e2382f'] : ['#ffb03a', '#f07a1c'], v = document.createElement('canvas'), m = Type.word(w, '#ffffff', 0), q = m.getContext('2d').getImageData(0, 0, m.width, 8).data, x = v.getContext('2d'); v.width = m.width*3 + 14; v.height = 38; const each = f => { for (let j = 0; j < 8; j++) for (let k = 0; k < m.width; k++) if (q[(j*m.width + k)*4 + 3]) f(7 + k*3, 6 + j*3, j) };
    x.fillStyle = '#fff'; each((a, b) => x.fillRect(a - 4, b - 4, 11, 14)); x.fillStyle = Type.INK; each((a, b) => { x.fillRect(a - 3, b - 3, 9, 12) }); x.fillStyle = Type.mix(low[1], 0, .45); each((a, b, j) => { if (j === 7) x.fillRect(a, b, 3, 6) }); each((a, b, j) => { x.fillStyle = j < 4 ? '#ffffff' : j < 5 ? '#ffe9c4' : j < 6 ? low[0] : low[1]; x.fillRect(a, b, 3, 3); if (j === 4) { x.fillStyle = '#ffffff'; x.fillRect(a, b, 3, 1) } }); return v });
  /* Every so often somebody is chased across the road in front. */
  function chase(t, z, floor) { const T0 = 9, k = mod(t, T0), n = Math.floor(t/T0), way = n % 2 ? -1 : 1, foot = Math.round(floor + (H - floor)*.62), s = z + 1; if (k > 7) return; const gang = [[BrawlArt.CROOK + pick[0], ''], [BrawlArt.CROOK + pick[1], 'gun_pistol'], [n*3 % 10, ''], [(n*7 + 4) % 10, '']]; gang.forEach(([who, item], i) => { const X = way*(-W/2 - 60*s + (W + 520*s)*k/7 - i*(i > 1 ? 52 : 46)*s) + W/2, hop = mod(k*1.7 + i*.37, 1.9), air = hop < .55 ? Math.sin(hop/.55*Math.PI) : 0, p = BrawlArt.still(who, t, air ? { ground: null, vy: (hop - .27)*40, vx: 8 } : { vx: 9, x: k*11 + i }); if (item) Object.assign(p, { A: -1.5, kA: 0, w: 0 }); if (i > 1) p.face = 'yell'; g.globalAlpha = .25; rect(Math.round(X - 10*s), foot - s, 20*s, 2*s, '#000'); g.globalAlpha = 1; g.save(); g.translate(Math.round(X), foot - Math.round(air*17*s)); g.scale(way*s, s); BrawlArt.sprite(g, who, p, { item }); g.restore() }) }
  function street(t, z, floor, lean) { // sky, clouds, two rows of buildings, a wall and a plain road
    const X = lean ? -W*.3 : 0, wide = lean ? W*1.6 : W, low = lean ? H*1.5 : H, theme = 'street', G = g.createLinearGradient(0, 0, 0, floor); G.addColorStop(0, '#1fb4ee'); G.addColorStop(1, '#8fe0fb'); g.fillStyle = G; g.fillRect(X, lean ? -H*.5 : 0, wide, low + H*.5);
    for (let n = 0; n < 9; n++) { const span = 760*z, w = mod((n*197 + t*(n % 2 ? 5 : 3))*z, span) - 90*z + X; g.globalAlpha = n % 2 ? .95 : .6; img(Art.cloud, Math.round(w), Math.round(floor - (208 - n*37 % 80)*z), z + n % 2) } g.globalAlpha = 1;
    [0, 1].forEach(n => { const im = Art.skyline(MAPS[0].theme, n), y = floor - (n ? 142 : 156)*z, o = Math.round(mod(t*(n ? 2.4 : 1.2), 640))*z; for (let x = X - o; x < X + wide; x += 640*z) img(im, Math.round(x), y, z) });
    rect(X, floor - 14*z, wide, 14*z, '#8fb6c0'); rect(X, floor - 14*z, wide, 2*z, '#c4e2e6'); for (let x = X; x < X + wide; x += 46*z) { rect(Math.round(x), floor - 17*z, 5*z, 17*z, '#7a9da9'); rect(Math.round(x), floor - 17*z, 5*z, 2*z, '#c4e2e6') }
    rect(X, floor, wide, low, '#b4b4b8'); rect(X, floor, wide, 2*z, '#5a5c66'); rect(X, floor + 2*z, wide, 3*z, '#d4d4d6'); rect(X, floor + 5*z, wide, z, '#8f9098');
  }
  const ARMS = ['pistol', 'shotgun', 'uzi', 'rocket'], art = () => Math.max(1, Math.round(W > H ? Math.min(H/240, W/400) : Math.min(W/210, H/330)));
  function title(t) {
    if (calm) t = 1; const z = art(), tall = W <= H, L = Math.max(1, Math.floor(Math.min(W*(tall ? .94 : .62)/logo[0].width, H*.2/38))), floor = Math.round(H*(tall ? .6 : .69)), base = floor + Math.round(L*3), lw = logo[0].width*L, lx = Math.round((W - lw)/2), top = base - L*63; street(t, z, floor);
    const hx = Math.round(lx + lw*(tall ? .86 : 1.05) + Math.sin(t*.7)*4*z), rungs = 8, hy = Math.round((tall ? top - 136*z : Math.max(H*.03, top - 108*z)) + Math.sin(t*1.8)*2*z); drawHeli(z, hx, hy, rungs, t); drawCrook(g, pick[2], hx - 9*z, hy + 124*z, z, { pose: 'hang', kick: .25 + Math.sin(t*1.5)*.2 });
    g.globalAlpha = .22; rect(lx + 6*L, base - 2*L, lw - 18*L, 6*L, '#000'); rect(lx + 30*L, base + 4*L, lw - 80*L, 3*L, '#000'); g.globalAlpha = 1;
    [0, 1, 3].forEach((n, k) => { const j = mod(t*.33 + k/3, 1), hop = j < .1 ? Math.sin(j*10*Math.PI)*9 : 0, x = lx + lw*[.05, .27, .49][k]; drawCrook(g, pick[n], Math.round(x), Math.round(top + 5*L - hop*z), z, { pose: 'aim', gun: ARMS[k], up: k === 1 ? .9 : .12 + Math.sin(t*1.3 + k)*.08, kick: hop*.05, flip: k === 2 ? 1 : 0 }) });
    if (!calm) chase(t, z, floor); img(logo[1], Math.round(W/2 - logo[1].width*L/2), base - 31*L, L); img(logo[0], lx, top, L);
  }
  function tilted(t, gang = 1) { // the same street, leaning, with the chopper pulling away
    if (calm) t = 1; const z = art(); g.save(); g.translate(W/2, H/2); g.rotate(-.2); g.translate(-W/2, -H/2); street(t, z + 1, Math.round(H*.86), 1); const hx = Math.round(W*.9 + Math.sin(t*.7)*5*z), hy = Math.round(H*.24 + Math.sin(t*1.8)*3*z); drawHeli(z + 1, hx, hy, 8, t); if (gang) drawCrook(g, pick[1], hx - 9*(z + 1), hy + 118*(z + 1), z + 1, { pose: 'hang', kick: .3 + Math.sin(t*1.4)*.2 }); g.restore();
    if (W > H && gang) { g.save(); g.translate(W*.13, H*.56 + Math.sin(t*1.7)*4*z); g.rotate(.42); drawCrook(g, pick[0], -10*(z + 1), 22*(z + 1), z + 1, { pose: 'aim', gun: 'uzi', kick: .5 }); g.restore() }
  }
  const shade = (a, b) => { rect(0, 0, W, H, '#06202fb0'); if (b) rect(0, Math.round(H*a), W, Math.round(H*(b - a)), '#ffffff26') };

  /* ---------- the map cards ---------- */
  let cards = []; const slide = { map: 0, 0: 0, 1: 0 }, goal = { map: 0, 0: 0, 1: 0 };
  function makeCards() { const make = f => { const v = document.createElement('canvas'); v.width = 384; v.height = 216; f(v); return v }; cards = [make(v => { const x = v.getContext('2d'), q = document.createElement('canvas'); q.width = 384; q.height = 216; [0, 6, 9, 12].forEach((n, k) => { thumb(MAPS[n], q, 1); x.drawImage(q, 150, 0, 96, 216, k*96, 0, 96, 216); if (k) { x.fillStyle = '#fff'; x.fillRect(k*96 - 2, 0, 4, 216) } }) }), ...MAPS.map(m => make(v => thumb(m, v, 1)))] }
  const ease = (k, dt) => { const d = goal[k] - slide[k]; slide[k] = calm || Math.abs(d) < .004 ? goal[k] : slide[k] + d*Math.min(1, dt*13) };
  const cardAt = d => { const z = px(3), y = Math.round(H*.44), big = Math.min(W*.8/128, H*.34/72, z*1.17), small = big*.66, a = Math.abs(d), s = a < 1 ? big + (small - big)*a : small, gap = 128*(big + small)/2 + 26*unit(), x = W/2 + Math.sign(d)*(a < 1 ? a*gap : gap + (a - 1)*(128*small + 22*unit())); return [x, y, s] };
  function maps(t, dt) { ease('map', dt); tilted(t, 0); shade(.22, .66); const at = Math.round(slide.map); for (const k of [-3, 3, -2, 2, -1, 1, 0]) { const n = at + k, [x, y, s] = cardAt(n - slide.map), im = cards[mod(n, cards.length)], w = Math.round(128*s), h = Math.round(72*s), X = Math.round(x - w/2), Y = Math.round(y - h/2), e = px(k ? 3 : 4); if (X > W || X + w < 0) continue; rect(X - 2*e, Y - 2*e, w + 4*e, h + 4*e, '#fff'); rect(X - e, Y - e, w + 2*e, h + 2*e, Type.INK); g.drawImage(im, X, Y, w, h); if (Math.abs(n - slide.map) > .5) rect(X, Y, w, h, '#06202f70') } }
  const hitCard = x => { for (const k of [0, -1, 1, -2, 2, -3, 3]) { const [q, , s] = cardAt(k); if (Math.abs(x - q) < 64*s) return k } return 0 };

  /* ---------- choosing a crook ---------- */
  let shades; const dark = { get length() { return Art.CAST.length } }, darkOf = n => (shades ||= Art.CAST.map((_, i) => { const v = document.createElement('canvas'); v.width = 20; v.height = 46; const x = v.getContext('2d'); drawCrook(x, i, 0, 44, 1); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#071420d0'; x.fillRect(0, 0, 20, 46); return v }))[n];
  const spot = (p, two, d) => { const half = two ? W/2 : W, mid = two ? W*(p ? .75 : .25) : W/2, big = Math.max(2, Math.floor(Math.min(H*.36/46, half*.3/20))), small = Math.max(1, Math.round(big*.52)), a = Math.abs(d), near = 20*(big + small)/2 + 8*unit(); return [mid + Math.sign(d)*(a < 1 ? a*near : near + (a - 1)*24*small), a < 1 ? big + (small - big)*a : small] };
  function crooks(t, dt, two, ready) {
    tilted(t, 0); shade(.27, .73); const floor = Math.round(H*.7); for (const p of two ? [0, 1] : [0]) { ease(p, dt); g.save(); if (two) { g.beginPath(); g.rect(p*W/2, 0, W/2, H); g.clip(); const G = g.createLinearGradient(0, H*.27, 0, H*.73); G.addColorStop(0, COL[p] + '00'); G.addColorStop(1, COL[p] + '70'); g.fillStyle = G; g.fillRect(p*W/2, H*.27, W/2, H*.46) }
      const at = Math.round(slide[p]); for (let k = -8; k <= 8; k++) { const n = at + k, d = n - slide[p], who = mod(n, dark.length); if (Math.abs(d) < .5) continue; const [x, s] = spot(p, two, d); g.drawImage(darkOf(who), Math.round(x - 10*s), Math.round(floor - 44*s), Math.round(20*s), Math.round(46*s)) }
      const [x, s] = spot(p, two, at - slide[p]), hop = ready[p] ? Math.abs(Math.sin(t*7))*5*s : 0, w = 13*s; g.globalAlpha = .4; rect(Math.round(x - w), floor - s, w*2, 2*s, '#000'); g.globalAlpha = 1; drawCrook(g, mod(at, dark.length), Math.round(x - 10*s), Math.round(floor - hop), s, { flip: two && p, pose: ready[p] ? 'cheer' : 'stand', look: ready[p] ? 'yell' : (t*.31 + p*.4) % 1 < .04 ? 'blink' : 'head' }); g.restore() }
    if (two) rect(Math.round(W/2 - px(2)), Math.round(H*.27), px(4), Math.round(H*.46), '#ffffff60');
  }
  const hitCrook = (x, two) => { const p = two && x > W/2 ? 1 : 0; for (const k of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5]) { const [q, s] = spot(p, two, k); if (Math.abs(x - q) < 11*s) return [p, k] } return [p, 0] };
  return { title, tilted, shade, maps, crooks, makeCards, hitCard, hitCrook, slide, goal, mod };
})();

function drawPodium(cv, champ) { // everybody on their step, the winner on the tallest one
  const all = [...S.R].sort((a, b) => (b.i === champ) - (a.i === champ) || S.score[b.i] - S.score[a.i]), order = all.length > 2 ? [all[1], all[0], all[2], all[3]].filter(Boolean) : all, x = cv.getContext('2d'); cv.width = order.length*46 + 4; cv.height = 104; x.imageSmoothingEnabled = false;
  order.forEach((r, n) => { const rank = all.indexOf(r), h = [44, 30, 22, 16][rank], a = 2 + n*46, y = 102 - h; x.fillStyle = '#fff'; x.fillRect(a - 2, y - 2, 48, h + 4); x.fillStyle = Type.INK; x.fillRect(a - 1, y - 1, 46, h + 2); x.fillStyle = COL[r.i]; x.fillRect(a, y, 44, h); x.fillStyle = '#ffffff55'; x.fillRect(a, y, 44, 2); x.fillStyle = '#00000033'; x.fillRect(a, y + h - 3, 44, 3);
    drawCrook(x, pick[r.i], a + 12, y - 1, 1, { pose: rank ? 'stand' : 'cheer', look: rank ? 'out' : 'yell', flip: n > 1 || n === 1 && rank ? 1 : 0 }); const v = Type.word(S.trial ? (S.took || 0).toFixed(1) : S.score[r.i], '#ffffff', 1), k = h > 24 && !S.trial ? 2 : 1; x.drawImage(v, a + 22 - Math.round(v.width*k/2), y + Math.round(h/2 - v.height*k/2), v.width*k, v.height*k) });
}

function thumb(m, cv2, zoom = 1.6) { // a small picture of a map, cut from the real thing
  const x = cv2.getContext('2d'), w = cv2.width, h = cv2.height, { snap: at, snapH: up } = MAPS.find(q => q.name === m.name); x.imageSmoothingEnabled = false;
  x.drawImage(Light.sky(m.theme), 300, 0, 180, 120, 0, 0, w, h); for (const n of [0, 1]) x.drawImage(Art.skyline(m.theme, n), 0, 10, w*2, 140, 0, h*.1, w*1.25, h*.75);
  x.drawImage(levelOf(m.duel ? MAPS.find(q => q.name === m.name) : m), (at - Art.X0)*T, (Art.Y0 - up)*T, w*zoom, h*zoom, 0, 0, w, h);
  const a = Light.MOOD[m.theme].amb; if (a !== '#fff') { x.globalCompositeOperation = 'multiply'; x.fillStyle = a; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over' }
}

