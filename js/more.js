/* The second half of every race. Each map is cut open on a clear stretch of ground near its end and a new part is set in, laid out by hand like the rest.
   Every one of them asks for something else: a car park, chimneys, a runaway wagon, belts, a ski jump, a rope bridge, treetops...
   at: where the map is cut, by: how long the new part is. Inside it x counts from the cut, h is metres up as everywhere.
   signs: [x, h, way] an arrow board; way is r, l, u, d, ur, ul or dr. `signs` with x below the cut belong to the old part. */
const MORE = {
  // The multi-storey car park: up one ramp, back up the next, a running leap across the ramp hole, then down over the bus.
  Downtown: { at: 91, by: 54, solids: [[16, 3.4, 23, 15.4, 'park'], [12, 6.8, 9, .5, 'parkdeck'], [26, 6.8, 13, .5, 'parkdeck'], [29.6, 6.3, .7, 2.9, 'parkwall'], [42.4, 2.7, 7, 2.7, 'bus']],
    ramps: [[10, 0, 16, 3.4, 0, 'park'], [21, 6.8, 26, 3.4, 0, 'deckr']], climbs: [[7, 29.6, 6.8, [[18, 3.4], [25.2, 3.9], [19.4, 6.8]]]],
    guns: [[17.6, 3.4, 'uzi'], [14, 6.8, 'swap'], [45.6, 2.7, 'bat']], signs: [[7, 2.4, 'ur'], [27.6, 5.4, 'ul'], [15.4, 9.2, 'r'], [40.6, 2.6, 'r']], old: [[20.2, 2.5, 'ur'], [46.4, 7, 'ur'], [62.6, 9, 'r'], [79, 2.6, 'r']] },
  // Chimney to chimney over the wide alley, in through the attic window, over the partition and out the other side.
  Rooftops: { at: 90, by: 48, floor: [[0, .6, 6, 12.6, 'cream'], [40.6, .6, 7.4, 12.6, 'cream']], solids: [[8, 1.6, 3, 14, 'chim'], [12.8, 2.7, 3, 15, 'chim'], [17.6, 3.8, 3, 16, 'chim'],
      [22.6, 2.4, 15.4, 14, 'red'], [22.6, 8.2, 15.4, 1, 'mass'], [22.6, 7.2, .3, 4.8, 'pane', { glass: 1 }], [37.7, 7.2, .3, 4.8, 'pane', { glass: 1 }], [27, 3.6, 2.4, 1.2, 'sofa'], [31.6, 4.7, .8, 2.3, 'mass']],
    rooms: [[22.6, 38, 2.4, 7.2, 'ATTIC', ['window', 'lamp', 'shelf', 'lamp', 'window']]], climbs: [[27, 31.6, 4.7, [[28.2, 3.6], [32, 4.7]]]],
    guns: [[19.1, 3.8, 'shotgun'], [34.6, 2.4, 'freeze'], [44, .6, 'glove']], signs: [[4.6, 3, 'ur'], [35, 4.8, 'r']], old: [[13, 2.4, 'r'], [37, 3.2, 'ur'], [44, 2.6, 'r']] },
  // An open wagon to climb out of, a loose wagon that rolls to and fro, and a wagon of silos.
  'Freight train': { at: 88.8, by: 47.6, bare: 1, solids: [[.6, 0, 13.4, .7, 'flat'], [.6, 1.7, .4, 1.7, 'wagw'], [13.6, 2.5, .4, 2.5, 'wagw'], [11.2, 1.2, 2.4, 1.2, 'crates'], [16.7, 0, 9.4, .7, 'flat', { move: [1.8, 0, 6.4, 0] }],
      [31, 0, 15.8, .7, 'flat'], [39, 3.4, 1.4, 3.4, 'logs'], [42.4, 1.5, 1.4, 1.5, 'crates'], [43.8, 3.2, 3, 3.2, 'silo']], ramps: [[33, 0, 39, 3.4, 0, 'logs']],
    guns: [[12.2, 1.2, 'uzi'], [45.3, 3.2, 'sniper']], signs: [[8.6, 2.8, 'ur'], [31.7, 2.6, 'ur']], old: [[28.4, 3.2, 'r'], [74.9, 1.9, 'ur']] },
  // Pile to pile over the water, a barge, then the warehouse: along the belt that runs against you, or up over the roof.
  'Harbour storm': { at: 92.5, by: 53, floor: [[0, 0, 5, .7, 'pier'], [28.8, 0, 24.2, .7, 'pier']], solids: [[6.7, .5, 2.9, 5, 'pile'], [11.3, 1.3, 2.9, 6, 'pile'], [15.9, .7, 2.9, 5, 'pile'], [20.6, -.3, 5.6, .9, 'barge', { move: [0, .3, 4.4, 0] }],
      [33.4, 5, 14.4, 1.2, 'mass'], [34.4, .5, 12.4, .5, 'beltw', { belt: -2.4 }], [30.6, 2.2, 1.9, 2.2, 'crates'], [39.6, 1.7, 1.6, 1.2, 'crates'], [49.4, 1.25, 2.3, 1.25, 'crates'], [49.8, 2.5, 1.5, 1.25, 'crates']],
    rooms: [[33.4, 47.8, 0, 3.8, 'SHED 4', ['crates', 'lamp', 'window', 'lamp', 'crates']]], posts: [3, 52.3],
    guns: [[12.75, 1.3, 'bat'], [44.6, .5, 'uzi'], [40.6, 5, 'hook']], signs: [[4, 2.6, 'r'], [29.4, 2.6, 'ur']], old: [[13, 2.4, 'ur'], [40.6, 7.8, 'r'], [65.4, 2.6, 'ur']] },
  // The baggage machine: three belts one above the other, each running the other way, and the chute out.
  Airport: { at: 92.6, by: 48, solids: [[5, 9.4, 1, 6.4, 'machw'], [5, 10.4, 26, 1, 'machw'], [6, .3, 25, .3, 'beltw', { belt: 1.8 }], [6, 2.8, 21.6, .4, 'beltw', { belt: -1.1 }], [13, 5.4, 18, .4, 'beltw', { belt: 1.8 }], [31, 5.4, 1, 5.4, 'machw'], [41.6, 1.2, 2.4, 1.2, 'bags']],
    ramps: [[32, 5.4, 39.6, 0, 5, 'chute']], rooms: [[6, 31, 0, 9.4, '', ['lamp', 'screen', 'lamp', 'screen', 'lamp', 'screen']]], climbs: [[5, 31, 5.4, [[26.4, 2.8], [14.2, 5.4]]]],
    guns: [[18, 2.8, 'glove'], [22, 5.4, 'rocket'], [44.8, 0, 'shield']], signs: [[3.4, 2.6, 'r'], [29.6, 2.2, 'u'], [18.4, 3.95, 'l'], [7.4, 5.4, 'u'], [27, 7.8, 'r']], old: [[13.6, 2.4, 'r'], [52.4, 7, 'ur'], [79.6, 2.6, 'r']] },
  // Up the snow steps, down the ski jump and off its lip, then over the drifting ice.
  'Ski lift': { at: 94, by: 54, floor: [[0, .6, 5, 13, 'snow'], [37.6, .6, 5.6, 12.6, 'snow'], [51.4, .6, 2.6, 12.6, 'snow']], solids: [[5, 2.8, 4, 15.2, 'snow'], [9, 5, 4, 17.4, 'snow'], [13, 7.2, 3.6, 19.6, 'snow'], [16.6, 2.2, 14, 14.6, 'snow'], [44.4, .4, 2.4, .35, 'icebr', { crumble: 1.6 }], [48, .4, 2.4, .35, 'icebr', { crumble: 1.6 }]],
    ramps: [[16.6, 7.2, 27.2, 2.2, 7, 'run'], [27.2, 2.2, 30.6, 3.1, 7, 'run']], climbs: [[3, 13, 7.2, [[7, 2.8], [11, 5], [14.4, 7.2]]]],
    guns: [[11, 5, 'uzi'], [14, 7.2, 'jetpack'], [41, .6, 'bat']], signs: [[3.4, 3, 'ur'], [16, 9.4, 'dr'], [42.4, 2.8, 'r']], old: [[25.2, 2.8, 'r'], [60, 3.2, 'ur']] },
  // Two giant leaps up the crater wall and one long glide.
  'Moon base': { at: 99, by: 50, floor: [[0, .4, 17, 12.4, 'moon'], [41.6, .4, 8.4, 12.4, 'moon']], solids: [[5.6, 5.2, 4.6, 5.2, 'rim'], [12.4, 10.2, 4.6, 10.2, 'rim'], [25, 3.4, 3.4, .3, 'hover', { one: 1, move: [5, 0, 7, 0] }]],
    climbs: [[2, 12.4, 10.2, [[7.6, 5.2], [14, 10.2]]]], guns: [[7.9, 5.2, 'glove'], [14.7, 10.2, 'rocket'], [45, .4, 'uzi']], signs: [[3.6, 2.8, 'ur'], [16, 12.4, 'r']], old: [[11, 2.6, 'ur'], [29.4, 7.4, 'u'], [56, 5.6, 'ur'], [79.4, 9, 'r']] },
  // Four trampolines in a row over the ball pit, one great bounce up the helter skelter and down its slide.
  Carnival: { at: 92.8, by: 48, floor: [[0, 0, 5.4, 12, 'fair'], [24.6, 0, 23.4, 12, 'fair']], solids: [[6.8, .5, 3.7, 12, 'bouncer', { bounce: 11.5 }], [11.7, 1, 3.7, 12, 'bouncer', { bounce: 11.5 }], [16.6, 1.5, 3.3, 12, 'bouncer', { bounce: 11.5 }], [21, 1, 2.4, 12, 'bouncer', { bounce: 11 }],
      [28.4, .5, 2, .5, 'tramp', { bounce: 17.5 }], [31.8, 5.4, 3.4, 5.4, 'helter']], ramps: [[35.2, 5.4, 43.2, 0, 6, 'slide']], climbs: [[25.4, 31.8, 5.4, [[29.4, 3, 'hop'], [33.4, 5.4]]]],
    guns: [[27.4, 0, 'uzi'], [33.4, 5.4, 'swap'], [45, 0, 'bomb']], signs: [[4.2, 2.6, 'r'], [25.6, 2.8, 'u'], [34.6, 7.6, 'dr']], old: [[26.6, 2.6, 'r'], [46.2, 2.8, 'r'], [69, 2.6, 'r']] },
  // The rope bridge gives way behind you; then from rock to rock over the deep canyon.
  'Desert town': { at: 92.5, by: 52, floor: [[0, 0, 6, 12, 'sand'], [27, 0, 9.5, 12, 'sand'], [41, 0, 11, 12, 'sand']], solids: [...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [6.1 + i*2.1, -.02 - Math.sin((i + .5)/10*Math.PI)*.5, 1.95, .25, 'rope', { crumble: 1 }]),
      [35.3, 2.6, 1.2, 2.6, 'dunes'], [41, 3.4, 1.6, 3.4, 'dunes']], ramps: [[30.6, 0, 35.3, 2.6, 0, 'dune'], [42.6, 3.4, 49.6, 0, 1.6, 'dune']],
    guns: [[30, 0, 'freeze'], [41.8, 3.4, 'sniper']], signs: [[4.6, 2.6, 'r'], [30, 2.6, 'ur']], old: [[17.4, 2.6, 'ur'], [34.8, 2.4, 'r'], [60.8, 2.8, 'ur']] },
  // Up from branch to branch and through the treetops, or over the stones in the swamp below, which sink.
  'Jungle temple': { at: 93.5, by: 50, floor: [[0, 0, 12, 12, 'jung'], [36.4, 0, 13.6, 12, 'jung']], solids: [[8.6, 2.7, 3.8, .3, 'bough', { one: 1 }], [3.4, 5.2, 3.8, .3, 'bough', { one: 1 }], [8.8, 7.6, 5, .3, 'bough', { one: 1 }], [17.4, 7, 5.6, .3, 'bough', { one: 1 }], [26.6, 6.2, 5.6, .3, 'bough', { one: 1 }], [35, 3.4, 4, .3, 'bough', { one: 1 }], [42.4, 1.2, 3.2, 1.2, 'ruin'], [43, 2.5, 2, 1.3, 'ruin'],
      ...[14, 18.4, 22.8, 27.2, 31.6].map(x => [x, -.1, 2.4, .8, 'stonec', { crumble: 1.1 }])], trees: [8, 20.2, 29.4, 38.6],
    guns: [[5.2, 5.2, 'shotgun'], [20.2, 7, 'jetpack'], [29.4, 6.2, 'sniper'], [44, 2.5, 'bomb']], signs: [[7, 2.4, 'ur'], [11, 9.4, 'r'], [37.8, 5.2, 'dr']], old: [[22.6, 2.6, 'r'], [43, 2.6, 'ur'], [69.4, 2.6, 'r']] },
  // Up the inside of the round tower, landing by landing, then along the broken wall and down.
  Castle: { at: 91.6, by: 50, solids: [[5.4, 12.6, 1, 9.4, 'mass'], [5.4, 13.6, 13.6, 1, 'mass'], [18, 7.8, 1, 7.8, 'mass'], [13, 2.7, 5, .3, 'landing', { one: 1 }], [6.4, 5.3, 5, .3, 'landing', { one: 1 }], [13, 7.8, 5, .3, 'landing', { one: 1 }],
      [19, 6.6, 9, 6.6, 'mass'], [28, 3.4, 4.4, 3.4, 'mass'], [32.4, 6.6, 9.4, 6.6, 'mass'], [22.6, 7.6, 1.2, 1, 'mass'], [36, 7.6, 1.2, 1, 'mass']],
    rooms: [[6.4, 18, 0, 12.6, 'WATCH TOWER', ['banner', 'fire', 'banner']]], climbs: [[5.4, 18, 7.8, [[15.6, 2.7], [9.4, 5.3], [15, 7.8]]], [27.6, 32.4, 6.6, [[30, 3.4], [33.6, 6.6]]]],
    guns: [[15.5, 2.7, 'uzi'], [30.2, 3.4, 'shield'], [38.6, 6.6, 'hook']], signs: [[3.6, 2.6, 'r'], [16, 4.9, 'ul'], [8.4, 7.4, 'ur'], [40.6, 9, 'dr']], old: [[25, 2.6, 'r'], [41.6, 3, 'u'], [60.4, 3, 'r']] },
  // Three great pistons that rise out of the lava and sink again, then a stair of sinking rock.
  'Volcano lair': { at: 91.7, by: 49, floor: [[0, 0, 5, 12, 'basalt'], [23.4, 0, 6, 12, 'basalt'], [46, 0, 3, 12, 'basalt']], solids: [[7.1, .1, 3.2, 6, 'piston', { move: [0, 1.7, 4.2, 0] }], [12.3, .1, 3.2, 6, 'piston', { move: [0, 1.7, 4.2, 1.4] }], [17.5, .1, 3.2, 6, 'piston', { move: [0, 1.7, 4.2, 2.8] }],
      [29.9, .3, 3.7, .9, 'orebkt', { one: 1, c: 0, move: [3.8, 0, 7, 0] }], [41.8, .3, 3.7, .9, 'orebkt', { one: 1, c: 1, move: [-3.8, 0, 7, 0] }]],
    guns: [[26.4, 0, 'glove'], [49, 0, 'sniper']], signs: [[3.6, 2.6, 'r'], [24.4, 2.6, 'r']], old: [[28.4, 1.6, 'r'], [40.4, 2.6, 'ur'], [68.6, 2.6, 'r']] },
  // Up through the yards of the galleon and down the long rope to the beach, or barrel by barrel over the water.
  'Pirate cove': { at: 80.5, by: 52, floor: [[43.6, 0, 8.5, 12, 'sand']], solids: [[3.4, .6, 23, 3.2, 'deck'], [8.6, 3.4, 5, .2, 'yard', { one: 1 }], [16.4, 6, 5, .2, 'yard', { one: 1 }], [8.6, 8.4, 5, .2, 'yard', { one: 1 }],
      [28.4, -.7, 2.4, .7, 'float', { move: [0, .3, 3.2, 0] }], [32.6, -.7, 2.4, .7, 'float', { move: [0, .3, 3.2, 1] }], [36.8, -.7, 2.4, .7, 'float', { move: [0, .3, 3.2, 2] }], [40.4, -.7, 1.6, .7, 'float', { move: [0, .3, 3.2, .5] }], [48.4, 1.7, 2.2, 1.7, 'crates']],
    zips: [[21.8, 8.6, 45, 2.4]], guns: [[11, 3.4, 'uzi'], [18.9, 6, 'glove'], [11, 8.4, 'jetpack']], signs: [[6, 3, 'ur'], [20.8, 8.2, 'dr'], [25.4, 3, 'r']], old: [[20, 2.6, 'r'], [45.6, 3.2, 'r'], [56, 2.6, 'ur']] },
  // Inside the clock tower: ride the wheel of the clock to the top, then down over the rooftops.
  'Haunted manor': { at: 92.2, by: 46, floor: [[0, 0, 21, 12, 'grave'], [41.6, 0, 4.4, 12, 'grave']], solids: [[4.4, 13.4, 1, 10, 'mass'], [4.4, 14.4, 16.2, 1, 'mass'], [19.6, 8, 1, 8, 'mass'], ...[0, 1, 2, 3, 4].map(c => [11.4, 4.9, 2.4, .3, 'gear', { one: 1, c, move: ['wheel', 4.1, 15, c/5] }]),
      [20.6, 6, 6.2, 18, 'mass'], [30.4, 4, 5, 16, 'mass'], [37.6, 2, 2.6, 14, 'mass']], wheel2: [12.6, 4.9],
    rooms: [[5.4, 19.6, 0, 13.4, 'CLOCK TOWER', ['window', 'lamp', 'window']]], climbs: [[4.4, 19.6, 8, [[8.8, 5, 'ride'], [20, 8]]]],
    guns: [[23.6, 6, 'uzi'], [33, 4, 'swap']], signs: [[3, 2.6, 'r'], [6.6, 3, 'u'], [25.6, 8.2, 'dr']], old: [[24.8, 2.6, 'r'], [40.6, 2.8, 'r'], [66.6, 2.9, 'ur']] }
};
for (const m of MAPS) { const q = MORE[m.name]; if (!q) continue; const C = m.cut = q.at, D = m.by = q.by, go = x => x >= C ? x + D : x, own = s => [s[0] + C, ...s.slice(1)];
  const old = []; for (const s of m.solids) { const [x, h, w, d, k, o] = s; if (x < C && x + w > C && !o && d > .5) { const a = q.floor?.[0]?.[0] === 0 || !q.floor && !q.bare; old.push([x, h, C - x, d, k], [C + D, h, x + w - C, d, k]); if (!q.floor && !q.bare) old.push([C, h, D, d, k]) } else old.push([go(x), h, w, d, k, ...(o ? [o] : [])]) }
  // ground that carries straight on is one piece, so nobody trips and no seam shows
  const all = [...old, ...(q.floor || []).map(own), ...q.solids.map(own)]; for (let i = 0; i < all.length; i++) for (let j = 0; j < all.length; j++) { const a = all[i], b = all[j]; if (i !== j && a && b && !a[5] && !b[5] && a[4] === b[4] && a[1] === b[1] && a[3] === b[3] && a[3] > .6 && Math.abs(a[0] + a[2] - b[0]) < .01 && !['cont', 'mass'].includes(a[4])) { all[i] = [a[0], a[1], a[2] + b[2], a[3], a[4]]; all.splice(j, 1); i = -1; break } }
  m.solids = all; m.goal += D; m.len += D;
  m.ramps = [...(m.ramps || []).map(r => [go(r[0]), r[1], go(r[2]), ...r.slice(3)]), ...(q.ramps || []).map(r => [r[0] + C, r[1], r[2] + C, ...r.slice(3)])]; if (!m.ramps.length) m.ramps = null;
  m.zips = [...(m.zips || []), ...(q.zips || []).map(z => [z[0] + C, z[1], z[2] + C, z[3]])];
  m.climbs = [...(m.climbs || []), ...(q.climbs || []).map(([a, b, h, w]) => [a + C, b + C, h, w.map(own)])];
  m.rooms = [...(m.rooms || []), ...(q.rooms || []).map(([a, b, ...r]) => [a + C, b + C, ...r])]; m.look = (m.look || []).map(l => [l[0], l[1], go(l[2]), ...l.slice(3)]);
  m.guns = [...m.guns.map(n => [go(n[0]), n[1], n[2]]), ...q.guns.map(own)]; if (m.posts) m.posts = m.posts.map(go); if (q.posts) m.posts = [...m.posts, ...q.posts.map(x => x + C)]; if (m.trees) m.trees = [...m.trees, ...(q.trees || []).map(x => x + C)];
  if (q.wheel2) m.wheel = [q.wheel2[0] + C, q.wheel2[1]]; m.signs = [...(q.old || []), ...q.signs.map(own)]; }

/* No gun may hide an arrow, or an arrow a gun: the gun moves a step along the floor it lies on. */
for (const m of MAPS) for (const n of m.guns) { const near = x => (m.signs || []).some(s => Math.abs(s[0] - x) < 1.75 && Math.abs(n[1] + 1.9 - s[1]) < 1.9); if (!near(n[0])) continue;
  const fits = x => !near(x) && m.solids.some(s => !s[5]?.move && !s[5]?.crumble && Math.abs(s[1] - n[1]) < .02 && x > s[0] + .8 && x < s[0] + s[2] - .8) && !m.solids.some(s => x > s[0] - .7 && x < s[0] + s[2] + .7 && s[1] > n[1] + .1 && s[1] - s[3] < n[1] + 2) && !m.guns.some(o => o !== n && Math.abs(o[0] - x) < 2 && Math.abs(o[1] - n[1]) < 2);
  for (let d = .2; d < 5; d += .2) { const x = [n[0] - d, n[0] + d].find(fits); if (x !== undefined) { n[0] = Math.round(x*10)/10; break } } }
