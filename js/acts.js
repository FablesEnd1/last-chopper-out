/* The big moment of every map: a hand-made stretch that is set into it at "cut". Positions here count from the start of the stretch.
   Each one is built round a single idea, with a safe way (low) and a quick, risky way (high). */
const ACTS = {
  // Cranes swing girders across the hole. Climb the scaffold for the wire over the last gap.
  'Downtown': { cut: 35.4, size: 24, solids: [[0, 0, 3.4, 12, 'road'], [4.4, .3, 3.4, .5, 'hang', { move: [1.7, 0, 4.2, 0] }], [9.8, 0, 7, 12, 'road'], [11, 1.8, 4.8, .16, 'one', { one: 1 }], [13.4, 3.2, 3.4, .16, 'one', { one: 1 }], [18.2, .2, 3.4, .5, 'hang', { move: [0, 2.2, 4.4, 0] }]],
    zips: [[16.2, 5.7, 25.4, 3]], guns: [[13.4, 0, 'glove'], [15, 3.2, 'bomb'], [19.9, 1.4, 'medkit']], spawn: [1.4, 12] },
  // Up the tall blocks, floor by floor, then a long leap down.
  'Rooftops': { cut: 48.2, size: 25, solids: [[0, 1, 5.4, 14, 'red'], [3.6, 2.2, 1.7, 1.2, 'ac'], [7, 1.9, 5.4, 14.5, 'cream'], [7.9, 3.5, 2.6, 1.6, 'hut'], [13.4, 3.7, 2.8, .16, 'washer', { one: 1, move: [0, -2.1, 5, 0] }], [17.2, 1.4, 5.8, 14, 'red'], [18.6, 3.3, 3.5, .16, 'one', { one: 1 }]],
    zips: [[9.9, 6.3, 22.8, 3.8]], guns: [[4.4, 2.2, 'glove'], [9.2, 3.5, 'rocket'], [21, 1.4, 'bat']], spawn: [1.4, 11, 18.6] },
  // A cattle wagon with three decks, then a handcar on the next track.
  'Freight train': { cut: 51.8, size: 25, solids: [[0, 0, 6.6, .7, 'flat'], [2.2, 1.2, 3.8, 1.2, 'cont', { c: 0 }], [4, 2.4, 2, 1.2, 'cont', { c: 1 }], [8, 0, 8.4, .7, 'flat'], [8, 3.4, 8.4, .3, 'coachroof'], [10, .9, 1.4, .9, 'hay'], [13.2, .9, 1.4, .9, 'hay'], [17.3, .2, 2.9, .7, 'minecart', { move: [1, 0, 3.6, 0] }], [21.6, 0, 2, .7, 'flat']],
    guns: [[1.2, 0, 'bat'], [5, 2.4, 'sniper'], [12.3, 0, 'glove'], [14, 3.4, 'swap'], [22.8, 0, 'medkit']], spawn: [1, 9, 22.4] },
  // Fishing boats bob underneath while the crane carries a load over the top.
  'Harbour storm': { cut: 53.4, size: 26, solids: [[0, 0, 5.2, .7, 'pier'], [2.2, 1.7, 2.6, .16, 'one', { one: 1 }], [6.7, -.3, 3.6, .9, 'barge', { move: [0, .5, 3.2, 0] }], [11.9, -.3, 3.6, .9, 'barge', { move: [0, .5, 3.2, 1.6] }], [6.2, 2.3, 2.6, .5, 'hang', { move: [7, 0, 6.6, 0] }], [17, 0, 9, .7, 'pier'], [18.2, 1.2, 4, 1.2, 'cont', { c: 1 }], [19.4, 2.4, 2.8, 1.2, 'cont', { c: 2 }]],
    guns: [[1, 0, 'pistol'], [3.6, 1.7, 'swap'], [13.7, -.3, 'medkit'], [21.4, 2.4, 'bomb'], [23.4, 0, 'glove']], spawn: [1.2, 17.6] },
  // The baggage machine: two belts run into each other and shove everyone together. The upper ones only go your way.
  'Night flight': { cut: 39.8, size: 25, keep: [3.4, 0], solids: [[0, 0, 5.2, 12, 'apron'], [5.2, .2, 6.6, .5, 'belt', { belt: 2.2 }], [11.8, .2, 4.9, .5, 'belt', { belt: -1 }], [16.7, .2, 6.1, .5, 'belt', { belt: 1.3 }], [7.6, 2.1, 3.8, .3, 'belt', { belt: 3.6, one: 1 }], [13.6, 3.2, 3.8, .3, 'belt', { belt: 3.6, one: 1 }]],
    guns: [[2.6, 0, 'glove'], [9.8, 2.1, 'bomb'], [15.4, 3.2, 'rocket'], [20.4, .2, 'medkit']], spawn: [1.6] },
  // The ski jump: climb it, slide off the end, fly.
  'Ski lift': { cut: 44.6, size: 27, solids: [[0, .6, 5, 13, 'snow'], [5, 2.2, 3.4, 15, 'snow'], [8.4, 3.8, 4, 16, 'snow'], [9, 3.82, 3.2, .2, 'ice', { ice: 1 }], [14.2, .4, 2.2, .35, 'icebr', { crumble: 1.4 }], [17.6, .2, 2.2, .35, 'icebr', { crumble: 1.4 }], [21.2, .6, 3.6, 13, 'snow'], [12.8, 3.9, 1.7, .16, 'chair', { one: 1, move: [9, -1.4, 10, 0] }], [12.8, 3.9, 1.7, .16, 'chair', { one: 1, move: [9, -1.4, 10, 5] }]],
    guns: [[3.6, .6, 'glove'], [6.6, 2.2, 'swap'], [10.6, 3.8, 'jetpack'], [22.8, .6, 'shield']], spawn: [1.4, 6, 22] },
  // Hop across the drifting rocks.
  'Moon base': { cut: 63.4, size: 23, solids: [[0, .4, 5, 12, 'moon'], [2.4, .9, 1.8, .5, 'pad', { bounce: 9 }], [7.1, .4, 3.4, .3, 'hover', { one: 1, move: [2, 0, 5, 0] }], [9, 4, 3.4, 1.5, 'moon'], [14.6, 1, 3.4, 1.7, 'moon'], [15, 5, 2.4, .3, 'hover', { one: 1, move: [2.6, 0, 6, 0] }]],
    guns: [[1.2, .4, 'glove'], [10.8, 4, 'bomb'], [16.3, 1, 'medkit']], spawn: [1.2, 15.4] },
  // Two trampolines over nothing, and stalls to bounce up to.
  'Carnival': { cut: 44.8, size: 25, solids: [[0, 0, 3.6, 12, 'fair'], [4.85, .2, 2.9, .5, 'tramp', { bounce: 10 }], [8.85, .2, 2.9, .5, 'tramp', { bounce: 10 }], [13, 0, 9.8, 12, 'fair'], [12.6, 2.6, 3.4, .2, 'stall', { one: 1 }], [17.2, 4, 3.2, .2, 'stall', { one: 1 }], [15.4, .85, 2.4, .85, 'prizes']],
    guns: [[2.6, 0, 'glove'], [14.2, 2.6, 'shield'], [18.8, 4, 'jetpack'], [19.6, 0, 'pistol']], spawn: [1.4, 13.8] },
  // Up the mesa, then the wire, or the ore carts far below it.
  'Desert town': { cut: 52, size: 27, solids: [[0, 0, 3.2, 12, 'sand'], [3.2, 1.6, 2.6, 13, 'rockd'], [5.8, 3.2, 2.8, 15, 'rockd'], [9.8, .4, 2.9, .7, 'minecart', { move: [2, 0, 4, 0] }], [15.6, .4, 2.9, .7, 'minecart', { move: [2.2, 0, 4, 2] }], [21.8, 0, 3, 12, 'sand']],
    zips: [[7.6, 6.2, 22.6, 3]], guns: [[1.8, 0, 'pistol'], [4.4, 1.6, 'bomb'], [7, 3.2, 'glove'], [23.4, 0, 'medkit']], spawn: [1.2, 22.6] },
  // Stone heads rise and sink. The branches above them hold still, if you can get up there.
  'Jungle temple': { cut: 53, size: 27, solids: [[0, 0, 4, 12, 'jung'], [1.6, 1.8, 2.8, .2, 'branch', { one: 1 }], [5.3, .2, 2.7, .5, 'head', { move: [0, 1, 4, 0] }], [9.1, .2, 2.7, .5, 'head', { move: [0, 1, 4, 1.3] }], [13, .2, 2.7, .5, 'head', { move: [0, 1, 4, 2.6] }], [7, 3.6, 2.8, .2, 'branch', { one: 1 }], [12, 3.8, 2.8, .2, 'branch', { one: 1 }], [17.4, 0, 7.2, 12, 'jung'], [19, 1.3, 3.4, 1.3, 'ruin'], [19.8, 2.4, 1.8, 1.1, 'ruin']],
    guns: [[1, 0, 'hook'], [8.4, 3.6, 'swap'], [13.4, 3.8, 'uzi'], [20.6, 2.4, 'shield'], [23.4, 0, 'pistol']], spawn: [1.2, 18] },
  // The siege tower: catapult to the top floor, then the lifting bridges.
  'Castle': { cut: 52.8, size: 26, solids: [[0, 0, 9, 12, 'cobble'], [1.8, .5, 1.4, .5, 'sling', { bounce: 11 }], [4, 1.9, 4.6, .2, 'scaff', { one: 1 }], [5.4, 3.8, 3.2, .2, 'scaff', { one: 1 }], [10.4, .2, 2.8, .4, 'draw', { move: [0, 1.8, 4.6, 0] }], [14.8, .2, 2.8, .4, 'draw', { move: [0, 1.8, 4.6, 2.3] }], [19, 1.2, 5, 13.2, 'cobble']],
    guns: [[7.2, 0, 'pistol'], [6.4, 1.9, 'bomb'], [7.4, 3.8, 'rocket'], [21.6, 1.2, 'medkit']], spawn: [.9, 20] },
  // Ride the hot air up to the catwalks before the stones give way.
  'Volcano lair': { cut: 53.4, size: 26, keep: [0, .8], solids: [[0, 0, 4, 12, 'basalt'], [5.1, -.1, 2.8, .5, 'raftl', { crumble: 1.4 }], [9.8, -.1, 2.6, .5, 'raftl', { crumble: 1.4 }], [14.4, -.1, 2.6, .5, 'raftl', { crumble: 1.3 }], [2.2, 1.7, 2.3, .2, 'grate', { one: 1, chain: 1 }], [7, 3.4, 2.8, .2, 'grate', { one: 1 }], [12, 3.8, 2.8, .2, 'grate', { one: 1 }], [18.4, 0, 7.6, 12, 'basalt'], [20.4, 1.4, 1.7, 1.4, 'rockl']],
    winds: [[7.8, 9.8, .3, 3.6, 5, 60, 2.6, 1.3], [12.4, 14.4, .3, 3.6, 5, 60, 2.6, 1.3]], guns: [[2.2, 0, 'pistol'], [8.4, 3.4, 'swap'], [13.4, 3.8, 'uzi'], [21.2, 1.4, 'medkit']], spawn: [1.2, 19.2] },
  // A sunken ship: wreckage in the water, the yards still up in the air.
  'Pirate cove': { cut: 51.2, size: 27, keep: [0, 2.6], solids: [[0, 0, 4.2, 12, 'sand'], [2.2, 1.2, 1.6, 1.2, 'crate'], [5.2, -.2, 3, .5, 'raftb', { crumble: 1.8 }], [9.2, -.2, 3, .5, 'raftb', { crumble: 1.8 }], [13.2, -.2, 2.6, .5, 'raftb', { crumble: 1.8 }], [5.4, 3, 3, .2, 'yard', { one: 1 }], [10.6, 3.4, 3, .2, 'yard', { one: 1 }], [16.6, .8, 7.6, 3.2, 'deck2'], [19.6, 1.6, 1.5, .8, 'cannon']],
    guns: [[1, 0, 'hook'], [6.8, 3, 'swap'], [12, 3.4, 'uzi'], [22.4, .8, 'medkit']], spawn: [1, 17.4] },
  // The library: shelves glide up and down on their own.
  'Haunted manor': { cut: 54, size: 27, keep: [0, 2.6], solids: [[0, .3, 4, 12.3, 'manorf'], [5.1, .3, 3.6, .2, 'books', { one: 1, move: [0, 1, 4.2, 0] }], [9.5, .4, 3.3, .2, 'books', { one: 1, move: [0, 1, 4.2, 1.4] }], [13.7, .3, 3.3, .2, 'books', { one: 1, move: [0, 1, 4.2, 2.8] }], [18, .3, 6.6, 12.3, 'manorf'], [18.6, 2.1, 3.6, .2, 'balc', { one: 1 }], [20.8, 3.5, 3.4, .2, 'balc', { one: 1 }]],
    guns: [[1.8, .3, 'pistol'], [11, 1.8, 'medkit'], [20, 2.1, 'bomb'], [22.6, 3.5, 'rocket']], spawn: [1.2, 19] }
};
/* Sets the stretches in. Everything after the cut moves along; the old layout stays in m.base, so the pictures can be cut in the same place. */
const slid = (m, x) => m.cut !== undefined && x >= m.cut ? x + m.size : x;
const slidAll = (() => { const kept = new Map(); return (m, name, list) => { if (m.cut === undefined || !list) return list || []; const k = m.name + name; return kept.get(k) || kept.set(k, list.map(q => [slid(m, q[0]), ...q.slice(1)])).get(k) } })();
for (const m of MAPS) { const a = ACTS[m.name]; if (!a) continue; m.base = { ...m }; m.cut = a.cut; m.size = a.size; m.keep = a.keep; const c = a.cut, on = q => [q[0] + c, ...q.slice(1)];
  m.solids = [...m.solids.map(s => [slid(m, s[0] + .001) - .001, ...s.slice(1)]), ...a.solids.map(on)];
  m.guns = [...m.guns.map(q => [slid(m, q[0]), ...q.slice(1)]), ...(a.guns || []).map(on)];
  m.zips = [...(m.zips || []).map(([x1, h1, x2, h2]) => [slid(m, x1), h1, slid(m, x2), h2]), ...(a.zips || []).map(([x1, h1, x2, h2]) => [x1 + c, h1, x2 + c, h2])];
  m.winds = [...(m.winds || []).map(w => [slid(m, w[0]), slid(m, w[1]), ...w.slice(2)]), ...(a.winds || []).map(w => [w[0] + c, w[1] + c, ...w.slice(2)])];
  m.spawn = [...m.spawn.map(x => slid(m, x)), ...a.spawn.map(x => x + c)].sort((x, y) => x - y); m.len += a.size; m.goal += a.size }
