/* Small animals. Birds take off when somebody comes close, the others hop about. They never touch the racers. */
const Critters = (() => {
  const pic = (rows, pal) => { const h = rows.length, w = Math.max(...rows.map(r => r.length)), [a, , p] = Art.cv(w + 2, h + 2); for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) rows.forEach((r, y) => [...r].forEach((c, x) => c !== '.' && p(x + dx, y + dy, 1, 1, Art.O))); rows.forEach((r, y) => [...r].forEach((c, x) => c !== '.' && p(x + 1, y + 1, 1, 1, pal[c]))); return [a, Art.flip(a)] };
  const SIT = ['.....HH..', '.....HEK.', '..BBBHH..', '.BWWWBB..', 'BBWWBBB..', '...L.L...'], UP = ['..WW.....', '..WWW.HH.', '..BWWBHEK', '.BBBBBBH.', 'BB.......'], DOWN = ['......HH.', '.BBBBBHEK', 'BBWWWBBH.', '..WWW....', '..WW.....'];
  const bird = (B, W, H, K, L = '#d08a4a') => ({ fly: 1, pics: [SIT, UP, DOWN].map(r => pic(r, { B, W, H, K, L, E: '#16141c' })) }), hopper = (rows, pal) => ({ pics: [pic(rows, pal)] });
  const KIND = {
    pigeon: bird('#8d96aa', '#b9c0d0', '#6a7690', '#e8a08a'), dove: bird('#f4f4fa', '#d4d8e6', '#ffffff', '#f0a04a'), gull: bird('#f2f4f8', '#a4b0c0', '#ffffff', '#f2b83a'), crow: bird('#3c3a4c', '#5a586e', '#33313f', '#8a8898', '#6a687c'), parrot: bird('#e0483c', '#3f7fd8', '#e0483c', '#ffcf3f'), vulture: bird('#5a4434', '#7d6048', '#e8a08a', '#f2d08a'),
    bat: { fly: 1, pics: [['..K..K..', '..KKKK..', '.PKEKEP.', '.PPKKPP.', '..PKKP..'], ['K...K.K...K', 'PP.KKKKK.PP', 'PPPKEKEKPPP', '.PPPKKKPPP.', '....K.K....'], ['...K.K...', '..KKKKK..', '.PKEKEKP.', 'PPPKKKPPP', 'PP.K.K.PP']].map(r => pic(r, { K: '#5c4a6e', P: '#7e6896', E: '#ffcf3f' })) },
    penguin: hopper(['..KKKK..', '.KKWEKO.', '.KKWWKOO', '.KKKKKK.', 'KKWWWWK.', 'KKWWWWK.', 'KKWWWWK.', '.KWWWWK.', '..OO.OO.'], { K: '#2c3450', W: '#ffffff', E: '#16141c', O: '#f2a03a' }),
    alien: hopper(['Y......Y', '.G....G.', '..GGGG..', '.GGGGGG.', 'GGEWGEWG', 'GGEEGEEG', '.GGGGGG.', '..GGGG..', '..D..D..', '..D..D..'], { G: '#7ee07a', D: '#4fae58', E: '#16141c', W: '#ffffff', Y: '#ffcf3f' }),
    monkey: hopper(['..MMMM....', '.MMFFMM...', 'MMFEFEM...', '.MFFFFF...', '..MMMM...M', '.MMFFMM..M', '.MMFFMM.M.', '.MMMMMMM..', '.MM..MM...', '.FF..FF...'], { M: '#8a5a34', F: '#ecc494', E: '#16141c' })
  };
  const AT = { street: ['pigeon', 14.6, 15.2, 22.3, 22.9, 35.9, 46.4, 47, 62], roofs: ['pigeon', 11.9, 12.5, 19.6, 27.8, 28.4, 44.6, 45.1, 52, 63.4], train: ['crow', 16.2, 16.9, 35.6, 41, 47.4, 48], dock: ['gull', 12, 12.7, 28.9, 34.6, 50, 50.6, 53.9], airport: ['pigeon', 17, 30.4, 31, 45.6, 46.2, 55.6], snow: ['penguin', 12.2, 28.4, 37.8, 46.4, 47.2, 56.2], moon: ['alien', 11.8, 31.6, 43.2, 54.8, 65.4, 74.8], fair: ['pigeon', 13.9, 14.5, 25.6, 35, 54.4, 55], desert: ['vulture', 11.5, 30.3, 47.6, 53.2, 63.8], jungle: ['monkey', 6.7, 30.2, 46.2, 54, 62], castle: ['dove', 10.7, 19.8, 30.2, 45.6, 46.1, 53.4, 60], cove: ['parrot', 9.9, 10.5, 22, 30.4, 39.4, 47.8, 56.6], manor: ['bat', 11, 15, 25.8, 29, 38.8, 49, 58.8], lava: ['bat', 11.5, 19, 31, 49.6, 54.2, 63] };
  let flock = [], race = null;
  const reset = () => { race = S.R; const [kind, ...old] = AT[S.map.theme], xs = S.map.quiet && !S.map.duel ? S.map.quiet : old; flock = xs.map((x, i) => { const y = Sim.ground(x, -20); return { k: KIND[kind], x, y, y0: y, vx: 0, vy: 0, d: i % 2 ? 1 : -1, t: Math.random()*3, away: 0 } }).filter(c => c.y < 3) };
  const move = dt => {
    if (race !== S.R) reset(); for (const c of flock) {
      c.t -= dt; if (c.away) { c.x += c.vx*dt; c.y += c.vy*dt; c.vy += (-2.2 - c.vy)*dt; continue }
      const close = S.R.find(r => !r.aboard && !(r.dead > 0) && Math.abs(r.x - c.x) < (c.k.fly ? 1.7 : 3) && Math.abs(r.y - c.y0) < 2.2), noise = shake > .15 && near(c.x), gone = Sim.ground(c.x, c.y0 - .3) > c.y0 + .3;
      if (c.k.fly) { if (close || noise || gone) { c.away = 1; c.d = close ? Math.sign(c.x - close.x) || 1 : c.d; c.vx = c.d*R(2.5, 5); c.vy = R(-6, -4); c.t = 0; for (let i = 0; i < 3; i++) bit(c.x, c.y - .2, R(-1, 1), R(-1.5, 0), '#ffffffbb', 1.5, .8, 2); if (near(c.x)) play('swish', c.x, .12) } else if (c.t < 0) { c.t = R(.8, 3); if (Math.random() < .5) c.d *= -1 } }
      else { if (gone) { c.y0 = Sim.ground(c.x, c.y0 - .3); c.vy = .1 } if (c.vy || c.y < c.y0) { c.vy += 21*(S.map.grav || 1)*dt; c.y += c.vy*dt; if (c.y >= c.y0) { c.y = c.y0; c.vy = 0 } } else if (close || c.t < 0) { c.t = R(1.5, 4); c.vy = close ? R(-5, -3)*(S.map.grav ? .6 : 1) : -2; c.d = close ? Math.sign(close.x - c.x) || 1 : -c.d } }
    }
    flock = flock.filter(c => c.y > -16 && c.y < 6);
  };
  const paint = (z, ox, oy, vis) => { if (race !== S.R && !Replay.on) reset(); for (const c of flock) if (vis(c.x)) { const n = c.away ? 1 + (S.clock*(calm ? 5 : 11) + c.x | 0) % 2 : 0, im = c.k.pics[n][c.d > 0 ? 0 : 1], dip = !c.away && c.k.fly && c.t < .35 ? 1 : 0; img(im, Math.round(c.x*T*z - ox - im.width/2*z), Math.round(c.y*T*z - oy - (im.height - 1 - dip)*z), z) } };
  return { move, paint, get flock() { return flock } };
})();
