/* The screens, the keys, the touch buttons and the main loop.
   Screens: title, modes, maps, lineup (choose your crook), settings, paused, results. An empty `screen` means a round is being played. */
const KEY = Input.race;
const CASTN = Art.CAST.length;
let skill = 1, place = -1, next = 0, brawl = false, duel = false, trial = false, heist = false, easy = false, players = 2, needs = [3, 5], screen = 'title', from = 'title', ready = [false, false], quiet = 0, touched = false, marks2 = true; // marks2: show where a leap will land
document.body.classList.toggle('touch', touch);

/* ---------- lettering: any element with data-t gets its words drawn as pixels, data-s dots big on a 1280 by 720 screen ---------- */
const size = n => Math.max(1, Math.round(n*(innerWidth > innerHeight ? Math.min(innerWidth/1280, innerHeight/720) : Math.min(innerWidth/620, innerHeight/900))));
const show1 = (v, s) => { const c = document.createElement('canvas'); c.width = v.width; c.height = v.height; c.getContext('2d').drawImage(v, 0, 0); c.style.width = v.width*s + 'px'; c.style.height = v.height*s + 'px'; c.setAttribute('aria-hidden', 'true'); return c };
const ptr = show1(Art.GUN.pistol[1], 1); ptr.id = 'ptr';
const aimAt = b => { const s = size(5), im = Art.GUN.pistol[1]; ptr.style.width = im.width*s + 'px'; ptr.style.height = im.height*s + 'px'; if (b && b.tagName === 'BUTTON' && !b.matches('.x,.arrow,#mr,#md,#mw,#bcpu,#settings button,#pb,#touch button,#how button')) b.append(ptr); else ptr.remove() };
function paint(el) {
  const d = el.dataset, t = d.t || ''; let s = size(d.v !== undefined && innerWidth < innerHeight ? 3 : +d.s || 3); const v = d.b ? Type.button(t, d.b, { w: 44 }) : Type.word(t, d.c || 'white', +d.e || 1), val = d.v ? Type.word(d.v, 'yellow', 1) : null; while (s > 1 && (v.width + (val ? val.width + 6 : 0))*s > innerWidth*.96) s--;
  el.replaceChildren(...(t ? [show1(v, s)] : []), ...(val ? [show1(val, s)] : [])); const full = t + (d.v ? ': ' + d.v : ''); if (el.tagName === 'BUTTON') { if (t.length > 1) el.setAttribute('aria-label', full) } else { el.setAttribute('role', el.tagName === 'H2' ? 'heading' : 'text'); el.setAttribute('aria-label', full) } if (document.activeElement === el) aimAt(el);
}
const write = (id, t, k) => { const e = $(id); e.dataset.t = t; if (k) e.dataset.c = k; paint(e) };
function letters() { for (const e of document.querySelectorAll('[data-t]')) paint(e); fixed() }
function fixed() { // the pieces that are not words: the way back, the big play arrow, the pause bars, the keys
  const px = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f((x, y, a, b, k) => { const q = c.getContext('2d'); q.fillStyle = k; q.fillRect(x, y, a, b) }); return c };
  for (const b of document.querySelectorAll('.x')) { b.setAttribute('aria-label', 'Back'); b.replaceChildren(show1(Type.button('x', 'red', { w: 21 }), size(3))) }
  const tri = px(30, 40, p => { for (const [e, k] of [[3, '#fff'], [2, Type.INK], [0, '#5be04a']]) for (let j = -e; j < 32 + e; j++) { const w = 24 - Math.abs(j - 15.5)*1.5; if (w + e*1.6 > 0) p(4 - e, 4 + j, Math.round(Math.max(1, w + e*2.4)), 1, k === '#5be04a' && j > 19 ? '#37a838' : k) } }); $('play').replaceChildren(show1(tri, size(3.4))); if (document.activeElement === $('play')) aimAt($('play'));
  const s = Math.max(1, Math.round(Math.min(innerWidth/420, innerHeight/235, 3))); $('pb').replaceChildren(show1(px(14, 16, p => { for (const x of [0, 8]) { p(x, 0, 6, 16, Type.INK); p(x + 1, 1, 4, 14, '#fff') } }), s));
  for (const p of [0, 1]) { const v = Type.keys([[[Input.cap(p, 'L'), Input.cap(p, 'R')], 'Lean and leap'], [[Input.cap(p, 'F')], 'Weapon']], p ? 'blue' : 'red'); $('k' + p).replaceChildren(show1(v, Math.min(size(2), Math.max(1, Math.floor(innerWidth*(players > 1 ? .48 : .96)/v.width))))); $('k' + p).setAttribute('aria-label', `${Input.cap(p, 'L')} and ${Input.cap(p, 'R')} lean and leap, ${Input.cap(p, 'F')} weapon`); $('k' + p).setAttribute('role', 'text') }
}
addEventListener('resize', () => { letters(); if (screen === 'modes') gameCards(); if ((S.mode || Ring.on) && screen === 'results') stand() }); addEventListener('focusin', e => aimAt(e.target)); addEventListener('focusout', () => ptr.remove());

/* ---------- moving between screens ---------- */
function show(name, focus) {
  screen = name; $('menu').hidden = !name; document.body.classList.toggle('on', !name && !!S.mode);
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== name;
  if (name) (focus && $(focus) || $(name).querySelector('[data-first]') || $(name).querySelector('button:not(.x)'))?.focus({ preventScroll: true }); else document.activeElement?.blur();
}
function blip(n = 'tick', v = .5) { if (!vol.e || !touched) return; const a = voice(n); a.volume = clampN(v*(VOL[n] || .75)*.7*vol.e, 0, 1); a.playbackRate = 1; a.play().catch(() => {}).then(() => a.fresh = 0) }
const go = (id, f) => $(id).onclick = () => { blip('get', .7); f() };

/* ---------- title, how to play, settings ---------- */
go('play', () => modes()); go('set', () => settings('title'));
const modes = () => { Ring.leave(); offBig(); easy = false; S.easy = 0; S.mode = 0; paused = false; music(); gameCards(); show('modes', heist ? 'ms' : brawl ? 'mw' : trial ? 'mt' : duel ? 'md' : 'mr') };
/* Two pictures to choose from, and one switch for how many play. */
let clock2 = 0; const live = [], moving = t => { clock2 = calm ? 1 : t; for (const f of live) f() };
function gameCards() {
  live.length = 0; const pic = (sky, ground, f) => { const c = document.createElement('canvas'); c.width = 132; c.height = 84; const x = c.getContext('2d'), p = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(a, b, w, h) }; p(0, 0, 132, 84, '#fff'); p(2, 2, 128, 80, Type.INK); x.imageSmoothingEnabled = false; const paint = () => { x.save(); x.beginPath(); x.rect(4, 4, 124, 76); x.clip(); p(4, 4, 124, 76, sky); f(x, p); x.restore() }; paint(); live.push(paint); return c }, own = (c, s) => { c.style.width = c.width*s + 'px'; c.style.height = c.height*s + 'px'; c.setAttribute('aria-hidden', 'true'); return c };
  const race = pic('#7fd4f4', '#4d505a', (x, p) => { const t = clock2; for (const [a, h] of [[8, 30], [26, 42], [46, 26], [64, 38], [86, 30], [106, 44], [128, 34]]) p(((a - t*9) % 140 + 140) % 140 - 14, 66 - h, 17, h, '#a9dff2'); x.drawImage(Art.truck, 76 + Math.sin(t*1.1)*5 | 0, 66 - Art.truck.height + 3 + (t*14 % 2 | 0)); p(4, 66, 124, 14, '#4d505a'); for (let i = 0; i < 4; i++) p(((i*36 - t*70) % 144 + 144) % 144 - 14, 72, 16, 2, '#e2b32c'); drawCrook(x, pick[0], 38 + Math.sin(t*1.7)*5, 67, 1, { pose: 'run', t }); if (players > 1) drawCrook(x, pick[1], 12 + Math.sin(t*1.3 + 2)*5, 67, 1, { pose: 'run', t: t + .3 }) }, 1), arena = pic('#f0a070', '#a8503f', (x, p) => { const t = clock2, q = t % 1.5, w = Math.floor(t/1.5) % 2, k = q < .16 ? 1 - q/.16 : 0, two = pick[players > 1 ? 1 : 2]; p(4, 30, 124, 30, '#e88f64'); p(4, 66, 124, 14, '#a8503f'); p(56, 58, 20, 8, '#5d3c22'); const hit = q > .1 && q < .6 ? Math.sin((q - .1)/.5*Math.PI) : 0; drawCrook(x, pick[0], 13 - (w ? hit*9 : k*3), 66 - (w ? hit*13 : 0), 1, { pose: 'aim', gun: 'shotgun', up: w ? hit*.7 : k*.4, kick: w ? hit*.6 : 0, t }); drawCrook(x, two, 99 + (w ? k*3 : hit*9), 66 - (w ? 0 : hit*13), 1, { pose: 'aim', gun: 'shotgun', up: w ? k*.4 : hit*.7, kick: w ? 0 : hit*.6, flip: 1, t }); if (k > .3) { const X = w ? 89 : 44; p(X - 4, 46, 9, 5, '#ffcf3f'); p(X - 2, 44, 5, 9, '#fff2b0') } if (q < .3) p(w ? 86 - q*150 : 41 + q*150, 48, 6, 2, '#fff2b0') }, 1);
  const fight = pic('#8f7ad8', '#5d5266', (x, p) => { p(4, 34, 124, 32, '#7a66c4'); p(4, 66, 124, 14, '#5d5266'); p(72, 58, 44, 8, '#cfc0d8'); p(72, 61, 44, 5, '#6d6078'); Ring.poster(x, clock2) }, 1);
  const sco = pic('#f08a5a', '#8d5563', (x, p) => { const t = clock2; for (const [a, h] of [[0, 34], [22, 24], [96, 30], [112, 40]]) p(a + 4, 66 - h, 18, h, '#d9775a'); p(4, 66, 124, 14, '#9c9fa8'); p(4, 66, 124, 3, '#eceae4'); const j = t*.7 % 1, hop = Math.sin(j*Math.PI)*12; x.drawImage(Loot.sackOf(1e5), 47, 32 - hop | 0, 21, 22); drawCrook(x, pick[0], 60, 67 - hop | 0, 1, { pose: 'run', t }); for (let i = 0; i < 5; i++) { const q = (t*.8 + i*.21) % 1; x.drawImage(Loot.NOTE, 48 - q*46 | 0, 44 - Math.sin(q*3)*22 + q*18 | 0) } drawCrook(x, pick[2], 12 + Math.sin(t*2)*4, 67, 1, { pose: 'run', t: t + .4 }) }, 1);
  const flat = innerWidth*1.1 > innerHeight, s = Math.max(1, Math.min(size(3), Math.floor((flat ? innerHeight*.38 : innerHeight*.098)/84*2)/2, Math.floor(innerWidth*(flat ? .215 : .6)/132*2)/2)), w = Math.max(2, Math.min(size(5), Math.floor(s*1.6))); $('who').style.gridAutoFlow = flat ? 'column' : 'row'; $('games').style.gridAutoFlow = flat ? 'column' : 'row'; $('ms').replaceChildren(own(sco, s), show1(Type.word('The Big Score', 'green', 2), Math.max(2, Math.min(w, Math.floor(s*132/84))))); $('mr').replaceChildren(own(race, s), show1(Type.word('Race', 'red', 2), w)); $('md').replaceChildren(own(arena, s), show1(Type.word('Duel', 'blue', 2), w)); $('mw').replaceChildren(own(fight, s), show1(Type.word('Brawl', 'orange', 2), w)); write('mp', players > 1 ? '< 2 players >' : '< 1 player >'); $('mt').hidden = players > 1; if (document.activeElement && !document.activeElement.offsetParent) $('mr').focus();
}
go('mp', () => { players = 3 - players; trial = false; keep(); gameCards(); aimAt($('mp')) });
go('mp2', () => { easy = true; duel = brawl = heist = trial = false; keep(); maps() });
go('mt', () => { trial = true; duel = brawl = heist = false; players = 1; keep(); maps() });
go('ms', () => { heist = true; duel = trial = brawl = false; keep(); lobby() });
for (const [id, d] of [['mr', false], ['md', true]]) go(id, () => { duel = d; trial = brawl = heist = false; keep(); if (duel) lineup(); else maps() });
go('mw', () => { brawl = true; duel = trial = heist = false; keep(); Ring.pickScreen() }); go('bcpu', () => { Ring.more(); document.activeElement?.blur() });
function settings(back) { from = back; $('settings').classList.toggle('dim', back === 'paused'); rows(); show('settings') }
const cycle = (list, v, d = 1) => list[(list.indexOf(v) + d + list.length) % list.length], LOUD = [0, .5, 1], loudness = v => ({ 0: 'Off', .5: 'Low', 1: 'Full' })[v];
const ROWS = {
  bots: [() => ({ 0: 'None', .5: 'Easy', 1: 'Normal', 2: 'Hard' })[skill], d => skill = cycle([0, .5, 1, 2], skill, d)],
  need: [() => needs[0] + (needs[0] > 1 ? ' points' : ' point'), d => needs[0] = cycle([1, 3, 5], needs[0], d)],
  needd: [() => needs[1] + ' points', d => needs[1] = cycle([3, 5, 7], needs[1], d)],
  tw: [() => S.twists ? 'On' : 'Off', () => S.twists = !S.twists],
  bl: [() => String(Ring.lives), () => Ring.livesNext()],
  bi: [() => Ring.items ? 'On' : 'Off', () => Ring.itemsNext()],
  mb: [() => loudness(vol.m), d => { vol.m = cycle(LOUD, vol.m, d); music() }],
  se: [() => loudness(vol.e), d => { vol.e = cycle(LOUD, vol.e, d); Ring.loud(); music() }],
  sh: [() => ({ 0: 'Off', .5: 'Low', 1: 'Full' })[shakes], d => { shakes = cycle(LOUD, shakes, d); if (shakes) Input.rumble(0, .7, 160) }],
  lm: [() => marks2 ? 'On' : 'Off', () => marks2 = !marks2]
};
function rows() { for (const id in ROWS) { $(id).dataset.v = ROWS[id][0](); paint($(id)) } }
const turnRow = (id, d = 1) => { ROWS[id][1](d); rows(); keep(); blip() }; for (const id in ROWS) $(id).onclick = () => turnRow(id);
const hush = () => { [vol.m, vol.e] = vol.m && vol.e ? [0, vol.e] : vol.e ? [0, 0] : [1, 1]; Ring.loud(); music(); keep(); if (screen === 'settings') rows() }; // M: everything, no music, nothing
/* ---------- changing the keys: pick one, then press the key you want ---------- */
const DOES = { race: [['L', 'Lean left'], ['R', 'Lean right'], ['F', 'Weapon']], brawl: [['l', 'Left'], ['r', 'Right'], ['u', 'Jump'], ['d', 'Down'], ['a', 'Attack'], ['b', 'Special'], ['s', 'Shield']] }; let asking = null;
function keysScreen(focus) {
  const word = (t, c, s) => show1(Type.word(t, c, 1), size(s)), boxes = []; for (const n in DOES) { const cells = [], h = document.createElement('p'); h.append(word(n === 'race' ? 'Race and duel' : 'Brawl', 'yellow', 2.4)); cells.push(h); for (const [k, t] of DOES[n]) { const w = document.createElement('p'); w.append(word(t, 'white', 2.4)); cells.push(w); for (const p of [0, 1]) { const b = document.createElement('button'), id = p + k, me = asking && asking[0] === n && asking[1] === id; b.id = `key-${n}-${id}`; b.append(show1(Type.button(me ? 'Press a key' : Input.letter(Input.main[n][id]), me ? 'green' : p ? 'blue' : 'red', { w: 34, white: me ? 1 : 0 }), size(2))); b.setAttribute('aria-label', `Player ${p + 1}, ${t}: ${Input.letter(Input.main[n][id])}`); b.onclick = () => { asking = [n, id]; blip(); keysScreen(b.id) }; cells.push(b) } } const d = document.createElement('div'); d.append(...cells); boxes.push(d) }
  $('keylist').replaceChildren(...boxes); $('kreset').hidden = !Input.changed(); show('keys', focus);
}
go('kb', () => { asking = null; keysScreen() }); go('kreset', () => { Input.reset(); keysScreen() });
function asked(e) { e.preventDefault(); const [n, id] = asking; asking = null; if (e.code !== 'Escape') blip(Input.change(n, id, e.code) ? 'get' : 'bonk', .7); keysScreen(`key-${n}-${id}`) }
const keep = () => Save.put({ fight: brawl, heist, duel, trial, pick: mine || pick, skill, place, needs, players, twists: S.twists, vol: [vol.m, vol.e], shakes, marks: marks2 });
const back = () => { blip('swish', .5); if (screen === 'keys') { asking = null; show('settings', 'kb') } else if (screen === 'settings') show(from, from === 'title' ? 'set' : 'pset'); else if (screen === 'modes' || screen === 'how' || screen === 'fence' || screen === 'ways') home(); else if (screen === 'lobby') modes(); else if (screen === 'page') { if (quiet < performance.now()) lobby() } else if (screen === 'fighters') Ring.screenBack ? Ring.unphase() : modes(); else if (screen === 'stages') Ring.pickScreen(); else if (screen === 'bhow') home(); else if (screen === 'maps') modes(); else if (screen === 'lineup') heist ? lobby() : duel ? modes() : maps(); else if (screen === 'paused') pause(); else if (screen === 'results' && quiet < performance.now()) home() };
for (const b of document.querySelectorAll('.x')) b.onclick = back;
function home() { Ring.leave(); offBig(); S.easy = 0; S.mode = 0; idle = 0; paused = false; music(); show('title') }

/* ---------- choosing a map ---------- */
function look() { const t = place < 0 ? 0 : trial ? Trial.best(MAPS[place].name) : Save.d.best?.[MAPS[place].name]; write('mname', place < 0 ? 'All 14 maps' : MAPS[place].name); $('best').dataset.v = place < 0 ? '' : t > 0 ? t.toFixed(trial ? 2 : 1) : 'None'; write('best', place < 0 ? 'A new one every round' : 'Best time', place < 0 ? 'yellow' : 'white') }
function turn(d) { const n = MAPS.length + 1; do { place = Scene.mod(place + 1 + d, n) - 1; Scene.goal.map += d } while (trial && place < 0 && d); look(); if (d) blip() }
function maps() { if (trial && place < 0) place = 0; S.mode = 0; paused = false; music(); Scene.goal.map = Scene.slide.map = place + 1; look(); show('maps') }
go('mgo', () => { keep(); lineup() }); $('mleft').onclick = () => turn(-1); $('mright').onclick = () => turn(1);
$('maps').onclick = e => { if (e.target !== $('maps')) return; if (e.clientY < innerHeight*.22 || e.clientY > innerHeight*.62) return; const k = Scene.hitCard(e.clientX*W/innerWidth); if (k) turn(k); else $('mgo').click() };

/* ---------- choosing crooks: both players at once, each with their own keys ---------- */
const others = () => { // the computer racers are whoever is left
  const f = Art.CAST.map((_, i) => i).filter(i => i !== pick[0] && i !== pick[1]); [pick[2], pick[3]] = [f[(pick[0] + 1) % f.length], f[(pick[1] + 5) % f.length]]; if (pick[2] === pick[3]) pick[3] = f[(f.indexOf(pick[2]) + 1) % f.length];
};
function apart() { if (pick[0] === pick[1]) pick[1] = (pick[1] + 1) % CASTN; others() }
function lineup() { S.mode = 0; paused = false; ready = [false, false]; music(); apart(); for (const p of [0, 1]) Scene.goal[p] = Scene.slide[p] = pick[p]; $('lineup').classList.toggle('solo', players < 2); fixed(); faces(); show('lineup') }
function faces() {
  for (const p of [0, 1]) { write('n' + p, Art.CAST[pick[p]].n, players < 2 ? 'white' : COL[p]); const b = $('ok' + p); b.replaceChildren(show1(Type.button(ready[p] ? 'Ready!' : 'Ready?', ready[p] ? 'green' : p ? 'blue' : 'red', { white: ready[p] ? 1 : 0, w: 50 }), size(2))); b.setAttribute('aria-label', 'Player ' + (p + 1) + (ready[p] ? ' is ready' : ', ready?')); b.hidden = players < 2 }
  $('low1').hidden = players < 2;
}
function move(p, d) { ready[p] = false; do { pick[p] = Scene.mod(pick[p] + d, CASTN); Scene.goal[p] += d } while (players > 1 && pick[p] === pick[1 - p]); if (players < 2) apart(); else others(); faces(); blip() }
function lock(p, on = !ready[p]) { ready[p] = on; faces(); blip(on ? 'get' : 'tick', .7); if (ready[0] && (ready[1] || players < 2)) setTimeout(() => { if (screen === 'lineup' && ready[0] && (ready[1] || players < 2)) begin(players) }, 480) }
for (const p of [0, 1]) $('ok' + p).onclick = () => lock(p);
$('lineup').onclick = e => { if (e.target.closest('button') || e.clientY < innerHeight*.27 || e.clientY > innerHeight*.73) return; const [p, k] = Scene.hitCrook(e.clientX*W/innerWidth, players > 1); if (!k) lock(p); else for (let n = Math.abs(k); n--;) move(p, Math.sign(k)) };
go('go', () => begin(players));

/* ---------- a match ---------- */
function begin(h, score, n) {
  if (!Save.d.learned && !S.demo && !window.noCard) return Lesson.start(h, () => { met[h + 'r'] = met['t'] = 1; begin(h, score, n) }); S.demo = false; S.easy = 0; Replay.forget(); if (heist) return newRun(h);   if (!score) next = Save.d.at ?? next; /* carry on after the last map seen, even after quitting or closing the page */
  S.mode = h; paused = false; S.duel = duel; S.trial = trial; S.easy = easy ? 1 : 0; S.need = easy ? 99 : trial ? 1 : needs[duel ? 1 : 0]; S.from = n ? S.from : Math.random()*ARENAS.length | 0; keep(); show(''); hold = slow = 0;
  S.order = place < 0 ? MAPS.map((_, i) => (i + next) % MAPS.length) : [place]; Sim.start(h, trial || easy ? 0 : h === 1 && !skill || duel && !skill ? 1 : skill, score, n); music(); const id = trial ? 't' : h + (duel ? 'd' : 'r'); if (!score && !touch && !met[id] && !window.noCard) { met[id] = 1; how() }
}
/* ---------- the card before the first race: what the keys do and how to win ---------- */
const met = {}; let set2 = [0, 0];
function how() { // the race waits behind it until everybody has pressed their weapon key
  paused = true; set2 = [0, 0]; const n = S.humans, pic = (p, k) => { const v = document.createElement('canvas'); v.width = 56; v.height = 54; const x = v.getContext('2d'); x.imageSmoothingEnabled = false; x.translate(28, k === 1 ? 26 : 50); if (k < 2) x.rotate(k ? .75 : .5); drawCrook(x, pick[p], -10, k === 1 ? 24 : 0, 1, k === 2 ? { pose: 'aim', gun: 'pistol' } : { kick: k ? .3 : 0 }); if (k === 1) { x.fillStyle = '#fff'; for (const [a, b, h] of [[-9, 27, 7], [-2, 29, 9], [5, 27, 7]]) x.fillRect(a, b, 2, h) } return v };
  $('hows').replaceChildren(...[...Array(n).keys()].map(p => { const box = document.createElement('div'), col = p ? 'blue' : 'red', s = size(n > 1 ? 2 : 3), key = t => show1(Type.button(t, col, { w: t.length > 1 ? 40 : 18 }), s), K = ['L', 'R', 'F'].map(k => Input.cap(p, k)), cell = (...a) => { const e = document.createElement('span'); e.append(...a); return e };
    const b = document.createElement('button'); b.id = 'rd' + p; b.onclick = () => set(p); box.append(...[0, 1, 2].map(k => show1(pic(p, k), size(n > 1 ? 2 : 3))), cell(key(K[0]), key(K[1])), cell(key(K[0]), key(K[1])), cell(key(K[2])), ...['Hold to lean', 'Let go to leap', 'Tap for weapon'].map(t => show1(Type.word(t, 'white', 1), size(2))), b); return box }));
  const need = S.need, lines = S.big ? ['Get the bag to the ' + RIDES[S.map.ride].replace('!', ''), n > 1 ? 'Hits spill money. With empty hands, the weapon key throws the bag' : 'Every hit spills money, and anybody can pick it up'] : trial ? ['Get to the ' + RIDES[S.map.ride].replace('!', '') + ' as fast as you can'] : duel ? ['Knock the other one off', 'First to ' + need + ' wins'] : ['Get to the getaway to score', 'First to ' + need + (need > 1 ? ' getaways' : ' getaway') + ' wins. No winning on a tie'];
  $('goal').replaceChildren(...lines.map((t, i) => { const v = Type.word(t, i ? 'white' : 'yellow', 1); return show1(v, Math.max(1, Math.min(size(3), Math.floor(innerWidth*.96/v.width)))) })); $('how').setAttribute('aria-label', 'Hold a lean key to lean, let go to leap, tap the weapon key to shoot. ' + lines.join('. ')); sets(); show('how');
}
function sets() { for (let p = 0; p < S.humans; p++) { const b = $('rd' + p); b.replaceChildren(show1(Type.button(set2[p] ? 'Ready!' : `Press ${Input.cap(p, 'F')} to start`, set2[p] ? 'green' : p ? 'blue' : 'red', { white: set2[p], w: 60 }), size(3))); b.setAttribute('aria-label', set2[p] ? 'Ready' : `Player ${p + 1}, press ${Input.cap(p, 'F')} to start`) } }
function set(p) { if (screen !== 'how' || p >= S.humans || set2[p]) return; set2[p] = 1; sets(); blip('get', .7); if (set2.slice(0, S.humans).every(Boolean)) setTimeout(() => { if (screen !== 'how') return; for (const k in Sim.keys) Sim.keys[k] = 0; for (const r of S.R) r.fHeld = 1; paused = false; wipe = calm ? 0 : 1; show(''); music() }, 350) }

function pause() {
  if (S.demo && S.big) return home(); if (Lesson.on) return Lesson.stop();
  if (Ring.on) return Ring.pause();
  if (!S.mode || S.phase === 'done') return; paused = !paused; late.clear(); for (const k in Sim.keys) Sim.keys[k] = 0;
  if (paused) { $('redo').hidden = !trial; write('pinfo', S.big ? `${S.map.name}, ${Heist.cash(Heist.run.bag)} in the bag` : trial ? S.map.name : `${S.map.name}, round ${S.n + 1}, first to ${S.need}`); show('paused') } else show(''); music();
}
go('res', pause); go('redo', () => Ring.on ? Ring.begin() : begin(1)); go('pset', () => settings('paused')); go('quit', home); $('pb').onclick = pause;

/* ---------- The Big Score: the lobby, the fence, the two ways on and the front page ---------- */
let mine = null; // your own four crooks, put back when the run is over
function offBig() { if (S.big) S.big = null; S.demo = false; if (mine) { pick = mine; mine = null } }
const hot2 = b => { b.onpointerenter = e => { if (e.pointerType === 'mouse') b.focus({ preventScroll: true }) }; return b }, line = (t, k, s, e = 1) => show1(Type.word(t, k, e), Math.max(1, Math.min(size(s), Math.floor(innerWidth*.94/Math.max(1, Type.width(t))))));
function lobby() { offBig(); S.mode = 0; paused = false; music(); const old = Heist.load(Save.d.run), b = Save.d.big; $('lgo').hidden = !old; if (old) { $('lgo').dataset.t = `Carry on, ${Heist.cash(old.bag)}`; paint($('lgo')); players = old.humans } write('lbest', b?.best ? `Best so far ${Heist.cash(b.best)}` : 'One bag. Six getaways. One seat on the last chopper'); show('lobby', old ? 'lgo' : 'lnew') }
go('lgo', () => { players = Heist.run.humans; leg() }); go('ldemo', () => demo()); go('lnew', () => { Save.put({ run: null }); lineup() });
let idle = 0; function demo() { // the game plays itself, from the bank to the last roof
  heist = true; S.demo = true; Heist.fresh(Math.random() < .5 ? 1 : 2, pick); leg() }
const self = (f, ms) => { const n = self.n = (self.n || 0) + 1; setTimeout(() => { if (S.demo && self.n === n) f() }, ms) };
function newRun(h) { Heist.fresh(h, pick); leg() }
function leg() { // off to the next getaway of the run
  const R = Heist.run, base = skill || .5, up = [-.5, -.5, -.5, 0, 0, 0, 0][Math.min(6, R.leg)]; mine ||= [...pick]; pick = R.cast.slice(0, 4); while (pick.length < 4) pick.push(Art.CAST.findIndex((_, i) => !pick.includes(i))); Save.put({ run: S.demo ? Save.d.run : R }); duel = trial = false; S.big = Heist; S.mode = R.humans; paused = false; S.duel = S.trial = false; S.need = 99; S.order = [0]; hold = slow = 0; keep(); Loot.reset(R.bag); show(''); wipe = calm ? 0 : 1;
  Replay.forget(); Sim.start(R.humans, S.demo ? .5 : Math.max(.5, Math.min(2, base + up)), null, R.leg); if (S.demo) for (const r of S.R) r.skill = r.i < R.humans ? 2 : .5; music(); const id = 'b' + R.humans; if (!touch && !met[id] && !window.noCard && !S.demo) { met[id] = 1; how() }
}
Heist.over = () => { // the ride has gone
  if (Heist.final) return page(); const o = Heist.settle(); if (o.end) return page(); Save.put({ run: S.demo ? Save.d.run : Heist.run }); fence(o) };
function fence(o) { // the shop: what is left in the bag can be spent, but it is your score as well
  const R = Heist.run; S.mode = 0; quiet = performance.now() + 550; music(); write('fhead', o.safe ? 'Got away!' : 'Missed it!', o.safe ? 'green' : 'red'); const left = 3 - R.miss;
  write('fsub', o.safe ? o.robbed > 300 ? `You robbed them of ${Heist.cash(o.robbed)}. Spend some?` : o.stolen > 300 ? `They took ${Heist.cash(o.stolen)} of it. Spend some?` : 'Spend some of it?' : `Half of it is gone. ${left === 1 ? 'One ticket' : left + ' tickets'} left`); goods('fgo'); show('fence', 'fgo'); if (S.demo) self(() => { const b = [...$('goods').children].filter(b => !b.classList.contains('got'))[Math.random()*3 | 0]; b?.focus(); self(() => { if (R.bag > 3500) b?.click(); self(() => $('fgo').onclick(), 1500) }, 900) }, 1300) }
function goods(focus) {
  const R = Heist.run, wide = innerWidth > innerHeight, s = size(wide ? 2 : 2); write('fbag', Heist.cash(R.bag), 'yellow'); $('goods').replaceChildren(...R.shelf.map(k => { const G = Heist.GOODS[k], got = R.gear[k] || k === 'bribe' && R.bribe, p = Heist.price(k), b = hot2(document.createElement('button')), v = Loot.GOOD[k], pair = Heist.pairs(k)[0]; b.id = 'buy-' + k; b.className = 'card' + (got ? ' got' : '');
    const words = wrapped(G.t, 112).map(t => show1(Type.word(t, 'white', 1), s)); b.append(show1(v, size(wide ? 5 : 3)), line(G.n, 'white', 3, 1), got ? line('Yours', 'green', 3) : line(Heist.cash(p), p > R.bag ? 'red' : 'yellow', 3), ...words); if (pair && !got) b.append(line('Good with the ' + Heist.GOODS[pair].n.toLowerCase().replace('good ', '').replace('money ', ''), 'green', 2)); b.setAttribute('aria-label', `${G.n}, ${got ? 'bought' : Heist.cash(p)}. ${G.t}`);
    b.onclick = calmDown(() => { if (got) return; if (Heist.buy(k)) { blip('match', .5); Input.rumble(0, .4, 80) } else blip('bonk', .7); goods(b.id) }); return b })); if (focus) $(focus)?.focus({ preventScroll: true });
}
const wrapped = (t, max) => { const out = ['']; for (const w of t.split(' ')) { const n = out.at(-1) ? out.at(-1) + ' ' + w : w; if (Type.width(n) > max && out.at(-1)) out.push(w); else out[out.length - 1] = n } return out };
$('fgo').onclick = () => { if (quiet > performance.now()) return; blip('get', .7); Save.put({ run: S.demo ? Save.d.run : Heist.run }); if (Heist.final) leg(); else waysOn() };
function waysOn() {
  const R = Heist.run, wide = innerWidth > innerHeight, mad = Heist.angry(); quiet = performance.now() + 250; write('wsub', mad.length ? `${mad.map(q => Art.CAST[q.c].n).join(' and ')} ${mad.length > 1 ? 'are' : 'is'} coming for you either way` : `Getaway ${R.leg + 1} of ${R.legs}`, mad.length ? 'red' : 'white');
  $('two').replaceChildren(...R.ways.map((w, n) => { const m = MAPS[w.map], b = hot2(document.createElement('button')), v = document.createElement('canvas'), s = size(wide ? 2.4 : 2); v.width = 160; v.height = 90; thumb(m, v, 1); const x = v.getContext('2d'); x.fillStyle = Type.INK; x.fillRect(0, 0, 160, 2); x.fillRect(0, 88, 160, 2); x.fillRect(0, 0, 2, 90); x.fillRect(158, 0, 2, 90);
    b.className = 'card'; b.id = 'way' + n; b.append(show1(v, s), line(m.name, 'white', 4, 2), line('Ride: ' + RIDES[m.ride].replace('!', ''), 'white', 2.6), line(Heist.TROUBLE[w.trouble][0], w.trouble === 'quiet' ? 'green' : 'orange', 2.6), line(`${Heist.cash(w.pay)} lying about`, 'yellow', 2.6)); b.setAttribute('aria-label', `${m.name}, ${RIDES[m.ride]} ${Heist.TROUBLE[w.trouble][0]}. ${Heist.cash(w.pay)} on the way`); b.onclick = calmDown(() => { R.way = { map: w.map, trouble: w.trouble }; blip('get', .7); leg() }); return b })); show('ways', 'way0'); if (S.demo) self(() => { const b = $('way' + (Math.random()*2 | 0)); b.focus(); self(() => b.click(), 1100) }, 1500);
}
function page() { // the front page: what you really did
  const R = Heist.run, v = Loot.paper(R), wide = innerWidth > innerHeight, was = Save.d.big || {}, s = Math.max(1, Math.floor(Math.min(innerWidth*.96/v.width, innerHeight*(wide ? .82 : .6)/v.height)*2)/2), demo = S.demo; S.mode = 0; S.demo = false; quiet = performance.now() + 1600; mash = 1; if (!demo) Save.put({ run: null, big: { best: Math.max(was.best || 0, R.ending && !['left', 'roof', 'fallen'].includes(R.ending) ? R.bag : 0), runs: (was.runs || 0) + 1 } }); offBig();
  $('paper').replaceChildren(show1(v, s)); $('paper').setAttribute('aria-label', Loot.headline(R)[0].slice(1).join('. ')); blip('match', .7); show('page'); music(); if (demo) { heist = true; clearTimeout(page.t); page.t = setTimeout(() => { if (screen === 'page') home() }, 9000) }
}
let mash = 0; const again = f => () => { if (quiet > performance.now()) { if (mash) quiet = Math.max(quiet, performance.now() + 800); return } mash = 0; blip('get', .7); f() }; // still mashing from the ladder? Then the page stays until you have looked at it
$('pagain').onclick = again(() => newRun(players)); $('pmenu').onclick = again(home);

/* ---------- the results ---------- */
let champ = 0; const stand = () => { const v = $('podium'), s = Math.min(size(v.width > 110 ? 3 : 3.5), Math.max(1, Math.floor(innerWidth*.96/v.width))); v.style.width = v.width*s + 'px'; v.style.height = v.height*s + 'px' };
function finish() {
  champ = S.winner; const pair = S.humans === 2, won = Save.d.won || [0, 0], you = champ === 0 && S.humans === 1; if (pair && champ < 2) { won[champ]++; Save.put({ won }) } if (!S.duel && !trial) next = (next + S.n + 1) % MAPS.length;
  write('head', trial ? (S.took || 0).toFixed(2) + ' seconds' : `${nameOf(champ)} ${you ? 'win' : 'wins'}!`, trial ? Trial.fresh ? 'green' : 'white' : COL[champ]); write('lead', trial ? Trial.fresh ? Trial.was ? `New best! It was ${Trial.was.toFixed(2)}` : 'New best!' : `Best time ${Trial.was.toFixed(2)}` : pair && won[0] + won[1] > 1 ? won[0] === won[1] ? `${won[0]} matches each` : `Player ${won[0] > won[1] ? 1 : 2} leads ${Math.max(...won)} to ${Math.min(...won)} in matches` : '');
  drawPodium($('podium'), champ); $('podium').setAttribute('aria-label', S.R.map(r => `${nameOf(r.i)} ${S.score[r.i]}`).join(', ')); stand(); quiet = performance.now() + 900; show('results'); music();
}
const calmDown = f => () => { if (quiet > performance.now()) return; blip('get', .7); f() }; // the keys you were just mashing don't count yet
$('again').onclick = calmDown(() => Ring.on ? Ring.begin() : begin(S.humans)); $('change').onclick = calmDown(() => Ring.on ? Ring.pickScreen() : duel ? lineup() : maps()); $('main').onclick = calmDown(home);

/* ---------- keys ---------- */
function prompts() { // somebody picked up something else: name the new buttons
  fixed(); if (screen === 'how') { const was = set2; how(); set2 = was; sets() } }
function menuPad(p, k) { // a controller in the menus
  idle = 0; if (S.demo) return home();
  tune(); if (k === 'start') k = 'a'; if (k === 'b' && screen === 'stages') return back(); if (screen === 'fighters' || screen === 'stages' || screen === 'bhow') { if (!Ring.menuDo(p, k) && k === 'b') back(); return } if (k === 'x' || k === 'y') return;
  const F = k === 'a', step = k === 'l' || k === 'u' ? -1 : k === 'r' || k === 'd' ? 1 : 0; if (screen === 'how') { if (F) set(S.humans > 1 ? p : 0); return } if (screen === 'lineup') { if (k === 'b') ready[p] ? lock(p) : back(); else if (F) lock(p); else if (k === 'l' || k === 'r') move(p, step); return } if (k === 'b') return back();
  if (screen === 'maps') { if (F) $('mgo').click(); else turn(step); return } if (screen === 'settings' && (k === 'l' || k === 'r')) { const id = document.activeElement?.id; if (ROWS[id]) return turnRow(id, step) } const list = [...$(screen).querySelectorAll('button:not(.x)')].filter(b => b.offsetParent), at = list.indexOf(document.activeElement); if (!list.length) return;
  if (F) (list[at] || $(screen).querySelector('[data-first]') || list[0]).click(); else { list[at < 0 ? 0 : (at + step*(screen === 'keys' && (k === 'u' || k === 'd') ? 2 : 1) + list.length*2) % list.length].focus(); blip() }
}
function menuKey(e) {
  if (asking) return asked(e); const k = KEY[e.code], enter = e.code === 'Enter' || e.code === 'Space', repeat = e.repeat; if (e.code === 'Escape' || e.code === 'Backspace') { e.preventDefault(); if (!repeat) back(); return } if (e.code === 'KeyM' && !repeat) return hush(); if (k) Input.typing(k[0]);
  if (Ring.menuKey(e)) return; if (screen === 'how') { e.preventDefault(); if (repeat) return; if (enter) { for (let p = 0; p < S.humans; p++) set(p) } else if (k && (S.humans < 2 || k[1] === 'F')) set(S.humans < 2 ? 0 : +k[0]); return }
  if (screen === 'lineup' && k && !enter) { e.preventDefault(); const p = players > 1 ? +k[0] : 0; if (e.code === 'ArrowUp') return; if (k[1] === 'F') { if (!repeat) lock(p) } else move(p, k[1] === 'L' ? -1 : 1); return }
  if (screen === 'maps' && k && !enter) { e.preventDefault(); if (e.code === 'ArrowUp') return; if (k[1] === 'F') { if (!repeat) $('mgo').click() } else turn(k[1] === 'L' ? -1 : 1); return }
  if (enter && !$(screen).contains(document.activeElement)) { e.preventDefault(); if (!repeat) $(screen).querySelector('[data-first],button:not(.x)').click(); return }
  if (!k || enter) return; e.preventDefault(); const list = [...$(screen).querySelectorAll('button:not(.x)')].filter(b => b.offsetParent), at = list.indexOf(document.activeElement), step = { ArrowUp: -1, ArrowDown: 1 }[e.code] || (k[1] === 'L' ? -1 : k[1] === 'R' ? 1 : 0); if (!list.length) return; if (screen === 'settings' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight') && ROWS[document.activeElement?.id]) return turnRow(document.activeElement.id, step);
  if (!step) { if (!repeat) (list[at] || $(screen).querySelector('[data-first]') || list[0]).click(); return } list[at < 0 ? 0 : (at + step*(screen === 'keys' && e.code !== 'ArrowLeft' && e.code !== 'ArrowRight' && e.code.startsWith('Arrow') ? 2 : 1) + list.length*2) % list.length].focus(); blip();
}
addEventListener('pointerdown', e => { idle = 0; if (S.demo) { e.preventDefault(); home(); return } touched = true; Replay.stop(); if (screen) tune() });
// a tap shorter than one picture still counts: letting go waits until the game has seen the press for three steps (1/40 second)
const seen = {}, late = new Set(); const down = k => { Sim.keys[k] = 1; seen[k] = 0; late.delete(k) }, lift = k => { if (Sim.keys[k] && seen[k] < 3 && S.mode && !paused) late.add(k); else Sim.keys[k] = 0 }, stepped = () => { for (const k in seen) if (seen[k] < 3) seen[k]++; for (const k of late) if (seen[k] >= 3) { Sim.keys[k] = 0; late.delete(k) } };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; idle = 0; if (S.demo) { e.preventDefault(); if (!e.repeat) home(); return } touched = true; if (Replay.on) { e.preventDefault(); if (!e.repeat) Replay.stop(); return } if (screen) { tune(); return menuKey(e) }
  if (Ring.on && Ring.key(e, 1)) return e.preventDefault(); const k = Ring.on ? 0 : KEY[e.code]; if (k) { e.preventDefault(); if (!e.repeat) { Input.typing(k[0]); down(k) } } else if (e.code === 'Escape' && !e.repeat) pause(); else if (e.code === 'KeyM' && !e.repeat) hush();
});
addEventListener('keyup', e => { if (Ring.on) return void Ring.key(e, 0); const k = KEY[e.code]; if (k) lift(k) }); addEventListener('blur', () => { if ((S.mode || Ring.on) && !paused && !screen && !Replay.on) pause() }); addEventListener('contextmenu', e => e.preventDefault());
for (const b of document.querySelectorAll('.screen button:not(.x):not(.arrow)')) b.onpointerenter = e => { if (e.pointerType === 'mouse') b.focus({ preventScroll: true }) };
for (const b of document.querySelectorAll('#touch button')) { b.onpointerdown = () => down(b.dataset.k); b.onpointerup = b.onpointercancel = b.onpointerleave = () => lift(b.dataset.k) }

/* ---------- the main loop ---------- */
let last = 0, acc = 0; function frame(t) {
  requestAnimationFrame(frame); Input.poll(); try { picture(t) } finally { Input.note(Math.min(.08, 1/60)) } }
function picture(t) {
  tighten(.016); if (S.mode && !paused && !screen) pace(t - last); const wall = Math.min(.08, (t - last)/1000 || 0), real = wall*(S.twist === 'fast' ? 1.5 : 1); last = t; if (Replay.on) return Replay.show(wall); if (Ring.on) { Ring.frame(wall); if (screen === 'bhow') Ring.howTo(t/1000); return } // asked for first, so one bad frame can't stop the game
  if (screen && !S.mode) { // the menus have their own picture
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const s = t/1000; if (screen === 'title') { Scene.title(s); if ((idle += wall) > 45 && document.hasFocus() && !calm) { idle = 0; demo() } } else if (screen === 'maps') Scene.maps(s, wall); else if (screen === 'fighters') Ring.fighters(s, wall); else if (screen === 'stages') Ring.stages(s); else if (screen === 'lineup') Scene.crooks(s, wall, players > 1, ready); else { Scene.tilted(s, !['modes', 'settings', 'keys', 'fence', 'ways', 'page'].includes(screen)); if (screen === 'fence' || screen === 'ways') Scene.shade(.25, .87); if (screen === 'settings' || screen === 'keys') Scene.shade(.18, .84); if (screen === 'modes') { Scene.shade(.2, .8); moving(s) } } return }
  if (!paused && S.phase !== 'done') {
    let dt = real; if (hold > 0) { hold -= real; dt = real*.05 } else if (slow > 0) { slow -= real; dt = real*.35 } // a short freeze on hard hits, slow motion when somebody gets away
    acc += dt; while (acc > Sim.DT) { Sim.tick(); Trial.tick(); Lesson.tick(); stepped(); acc -= Sim.DT } mix = acc/Sim.DT; scroll += dt; shake = Math.max(0, shake - real); wipe = Math.max(0, wipe - real*1.7); bolt = Math.max(0, bolt - real*1.6); ambient(dt); moveBits(dt); Critters.move(dt); if (!trial && !S.demo && !Lesson.on) Replay.record();
    if (Light.MOOD[S.map.theme].rain && !calm && Math.random() < real/9) { bolt = .4; setTimeout(() => play('thunder', -1, .8), 500) }
    if (!S.mode && S.phase === 'over' && S.t > 2.5) S.score = [0, 0, 0, 0];
  } events(); draw(real);
}
const boot = d => {
  d ||= Save.d; if (Array.isArray(d.pick) && d.pick.length === 4 && d.pick.every(n => Art.CAST[n])) pick = d.pick; if ([0, .5, 1, 2].includes(d.skill)) skill = d.skill; if (Number.isInteger(d.place) && d.place >= -1 && d.place < MAPS.length) place = d.place; if (d.next) next = d.next;
  duel = d.duel === true; brawl = d.fight === true; heist = d.heist === true; Ring.load(d); if (Array.isArray(d.needs) && d.needs.length === 2 && d.needs.every(n => [1, 3, 5, 7].includes(n))) needs = d.needs; if (d.players === 1) players = 1; trial = d.trial === true && !duel && players === 1; S.twists = !!d.twists; if (!d.learned && (d.won || d.best)) Save.put({ learned: true }); if (Array.isArray(d.vol) && d.vol.length === 2 && d.vol.every(v => LOUD.includes(v))) [vol.m, vol.e] = d.vol; if (LOUD.includes(d.shakes)) shakes = d.shakes; if (d.marks === false) marks2 = false; others(); S.order = null; Sim.start(0, 1); S.mode = 0; Scene.makeCards(); letters(); faces(); show('title'); requestAnimationFrame(frame); document.body.classList.add('booted');
  if (d.mode) { begin(d.mode, d.score, d.n); pause() }
}, hot = window.claude?.hot; hot?.snapshot?.(() => ({ fight: brawl, brawl: Save.d.brawl, duel, trial, pick, skill, place, next, needs, players, twists: S.twists, ...(S.mode && S.phase !== 'done' ? { mode: S.mode, score: S.score, n: S.n } : {}) }));
Promise.race([document.fonts && Promise.all(['700 16px Silkscreen', '400 16px Silkscreen'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(Art.write).then(() => hot?.ready ? hot.ready(boot) : boot(hot?.data));
