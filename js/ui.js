/* The screens, the keys, the touch buttons and the main loop.
   Screens: title, settings, lineup (pick your crook), maps, paused, results. An empty `screen` means a round is being played. */
const touch = matchMedia('(pointer:coarse)').matches;
const KEY = { KeyW: '0L', KeyE: '0R', KeyR: '0F', KeyI: '1L', KeyO: '1R', KeyP: '1F', KeyA: '0L', KeyD: '0R', KeyS: '0F', ArrowLeft: '1L', ArrowRight: '1R', ArrowDown: '1F', ArrowUp: '1F' };
const CASTN = Art.CAST.length;
let skill = 1, place = -1, next = 0, duel = false, players = 2, needs = [3, 5], screen = 'title', from = 'title', ready = [false, false], quiet = 0, touched = false;
document.body.classList.toggle('touch', touch);

/* ---------- moving between screens ---------- */
function wallSize() { const two = innerWidth < 900, u = Math.max(1, Math.floor(Math.min(innerWidth/((two ? 8 : 16)*21.5), (innerHeight - (innerWidth < 641 ? 290 : 270))/(two ? 2 : 1)/70))); for (const h of document.querySelectorAll('.half')) h.style.setProperty('--u', u + 'px') } addEventListener('resize', wallSize); wallSize();
function show(name, focus) {
  screen = name; $('menu').hidden = !name; document.body.classList.toggle('on', !name && !!S.mode);
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== name;
  if (name) { $(name).scrollTop = 0; (focus && $(focus) || $(name).querySelector('[data-first]') || $(name).querySelector('button'))?.focus({ preventScroll: true }) } else document.activeElement?.blur();
}
function blip(n = 'tick', v = .5) { if (sound === 2 || !touched) return; const a = voice(n); a.volume = clampN(v*(VOL[n] || .75)*.7, 0, 1); a.playbackRate = 1; a.play().catch(() => {}).then(() => a.fresh = 0) }
const go = (id, f) => $(id).onclick = () => { blip('get', .7); f() };

/* ---------- title and settings ---------- */
go('race', () => { duel = false; lineup() }); go('duel', () => { duel = true; lineup() }); go('set', () => settings('title'));
function settings(back) { from = back; rows(); show('settings') }
const cycle = (list, v) => list[(list.indexOf(v) + 1) % list.length];
const ROWS = {
  bots: [() => ({ 0: 'None', .5: 'Easy', 1: 'Normal', 2: 'Hard' })[skill], () => skill = cycle([0, .5, 1, 2], skill)],
  need: [() => needs[0] + (needs[0] > 1 ? ' points' : ' point'), () => needs[0] = cycle([1, 3, 5], needs[0])],
  needd: [() => needs[1] + ' knock-offs', () => needs[1] = cycle([3, 5, 7], needs[1])],
  tw: [() => S.twists ? 'On' : 'Off', () => S.twists = !S.twists],
  mb: [() => ['Everything', 'No music', 'Off'][sound], () => { sound = (sound + 1) % 3; music() }]
};
function rows() { for (const id in ROWS) $(id).querySelector('b').textContent = ROWS[id][0]() }
for (const id in ROWS) $(id).onclick = () => { ROWS[id][1](); rows(); keep(); blip() };
const keep = () => Save.put({ duel, pick, skill, place, needs, players, twists: S.twists });
const back = () => { blip('swish', .5); if (screen === 'settings') show(from, from === 'title' ? 'set' : from === 'maps' ? 'rules' : 'pset'); else if (screen === 'lineup') home(); else if (screen === 'maps') lineup(); else if (screen === 'paused') pause(); else if (screen === 'results' && quiet < performance.now()) home() };
for (const b of document.querySelectorAll('.back')) b.onclick = back;
function home() { S.mode = 0; paused = false; music(); show('title', duel ? 'duel' : 'race') }

/* ---------- the line-up: both players choose at once, each with their own keys ---------- */
const crooks = Art.CAST.map((c, i) => {
  const b = document.createElement('button'), v = document.createElement('canvas'), tag = document.createElement('i'); v.width = 20; v.height = 46; drawCrook(v.getContext('2d'), i, 0, 44, 1);
  b.className = 'crook'; b.setAttribute('aria-label', c.n); b.append(tag, v); b.onclick = () => { const p = ready[0] && players > 1 ? 1 : 0; if (i === pick[1 - p] && players > 1) return; pick[p] = i; lock(p, true) }; $(i < CASTN/2 ? 'half0' : 'half1').append(b); return b;
});
const others = () => { // the computer racers are whoever is left
  const f = Art.CAST.map((_, i) => i).filter(i => i !== pick[0] && i !== pick[1]); [pick[2], pick[3]] = [f[(pick[0] + 1) % f.length], f[(pick[1] + 5) % f.length]]; if (pick[2] === pick[3]) pick[3] = f[(f.indexOf(pick[2]) + 1) % f.length];
};
function lineup() { S.mode = 0; paused = false; ready = [false, false]; music(); faces(); show('lineup', 'lnext') }
function faces() {
  crooks.forEach((b, i) => { const p = i === pick[0] ? 0 : players > 1 && i === pick[1] ? 1 : -1; b.className = 'crook' + (p < 0 ? '' : ' p' + p + (ready[p] ? ' ok' : '')); b.firstChild.textContent = p < 0 ? '' : 'P' + (p + 1) });
  for (const p of [0, 1]) { const v = $('big' + p), x = v.getContext('2d'); x.clearRect(0, 0, 24, 46); drawCrook(x, pick[p], 2, 44, 1, { flip: p, pose: ready[p] ? 'cheer' : 'stand' }); $('n' + p).textContent = Art.CAST[pick[p]].n; $('ok' + p).textContent = ready[p] ? 'Ready!' : 'Ready?'; $('card' + p).classList.toggle('ok', ready[p]) }
  $('card1').classList.toggle('out', players < 2); $('join').textContent = players < 2 ? 'Add player 2' : 'Play alone';
}
function move(p, d) { if (ready[p]) ready[p] = false; do pick[p] = (pick[p] + d + CASTN) % CASTN; while (players > 1 && pick[p] === pick[1 - p]); if (players < 2 && pick[0] === pick[1]) pick[1] = (pick[1] + 1) % CASTN; others(); faces(); blip() }
function lock(p, on = !ready[p]) { ready[p] = on; if (players < 2 && pick[0] === pick[1]) pick[1] = (pick[1] + 1) % CASTN; others(); faces(); blip(on ? 'get' : 'tick', .7); if (ready[0] && (ready[1] || players < 2)) setTimeout(() => { if (screen === 'lineup' && ready[0] && (ready[1] || players < 2)) lined() }, 420) }
function lined() { keep(); if (duel) begin(players); else maps() }
for (const b of document.querySelectorAll('[data-pick]')) b.onclick = () => { const [p, d] = b.dataset.pick.split(',').map(Number); move(p, d) };
for (const p of [0, 1]) $('ok' + p).onclick = () => lock(p);
$('join').onclick = () => { players = 3 - players; ready[1] = false; if (players > 1 && pick[0] === pick[1]) pick[1] = (pick[1] + 1) % CASTN; others(); faces(); blip() };
go('lnext', lined);

/* ---------- choosing a map: the one you are on is shown being played behind the list ---------- */
let tiles = [], showing = null, wait = 0;
function places() {
  tiles = [-1, ...MAPS.keys()].map(i => {
    const b = document.createElement('button'), v = document.createElement('canvas'); v.width = 110; v.height = 62; b.className = 'tile'; b.append(v, i < 0 ? 'All 14 in turn' : MAPS[i].name);
    if (i < 0) { const x = v.getContext('2d'), t = document.createElement('canvas'); t.width = 110; t.height = 62; [0, 6, 9, 12].forEach((n, k) => { thumb(MAPS[n], t); x.drawImage(t, 20, 0, 28, 62, k*28, 0, 27, 62) }) } else thumb(MAPS[i], v);
    b.onfocus = () => { if (screen === 'maps') look(i) }; b.onclick = () => { place = i; keep(); blip('get', .7); begin(players) }; b.onpointerenter = e => { if (e.pointerType === 'mouse') b.focus({ preventScroll: true }) }; $('tiles').append(b); return b;
  });
}
function look(i) {
  place = i; const t = i < 0 ? 0 : Save.d.best?.[MAPS[i].name]; $('mname').textContent = i < 0 ? 'All 14 maps' : MAPS[i].name; $('minfo').textContent = i < 0 ? 'A new place every round, starting where you left off.' : MAPS[i].shout + (t > 0 ? ` Your best is ${t.toFixed(1)} seconds.` : '');
  tiles.forEach((b, k) => b.classList.toggle('sel', k === i + 1)); tiles[i + 1].scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (showing !== i) { showing = i; wait = .18 }
}
const ruleText = () => `First to ${needs[0]}. ${skill ? 'Computer racers: ' + ROWS.bots[0]().toLowerCase() + '.' : 'No computer racers.'}${S.twists ? ' Twists on.' : ''}`;
function maps() { S.mode = 0; showing = null; $('rules').firstChild.textContent = ruleText(); show('maps'); tiles[place + 1].focus({ preventScroll: true }); look(place) }
go('rules', () => settings('maps')); go('mgo', () => begin(players));
function preview() { S.duel = false; S.order = showing < 0 ? null : [showing]; Sim.start(0, 1); wipe = 0 }

/* ---------- a match ---------- */
function begin(h, score, n) {
  if (!score) next = Save.d.at ?? next; /* carry on after the last map seen, even after quitting or closing the page */
  S.mode = h; paused = false; S.duel = duel; S.need = needs[duel ? 1 : 0]; S.from = n ? S.from : Math.random()*ARENAS.length | 0; keep(); show(''); hold = slow = 0;
  S.order = place < 0 ? MAPS.map((_, i) => (i + next) % MAPS.length) : [place]; Sim.start(h, h === 1 && !skill || duel && !skill ? 1 : skill, score, n); music();
}
function pause() {
  if (!S.mode || S.phase === 'done') return; paused = !paused; for (const k in Sim.keys) Sim.keys[k] = 0;
  if (paused) { $('pinfo').textContent = `${S.map.name}, round ${S.n + 1}. First to ${S.need}.`; $('pscore').replaceChildren(...S.R.map(r => { const d = document.createElement('span'), v = document.createElement('canvas'), b = document.createElement('b'); v.width = 16; v.height = 18; v.getContext('2d').drawImage(people[pick[r.i]].head[0], 0, 0); b.textContent = S.score[r.i]; d.style.setProperty('--k', COL[r.i]); d.append(v, b); return d })); show('paused') } else show(''); music();
}
go('res', pause); go('pset', () => settings('paused')); go('quit', home); $('pb').onclick = pause;

/* ---------- the results, on the front page ---------- */
const plural = (n, a, b = a + 's') => n + ' ' + (n === 1 ? a : b);
function finish() {
  const champ = S.winner, pair = S.humans === 2, won = Save.d.won || [0, 0], you = champ === 0 && S.humans === 1; if (pair && champ < 2) { won[champ]++; Save.put({ won }) } if (!S.duel) next = (next + S.n + 1) % MAPS.length;
  $('head').textContent = S.duel ? `${nameOf(champ)} ${you ? 'win' : 'wins'} the duel!` : `${nameOf(champ)} ${you ? 'get' : 'gets'} away with it!`;
  $('lead').textContent = `${plural(S.n + 1, 'round')}, ending at ${S.map.name}. ` + (pair && won[0] + won[1] > 1 ? won[0] === won[1] ? `The two of you are level at ${plural(won[0], 'match', 'matches')} each.` : `Player ${won[0] > won[1] ? 1 : 2} leads ${Math.max(...won)} to ${Math.min(...won)} in matches.` : 'Police have no idea where they went.');
  frontPhoto($('photo'), champ); $('cap').textContent = `${Art.CAST[pick[champ]].n}, last seen ${S.duel ? 'standing' : 'leaving'}.`;
  $('rank').replaceChildren(...[...S.R].sort((a, b) => S.score[b.i] - S.score[a.i] || (b.i === champ) - (a.i === champ)).map(r => {
    const t = S.tot[r.i], li = document.createElement('li'), v = document.createElement('canvas'), a = document.createElement('b'), n = document.createElement('strong'), d = document.createElement('span'); v.width = 16; v.height = 18; v.getContext('2d').drawImage(people[pick[r.i]][r.i === champ ? 'yell' : 'head'][0], 0, 0); a.textContent = nameOf(r.i); n.textContent = S.score[r.i]; li.style.setProperty('--k', INK[r.i]);
    d.textContent = S.duel ? plural(t.fall, 'fall') : [t.first && `First ${t.first === 1 ? 'once' : t.first === 2 ? 'twice' : t.first + ' times'}`, t.second && `hopped on ${t.second === 1 ? 'once' : t.second === 2 ? 'twice' : t.second + ' times'}`, t.ko && plural(t.ko, 'knock-out'), t.fall && plural(t.fall, 'fall')].filter(Boolean).join(', ').replace(/^h/, 'H') || 'Never got going'; li.append(v, a, n, d); return li }));
  quiet = performance.now() + 900; show('results'); music();
}
const INK = ['#c22f35', '#2464b8', '#247a3a', '#8a6200'];
const calmDown = f => () => { if (quiet > performance.now()) return; blip('get', .7); f() }; // the keys you were just mashing don't count yet
$('again').onclick = calmDown(() => begin(S.humans)); $('change').onclick = calmDown(lineup); $('main').onclick = calmDown(home);

/* ---------- keys ---------- */
function menuKey(e) {
  const k = KEY[e.code], enter = e.code === 'Enter' || e.code === 'Space', repeat = e.repeat; if (e.code === 'Escape' || e.code === 'Backspace') { e.preventDefault(); if (!repeat) back(); return } if (e.code === 'KeyM' && !repeat) return $('mb').click();
  if (screen === 'lineup' && k && !enter) { e.preventDefault(); const p = players > 1 ? +k[0] : 0, up = e.code === 'ArrowUp'; if (up) return; if (k[1] === 'F') { if (!repeat) lock(p) } else move(p, k[1] === 'L' ? -1 : 1); return }
  if (!k || enter) return; e.preventDefault(); const list = screen === 'maps' ? tiles : [...$(screen).querySelectorAll('button')].filter(b => b.offsetParent && !b.classList.contains('back')), at = list.indexOf(document.activeElement), vert = { ArrowUp: -1, ArrowDown: 1 }[e.code];
  const cols = screen === 'maps' ? list.filter(b => b.offsetTop === list[0].offsetTop).length : 1, step = vert ? vert*cols : k[1] === 'L' ? -1 : k[1] === 'R' ? 1 : 0;
  if (!step) { if (!repeat) (list[at] || list[0]).click(); return } const to = at < 0 ? 0 : cols > 1 && vert ? clampN(at + step, 0, list.length - 1) : (at + step + list.length) % list.length; list[to].focus(); blip();
}
addEventListener('pointerdown', () => { touched = true; Replay.stop(); if (screen) tune() });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; touched = true; if (Replay.on) { e.preventDefault(); if (!e.repeat) Replay.stop(); return } if (screen) { tune(); return menuKey(e) }
  const k = KEY[e.code]; if (k) { e.preventDefault(); Sim.keys[k] = 1 } else if (e.code === 'Escape' && !e.repeat) pause(); else if (e.code === 'KeyM' && !e.repeat) $('mb').click();
});
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) Sim.keys[k] = 0 }); addEventListener('blur', () => { if (S.mode && !paused && !screen && !Replay.on) pause() }); addEventListener('contextmenu', e => e.preventDefault());
for (const b of document.querySelectorAll('.list button')) b.onpointerenter = e => { if (e.pointerType === 'mouse') b.focus({ preventScroll: true }) };
for (const b of document.querySelectorAll('#touch button')) { b.onpointerdown = () => Sim.keys[b.dataset.k] = 1; b.onpointerup = b.onpointercancel = b.onpointerleave = () => Sim.keys[b.dataset.k] = 0 }

/* ---------- the main loop ---------- */
let last = 0, acc = 0; function frame(t) {
  requestAnimationFrame(frame); if (S.mode && !paused && !screen) pace(t - last); const wall = Math.min(.05, (t - last)/1000 || 0), real = wall*(S.twist === 'fast' ? 1.5 : 1); last = t; if (Replay.on) return Replay.show(wall); // asked for first, so one bad frame can't stop the game
  if (screen === 'lineup') return; if (screen === 'title' || screen === 'settings' && from === 'title') return drawTitle(t/1000);
  if (wait > 0 && (wait -= wall) <= 0 && screen === 'maps') preview();
  if (!paused && S.phase !== 'done') {
    let dt = real; if (hold > 0) { hold -= real; dt = real*.05 } else if (slow > 0) { slow -= real; dt = real*.35 } // a short freeze on hard hits, slow motion when somebody gets away
    acc += dt; while (acc > Sim.DT) { Sim.tick(); acc -= Sim.DT } mix = acc/Sim.DT; scroll += dt; shake = Math.max(0, shake - real); wipe = Math.max(0, wipe - real*1.7); bolt = Math.max(0, bolt - real*1.6); ambient(dt); moveBits(dt); Critters.move(dt); Replay.record();
    if (Light.MOOD[S.map.theme].rain && !calm && Math.random() < real/9) { bolt = .4; setTimeout(() => play('thunder', -1, .8), 500) }
    if (!S.mode && S.phase === 'over' && S.t > 2.5) S.score = [0, 0, 0, 0];
  } events(); draw(real);
}
const boot = d => {
  d ||= Save.d; if (Array.isArray(d.pick) && d.pick.length === 4 && d.pick.every(n => Art.CAST[n])) pick = d.pick; if ([0, .5, 1, 2].includes(d.skill)) skill = d.skill; if (Number.isInteger(d.place) && d.place >= -1 && d.place < MAPS.length) place = d.place; if (d.next) next = d.next;
  duel = d.duel === true; if (Array.isArray(d.needs) && d.needs.length === 2 && d.needs.every(n => [1, 3, 5, 7].includes(n))) needs = d.needs; if (d.players === 1) players = 1; S.twists = !!d.twists; others(); S.order = null; Sim.start(0, 1); S.mode = 0; places(); faces(); drawLogo($('logo')); show('title', duel ? 'duel' : 'race'); requestAnimationFrame(frame); document.body.classList.add('booted');
  if (d.mode) { begin(d.mode, d.score, d.n); pause() }
}, hot = window.claude?.hot; hot?.snapshot?.(() => ({ duel, pick, skill, place, next, needs, players, twists: S.twists, ...(S.mode && S.phase !== 'done' ? { mode: S.mode, score: S.score, n: S.n } : {}) }));
Promise.race([document.fonts && Promise.all(['700 16px Silkscreen', '400 16px Silkscreen', '400 24px "Jersey 10"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(Art.write).then(() => hot?.ready ? hot.ready(boot) : boot(hot?.data));
