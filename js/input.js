/* Who is holding what: the keys, which can be changed, and the controllers. Everything on the screen that names a button asks here. */
const Input = (() => {
  const RACE0 = { KeyW: '0L', KeyE: '0R', KeyR: '0F', KeyI: '1L', KeyO: '1R', KeyP: '1F', KeyA: '0L', KeyD: '0R', KeyS: '0F', ArrowLeft: '1L', ArrowRight: '1R', ArrowDown: '1F', ArrowUp: '1F' };
  const BRAWL0 = { KeyA: '0l', KeyD: '0r', KeyW: '0u', KeyS: '0d', KeyF: '0a', KeyG: '0b', KeyH: '0s', ArrowLeft: '1l', ArrowRight: '1r', ArrowUp: '1u', ArrowDown: '1d', KeyK: '1a', KeyL: '1b', Semicolon: '1s', Numpad1: '1a', Numpad2: '1b', Numpad3: '1s' };
  const race = {}, brawl = {}, own = { race: {}, brawl: {} }, sets = { race: [race, RACE0], brawl: [brawl, BRAWL0] }, main = { race: {}, brawl: {} };
  const FIXED = ['Escape', 'Enter', 'Backspace', 'Tab', 'KeyM', 'MetaLeft', 'MetaRight', 'ContextMenu', 'F5', 'F11', 'F12'];
  function build() { // the usual keys, then the changed ones on top; a key only ever does one thing
    for (const n in sets) { const [now, usual] = sets[n], first = main[n]; for (const k in now) delete now[k]; for (const k in first) delete first[k]; Object.assign(now, usual); for (const c in usual) first[usual[c]] ??= c;
      for (const a in own[n]) { const c = own[n][a]; delete now[first[a]]; first[a] = c } for (const a in own[n]) { const c = own[n][a], was = now[c]; now[c] = a; if (was && was !== a && first[was] === c) first[was] = Object.keys(now).find(k => now[k] === was) } } }
  const NAME = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Semicolon: ';', Comma: ',', Period: '.', Slash: '/', Quote: "'", Minus: '-', Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Shift', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', AltRight: 'Alt', BracketLeft: '<', BracketRight: '>' };
  let printed = null; try { navigator.keyboard?.getLayoutMap?.().then(m => { printed = m; tell() }).catch(() => {}) } catch {} // the letter really printed on the key, on keyboards laid out another way
  const letter = c => { if (!c) return '?'; const p = printed?.get(c); return p && /^[a-z0-9]$/i.test(p) ? p.toUpperCase() : NAME[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ').replace(/([a-z])([A-Z])/g, '$1 $2') };

  /* ---------- controllers ----------
     The first one touched is player 1 and the second player 2. When somebody is already playing on the left half of the keyboard, the controller goes to player 2. Back swaps seats. */
  const kind = id => /nintendo|pro controller|joy-?con|057e/i.test(id) ? 'nin' : /sony|054c|dualsense|dualshock|playstation|^wireless controller/i.test(id) ? 'sony' : 'xbox';
  const FACE = { xbox: ['A', 'B', 'X', 'Y', 'RT'], nin: ['A', 'B', 'Y', 'X', 'ZR'], sony: ['✕', '○', '□', '△', 'R2'] }, AT = { xbox: [0, 1, 2, 3], nin: [1, 0, 2, 3], sony: [0, 1, 2, 3] };
  const seats = [null, null], state = new Map(), hand = ['keys', 'keys'], typed = [0, 0]; let blocked = false;
  const solo = () => players < 2, seatOf = i => solo() ? hand[0] === 'pad' ? seats.find(s => s !== null) ?? null : null : hand[i] === 'pad' ? seats[i] : null;
  const type = i => { const s = seatOf(i); return s === null || s === undefined ? '' : kind(state.get(s)?.id || '') };
  function tell() { if (typeof prompts === 'function' && typeof screen === 'string') try { prompts() } catch {} }
  function use(i, what) { if (hand[i] === what) return; hand[i] = what; tell() }
  const typing = k => { const i = solo() ? 0 : +k; typed[i] = performance.now(); use(i, 'keys') };
  function rumble(i, k, ms) { if (!shakes || calm) return; try { const s = seatOf(i), p = s !== null && navigator.getGamepads()[s]; p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, k*shakes), weakMagnitude: Math.min(1, k*1.2*shakes) })?.catch?.(() => {}) } catch {} }
  const free = (q, i) => { for (const k in q.on) if (q.on[k]) { if (q.ring) { const f = Ring.G?.F[i]; if (f) k === 'u' ? f.in.u = 0 : Brawl.hold(f, k, 0) } else lift(i + k) } q.on = {} };
  function gone(ix) { const s = seats.indexOf(ix), q = state.get(ix); state.delete(ix); if (s < 0) return; if (q) free(q, solo() ? 0 : s); seats[s] = null; hand[solo() ? 0 : s] = 'keys'; tell(); if (!screen && (S.mode || Ring.on) && !paused) pause(); say(`Player ${s + 1}: controller gone. Use the keys`) }
  addEventListener('gamepaddisconnected', e => gone(e.gamepad.index));
  let line = null; const say = t => line = { t, life: 2.8 };
  function sit(ix) { if (seats.includes(ix)) return seats.indexOf(ix); let s = seats.indexOf(null); if (s < 0) return -1; if (!solo() && s === 0 && typed[0] && !typed[1] && seats[1] === null) s = 1; seats[s] = ix; hand[solo() ? 0 : s] = 'pad'; tell(); blip('get', .7); if (!solo()) say(`Controller: player ${s + 1}. Back swaps`); return s }
  function poll() {
    if (blocked) return; let list; try { list = navigator.getGamepads?.() || [] } catch { blocked = true; return }
    for (const p of list) { if (!p || !p.connected) continue; let q = state.get(p.index); if (!q) state.set(p.index, q = { on: {}, was: {}, id: p.id }); const B = i => p.buttons[i]?.pressed || p.buttons[i]?.value > .4 ? 1 : 0, ax = i => p.axes[i] || 0, x = ax(0), y = ax(1), at = AT[kind(p.id)], T = performance.now();
      const any = p.buttons.some(b => b.pressed) || Math.hypot(x, y) > .6; let s = seats.indexOf(p.index), joined = 0; if (s < 0) { if (!any) continue; s = sit(p.index); if (s < 0) continue; joined = 1 } const i = solo() ? 0 : s; if (any) { touched = true; if (hand[i] !== 'pad') use(i, 'pad') }
      const edge = k => q.was[k] ? .26 : .45, now = { l: B(14) || x < -edge('l') ? 1 : 0, r: B(15) || x > edge('r') ? 1 : 0, u: B(12) || y < -.5 && -y > Math.abs(x)*.6 ? 1 : 0, d: B(13) || y > .55 && y > Math.abs(x)*.8 ? 1 : 0, a: B(at[0]), b: B(at[1]), x: B(2), y: B(3), t: B(6) || B(7), lb: B(4), rb: B(5), start: B(9), back: B(8) }, hit = k => now[k] && !q.was[k];
      if (joined) { q.was = now; q.wait = 1; continue } if (q.wait) { if (now.a || now.b || now.start) { q.was = now; continue } q.wait = 0 }
      if (Replay.on) { if (Object.keys(now).some(k => !['l', 'r', 'u', 'd'].includes(k) && hit(k))) Replay.stop(); q.was = now; q.held = 1; continue }
      const ring = Ring.on, live = !screen && !paused && (ring ? !Ring.G.over && !Ring.G.F[i].cpu : S.mode);
      if (S.demo && !screen && Object.keys(now).some(k => hit(k))) { q.was = now; home(); continue }
      if (live && hit('start')) { free(q, i); q.was = now; pause(); continue }
      if (!live) { if (Object.values(q.on).some(Boolean)) free(q, i); if (screen) { if (hit('back') && !solo()) { const o = 1 - s, t = seats[o]; seats[o] = p.index; seats[s] = t; hand[o] = 'pad'; if (t === null) hand[s] = 'keys'; say(`Controller: player ${o + 1}. Back swaps`); tell() } else for (const k of ['l', 'r', 'u', 'd', 'a', 'b', 'x', 'y', 'start']) if (hit(k) || now[k] && q.rep?.[0] === k && T > q.rep[1]) { q.rep = 'lrud'.includes(k) ? [k, T + (hit(k) ? 380 : 110)] : null; menuPad(i, k); break } } q.was = now; q.held = 1; continue }
      if (q.held) { if (now.a || now.b || now.x || now.y || now.t) { q.was = now; if (!ring) continue; else continue } q.held = 0 } // the button that started the match is not an attack
      let want; if (ring) { const out = Math.hypot(ax(2), ax(3)) > .55; if (out) { if (!q.c) q.cT = T; q.c = [ax(2), ax(3)] } else if (T - (q.cT || 0) > 170) q.c = null; const [cx, cy] = q.c || [0, 0], side = Math.abs(cx) > Math.abs(cy); // the right stick is a direction and a hard hit in one
          want = { l: now.l, r: now.r, u: now.u, d: now.d, a: now.a, b: now.b, j: now.x || now.y, s: now.t }; if (now.lb || now.rb) want.s = want.a = 1; if (q.c) want = { ...want, l: side && cx < 0 ? 1 : 0, r: side && cx > 0 ? 1 : 0, u: !side && cy < 0 ? 1 : 0, d: !side && cy > 0 ? 1 : 0, a: 1 };
          const f = Ring.G.F[i]; if (any) Ring.thumbs(false); for (const k of ['l', 'r', 'u', 'd', 's', 'j', 'b', 'a']) { const v = want[k] ? 1 : 0; if (v === (q.on[k] || 0)) continue; q.on[k] = v; if (k === 'u') f.in.u = v; else Brawl.hold(f, k, v) } }
      else { want = { L: now.l || now.lb, R: now.r || now.rb, F: now.a || now.x || now.t }; for (const k in want) { const v = want[k] ? 1 : 0; if (v === (q.on[k] || 0)) continue; q.on[k] = v; v ? down(i + k) : lift(i + k) } }
      q.ring = ring; q.was = now }
  }
  /* What to call a button: L and R lean, F is the weapon. */
  const cap = (i, k) => { const t = type(i); return t ? { L: '←', R: '→', F: FACE[t][0] }[k] : letter(main.race[i + k]) };
  const letters = i => { const t = type(i); if (!t) return [...'lrudabsu'].map(k => letter(main.brawl[i + k])); const f = FACE[t]; return ['←', '→', '↑', '↓', f[0], f[1], f[4], f[3]] };
  function change(n, a, c) { if (FIXED.includes(c)) return false; for (const b in own[n]) if (own[n][b] === c) delete own[n][b]; const old = main[n][a], was = sets[n][0][c]; own[n][a] = c; if (was && was !== a) own[n][was] = old; /* the two swap places */ build(); Save.put({ keys: own }); tell(); return true }
  const reset = () => { own.race = {}; own.brawl = {}; build(); Save.put({ keys: own }); tell() };
  { const k = Save.d.keys; if (k && typeof k === 'object') for (const n in own) if (k[n] && typeof k[n] === 'object') for (const a in k[n]) if (Object.values(sets[n][1]).includes(a) && typeof k[n][a] === 'string' && k[n][a].length < 24) own[n][a] = k[n][a] } build();
  const note = dt => { if (!line || (line.life -= dt) <= 0) return; const z = Math.max(1, Math.round(Math.min(W/420, H/235, 3*D))), w = (Type.width(line.t) + 14)*z; g.globalAlpha = clampN(line.life*3, 0, 1); rect(6*z, H - 23*z, w, 17*z, '#0d0b14e0'); text(line.t, 13*z, H - 14.5*z, 8*z, '#ffe27a', 'left'); g.globalAlpha = 1 };
  return { race, brawl, cap, letters, letter, change, reset, poll, typing, rumble, note, say, main, pad: i => !!type(i), changed: () => Object.keys(own.race).length + Object.keys(own.brawl).length > 0, get list() { return state } };
})();
