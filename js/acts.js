/* The big moment of every map: a hand-made stretch that is set into it at "cut". Positions here count from the start of the stretch.
   Each one is built round a single idea, with a safe way (low) and a quick, risky way (high). */
const ACTS = {
  // In through the market or up the bins and over its roof, then the brick wall at the back of the alley.
  'Downtown': { cut: 35.4, size: 25, solids: [[0, 0, 25, 12, 'road'], [2.2, 1.3, 2.3, 1.3, 'dumpster'], [4.2, 3, 1.8, .2, 'awning', { one: 1 }], [6, 4.6, 9.4, 1.6, 'mass'], [8.6, .85, 2.3, .85, 'counter'], [12.6, 1.2, 1.2, 1.2, 'crate'], [16.6, 1.2, 1.4, 1.2, 'crate'], [18, 2.8, 5, 2.8, 'mass']],
    rooms: [[6, 15.4, 0, 3, 'FISH MARKET', ['shelf', 'cook', 'lamp', 'shelf']]], guns: [[3.3, 1.3, 'glove'], [11.6, 0, 'medkit'], [10.6, 4.6, 'bomb'], [20.4, 2.8, 'bat']], spawn: [1.2, 16] },
  // The winter garden on top of the hotel: through the glasshouse or over it, then the lift hut.
  'Rooftops': { cut: 48.2, size: 25, solids: [[0, .8, 11.4, 13.4, 'red'], [1.8, 2, 1.7, 1.2, 'ac'], [3.7, 3.6, 1.6, .16, 'one', { one: 1 }], [5.3, 5.2, 6.1, 1.4, 'mass'], [7.4, 1.6, 2.2, .8, 'crate'], [13, 1.4, 10.6, 14, 'cream'], [14.6, 2.5, 1.7, 1.1, 'ac'], [16.3, 4, 3.8, 2.6, 'mass']],
    zips: [[10.4, 7.6, 21.8, 4.1]], rooms: [[5.3, 11.4, .8, 3.8, 'GARDEN', ['plant', 'window', 'plant']]], guns: [[1, .8, 'glove'], [10.4, .8, 'medkit'], [8, 5.2, 'rocket'], [18.2, 4, 'bat']], spawn: [.9, 13.8, 21.4] },
  // Stacked containers, the cattle wagon you can run through or over, and the mail car.
  'Freight train': { cut: 51.8, size: 25, solids: [[0, 0, 6.6, .7, 'flat'], [2.2, 1.2, 3.8, 1.2, 'cont', { c: 0 }], [4, 2.4, 2, 1.2, 'cont', { c: 1 }], [7.6, 0, 8.8, .7, 'flat'], [8, 3.4, 8.4, .3, 'coachroof'], [10, .9, 1.4, .9, 'hay'], [13.2, .9, 1.4, .9, 'hay'], [17.4, 0, 6.6, .7, 'flat'], [18.4, 1.2, 1.2, 1.2, 'cont', { c: 2 }], [19.6, 2.4, 3, 2.4, 'mass']],
    guns: [[1.2, 0, 'bat'], [5, 2.4, 'sniper'], [12.3, 0, 'glove'], [14, 3.4, 'swap'], [21, 2.4, 'medkit']], spawn: [1, 9, 17.9] },
  // A two-storey warehouse: the quay floor, and lofts up under the roof.
  'Harbour storm': { cut: 53.4, size: 26, solids: [[0, 0, 26, .7, 'pier'], [1.8, 1.2, 2.6, 1.2, 'cont', { c: 1 }], [4.8, 6.6, 11, 1, 'mass'], [6.4, 2.9, 4.4, .2, 'loft', { one: 1 }], [11.9, 3.6, 3.2, .2, 'loft', { one: 1 }], [8, .85, 1.9, .85, 'fork'], [12.4, .7, 1, .7, 'fish'], [17.8, 1.2, 1.5, 1.2, 'cont', { c: 0 }], [19.3, 1.2, 4.2, 1.2, 'cont', { c: 1 }], [19.3, 2.4, 4.2, 1.2, 'cont', { c: 2 }]],
    rooms: [[4.8, 15.8, 0, 5.6, 'WAREHOUSE 9', ['window', 'crates', 'lamp', 'crates', 'window']]], guns: [[3, 1.2, 'pistol'], [7.4, 2.9, 'swap'], [14.4, 0, 'medkit'], [13.4, 3.6, 'bomb'], [21.4, 2.4, 'glove']], spawn: [1, 16.8] },
  // Baggage reclaim: the belt runs under the gallery, the stairs go over it.
  'Night flight': { cut: 39.8, size: 25, keep: [3.4, 0], solids: [[0, 0, 25, 12, 'apron'], [4, .9, 1.4, .9, 'mass'], [5.4, 1.8, 1.4, 1.8, 'mass'], [6.8, 4.2, 10.6, 1.2, 'mass'], [5.4, 3, 1.4, .2, 'loft', { one: 1 }], [9.2, .6, 6.2, .6, 'belt', { belt: 2.4 }], [17.4, .7, 1.8, .7, 'cart'], [19.6, 2.3, 3.2, 2.3, 'mass']],
    rooms: [[6.8, 17.4, 0, 3, 'BAGGAGE', ['screen', 'window', 'lamp', 'screen']]], guns: [[2.6, 0, 'glove'], [16.4, 0, 'medkit'], [11.6, 4.2, 'rocket'], [21, 2.3, 'bomb']], spawn: [1.6, 18.6] },
  // Up the drifts to the mountain lodge, in one door and out of the other, or over its roof.
  'Ski lift': { cut: 44.6, size: 27, keep: [.8, 0], solids: [[0, .6, 4.6, 13, 'snow'], [4.6, 1.8, 2.6, 14, 'snow'], [7.2, 3, 12, 15, 'snow'], [9.6, 7.1, 7.4, 1.1, 'mass'], [8.2, 4.2, 1, 1.2, 'logs'], [8.5, 5.6, 1.1, .2, 'loft', { one: 1 }], [12.2, 3.8, 2, .8, 'crate'], [19.2, 1.6, 2.8, 14, 'snow'], [22, .6, 5, 13, 'snow'], [17.4, 3.02, 1.8, .2, 'ice', { ice: 1 }]],
    rooms: [[9.6, 17, 3, 6, 'LODGE', ['window', 'fire', 'window']]], guns: [[3.6, .6, 'glove'], [5.8, 1.8, 'swap'], [15.6, 3, 'shield'], [13.2, 7.1, 'jetpack']], spawn: [1.4, 5.8, 20.4] },
  // The pressurised corridor: inside, or a long low-gravity run along the top.
  'Moon base': { cut: 63.4, size: 23, solids: [[0, .4, 23, 12, 'moon'], [2, .9, 1.8, .5, 'pad', { bounce: 9 }], [5, 4.9, 6.4, 1.4, 'mass'], [7.2, 1.2, 1.4, .8, 'tankc', { hp: 20 }], [13.2, 2.2, 1.6, 1.8, 'mass'], [14.8, 4.4, 4.4, 4, 'mass']],
    rooms: [[5, 11.4, .4, 3.5, 'AIRLOCK', ['screen', 'window', 'screen']]], guns: [[1.2, .4, 'glove'], [9.6, .4, 'medkit'], [8, 4.9, 'bomb'], [17, 4.4, 'rocket']], spawn: [1.2, 12.3, 20.6] },
  // The fun house: trampolines on the ground floor throw you through to the one above.
  'Carnival': { cut: 44.8, size: 25, solids: [[0, 0, 25, 12, 'fair'], [2.4, 1.4, 1.5, 1.4, 'cartp'], [5, 6.8, 11.4, 1, 'mass'], [6.4, .5, 1.8, .5, 'tramp', { bounce: 10 }], [8.6, 3.2, 6.6, .2, 'loft', { one: 1 }], [11, .85, 2.4, .85, 'prizes'], [18, 1.2, 1.4, 1.2, 'crate'], [19.4, 2.6, 3.4, 2.6, 'mass']],
    rooms: [[5, 16.4, 0, 5.8, 'FUN HOUSE', ['mirror', 'lamp', 'mirror', 'lamp', 'mirror']]], guns: [[1.6, 0, 'glove'], [14.4, 0, 'shield'], [12.4, 3.2, 'jetpack'], [21, 2.6, 'pistol']], spawn: [1.2, 17.2] },
  // Through the mine or up over the mesa.
  'Desert town': { cut: 52, size: 27, solids: [[0, 0, 27, 12, 'sand'], [2.4, 1.5, 2, 1.5, 'rockd'], [4.4, 3, 2, 3, 'rockd'], [6.4, 4.6, 12.4, 1.6, 'mass'], [9, .8, 1.1, .8, 'tnt', { hp: 20 }], [14.6, .9, 1.5, .9, 'wagon'], [18.8, 3, 2, .2, 'balcony', { one: 1 }], [21.4, 1.6, 2, 1.6, 'rockd']],
    rooms: [[6.4, 18.8, 0, 3, 'MINE', ['beam', 'lamp', 'beam', 'lamp', 'beam']]], guns: [[1.4, 0, 'pistol'], [12.4, 0, 'medkit'], [12.6, 4.6, 'bomb'], [22.4, 1.6, 'glove']], spawn: [1.2, 20.2, 24.6] },
  // The step temple: up the terraces, or through the passage underneath.
  'Jungle temple': { cut: 53, size: 27, solids: [[0, 0, 27, 12, 'jung'], [2.2, 1.4, 2, 1.4, 'ruin'], [4.4, 3, 1.8, .3, 'branch', { one: 1 }], [6.2, 4.6, 12, 1.6, 'mass'], [8.4, 6, 7.6, 1.4, 'mass'], [9.4, .9, 1.6, .9, 'idol'], [13.6, .5, 1.3, .5, 'shroom', { bounce: 8 }], [20, 1.3, 1.6, 1.3, 'ruin'], [21.6, 2.4, 2, 2.4, 'ruin']],
    rooms: [[6.2, 18.2, 0, 3, '', ['fire', 'carving', 'fire', 'carving', 'fire']]], guns: [[1, 0, 'hook'], [12.4, 0, 'shield'], [7.2, 4.6, 'swap'], [12, 6, 'uzi'], [22.6, 2.4, 'pistol']], spawn: [1.2, 19] },
  // The gatehouse: the great hall below, the guard room above it, and the battlements.
  'Castle': { cut: 52.8, size: 26, solids: [[0, 0, 26, 12, 'cobble'], [2.4, 1.2, 1.9, 1.2, 'hayc'], [4.4, 6.8, 11.4, 1.2, 'mass'], [5.8, 2.8, 3.6, .2, 'loft', { one: 1 }], [10.6, 3.4, 4, .2, 'loft', { one: 1 }], [8.6, .9, 2.4, .9, 'tablem'], [17.4, 1.3, 1.6, 1.3, 'crate'], [19, 2.8, 4, 2.8, 'mass']],
    rooms: [[4.4, 15.8, 0, 5.6, '', ['fire', 'banner', 'window', 'banner', 'fire']]], guns: [[1.2, 0, 'pistol'], [7.4, 2.8, 'bomb'], [12.6, 3.4, 'rocket'], [14.4, 0, 'medkit'], [21, 2.8, 'glove']], spawn: [1.2, 16.5] },
  // The laboratory: a belt that runs against you on the floor, or the pipes on the roof.
  'Volcano lair': { cut: 53.4, size: 26, keep: [0, .8], solids: [[0, 0, 26, 12, 'basalt'], [2, 1.4, 1.8, 1.4, 'rockl'], [4, 3, 1.8, .2, 'grate', { one: 1 }], [5.8, 4.7, 10.4, 1.6, 'mass'], [8, .6, 5.4, .6, 'belt', { belt: -1.3 }], [17.6, 1.3, 1.4, 1.3, 'crate'], [19, 2.7, 4, 2.7, 'mass']],
    rooms: [[5.8, 16.2, 0, 3.1, 'LAB', ['screen', 'tank', 'lamp', 'tank', 'screen']]], guns: [[1.2, 0, 'pistol'], [14.6, 0, 'medkit'], [10.6, 4.7, 'swap'], [21, 2.7, 'uzi']], spawn: [1, 16.9] },
  // A galleon run aground: through the hold, or along the deck and past the cabin.
  'Pirate cove': { cut: 51.2, size: 27, keep: [0, 2.6], solids: [[0, 0, 27, 12, 'sand'], [2, 1.2, 1.6, 1.2, 'crate'], [4, 2.8, 1.8, .2, 'loft', { one: 1 }], [5.8, 4.4, 13, 1.4, 'mass'], [14.4, 6.6, 4.4, 2.2, 'mass'], [12.8, 5.2, 1.5, .8, 'cannon'], [8.4, .56, .56, .56, 'barrel', { hp: 20 }], [11.4, .75, 1.2, .75, 'chest'], [20.8, 1.2, 1.6, 1.2, 'crate']],
    rooms: [[5.8, 18.8, 0, 3, '', ['port', 'lamp', 'port', 'crates', 'port']]], guns: [[1, 0, 'hook'], [14.4, 0, 'medkit'], [8.6, 4.4, 'swap'], [16.4, 6.6, 'uzi']], spawn: [1, 19.9, 24] },
  // The library: up the steps to the gallery, or straight on between the shelves.
  'Haunted manor': { cut: 54, size: 27, keep: [0, .3], solids: [[0, 0, 4.4, 12, 'grave'], [2.6, .8, .8, .8, 'tomb'], [4.4, .3, 15, 12.3, 'manorf'], [4.4, 6.9, 15, 1.2, 'mass'], [6.4, 1.3, 1.4, 1, 'crate'], [7.8, 2.9, 4.6, .2, 'balc', { one: 1 }], [13.6, 3.6, 4.4, .2, 'balc', { one: 1 }], [10.4, 1, 2.1, .7, 'sofa', { bounce: 8 }], [15.6, 1.2, 1.4, .9, 'coffin'], [19.4, 0, 7.6, 12, 'grave'], [21.6, 1.4, 2.4, 1.4, 'crypt']],
    rooms: [[4.4, 19.4, .3, 5.7, 'LIBRARY', ['books', 'window', 'books', 'window', 'books']]], guns: [[1.6, 0, 'pistol'], [9.6, 2.9, 'bomb'], [13.6, .3, 'medkit'], [16, 3.6, 'rocket']], spawn: [1.2, 20.4] }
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
