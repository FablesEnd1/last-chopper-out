/* Effects and sound: turns what the rules report into sparks, smoke, shakes, words and noise. */
const { S } = Sim, $ = i => document.getElementById(i), c = $('c'), g = c.getContext('2d'), T = Art.T, clampN = (v, a, b) => Math.max(a, Math.min(b, v)), R = (a, b) => a + Math.random()*(b - a);
const COL = ['#ff5a4d', '#4d9bff', '#5fd35f', '#ffcf3f'], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// what is kept in this browser between visits: choices, fastest getaways, matches won. Works without it too.
const Save = (() => { let d = {}; try { d = JSON.parse(localStorage.getItem('last-chopper-out')) || {} } catch {} if (typeof d !== 'object' || Array.isArray(d)) d = {}; const nums = (a, n) => Array.isArray(a) && a.length === n && a.every(v => Number.isInteger(v) && v >= 0); if (!nums(d.pick, 4)) delete d.pick; if (![0, .5, 1, 2].includes(d.skill)) delete d.skill; if (!nums(d.needs, 2)) delete d.needs; if (!Number.isInteger(d.place) || d.place < -1) delete d.place; if (!nums(d.won, 2)) delete d.won; if (!Number.isInteger(d.at) || d.at < 0 || d.at >= MAPS.length) delete d.at; if (typeof d.best !== 'object' || Object.values(d.best || {}).some(v => !(v > 0))) delete d.best; return { d, put: o => { Object.assign(d, o); try { localStorage.setItem('last-chopper-out', JSON.stringify(d)) } catch {} } } })();
let record = '';
function timed() { // a person got away first: how fast was it?
  if (S.trial) { record = ''; return Trial.finish() }
  if (S.duel) { record = ''; return } if (S.ride.crew.length > 1) return; if (!S.mode || S.twist || S.ride.crew[0] >= S.humans) return; const best = Save.d.best || {}, was = best[S.map.name], t = Math.round(S.took*10)/10; record = `${t.toFixed(1)} seconds`; if (!was || t < was) { best[S.map.name] = t; Save.put({ best }); if (was) record = `New record! ${t.toFixed(1)} seconds` } else record += `. Best: ${was.toFixed(1)}`;
}
let jetAt = -9; const bits = [], words = [], flashes = [], marks = [], feed = []; let shake = 0, hold = 0, slow = 0, bolt = 0;
const bit = (x, y, vx, vy, k, r = 2, t = .6, gr = 12, more) => { if (bits.length < 500) bits.push({ x, y, vx, vy, k, r, t, gr, ...more }) };
const spray = (n, x, y, colours, f) => { for (let i = 0; i < n; i++) f(i, colours[i % colours.length]) }, light = (x, y, r, k, t) => flashes.push({ x, y, r, k, t, t0: t }), near = x => S.R.some(r => r.i < S.humans && Math.abs(r.x - x) < 9);
const CHIPS = { barrel: ['#c8372d', '#8f1f1c', '#ffcf3f'], glass: ['#d8f4fc', '#8fd0e8', '#ffffff'], icebr: ['#d8f0fa', '#7fc4e8', '#ffffff'], snowman: ['#ffffff', '#d8e8f8', '#f08a24'], tnt: ['#d0453a', '#f2e4c8', '#a92820'], plank: ['#c48d54', '#7d5128', '#d8c090'], tankc: ['#f0b83c', '#26262d', '#dfe6fa'] };
const FX = {
  snd: (n, x, v) => play(n, x, v),
  dust: (x, y, n) => spray(n, x, y, ['#ffffffcc', '#e8e0d4cc'], (i, k) => bit(x + R(-.25, .25), y - .05, R(-2, 2), R(-1.4, -.2), k, R(1.5, 3), R(.25, .45), 2)),
  hit: (x, y, d) => { spray(12, x, y, ['#e0483c', '#a92820', '#ff8a7a'], (i, k) => bit(x, y, d*R(0, 6), R(-5, 1), k, R(1.5, 3), .7, 14, { floor: 1 })); if (near(x)) hold = Math.max(hold, .035) },
  ko: (x, y) => { spray(22, x, y, ['#e0483c', '#a92820', '#fff'], (i, k) => bit(x, y, R(-5, 5), R(-8, 0), k, R(2, 3.5), .9, 14, { floor: 1 })); light(x, y, 2.4, '#ff8a7a', .15); if (near(x)) { hold = Math.max(hold, .09); shake = Math.max(shake, .18) } },
  spark: (x, y) => { spray(6, x, y, ['#ffd97a', '#fff'], (i, k) => bit(x, y, R(-4, 4), R(-4, 2), k, 1.5, .25)); light(x, y, .9, '#ffd97a', .08) },
  flash: (x, y, a) => { spray(8, x, y, ['#fff3b0', '#ffb52e'], (i, k) => bit(x, y, Math.cos(a + R(-.4, .4))*R(3, 11), Math.sin(a + R(-.4, .4))*R(3, 11), k, 3, .1, 0)); light(x, y, 3, '#ffd070', .07); if (near(x)) shake = Math.max(shake, .06) },
  shell: (x, y, d) => bit(x, y, -d*R(1, 2.4), R(-4, -2.4), '#e2b32c', 2, 1.3, 16, { floor: 1 }), trail: (x, y) => { bit(x, y, R(-.4, .4), R(-.4, .4), '#d9d9dd', R(2, 4), .5, -1); bit(x, y, 0, 0, '#ffb52e', 3, .08, 0) },
  jet: (x, y) => { if (!(Math.abs(S.clock - jetAt) < 1.2)) { jetAt = S.clock; play('jet', x) } bit(x, y, R(-.6, .6), R(4, 7), '#ffb52e', 3, .22, 0); bit(x, y, R(-1, 1), R(2, 4), '#e8e8ee', 3, .4, 0); if (Math.random() < .3) light(x, y, 1.8, '#ffa040', .06) },
  boom: (x, y) => { shake = Math.max(shake, near(x) ? .42 : .15); if (near(x)) hold = Math.max(hold, .06); light(x, y, 7, '#ffb050', .32); for (let i = 0; i < 60; i++) { const q = R(0, 6.3), v = R(1, 11); bit(x, y, Math.cos(q)*v, Math.sin(q)*v, ['#fffbe0', '#ffd23e', '#ff8a2a', '#e8562a'][i % 4], R(3, 7), R(.15, .5), 3) } for (let i = 0; i < 22; i++) bit(x + R(-.8, .8), y + R(-.8, .4), R(-1.4, 1.4), R(-2.6, -.6), ['#55525e', '#7a7682', '#3a3844'][i % 3], R(4, 8), R(.7, 1.5), -1); const gy = Sim.ground(x, y - .3); if (gy - y < 1.2) { marks.push({ x, y: gy, w: R(1.2, 1.8) }); if (marks.length > 24) marks.shift() } },
  smash: (x, y, kind, [w, h]) => { const n = Math.min(46, 14 + w*h*14); spray(n, x, y, CHIPS[kind] || ['#a5703c', '#7d5128', '#c48d54'], (i, k) => bit(x + R(0, w), y + R(0, h), R(-4, 4), R(-5, 1), k, R(2, 4), R(.5, 1.1), 15, { floor: 1 })); if (near(x)) { shake = Math.max(shake, .1); hold = Math.max(hold, .03) } },
  splash: (x, y) => { spray(34, x, y, S.map.theme === 'lava' ? ['#fff2b0', '#ffcf3f', '#ff7a2a'] : ['#dff2ff', '#8fc0e8', '#ffffff'], (i, k) => bit(x + R(-.3, .3), y, R(-3, 3), R(-9, -2), k, R(2, 4), R(.5, 1), 18)); play('splash', x, 1) },
  wind: (x, y, a) => { const c = Math.cos(a), n = Math.sin(a); for (let i = 0; i < 4; i++) { const w = R(-.2, .2), v = R(11, 18), q = R(-2, 2); bit(x + c*.6 - n*w, y + n*.6 + c*w, c*v - n*q, n*v + c*q, ['#ffffffaa', '#dff0ff88', '#8fc860'][Math.random()*2.3 | 0], R(2, 4), .4, 0, { trail: 1 }) } }, // streaks of air and a few leaves, the way the nozzle points
  heal: (x, y) => { spray(16, x, y, ['#5fd35f', '#d0ffd0'], (i, k) => bit(x + R(-.5, .5), y + R(-.6, .8), 0, R(-2, -.8), k, 3, .8, 0)); light(x, y, 2.4, '#7fff9a', .4) },
  chill: (x, y) => { spray(18, x, y, ['#d8f4fc', '#8fd0e8'], (i, k) => bit(x, y, R(-3, 3), R(-3, 2), k, 2, .5, 4)); light(x, y, 2.4, '#8fe0ff', .3) },
  warp: (x, y) => { spray(24, x, y, ['#b48af0', '#5fe0a0', '#ffffff'], (i, k) => { const q = R(0, 6.3); bit(x + Math.cos(q), y + Math.sin(q), -Math.cos(q)*3, -Math.sin(q)*3, k, 3, .35, 0) }); light(x, y, 3, '#b48af0', .3) },
  puff: (x, y) => spray(14, x, y, ['#ffffff', '#dfe6ee'], (i, k) => bit(x, y, R(-2, 2), R(-2, 2), k, 3, .4, 0)),
  word: (x, y, t, i) => { if (i !== undefined) for (const w of words) if (w.i === i) w.t = 0; words.push({ x, y, t: 1, s: t, i }) }, dmg: (x, y, n, by) => { // quick hits on the same racer add up in one number
    const w = words.find(w => w.n && w.t > .25 && Math.abs(w.x - x) < 1.4 && Math.abs(w.y - y) < 1.6); if (w) { w.n += n; w.s = String(w.n); w.t = .7; w.x = x; w.y = y; w.big = w.n > 50 } else words.push({ x, y, t: .7, n, s: String(n), k: by >= 0 ? '#ffcf3f' : '#fff', big: n > 50 }) },
  feed: (by, who, how) => { feed.push({ by, who, how, t: 3.4 }); if (feed.length > 4) feed.shift() },
  win: (x, y) => { timed(); spray(60, x, y, COL, (i, k) => bit(x, y, R(-6, 6), R(-10, -2), k, 3, 1.6, 9)); if (S.mode && !calm) slow = .55; light(x, y, 4, '#fff0b0', .4) },
  round: () => { if (S.mode && !S.duel && place < 0) Save.put({ at: (MAPS.indexOf(S.map) + 1) % MAPS.length }); record = ''; for (const q of cams) q.x = undefined; bits.length = words.length = marks.length = flashes.length = feed.length = 0; wipe = calm ? 0 : 1; ambience() }, done: () => Replay.start(finish)
};
function events() { for (const [k, ...a] of S.ev) FX[k]?.(...a); S.ev.length = 0 }
function moveBits(dt) {
  for (const b of bits) { b.t -= dt; b.vy += b.gr*dt; b.x += b.vx*dt; const y = b.y + b.vy*dt; if (b.floor && b.vy > 0) { const gy = Sim.ground(b.x, b.y - .05); if (y > gy - .04 && b.y <= gy + .1) { b.y = gy - .04; b.vy *= -.35; b.vx *= .5; continue } } b.y = y }
  for (const [list, d] of [[bits, 0], [words, dt], [flashes, dt], [feed, dt]]) for (let i = list.length; i--;) if ((list[i].t -= d) <= 0) list.splice(i, 1);
}
function ambient(dt) { // steam, smoke, gusts and engine fumes that make the place feel lived in
  const m = S.map, l = Art.LIFE[m.theme], d = S.ride, gx = m.goal + d.ox, puffs = (x, h, rate, f) => { if (Math.random() < dt*rate) f(x, -h) };
  for (const [x, h] of along(m, 'steam', l.steam)) puffs(x, h, 9, (x, y) => bits.length < 300 && bit(x + R(-.12, .12), y, R(-.1, .25), R(-1.1, -.6), '#ffffff66', R(2, 4), R(.6, 1.3), -.4));
  if (m.ride === 'loco') puffs(gx + 9.5, 5.05, 26, (x, y) => bit(x, y, R(-7, -4), R(-1.6, -.6), ['#e8e8ee', '#c9c9d2', '#a9a9b4'][Math.random()*3 | 0], R(3, 7), R(.8, 1.7), -.5));
  if (m.ride === 'truck' && d.left) puffs(gx + 5.2, .3, 22, (x, y) => bit(x, y, R(-2, -.5), R(-.7, 0), '#8a8a9288', R(3, 5), .8, -.5));
  if (m.ride === 'boat' && d.on) puffs(gx + .2, m.water + .1, d.left ? 60 : 20, (x, y) => bit(x, y, R(-3, 0), R(-3, -1), '#e8f6ff', R(2, 4), .6, 9));
  if (m.ride === 'plane' && d.on) for (const e of [9, 11.5]) puffs(gx + e, 3.3, 18, (x, y) => bit(x, y, R(-8, -5), R(-.4, .4), '#c9d2ea55', R(3, 5), .5, 0));
  if (m.ride === 'rocket' && d.on) for (let i = 0; i < (d.left ? 3 : 1); i++) puffs(gx + R(1.2, 2.6), .1 + d.oy, 60, (x, y) => { bit(x, y, R(-1, 1), R(2, 7), d.left ? ['#fffbe0', '#ffd23e', '#ff8a2a'][i] : '#c9ccd8', R(4, 8), .4, 0); bit(x, -.4, R(-5, 5), R(-1.4, -.1), '#d8dae8aa', R(4, 8), R(.6, 1.2), -.4); if (d.left && Math.random() < .3) light(x, y, 5, '#ffb050', .08) });
  if (m.ride === 'ufo' && d.on === 2) puffs(gx + R(-.9, .9), R(0, 3) + d.oy, 40, (x, y) => bit(x, y, 0, R(-4, -2), '#d0ffc0', 2, .5, 0));
  if (m.ride === 'coaster' && d.left) puffs(gx + R(.6, 4.6), .15 + d.oy, 30, (x, y) => bit(x, y, R(-4, 0), R(-2, 0), '#ffd97a', 2, .3, 8));
  if (m.ride === 'dragon' && d.left && S.clock % 1.6 < .7) for (let i = 0; i < 3; i++) puffs(gx + 7.2, 5.4 + d.oy, 60, (x, y) => { bit(x, y, R(7, 12), R(-1, 2.5), ['#fff2b0', '#ffcf3f', '#ff7a2a'][i], R(4, 8), R(.3, .6), -2); if (Math.random() < .3) light(x + 1, y, 4, '#ffb050', .08) });
  if (m.ride === 'whale' && d.on) puffs(gx + 6.1, 1.9 + (d.left ? .1 : 0), Math.sin(S.clock*2.2) > .3 ? 70 : 0, (x, y) => bit(x, y, R(-1.6, 1.6), R(-8, -5), Math.random() < .5 ? '#e8f8ff' : '#9fdcf4', R(2, 4), .9, 14));
  if (m.ride === 'coach' && d.on) puffs(gx + R(1, 9), R(.1, .5) + d.oy, d.left ? 40 : 14, (x, y) => bit(x, y, R(-2.5, -.6), R(-1, 0), Math.random() < .5 ? '#7fe8b088' : '#c8a0f088', R(3, 6), .8, -.6));
  if (m.theme === 'manor' && !calm) puffs(cams[0].x + R(0, 24), R(0, 1.4), 5, (x, y) => bit(x, y, R(.3, 1), R(-.2, .1), '#c8c0e022', R(8, 16), 3, 0));
  if (m.ride === 'elephant' && d.left) puffs(gx + R(1, 9), .1, 20, (x, y) => bit(x, y, R(-1.5, 0), R(-1, 0), '#c8b89088', R(3, 5), .7, -.4));
  if (m.theme === 'jungle' && !calm) puffs(cams[0].x + R(0, 24), R(5, 7), 1.6, (x, y) => bit(x, y, R(-1, .4), R(.7, 1.3), ['#8fd05c', '#6cb04c', '#e8d060'][Math.random()*3 | 0], 3, 4.5, 0));
  if (m.ride === 'balloon' && d.on && Math.sin(S.clock*2) > .2) puffs(gx, 3.2 + d.oy, 30, (x, y) => { bit(x, y, R(-.2, .2), R(-5, -3), Math.random() < .5 ? '#ffd23e' : '#ff8a2a', 4, .25, 0); light(x, y - .4, 3, '#ffb050', .06) });
  if (m.theme === 'lava' && !calm) puffs(cams[0].x + R(0, 24), -1.5, 5, (x, y) => bit(x, y, R(-.4, .4), R(-2.4, -1), Math.random() < .5 ? '#ffcf3f' : '#ff7a2a', 2, R(1.5, 3), -.2));
  if (m.ride === 'drill' && d.on) puffs(gx + 5.4, 4.3, 16, (x, y) => bit(x, y, R(-3, -1), R(-2, -1), '#8a8a9288', R(3, 6), .8, -.5));
  for (const w of m.winds || []) if (w[5]) { const on = Sim.gust(w); for (let i = 0; i < (on ? 4 : 1); i++) puffs(R(w[0] + .3, w[1] - .3), -1.4, on ? 60 : 12, (x, y) => bit(x, y, R(-.5, .5), on ? R(-13, -8) : R(-2, -.6), on ? ['#fff2b0', '#ffcf3f', '#ff8a3a', '#ffffffaa'][i] : '#ffcf3f', on ? R(3, 6) : 2, on ? .42 : .3, 4)); if (on) light((w[0] + w[1])/2, -.5, 5, '#ff9a4a', .05) } else if (Sim.gust(w)) puffs(R(w[0], w[0] + 1), R(w[2] + .2, w[3]), 60, (x, y) => bit(x, y, R(9, 14), R(-.3, .3), '#dfe6ff99', R(2, 3), .35, 0, { wide: 7 }));
  for (const s of S.solids) if (s.kind === 'hover') puffs(s.x + R(.2, s.w - .2), -s.y - s.h - .1, 20, (x, y) => bit(x, y, 0, R(1, 3), '#59d0e8', 3, .3, 0));
}

/* sound: only what happens near a player is loud */
const NAMES = ['jump', 'jump2', 'land', 'pop', 'shotgun', 'launch', 'boom', 'hit1', 'hit2', 'go', 'win', 'match', 'get', 'knock', 'heli', 'zap', 'clank', 'zip', 'boing', 'glass', 'alarm', 'swish', 'bonk', 'heal', 'freeze', 'warp', 'splash', 'tick', 'thunder', 'roar', 'trumpet', 'whale', 'neigh', 'jet'], LOOPS = { dock: 'rain', snow: 'wind', desert: 'wind', jungle: 'birds', castle: 'wind', manor: 'wind', cove: 'birds', lava: 'hum', fair: 'city', train: 'rails', airport: 'hum', moon: 'hum', street: 'city', roofs: 'city' };
const SONG = { dock: 'music2', airport: 'music2', snow: 'music2', moon: 'music2', desert: 'music3', jungle: 'music3', castle: 'music3', lava: 'music3', fair: 'music3', cove: 'music4', manor: 'music5' }, TUNES = { music: .2, music2: .24, music3: .12, music4: .095, music5: .1 }, snd = {}; for (const n of [...NAMES, 'music', 'music2', 'music3', 'music4', 'music5', 'birds', 'rain', 'wind', 'rails', 'hum', 'city']) { snd[n] = new Audio('snd/' + n + '.mp3'); snd[n].preload = 'auto' } for (const n of ['music', 'music2', 'music3', 'music4', 'music5', 'birds', 'rain', 'wind', 'rails', 'hum', 'city']) snd[n].loop = true;
const VOL = { jet: .4, whale: .5, neigh: .4, roar: .5, trumpet: .45, jump: .35, jump2: .35, land: .35, pop: .6, get: .45, heli: .5, shotgun: 1, hit2: 1, zap: .5, clank: .6, zip: .5, boing: .6, alarm: .4, swish: .5, tick: .5, thunder: .6, splash: .7, warp: .6 }; let sound = 0, loopOn = null;
const pool = {}; // a few players for each sound, used again and again: browsers only allow so many
function voice(n) { const p = pool[n] ||= []; let a = p.find(a => a.ended || a.paused && !a.fresh); if (!a) { if (p.length < 5) p.push(a = snd[n].cloneNode()); else { p.push(a = p.shift()); a.pause() } } if (a.currentTime) a.currentTime = 0; a.fresh = 1; return a }
function play(n, x, v = 1) { if (!S.mode || sound === 2 || !snd[n]) return; if (x > -1) { const d = Math.min(...S.R.filter(r => r.i < S.humans).map(r => Math.abs(r.x - x))); v *= clampN(1.25 - d/12, 0, 1) } if (v < .05) return; const a = voice(n); a.volume = clampN(v*(VOL[n] || .75)*.7, 0, 1); a.playbackRate = ['go', 'win', 'match', 'alarm', 'tick', 'heli'].includes(n) ? 1 : R(.93, 1.07); a.play().catch(() => {}).then(() => a.fresh = 0) }
const start = (a, v) => { a.volume = v; if (a.paused) a.play().catch(() => {}) };
function tune() { const n = paused || sound ? null : S.mode && S.phase !== 'done' ? SONG[S.map.theme] || 'music' : screen && touched ? 'music' : null; for (const k in TUNES) if (k === n) start(snd[k], TUNES[k]); else if (!snd[k].paused) snd[k].pause() }
function music() { tune(); ambience() }
function ambience() { const n = S.mode && !paused && sound < 2 && S.phase !== 'done' ? LOOPS[S.map.theme] : null; if (loopOn && loopOn !== n) snd[loopOn].pause(); loopOn = n; if (n) start(snd[n], n === 'rain' ? .34 : .16); tune() }
