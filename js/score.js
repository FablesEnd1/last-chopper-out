/* The Big Score: six getaways and a finale with one bag of money. This file is the rules; the pictures and screens are in js/scoreview.js and the last roof is in js/finale.js.
   While a run is on, S.big is this object, and js/sim.js calls begin, tick, hurt, down, pass, wait, aboard and over at the right moments. */
const Heist = (() => {
const { S } = Sim, DT = Sim.DT, LEGS = 6, START = 10000, rnd = (a, b) => a + Math.random()*(b - a), any = l => l[Math.random()*l.length | 0], cash = n => '$' + Math.round(n).toLocaleString('en-US'), tidy = n => Math.max(0, Math.round(n/10)*10);
/* What the fence has for sale. `once` is used up in the next getaway. `with` names the things it is best together with. */
const GOODS = {
  shoes: { n: 'Good shoes', t: 'Back on your feet in half the time', p: 1200, with: ['chute'] },
  glove: { n: 'Sticky glove', t: 'Grab a wall in the air and leap off it', p: 1500, with: ['chute', 'hook'] },
  chute: { n: 'Parachute', t: 'Hold a lean key while you fall', p: 1500, with: ['glove', 'soles'] },
  soles: { n: 'Spring soles', t: 'Land on a head: bounce, and rob them', p: 1300, with: ['magnet', 'chute'] },
  magnet: { n: 'Money magnet', t: 'Loose money flies to you', p: 1000, with: ['soles', 'lining'] },
  lining: { n: 'Zip lining', t: 'Hits spill half as much', p: 1100, with: ['magnet'] },
  hook: { n: 'Sleeve hook', t: 'Start every race with a grapple hook', p: 900, with: ['glove'] },
  bribe: { n: 'A bribe', t: 'The next driver waits longer for you', p: 500, once: 1, with: [] }
};
/* What can be waiting on the way, how much it adds to the money lying about, and how it is announced. */
const TROUBLE = { quiet: ['All quiet', 2600], heads: ['Big heads', 3000], low: ['Low gravity', 3000], ice: ['Slippery shoes', 4200], peel: ['Banana rain', 4200], chairs: ['People swap places', 3700], bombs: ['Bombs away', 5000], rockets: ['Everybody has a rocket', 5400] };
const DRIVER = { early: ['Already? I was asleep.', 'Look at you, on time.', 'I only just parked!'], ok: ['Get in, get in!', 'Mind the seats.', 'No food in here.'], late: ['I had plans tonight.', 'I nearly left. Twice.', 'My soup is cold now.', 'You call this a getaway?'], rival: ['They paid me. Bye!', 'First come, first served!', 'I can count to three.'], bribe: ['For that money? I can wait.', 'Take your time, friend.'] };
const GRUDGE = ['Remember me?', 'You owe me!', 'Give it back!', 'I want my money!'], TAKE = ['Mine!', 'Finders keepers!', 'Thank you!', 'Payday!'], ANGRY = ['Hey!', 'I saw that!', 'You will pay!', 'My money!'];
let run = null, cash0 = [], loose = null, says = [], hitT = 0, left = 0, dropT = 0, spots = null, tallies = {}, seen = {};

/* ---------- a run ---------- */
const crook = c => run.gang.find(q => q.c === c), who = r => crook(run.cast[r.i]), human = r => r.i < S.humans, team = () => S.R.slice(0, S.humans);
function fresh(humans, picks, legs = LEGS) {
  const free = Art.CAST.map((_, i) => i).filter(i => !picks.slice(0, humans).includes(i)).sort(() => Math.random() - .5).slice(0, humans > 1 ? 4 : 5);
  run = { v: 1, humans, legs, leg: 0, bag: START, by: 0, miss: 0, gear: {}, bribe: 0, picks: picks.slice(0, humans), cast: [], done: [], gang: free.map(c => ({ c, purse: tidy(rnd(500, 1300)), took: 0, robbed: 0, hits: 0, met: 0, left: 0, due: -1 })), way: { map: 0, trouble: 'quiet' }, facts: { spilt: 0, lost: 0, stolen: {}, robbed: {}, falls: 0, kos: 0, stomps: 0, passes: 0, late: 0, close: 9, spent: 0, best: START, clock: 0, hero: '' }, log: [] };
  run.way.map = any([0, 1, 7]); lineUp(); return run;
}
const load2 = d => { run = d && d.v === 1 && Array.isArray(d.gang) && d.gang.every(q => Art.CAST[q.c]) && Array.isArray(d.picks) && d.picks.every(q => Art.CAST[q]) && Number.isFinite(d.bag) && d.leg >= 0 && d.leg <= d.legs && MAPS[d.way?.map] && TROUBLE[d.way.trouble] ? d : null; if (run && !(run.cast.length > run.humans)) lineUp(); return run };
/* Who races this time: whoever has a score to settle first, then the ones you have seen least. */
function lineUp() { const n = 4 - run.humans, behind = run.leg >= run.legs ? run.gang.filter(q => q.left >= 3).sort((a, b) => b.left - a.left)[0] : null, due = run.gang.filter(q => q !== behind && q.due >= 0 && q.due <= run.leg), rest = run.gang.filter(q => q !== behind && !due.includes(q)).sort((a, b) => a.met - b.met || Math.random() - .5); run.cast = [...run.picks, ...[...due, ...rest].slice(0, n).map(q => q.c)]; return run.cast }
const angry = () => run.cast.slice(run.humans).map(crook).filter(q => q.due >= 0 && q.due <= run.leg);
/* Two ways on: one calmer, one that pays better. */
function ways() {
  const maps = MAPS.map((_, i) => i).filter(i => !run.done.includes(i) && i !== run.way.map).sort(() => Math.random() - .5), rides = m => MAPS[m].ride, a = maps[0], b = maps.find(i => i !== a && rides(i) !== rides(a)) ?? maps[1], bad = Object.keys(TROUBLE).filter(k => k !== 'quiet' && k !== run.way.trouble), fits = (k, m) => !(k === 'low' && MAPS[m].grav) && !(k === 'ice' && ['jungle', 'snow'].includes(MAPS[m].theme));
  const mild = run.leg < 2 ? 'quiet' : any(['quiet', 'heads', 'low', 'chairs'].filter(k => fits(k, a))), hot = any(bad.filter(k => k !== mild && fits(k, b) && TROUBLE[k][1] > TROUBLE[mild][1])) || 'bombs';
  return run.ways = [[a, mild], [b, hot]].map(([map, trouble]) => ({ map, trouble, pay: TROUBLE[trouble][1] + run.leg*150 })).sort(() => Math.random() - .5);
}
const shelf = () => { const can = Object.keys(GOODS).filter(k => k === 'bribe' ? !run.bribe : !run.gear[k]), good = can.filter(k => GOODS[k].with.some(w => run.gear[w])); const l = []; if (good.length) l.push(any(good)); for (const k of can.sort(() => Math.random() - .5)) if (l.length < 3 && !l.includes(k)) l.push(k); return run.shelf = l.sort((a, b) => GOODS[a].p - GOODS[b].p) };
const price = k => GOODS[k].p + (GOODS[k].once ? 0 : run.leg*100);
function buy(k) { const p = price(k); if (run.bag < p || run.gear[k] || k === 'bribe' && run.bribe) return false; run.bag -= p; run.facts.spent += p; if (k === 'bribe') run.bribe = 1; else run.gear[k] = 1; return true }
const pairs = k => GOODS[k].with.filter(w => run.gear[w]);

/* ---------- one getaway ---------- */
const say = (r, s, t = 1.9) => { const i = typeof r === 'number' ? r : r.i; says = says.filter(q => q.i !== i); says.push({ i, s, t, t0: t }) }; // i -1 is the driver
const snd = (n, x, v = 1) => S.ev.push(['snd', n, x, v]), puff = (x, y) => S.ev.push(['puff', x, y]);
const holder = () => loose ? loose.from : run.by, bagman = () => S.R[run.by];
function begin() {
  cash0 = []; loose = null; says = []; hitT = left = dropT = 0; seen = {}; run.by = Math.min(run.by, S.humans - 1); tallies = { from: run.bag, spilt: 0, found: 0, robbed: 0, stolen: 0, falls: 0 };
  for (const r of S.R) { r.load = 1; r.bag = 0; r.mad = 0; r.gear = human(r) ? run.gear : null; if (human(r)) { if (run.gear.hook) { r.gun = 'hook'; r.ammo = 2; r.fHeld = 1 } continue } const q = who(r); q.met++; if (q.due >= 0 && q.due <= run.leg) { r.mad = 1; r.brain.lurk = 7; r.gun = any(['shotgun', 'pistol', 'glove', 'bat']); r.ammo = Sim.GUNS[r.gun].ammo + 1; r.fHeld = 1; setTimeout(() => S.big && r.leg && say(r, any(GRUDGE), 2.6), 500) } }
  bagman().bag = 1; if (run.leg >= run.legs) return Finale.begin();
  spread(TROUBLE[run.way.trouble][1] + run.leg*150);
}
/* Money lies on ledges a racer can really reach: from the start, follow every leap to every ledge it lands on. */
function reach() {
  const from = [], seen = new Set(), todo = [[S.map.start, 0]], list = Sim.solids; let n = 0;
  while (todo.length && n < 700) { const [x, y, s] = todo.pop(); for (const d of [1, -1]) for (const k of [.25, .6, 1]) { n++; const f = Sim.fly(x, y, d, k, s?.vx ? s : null, 0); if (!f || !f.s || seen.has(f.s) || f.x > S.map.goal - 3) continue; seen.add(f.s); from.push(f.s); const s2 = f.s, y2 = s2.y; for (const q of s2.w > 7 ? [.12, .5, .88] : [.3, .75]) todo.unshift([s2.x + s2.w*q, y2, s2]) } }
  return from.filter(s => !s.move && !s.crumble && !s.bounce && s.w > .9 && s.kind !== 'ceiling' && !list.some(b => b !== s && !b.soft && b.x < s.x + s.w/2 + .4 && b.x + b.w > s.x + s.w/2 - .4 && b.y < s.y - .05 && b.y + b.h > s.y - 1.7));
}
function spread(total) {
  const all = reach().map(s => ({ x: s.x + s.w/2, y: s.y })).filter(p => p.x > S.map.start + 6), end = S.map.goal - 5, n = 7, got = [];
  for (let i = 0; i < n; i++) { const a = S.map.start + 6 + (end - S.map.start - 6)*i/n, b = a + (end - S.map.start - 6)/n, here = all.filter(p => p.x >= a && p.x < b && !got.some(q => Math.abs(q.x - p.x) < 2.5 && Math.abs(q.y - p.y) < 1)).sort((p, q) => p.y - q.y); if (here.length) got.push(here[Math.random() < .7 ? 0 : here.length*Math.random() | 0]) }
  const sum = got.reduce((s, p) => s + 1 - p.y*.25, 0); for (const p of got) { const v = tidy(total*(1 - p.y*.25)/sum), m = Math.max(1, Math.min(4, Math.round(v/330))); for (let j = 0; j < m; j++) cash0.push({ x: p.x + (j - (m - 1)/2)*.42, y: p.y, vx: 0, vy: 0, v: tidy(v/m), t: 999, safe: 0, by: -1, rest: 1 }) }
}
function spill(x, y, amount, by, vx = 0) { // money in the air: a few fat bundles, thrown up and mostly onwards
  const n = Math.max(2, Math.min(8, Math.round(amount/160))); let rest = tidy(amount); for (let i = 0; i < n; i++) { const v = i === n - 1 ? rest : tidy(amount/n); rest -= v; if (v > 0) cash0.push({ x, y: y - 1, vx: rnd(-2.6, 4.4) + vx*.25, vy: rnd(-8, -4), v, t: 14, safe: .45, by, a: rnd(0, 6), spin: rnd(-9, 9) }) } if (cash0.length > 60) cash0.splice(0, cash0.length - 60)
}
function gain(r, b) {
  if (human(r)) { run.bag += b.v; run.facts.best = Math.max(run.facts.best, run.bag); tallies.found += b.v; r.gain = (r.gainT > 0 ? r.gain : 0) + b.v; r.gainT = 1.1; snd('get', r.x, .5) } else { const q = who(r); q.purse += b.v; if (b.by >= 0 && b.by < S.humans) { q.took += b.v; tallies.stolen += b.v; run.facts.stolen[q.c] = (run.facts.stolen[q.c] || 0) + b.v; if (!(seen['t' + r.i] > S.clock)) { seen['t' + r.i] = S.clock + 5; say(r, any(TAKE), 1.3) } } snd('get', r.x, .25) }
}
function fall(b) { // the one way everything loose falls: money and the bag
  if (b.on?.gone) { b.on = null; b.rest = 0 } if (b.on?.move) { b.x += b.on.x - b.ox; b.y = b.on.y; b.ox = b.on.x } if (b.rest) return; b.vy += S.G*.8*DT; b.a = (b.a || 0) + (b.spin || 0)*DT; const nx = b.x + b.vx*DT, ny = b.y + b.vy*DT, wall = Sim.solids.find(s => !s.one && !s.glass && ny - .1 > s.y + .1 && ny - .2 < s.y + s.h && nx > s.x - .1 && nx < s.x + s.w + .1 && !(b.x > s.x && b.x < s.x + s.w)); if (wall) b.vx *= -.4; else b.x = nx;
  const s = b.vy > 0 && Sim.solids.find(s => b.x > s.x && b.x < s.x + s.w && b.y <= s.y + .03 && ny >= s.y); if (s) { b.y = s.y; if (b.vy > 5) { b.vy *= -.35; b.vx *= .6 } else { b.rest = 1; b.a = 0; b.on = s; b.ox = s.x; b.vx = b.vy = 0 } } else b.y = ny; if (b.y > 4) b.t = 0;
}
function tick() {
  run.facts.clock += DT; hitT -= DT; for (const s of says) s.t -= DT; says = says.filter(s => s.t > 0); for (const r of S.R) if (r.gainT > 0) r.gainT -= DT;
  const c = bagman(); for (const r of team()) { r.bag = !loose && r.i === run.by && !(Heist.final && Finale.busy()) ? 1 : 0; r.load = r.bag ? 1 - .05*Math.min(1, run.bag/14000) : 1 } for (const r of S.R) if (!human(r)) r.load = 1 - .06*Math.min(1, .25 + who(r).purse/3500); // everybody is slowed by what they carry
  for (const b of cash0) { b.t -= DT; b.safe -= DT; const near = run.gear.magnet && b.safe < 0 && team().find(r => !(r.dead > 0) && !r.aboard && Math.hypot(r.x - b.x, r.y - 1 - b.y) < 4.2); if (near) { b.rest = 0; b.on = null; const dx = near.x - b.x, dy = near.y - .9 - b.y, d = Math.hypot(dx, dy) || 1; b.x += dx/d*DT*11; b.y += dy/d*DT*11 } else fall(b); if (b.t <= 0) continue;
    for (const r of S.R) if (!(r.dead > 0) && !r.aboard && !(b.safe > (r.i === b.by ? -.3 : 0)) && Math.abs(r.x + Math.sin(r.a)*.5 - b.x) < .62 && b.y > r.y - 1.9 && b.y < r.y + .25) { gain(r, b); b.t = 0; break } }
  cash0 = cash0.filter(b => b.t > 0);
  if (loose) { loose.t -= DT; loose.safe -= DT; fall(loose); const r = team().find(r => !(r.dead > 0) && !r.aboard && (r.i !== loose.from || loose.safe < 0) && Math.abs(r.x - loose.x) < .8 && loose.y > r.y - 2.2 && loose.y < r.y + .4);
    if (r) { if (r.i !== loose.from) { run.facts.passes++; S.ev.push(['word', r.x, r.y - 2.85, 'Got it!', r.i]) } run.by = r.i; loose = null; snd('get', r.x, 1) }
    else { for (const q of S.R) if (!human(q) && !(q.dead > 0) && !q.aboard && !loose.hit[q.i] && Math.abs(q.x - loose.x) < .7 && Math.abs(q.y - .8 - loose.y) < 1.1) { loose.hit[q.i] = 1; const v = tidy(run.bag*.1); run.bag -= v; gain(q, { v, by: loose.from }); puff(loose.x, loose.y - .3) } if (loose.t <= 0 || loose.y > 4) { const back = team().find(q => !(q.dead > 0) && !q.aboard) || c; run.by = back.i; loose = null; puff(back.x, back.y - 1); snd('warp', back.x, .5) } } }
  if (run.leg >= run.legs) Finale.tick(); else if (S.phase === 'play') { const d = S.ride; if (d.left && d.lt < 0 && Math.ceil(-d.lt) !== left) { left = Math.ceil(-d.lt); if (left <= 3) snd('tick', -1, 1) } }
}
const greed = amount => { const v = tidy(Math.min(run.bag, amount)); run.bag -= v; run.facts.spilt += v; tallies.spilt += v; return v };
function hurt(r, by, dmg, k) {
  if (k === 'stomp') { run.facts.stomps++; Heist.moment(9, r, 'stomp', by) }
  if (human(r)) { if (r.i !== run.by || loose || hitT > 0 || !(dmg > 0)) return; hitT = .6; const v = greed(Math.max(150, run.bag*Math.min(.1, .03 + dmg/1000)*(run.gear.lining ? .5 : 1))); if (v) { spill(r.x, r.y, v, r.i, r.vx); r.gain = -v; r.gainT = 1.2; Heist.moment(4 + v/400, r, by >= 0 && by !== r.i && S.R[by] ? 'robbed' : 'spilt', by) } return }
  if (!(by >= 0) || by >= S.humans) return; const q = who(r), first = !(seen['r' + r.i] > S.clock); if (!first || q.purse <= 0 && q.due > run.leg) return; seen['r' + r.i] = S.clock + .7; const v = tidy(Math.min(q.purse, Math.max(250, q.purse*.4))); q.purse -= v; q.robbed += v; q.hits++; if (!r.mad || q.hits > 3) q.due = run.leg + 2; tallies.robbed += v; run.facts.robbed[q.c] = (run.facts.robbed[q.c] || 0) + v;
  if (v) { spill(r.x, r.y, v, 9, r.vx); Heist.moment(3 + v/500, r, 'rob', by) } if (!(seen['a' + r.i] > S.clock)) { seen['a' + r.i] = S.clock + 6; say(r, any(ANGRY), 1.4) }
}
function down(r, by, fell) {
  if (human(r)) { if (fell) { run.facts.falls++; tallies.falls++; if (r.i === run.by && !loose) { const v = greed(run.bag*.03); r.gain = -v; r.gainT = 1.2 } } if (!fell && r.i === run.by && !loose && S.humans > 1) throwBag(r, r.vx*.3, -5, 8); Heist.moment(fell ? 3 : 5, r, fell ? 'fall' : 'ko', by) } else if (by >= 0 && by < S.humans) { run.facts.kos++; Heist.moment(5, r, 'beat', by); if (who(r).due < run.leg + 1) who(r).due = run.leg + 2 }
}
function throwBag(r, vx, vy, t = 6) { loose = { x: r.x + Math.sign(vx)*.3, y: r.y - 1.3, vx, vy, t, safe: .7, from: r.i, hit: {}, a: 0, spin: vx, rest: 0 }; run.by = r.i }
function pass(r) { // the weapon key with empty hands: throw the bag to your partner, or as far ahead as you can
  if (S.humans < 2 || loose || r.i !== run.by || S.phase !== 'play' || S.big.final && Finale.busy()) return; const p = S.R[1 - r.i], ok = p && !(p.dead > 0) && !p.aboard, dx = ok ? p.x - r.x : r.face*6, dy = ok ? p.y - r.y : 0, t = Math.min(1.15, .45 + Math.abs(dx)*.05), vx = Math.max(-13, Math.min(13, dx/t)); throwBag(r, vx, Math.max(-13, dy/t - S.G*.4*t)); snd('swish', r.x, .9);
}
function wait(r) { // how long the driver waits once somebody is in
  const mine = human(r), all = team().every(q => q.aboard), late = S.took > 55 ? 'late' : S.took < 30 ? 'early' : 'ok'; if (mine && all) { say(-1, any(DRIVER[late]), 2.2); return 0 } const bribed = run.bribe; run.bribe = 0; say(-1, any(DRIVER[bribed ? 'bribe' : mine ? late : 'rival']), 2.4); return (bribed ? 7 : 0) + (mine ? 9 : 8);
}
function aboard(r) {
  if (human(r)) { run.facts.close = Math.min(run.facts.close, S.ride.left && r.aboard > 1 ? Sim.LEAVE - S.ride.lt : 9); if (r.i === run.by && !loose) Heist.moment(r.aboard > 1 && S.ride.lt > 0 ? 6 : 2, r, 'away', -1) }
  if (team().every(q => q.aboard)) { S.phase = 'over'; S.t = 0; if (S.ride.lt < 0) S.ride.lt = 0 } else if (S.ride.crew.length === S.R.length - 1 && !human(r) && S.ride.lt < -5) S.ride.lt = -5;
}
/* ---------- what came of it ---------- */
function settle() {
  const on = team().map(r => !!r.aboard), safe = on[run.by] && !loose, f = run.facts, out = { safe, on, half: 0, taxi: 0, ...tallies, map: run.way.map, ride: S.map.ride };
  if (!safe) { out.half = tidy(run.bag/2); run.bag -= out.half; run.miss = S.demo ? Math.min(2, run.miss + 1) : run.miss + 1; f.lost += out.half } else if (on.some(q => !q)) { out.taxi = tidy(Math.min(500, run.bag)); run.bag -= out.taxi }
  for (const r of S.R) if (!human(r)) { const q = who(r); if (!r.aboard) q.left++; if (r.mad) q.due = q.hits > 3 ? run.leg + 2 : -1, q.hits = 0 }
  run.done.push(run.way.map); run.bribe = 0; run.leg++; out.end = run.miss >= 3 || run.bag <= 0; run.last = out; run.log.push([out.map, safe ? 1 : 0, run.bag]); if (!out.end) { lineUp(); if (run.leg < run.legs) ways(); shelf() } return out;
}
return { LEGS, START, GOODS, TROUBLE, S, fresh, load: load2, ways, buy, price, pairs, shelf, lineUp, angry, begin, tick, hurt, down, pass, wait, aboard, settle, holder, say, cash, spill, throwBag, crook, who, moment: () => {}, over: () => {}, reach, tidy,
  get word() { const m = angry(); return Heist.final ? 'One seat. It will not wait' : m.length ? Art.CAST[m[0].c].n + ' wants a word with you' : TROUBLE[run.way.trouble][0] },
  get verdict() { const on = team().map(r => !!r.aboard), safe = on[run.by] && !loose; return Heist.final ? Finale.verdict : safe ? [run.humans > 1 && on.some(q => !q) ? 'The bag got away!' : 'Got away!', run.humans > 1 && on.some(q => !q) ? 'Your partner takes a taxi' : cash(run.bag) + ' still in the bag', '#5be04a'] : [on.some(Boolean) ? 'The bag stayed behind!' : 'You missed it!', run.miss < 2 ? 'Half the money is gone' : 'That was the last ticket', '#f0483e'] },
  get final() { return !!run && run.leg >= run.legs }, get run() { return run }, set run(v) { run = v }, get money() { return cash0 }, get loose() { return loose }, get says() { return says }, get tally() { return tallies },
  get map() { return run.leg >= run.legs ? Finale.map : MAPS[run.way.map] }, get twist() { return run.leg >= run.legs || run.way.trouble === 'quiet' ? null : run.way.trouble } };
})();
