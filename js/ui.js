/* The screens, the keys, the touch buttons and the main loop.
   Screens: title, modes, maps, lineup (choose your crook), settings, paused, results. An empty `screen` means a round is being played. */
const touch = matchMedia('(pointer:coarse)').matches;
const KEY = { KeyW: '0L', KeyE: '0R', KeyR: '0F', KeyI: '1L', KeyO: '1R', KeyP: '1F', KeyA: '0L', KeyD: '0R', KeyS: '0F', ArrowLeft: '1L', ArrowRight: '1R', ArrowDown: '1F', ArrowUp: '1F' };
const CASTN = Art.CAST.length;
let skill = 1, place = -1, next = 0, brawl = false, duel = false, trial = false, players = 2, needs = [3, 5], screen = 'title', from = 'title', ready = [false, false], quiet = 0, touched = false;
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
  for (const p of [0, 1]) { const v = Type.keys([[p ? 'IO' : 'WE', 'Lean and leap'], [p ? 'P' : 'R', 'Weapon']], p ? 'blue' : 'red'); $('k' + p).replaceChildren(show1(v, Math.min(size(2), Math.max(1, Math.floor(innerWidth*(players > 1 ? .48 : .96)/v.width))))); $('k' + p).setAttribute('aria-label', p ? 'I and O lean and leap, P weapon' : 'W and E lean and leap, R weapon'); $('k' + p).setAttribute('role', 'text') }
}
addEventListener('resize', () => { letters(); if (screen === 'modes') gameCards(); if ((S.mode || Ring.on) && screen === 'results') stand() }); addEventListener('focusin', e => aimAt(e.target)); addEventListener('focusout', () => ptr.remove());

/* ---------- moving between screens ---------- */
function show(name, focus) {
  screen = name; $('menu').hidden = !name; document.body.classList.toggle('on', !name && !!S.mode);
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== name;
  if (name) (focus && $(focus) || $(name).querySelector('[data-first]') || $(name).querySelector('button:not(.x)'))?.focus({ preventScroll: true }); else document.activeElement?.blur();
}
function blip(n = 'tick', v = .5) { if (sound === 2 || !touched) return; const a = voice(n); a.volume = clampN(v*(VOL[n] || .75)*.7, 0, 1); a.playbackRate = 1; a.play().catch(() => {}).then(() => a.fresh = 0) }
const go = (id, f) => $(id).onclick = () => { blip('get', .7); f() };

/* ---------- title, how to play, settings ---------- */
go('play', () => modes()); go('set', () => settings('title'));
const modes = () => { Ring.leave(); S.mode = 0; paused = false; music(); gameCards(); show('modes', brawl ? 'mw' : trial ? 'mt' : duel ? 'md' : 'mr') };
/* Two pictures to choose from, and one switch for how many play. */
let clock2 = 0; const live = [], moving = t => { clock2 = calm ? 1 : t; for (const f of live) f() };
function gameCards() {
  live.length = 0; const pic = (sky, ground, f) => { const c = document.createElement('canvas'); c.width = 132; c.height = 84; const x = c.getContext('2d'), p = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(a, b, w, h) }; p(0, 0, 132, 84, '#fff'); p(2, 2, 128, 80, Type.INK); x.imageSmoothingEnabled = false; const paint = () => { x.save(); x.beginPath(); x.rect(4, 4, 124, 76); x.clip(); p(4, 4, 124, 76, sky); f(x, p); x.restore() }; paint(); live.push(paint); return c }, own = (c, s) => { c.style.width = c.width*s + 'px'; c.style.height = c.height*s + 'px'; c.setAttribute('aria-hidden', 'true'); return c };
  const race = pic('#7fd4f4', '#4d505a', (x, p) => { const t = clock2; for (const [a, h] of [[8, 30], [26, 42], [46, 26], [64, 38], [86, 30], [106, 44], [128, 34]]) p(((a - t*9) % 140 + 140) % 140 - 14, 66 - h, 17, h, '#a9dff2'); x.drawImage(Art.truck, 76 + Math.sin(t*1.1)*5 | 0, 66 - Art.truck.height + 3 + (t*14 % 2 | 0)); p(4, 66, 124, 14, '#4d505a'); for (let i = 0; i < 4; i++) p(((i*36 - t*70) % 144 + 144) % 144 - 14, 72, 16, 2, '#e2b32c'); drawCrook(x, pick[0], 38 + Math.sin(t*1.7)*5, 67, 1, { pose: 'run', t }); if (players > 1) drawCrook(x, pick[1], 12 + Math.sin(t*1.3 + 2)*5, 67, 1, { pose: 'run', t: t + .3 }) }, 1), arena = pic('#f0a070', '#a8503f', (x, p) => { const t = clock2, q = t % 1.5, w = Math.floor(t/1.5) % 2, k = q < .16 ? 1 - q/.16 : 0, two = pick[players > 1 ? 1 : 2]; p(4, 30, 124, 30, '#e88f64'); p(4, 66, 124, 14, '#a8503f'); p(56, 58, 20, 8, '#5d3c22'); const hit = q > .1 && q < .6 ? Math.sin((q - .1)/.5*Math.PI) : 0; drawCrook(x, pick[0], 13 - (w ? hit*9 : k*3), 66 - (w ? hit*13 : 0), 1, { pose: 'aim', gun: 'shotgun', up: w ? hit*.7 : k*.4, kick: w ? hit*.6 : 0, t }); drawCrook(x, two, 99 + (w ? k*3 : hit*9), 66 - (w ? 0 : hit*13), 1, { pose: 'aim', gun: 'shotgun', up: w ? k*.4 : hit*.7, kick: w ? 0 : hit*.6, flip: 1, t }); if (k > .3) { const X = w ? 89 : 44; p(X - 4, 46, 9, 5, '#ffcf3f'); p(X - 2, 44, 5, 9, '#fff2b0') } if (q < .3) p(w ? 86 - q*150 : 41 + q*150, 48, 6, 2, '#fff2b0') }, 1);
  const fight = pic('#8f7ad8', '#5d5266', (x, p) => { p(4, 34, 124, 32, '#7a66c4'); p(4, 66, 124, 14, '#5d5266'); p(72, 58, 44, 8, '#cfc0d8'); p(72, 61, 44, 5, '#6d6078'); Ring.poster(x, clock2) }, 1);
  const flat = innerWidth*1.1 > innerHeight, s = Math.max(1, Math.min(size(3), Math.floor((flat ? innerHeight*.38 : innerHeight*.13)/84*2)/2, Math.floor(innerWidth*(flat ? .285 : .6)/132*2)/2)), w = Math.max(2, Math.min(size(5), Math.floor(s*1.6))); $('who').style.gridAutoFlow = flat ? 'column' : 'row'; $('games').style.gridAutoFlow = flat ? 'column' : 'row'; $('mr').replaceChildren(own(race, s), show1(Type.word('Race', 'red', 2), w)); $('md').replaceChildren(own(arena, s), show1(Type.word('Duel', 'blue', 2), w)); $('mw').replaceChildren(own(fight, s), show1(Type.word('Brawl', 'orange', 2), w)); write('mp', players > 1 ? '< 2 players >' : '< 1 player >'); $('mt').hidden = players > 1; if (document.activeElement && !document.activeElement.offsetParent) $('mr').focus();
}
go('mp', () => { players = 3 - players; trial = false; keep(); gameCards(); aimAt($('mp')) });
go('mt', () => { trial = true; duel = brawl = false; players = 1; keep(); maps() });
for (const [id, d] of [['mr', false], ['md', true]]) go(id, () => { duel = d; trial = brawl = false; keep(); if (duel) lineup(); else maps() });
go('mw', () => { brawl = true; duel = trial = false; keep(); Ring.pickScreen() }); go('bcpu', () => { Ring.more(); document.activeElement?.blur() });
function settings(back) { from = back; $('settings').classList.toggle('dim', back === 'paused'); rows(); show('settings') }
const cycle = (list, v) => list[(list.indexOf(v) + 1) % list.length];
const ROWS = {
  bots: [() => ({ 0: 'None', .5: 'Easy', 1: 'Normal', 2: 'Hard' })[skill], () => skill = cycle([0, .5, 1, 2], skill)],
  need: [() => needs[0] + (needs[0] > 1 ? ' points' : ' point'), () => needs[0] = cycle([1, 3, 5], needs[0])],
  needd: [() => needs[1] + ' points', () => needs[1] = cycle([3, 5, 7], needs[1])],
  tw: [() => S.twists ? 'On' : 'Off', () => S.twists = !S.twists],
  bl: [() => String(Ring.lives), () => Ring.livesNext()],
  bi: [() => Ring.items ? 'On' : 'Off', () => Ring.itemsNext()],
  mb: [() => ['All', 'No music', 'Off'][sound], () => { sound = (sound + 1) % 3; music() }]
};
function rows() { for (const id in ROWS) { $(id).dataset.v = ROWS[id][0](); paint($(id)) } }
for (const id in ROWS) $(id).onclick = () => { ROWS[id][1](); rows(); keep(); blip() };
const keep = () => Save.put({ fight: brawl, duel, trial, pick, skill, place, needs, players, twists: S.twists });
const back = () => { blip('swish', .5); if (screen === 'settings') show(from, from === 'title' ? 'set' : 'pset'); else if (screen === 'modes' || screen === 'how') home(); else if (screen === 'fighters') Ring.screenBack ? Ring.unphase() : modes(); else if (screen === 'stages') Ring.pickScreen(); else if (screen === 'bhow') home(); else if (screen === 'maps') modes(); else if (screen === 'lineup') duel ? modes() : maps(); else if (screen === 'paused') pause(); else if (screen === 'results' && quiet < performance.now()) home() };
for (const b of document.querySelectorAll('.x')) b.onclick = back;
function home() { Ring.leave(); S.mode = 0; paused = false; music(); show('title') }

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
  if (!score) next = Save.d.at ?? next; /* carry on after the last map seen, even after quitting or closing the page */
  S.mode = h; paused = false; S.duel = duel; S.trial = trial; S.need = trial ? 1 : needs[duel ? 1 : 0]; S.from = n ? S.from : Math.random()*ARENAS.length | 0; keep(); show(''); hold = slow = 0;
  S.order = place < 0 ? MAPS.map((_, i) => (i + next) % MAPS.length) : [place]; Sim.start(h, trial ? 0 : h === 1 && !skill || duel && !skill ? 1 : skill, score, n); music(); const id = trial ? 't' : h + (duel ? 'd' : 'r'); if (!score && !touch && !met[id] && !window.noCard) { met[id] = 1; how() }
}
/* ---------- the card before the first race: what the keys do and how to win ---------- */
const met = {}; let set2 = [0, 0];
function how() { // the race waits behind it until everybody has pressed their weapon key
  paused = true; set2 = [0, 0]; const n = S.humans, pic = (p, k) => { const v = document.createElement('canvas'); v.width = 56; v.height = 54; const x = v.getContext('2d'); x.imageSmoothingEnabled = false; x.translate(28, k === 1 ? 26 : 50); if (k < 2) x.rotate(k ? .75 : .5); drawCrook(x, pick[p], -10, k === 1 ? 24 : 0, 1, k === 2 ? { pose: 'aim', gun: 'pistol' } : { kick: k ? .3 : 0 }); if (k === 1) { x.fillStyle = '#fff'; for (const [a, b, h] of [[-9, 27, 7], [-2, 29, 9], [5, 27, 7]]) x.fillRect(a, b, 2, h) } return v };
  $('hows').replaceChildren(...[...Array(n).keys()].map(p => { const box = document.createElement('div'), col = p ? 'blue' : 'red', s = size(n > 1 ? 2 : 3), key = t => show1(Type.button(t, col, { w: t.length > 1 ? 40 : 18 }), s), K = p ? ['I', 'O', 'P'] : ['W', 'E', 'R'], cell = (...a) => { const e = document.createElement('span'); e.append(...a); return e };
    const b = document.createElement('button'); b.id = 'rd' + p; b.onclick = () => set(p); box.append(...[0, 1, 2].map(k => show1(pic(p, k), size(n > 1 ? 2 : 3))), cell(key(K[0]), key(K[1])), cell(key(K[0]), key(K[1])), cell(key(K[2])), ...['Hold to lean', 'Let go to leap', 'Tap for weapon'].map(t => show1(Type.word(t, 'white', 1), size(2))), b); return box }));
  const need = S.need, lines = trial ? ['Get to the ' + RIDES[S.map.ride].replace('!', '') + ' as fast as you can'] : duel ? ['Knock the other one off', 'First to ' + need + ' wins'] : ['Get to the getaway to score', 'First to ' + need + (need > 1 ? ' getaways' : ' getaway') + ' wins. No winning on a tie'];
  $('goal').replaceChildren(...lines.map((t, i) => { const v = Type.word(t, i ? 'white' : 'yellow', 1); return show1(v, Math.max(1, Math.min(size(3), Math.floor(innerWidth*.96/v.width)))) })); $('how').setAttribute('aria-label', 'Hold a lean key to lean, let go to leap, tap the weapon key to shoot. ' + lines.join('. ')); sets(); show('how');
}
function sets() { for (let p = 0; p < S.humans; p++) { const b = $('rd' + p); b.replaceChildren(show1(Type.button(set2[p] ? 'Ready!' : `Press ${p ? 'P' : 'R'} to start`, set2[p] ? 'green' : p ? 'blue' : 'red', { white: set2[p], w: 60 }), size(3))); b.setAttribute('aria-label', set2[p] ? 'Ready' : `Player ${p + 1}, press ${p ? 'P' : 'R'} to start`) } }
function set(p) { if (screen !== 'how' || p >= S.humans || set2[p]) return; set2[p] = 1; sets(); blip('get', .7); if (set2.slice(0, S.humans).every(Boolean)) setTimeout(() => { if (screen !== 'how') return; for (const k in Sim.keys) Sim.keys[k] = 0; for (const r of S.R) r.fHeld = 1; paused = false; wipe = calm ? 0 : 1; show(''); music() }, 350) }

function pause() {
  if (Ring.on) return Ring.pause();
  if (!S.mode || S.phase === 'done') return; paused = !paused; late.clear(); for (const k in Sim.keys) Sim.keys[k] = 0;
  if (paused) { $('redo').hidden = !trial; write('pinfo', trial ? S.map.name : `${S.map.name}, round ${S.n + 1}, first to ${S.need}`); show('paused') } else show(''); music();
}
go('res', pause); go('redo', () => Ring.on ? Ring.begin() : begin(1)); go('pset', () => settings('paused')); go('quit', home); $('pb').onclick = pause;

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
function menuKey(e) {
  const k = KEY[e.code], enter = e.code === 'Enter' || e.code === 'Space', repeat = e.repeat; if (e.code === 'Escape' || e.code === 'Backspace') { e.preventDefault(); if (!repeat) back(); return } if (e.code === 'KeyM' && !repeat) return $('mb').click();
  if (Ring.menuKey(e)) return; if (screen === 'how') { e.preventDefault(); if (repeat) return; if (enter) { for (let p = 0; p < S.humans; p++) set(p) } else if (k && (S.humans < 2 || k[1] === 'F')) set(S.humans < 2 ? 0 : +k[0]); return }
  if (screen === 'lineup' && k && !enter) { e.preventDefault(); const p = players > 1 ? +k[0] : 0; if (e.code === 'ArrowUp') return; if (k[1] === 'F') { if (!repeat) lock(p) } else move(p, k[1] === 'L' ? -1 : 1); return }
  if (screen === 'maps' && k && !enter) { e.preventDefault(); if (e.code === 'ArrowUp') return; if (k[1] === 'F') { if (!repeat) $('mgo').click() } else turn(k[1] === 'L' ? -1 : 1); return }
  if (enter && !$(screen).contains(document.activeElement)) { e.preventDefault(); if (!repeat) $(screen).querySelector('[data-first],button:not(.x)').click(); return }
  if (!k || enter) return; e.preventDefault(); const list = [...$(screen).querySelectorAll('button:not(.x)')].filter(b => b.offsetParent), at = list.indexOf(document.activeElement), step = { ArrowUp: -1, ArrowDown: 1 }[e.code] || (k[1] === 'L' ? -1 : k[1] === 'R' ? 1 : 0); if (!list.length) return;
  if (!step) { if (!repeat) (list[at] || $(screen).querySelector('[data-first]') || list[0]).click(); return } list[at < 0 ? 0 : (at + step + list.length) % list.length].focus(); blip();
}
addEventListener('pointerdown', () => { touched = true; Replay.stop(); if (screen) tune() });
// a tap shorter than one picture still counts: letting go waits until the game has seen the press for three steps (1/40 second)
const seen = {}, late = new Set(); const down = k => { Sim.keys[k] = 1; seen[k] = 0; late.delete(k) }, lift = k => { if (Sim.keys[k] && seen[k] < 3 && S.mode && !paused) late.add(k); else Sim.keys[k] = 0 }, stepped = () => { for (const k in seen) if (seen[k] < 3) seen[k]++; for (const k of late) if (seen[k] >= 3) { Sim.keys[k] = 0; late.delete(k) } };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; touched = true; if (Replay.on) { e.preventDefault(); if (!e.repeat) Replay.stop(); return } if (screen) { tune(); return menuKey(e) }
  if (Ring.on && Ring.key(e, 1)) return e.preventDefault(); const k = Ring.on ? 0 : KEY[e.code]; if (k) { e.preventDefault(); if (!e.repeat) down(k) } else if (e.code === 'Escape' && !e.repeat) pause(); else if (e.code === 'KeyM' && !e.repeat) $('mb').click();
});
addEventListener('keyup', e => { if (Ring.on) return void Ring.key(e, 0); const k = KEY[e.code]; if (k) lift(k) }); addEventListener('blur', () => { if ((S.mode || Ring.on) && !paused && !screen && !Replay.on) pause() }); addEventListener('contextmenu', e => e.preventDefault());
for (const b of document.querySelectorAll('.screen button:not(.x):not(.arrow)')) b.onpointerenter = e => { if (e.pointerType === 'mouse') b.focus({ preventScroll: true }) };
for (const b of document.querySelectorAll('#touch button')) { b.onpointerdown = () => down(b.dataset.k); b.onpointerup = b.onpointercancel = b.onpointerleave = () => lift(b.dataset.k) }

/* ---------- the main loop ---------- */
let last = 0, acc = 0; function frame(t) {
  requestAnimationFrame(frame); if (S.mode && !paused && !screen) pace(t - last); const wall = Math.min(.08, (t - last)/1000 || 0), real = wall*(S.twist === 'fast' ? 1.5 : 1); last = t; if (Replay.on) return Replay.show(wall); if (Ring.on) { Ring.frame(wall); if (screen === 'bhow') Ring.howTo(t/1000); return } // asked for first, so one bad frame can't stop the game
  if (screen && !S.mode) { // the menus have their own picture
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const s = t/1000; if (screen === 'title') Scene.title(s); else if (screen === 'maps') Scene.maps(s, wall); else if (screen === 'fighters') Ring.fighters(s, wall); else if (screen === 'stages') Ring.stages(s); else if (screen === 'lineup') Scene.crooks(s, wall, players > 1, ready); else { Scene.tilted(s, screen !== 'modes' && screen !== 'settings'); if (screen === 'settings') Scene.shade(.18, .84); if (screen === 'modes') { Scene.shade(.2, .8); moving(s) } } return }
  if (!paused && S.phase !== 'done') {
    let dt = real; if (hold > 0) { hold -= real; dt = real*.05 } else if (slow > 0) { slow -= real; dt = real*.35 } // a short freeze on hard hits, slow motion when somebody gets away
    acc += dt; while (acc > Sim.DT) { Sim.tick(); Trial.tick(); stepped(); acc -= Sim.DT } mix = acc/Sim.DT; scroll += dt; shake = Math.max(0, shake - real); wipe = Math.max(0, wipe - real*1.7); bolt = Math.max(0, bolt - real*1.6); ambient(dt); moveBits(dt); Critters.move(dt); if (!trial) Replay.record();
    if (Light.MOOD[S.map.theme].rain && !calm && Math.random() < real/9) { bolt = .4; setTimeout(() => play('thunder', -1, .8), 500) }
    if (!S.mode && S.phase === 'over' && S.t > 2.5) S.score = [0, 0, 0, 0];
  } events(); draw(real);
}
const boot = d => {
  d ||= Save.d; if (Array.isArray(d.pick) && d.pick.length === 4 && d.pick.every(n => Art.CAST[n])) pick = d.pick; if ([0, .5, 1, 2].includes(d.skill)) skill = d.skill; if (Number.isInteger(d.place) && d.place >= -1 && d.place < MAPS.length) place = d.place; if (d.next) next = d.next;
  duel = d.duel === true; brawl = d.fight === true; Ring.load(d); if (Array.isArray(d.needs) && d.needs.length === 2 && d.needs.every(n => [1, 3, 5, 7].includes(n))) needs = d.needs; if (d.players === 1) players = 1; trial = d.trial === true && !duel && players === 1; S.twists = !!d.twists; others(); S.order = null; Sim.start(0, 1); S.mode = 0; Scene.makeCards(); letters(); faces(); show('title'); requestAnimationFrame(frame); document.body.classList.add('booted');
  if (d.mode) { begin(d.mode, d.score, d.n); pause() }
}, hot = window.claude?.hot; hot?.snapshot?.(() => ({ fight: brawl, brawl: Save.d.brawl, duel, trial, pick, skill, place, next, needs, players, twists: S.twists, ...(S.mode && S.phase !== 'done' ? { mode: S.mode, score: S.score, n: S.n } : {}) }));
Promise.race([document.fonts && Promise.all(['700 16px Silkscreen', '400 16px Silkscreen'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(Art.write).then(() => hot?.ready ? hot.ready(boot) : boot(hot?.data));
