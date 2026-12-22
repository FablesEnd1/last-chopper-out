/* Drawn pieces of the menus: the logo, a crook standing or cheering, the title picture and the photo on the front page. */
const LETTERS = {
  L: '##....|##....|##....|##....|##....|##....|######|######', A: '.####.|######|##..##|##..##|######|######|##..##|##..##',
  S: '.#####|######|##....|#####.|.#####|....##|######|#####.', T: '######|######|..##..|..##..|..##..|..##..|..##..|..##..',
  C: '.#####|######|##....|##....|##....|##....|######|.#####', H: '##..##|##..##|##..##|######|######|##..##|##..##|##..##',
  O: '.####.|######|##..##|##..##|##..##|##..##|######|.####.', P: '#####.|######|##..##|##..##|######|#####.|##....|##....',
  E: '######|######|##....|#####.|#####.|##....|######|######', R: '#####.|######|##..##|##..##|#####.|######|##..##|##..##',
  U: '##..##|##..##|##..##|##..##|##..##|##..##|######|.####.'
};

function drawLogo(cv) {
  const s = 3, deep = 4, x = cv.getContext('2d'); cv.width = 7*7*s + 6; cv.height = 3*(8*s + 8) + 4;
  const line = (word, top, [light, face, low, side]) => {
    const each = f => [...word].forEach((ch, n) => LETTERS[ch].split('|').forEach((row, j) => [...row].forEach((on, i) => on === '#' && f(3 + (n*7 + i)*s, top + j*s, j))));
    x.fillStyle = '#23132b'; each((a, b) => x.fillRect(a - 2, b - 2, s + 4, s + deep + 4));
    x.fillStyle = side; each((a, b) => x.fillRect(a, b, s, s + deep));
    each((a, b, j) => { x.fillStyle = j < 4 ? face : low; x.fillRect(a, b, s, s); if (j === 0) { x.fillStyle = light; x.fillRect(a, b, s, 1) } });
  };
  const pale = ['#ffffff', '#fff3d9', '#ffd79a', '#c2473f'], red = ['#ffb3a0', '#ff6a55', '#ee4444', '#8a1f3c'];
  line('LAST', 3, pale); line('CHOPPER', 3 + 8*s + 8, pale); line('OUT', 3 + 2*(8*s + 8), red);
}

/* A crook, 20 by 44 art pixels, feet at y. pose: 'stand', 'cheer' (arms up) or 'hang' (one hand holding on). */
function drawCrook(x, who, left, foot, s, { flip = 0, pose = 'stand', look = pose === 'stand' ? 'head' : 'yell', kick = 0 } = {}) {
  const P = people[who], f = flip ? 1 : 0, top = foot - 42*s, side = f ? -1 : 1, mid = left + 10*s;
  const part = (im, dx, dy, px, py, turn = 0) => { x.save(); x.translate(mid + side*dx*s, top + dy*s); x.rotate(side*turn); x.drawImage(im, (f ? px - im.width : -px)*s, -py*s, im.width*s, im.height*s); x.restore() };
  const arms = pose === 'stand' ? [0, 0] : pose === 'cheer' ? [-2.35, 2.35] : [2.9, -.5];
  const all = [['arm', pose === 'cheer' ? -4 : -2, 13, 3, 1, arms[1]], ['legB', 0, 24, 7, 3, kick], ['leg', 0, 24, 7, 3, -kick], ['body', 0, 18, 7, 7.5, 0], ['head', 0, 8.5, 8, 9.5, 0], ['arm', pose === 'cheer' ? 4 : 1, 13, 3, 1, arms[0]]];
  for (const [n, a, b, px, py, t] of all) part(P.edge[n === 'legB' ? 'leg' : n][f], a, b, px + 1, py + 1, t);
  for (const [n, a, b, px, py, t] of all) part((n === 'head' ? P[look] : P[n])[f], a, b, px, py, t);
}

function drawHeli(z, hx, hy, rungs, t) { // the chopper with its ladder down; hx, hy is where the ladder starts
  const r = (a, b, w, h, k) => rect(Math.round(a), Math.round(b), Math.round(w), Math.round(h), k), a = t*31, tx = hx - 91*z, ty = hy + 12*z, blade = (30 + 66*Math.abs(Math.cos(t*30)))*z;
  for (const e of [-6, 5]) r(hx + e*z, hy + 64*z, 2*z, rungs*7*z, '#e8d9b0');
  for (let j = 0; j < rungs; j++) r(hx - 5*z, hy + (67 + j*7)*z, 11*z, 2*z, '#c7b27c');
  img(Art.chopper, Math.round(hx - 96*z), Math.round(hy), z);
  g.globalAlpha = .25; r(hx - 89*z, hy, 192*z, 3*z, '#fff'); g.globalAlpha = 1; r(hx + 7*z - blade, hy, blade*2, 3*z, Art.O);
  for (const s of [-1, 1]) { r(hx + 7*z + s*(blade - 7*z) - (s < 0 ? 0 : 0), hy, 7*z*1, 3*z, '#ffcf3f'); for (let k = 1; k < 9; k++) r(tx + Math.cos(a)*k*s*z, ty + Math.sin(a)*k*s*z, 2*z, 2*z, Art.O) }
}

function drawTitle(t) { // sunset over the roofs: one crook already on the ladder, the other just too late
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (calm) t = 1;
  const wide = W > H*1.05, z = Math.max(1, Math.round(wide ? Math.min(H/236, W/330) : H/330)), sky = Light.sky('roofs'), k = Math.max(W/480, H/200); g.drawImage(sky, W - 480*k*(wide ? 1 : .8), 0, 480*k, 200*k);
  const cx = wide ? Math.round(W*.7) : Math.round(W*.56), floor = Math.round(H - (wide ? 46 : 60)*z);
  for (let n = 0; n < 6; n++) { g.globalAlpha = n % 2 ? .9 : .5; const w = Math.round(((n*197 + t*(n % 2 ? 5 : 3)) % 760 - 80)*z); img(Art.cloud, w, Math.round((14 + n*37 % 60)*z), n % 2 ? z : Math.max(1, z - 1)) } g.globalAlpha = 1;
  [0, 1].forEach(n => { const im = Art.skyline('roofs', n), y = floor - (n ? 108 : 128)*z, o = Math.round((t*(n ? 3 : 1.4)) % 640)*z; for (let x = -o; x < W; x += 640*z) img(im, x, y, z); rect(0, y + 150*z, W, H, n ? '#5d3a48' : '#8d5563') });
  const pic = levelOf(ARENAS[0]), sx = Math.round((21.2 - Art.X0)*T) - Math.round(cx/z) + 34; g.drawImage(pic, sx*z > 0 ? sx : 0, 0, Math.ceil(W/z), pic.height, sx > 0 ? 0 : -sx*z, floor - Math.round((Art.Y0 - .8)*T)*z, Math.ceil(W/z)*z, pic.height*z);
  const hx = cx + Math.round(Math.sin(t*.7)*5)*z, hy = Math.round(wide ? floor - 186*z : Math.max(floor - 196*z, W*.52 + H*.07)) + Math.round(Math.sin(t*1.9)*3)*z, sway = Math.sin(t*1.5);
  drawHeli(z, hx, hy, 10, t); drawCrook(g, pick[0], hx - 9*z, hy + 124*z, z, { pose: 'hang', kick: .25 + sway*.2 });
  const j = calm ? .5 : (t*.55) % 1, up = Math.sin(j*Math.PI), px = hx - (58 - j*22)*z; drawCrook(g, pick[1], Math.round(px), Math.round(floor - up*26*z), z, { pose: 'cheer', kick: up*.5 });
  drawCrook(g, pick[3], cx + 74*z, floor, z, { flip: 1, look: 'out', pose: 'stand' });
  const G = wide ? g.createLinearGradient(0, 0, W*.62, 0) : g.createLinearGradient(0, H*.12, 0, H); G.addColorStop(0, wide ? '#2b1233e8' : '#2b123300'); G.addColorStop(wide ? .5 : .55, wide ? '#2b1233a8' : '#2b1233aa'); G.addColorStop(1, wide ? '#2b123300' : '#2b1233f2'); g.fillStyle = G; g.fillRect(0, 0, W, H);
}

function thumb(m, cv2, zoom = 1.6) { // a small picture of a map, cut from the real thing
  const x = cv2.getContext('2d'), w = cv2.width, h = cv2.height, at = { street: 13, roofs: 20, train: 37, dock: 24, airport: 21, snow: 21, moon: 21, fair: 5.4, desert: 19, jungle: 20, castle: 20, lava: 19.6, cove: 22, manor: 19.6 }[m.theme]; x.imageSmoothingEnabled = false;
  x.drawImage(Light.sky(m.theme), 300, 0, 180, 120, 0, 0, w, h); for (const n of [0, 1]) x.drawImage(Art.skyline(m.theme, n), 0, 10, w*2, 140, 0, h*.1, w*1.25, h*.75);
  x.drawImage(levelOf(m.duel ? MAPS.find(q => q.name === m.name) : m), (at - Art.X0)*T, (Art.Y0 - 6.2)*T, w*zoom, h*zoom, 0, 0, w, h);
  const a = Light.MOOD[m.theme].amb; if (a !== '#fff') { x.globalCompositeOperation = 'multiply'; x.fillStyle = a; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over' }
}

function frontPhoto(cv, champ) { // the winner in front of the last map, and what became of the others
  cv.width = 176; cv.height = 116; const x = cv.getContext('2d'); thumb(S.map, cv, 1); x.imageSmoothingEnabled = false; x.fillStyle = '#23132b55'; x.fillRect(0, 100, 176, 16);
  const rest = S.R.filter(r => r.i !== champ); rest.forEach((r, n) => drawCrook(x, pick[r.i], n === 0 ? 14 : n === 1 ? 142 : 118, 112, 1, { look: 'out', flip: n > 0 }));
  drawCrook(x, pick[champ], 68, 114, 2, { pose: 'cheer' });
}
