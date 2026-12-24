/* The maps, all laid out by hand. Heights are metres above the street and go up; x goes right.
   Every race is mostly long, clear ground, so there is room for full leaps, with a few big things along the way.
   solids: [left, height of the top, width, thickness, kind, extras]
   extras: one (jump up through it), belt (carries you along), bounce (throws you up), ice (slippery), hp (breaks when shot),
           glass (shatters when you leap into it), crumble (gives way under you), move: [dx, dh, seconds for a round trip, head start],
           or move: ['wheel', radius, seconds, place on the wheel 0-1] or ['swing', rope length, how far in radians, seconds]
   zips:   [x1, height1, x2, height2] a cable you grab in the air and slide down
   winds:  [left, right, bottom, top, push x, push up, seconds per cycle, seconds on]  A geyser only lifts racers who are still above the ledges, never someone who has already fallen in.
   ramps:  [left, height there, right, height there, speed] a slope you can walk up, carrying you along if it has a speed (an escalator)
   climbs: [from, to, height to get over, [[x, height, what], ...]] the way up something you can't run past, for the computer racers. what: 'ride' = it moves, 'vent' = stand here and get blown up
   high:   how far up a place to come back to may be; safe: extra places to come back to
   rooms:  [left, right, floor, ceiling, sign, things on the back wall]
   posts:  where a harbour lamp stands; trees: where a jungle tree stands
   look:   [from, to, new place] pieces of the theme's painted backdrop, each set down with plenty of space round it; then, if needed, how far to lower it and the height to take it from */
const MAPS = [
  // Past the shops, up the escalator into the toy shop, out over the building site on the crane, then the last block.
  { name: 'Downtown', ramps: [[22, 0, 28.6, 4.2, 1.5]], ride: 'truck', shout: 'Get to the truck!', len: 100.5, goal: 94, theme: 'street', snap: 19, snapH: 9,
    solids: [[-3, 12, 3, 24, 'cream'], [0, 0, 40, 12, 'road'], [10.4, .75, 3.9, .75, 'car'], [11.2, 1.35, 2, .6, 'cabin'], [28.6, 4.2, 30, 16.2, 'store'],
      [55.2, 7.2, 8.8, 19.2, 'deck2'], [55.2, 10.9, 1.6, 3.7, 'shopw'], [47.9, 6.7, 3.4, .3, 'toyplane', { one: 1, move: [2.4, 1.5, 5.2, 0] }], [65, 7, 3, .3, 'girder', { one: 1, move: [1.2, .9, 5, 0] }],
      [66, 0, 48.4, 12, 'road'], [70, 4.8, 6, .25, 'planks', { one: 1 }], [70, 7.7, 6, .25, 'planks', { one: 1 }], [80.4, 1.3, 4.2, 1.3, 'sitehut'], [84.6, 4, 2.2, 4, 'crates']],
    look: [[36.42, 37.35, 9.4], [36.42, 37.35, 91.6]],
    climbs: [[45, 55.2, 10.9, [[49.3, 5.4, 'ride'], [56, 10.9]]], [76.5, 84.6, 4, [[82, 1.3], [85.7, 4]]]],
    guns: [[12.2, 1.35, 'pistol'], [35.2, 4.2, 'glove'], [42, 4.2, 'shotgun'], [59.6, 7.2, 'hook'], [73, 7.7, 'sniper'], [82.5, 1.3, 'freeze']] },

  // Four wide roofs with alleys between them; one has a stair hut and a cable, one a winter garden.
  { name: 'Rooftops', ride: 'chopper', shout: 'Get to the chopper!', len: 100.4, goal: 95, theme: 'roofs', snap: 24, snapH: 7.6,
    solids: [[-3, 3.2, 3, 16, 'cream'], [0, 0, 24, 12, 'red'], [15, 1.2, 1.7, 1.2, 'ac'], [23.9, 2.7, 2.5, .2, 'cradle', { one: 1, move: [0, 2.5, 5.6, 0] }], [26.4, 6.3, 4.4, 5.5, 'cream'], [26.4, .8, 24, 13, 'cream'], [38.4, 2.5, 3, 1.7, 'hut'],
      [52.8, -.2, 25.6, 12, 'red'], [57, 1.2, 1.7, 1.4, 'ac'], [60.1, 4, 10, 4.2, 'garden'], [80.8, .6, 24, 12.6, 'cream'], [102.4, 4, 2, 4, 'cream']],
    zips: [[41, 5.1, 55.4, 1.9]],
    look: [[.8, 4.9, 6], [24.9, 27.4, 31], [39.2, 44.15, 72.4], [63.4, 65.9, 99.8]],
    climbs: [[20, 26.4, 6.3, [[25.2, 2.7, 'ride'], [28.4, 6.3]]], [53.4, 60.1, 4, [[57.9, 1.2], [64, 4]]]],
    guns: [[15.85, 1.2, 'pistol'], [28.6, 6.3, 'uzi'], [39.9, 2.5, 'jetpack'], [57.85, 1.2, 'bat'], [65, 4, 'sniper'], [86, .6, 'swap']] },

  // Wagon after wagon, long and mostly bare, with couplings to clear. The coach can be run through or over.
  { name: 'Freight train', ride: 'loco', shout: 'Get to the engine!', len: 101.4, goal: 97, theme: 'train', start: 1.8, snap: 61, snapH: 7.4,
    solids: [[-1, 0, 15, .7, 'flat'], [15, 1.3, 14.4, 2, 'boxcar'], [30.8, 0, 13.2, .7, 'flat'], [36.4, 2.7, 1.7, 2.7, 'crates'], [45.4, 0, 13.6, .7, 'flat'], [46.8, 1.5, 10.8, 1.5, 'tank'],
      [60.4, 0, 12.6, .7, 'coach'], [61.8, 3.1, 8, .3, 'coachroof'], [74, 0, 14, .7, 'flat'], [75.2, 2.7, 7.4, .25, 'cardeck', { one: 1 }], [86, 5, 1.6, 5, 'crates'], [89.4, 0, 7.6, .7, 'flat'], [97, 0, 5, .7, 'hide'], [101.4, 6, 2, 6, 'hide']],
    look: [[37.6, 50.35, 60.3]],
    climbs: [[74.4, 86, 5, [[81.4, 2.7], [86.8, 5]]]],
    guns: [[11.4, 0, 'pistol'], [22.2, 1.3, 'bat'], [52.2, 1.5, 'rocket'], [66, 0, 'shotgun'], [66, 3.1, 'blower'], [78.4, 2.7, 'freeze'], [92.4, 0, 'glove']] },

  // Up the gangway onto the cargo ship, over its containers, through the bridge, off the bow by the crane, and along the far quay.
  { name: 'Harbour storm', ramps: [[14.6, 0, 20.6, 3.6, 0, 'gang'], [53, 3.6, 56, 4.8, 0, 'gang']], ride: 'boat', shout: 'Get to the boat!', len: 102.6, goal: 96, theme: 'dock', water: -1.5, snap: 22, snapH: 9.2,
    solids: [[-3, 7.8, 3, 9, 'contwall'], [0, 0, 20.6, .7, 'pier'], [7.6, 1.2, 4.6, 1.2, 'cont', { c: 0 }], [20.6, 3.6, 36, 6.4, 'hull'],
      [27, 4.8, 4.6, 1.2, 'cont', { c: 1 }], [31.6, 4.8, 4.6, 1.2, 'cont', { c: 2 }], [29.3, 6, 4.6, 1.2, 'cont', { c: 0 }], [42, 8.2, 9.4, 1, 'mass'], [40, 5.7, 2, .2, 'loft', { one: 1 }],
      [56, 4.8, 1.4, 1.2, 'bow'], [58.4, 4.2, 3, .3, 'girder', { one: 1, move: [1.6, 1.2, 5.4, 0] }], [62, 0, 33.9, .7, 'pier'], [67.4, 1.4, 2.4, 1.4, 'cont', { c: 0 }], [69.8, 1.4, 2.6, 1.4, 'cont', { c: 2 }], [69.8, 2.8, 2.6, 1.4, 'cont', { c: 1 }], [74.4, 9.3, 3, .9, 'hcont', { one: 1, move: ['swing', 4.6, .2, 4.2] }], ...[1.4, 2.8, 4.2, 5.6, 7].map((h, i) => [79.4, h, 3.2, 1.4, 'cont', { c: [1, 0, 2, 0, 1][i] }]), [82.6, 4.4, 7, 1, 'mass']],
    rooms: [[42, 51.4, 3.6, 7.2, 'BRIDGE', ['screen', 'window', 'lamp', 'window', 'screen']], [82.6, 89.6, 0, 3.4, 'CUSTOMS', ['window', 'crates', 'window']]],
    look: [], posts: [3.4, 66, 91],
    climbs: [[64.6, 79.4, 7, [[68.6, 1.4], [71.1, 2.8], [75.9, 4.7, 'ride'], [81, 7]]]],
    guns: [[9.9, 1.2, 'pistol'], [31.6, 6, 'uzi'], [46.6, 3.6, 'medkit'], [46.6, 8.2, 'rocket'], [64, 0, 'hook'], [81, 7, 'sniper'], [86.2, 0, 'shotgun']] },

  // From the kerb through the big hall, up the escalator to the food court, up again to the roof terrace, over by the billboard and down to the plane.
  { name: 'Airport', ride: 'plane', shout: 'Get to the plane!', len: 104.4, goal: 97, theme: 'airport', snap: 36, snapH: 9,
    ramps: [[26, 0, 32.6, 4.2, 1.5], [55.4, 4.2, 60.7, 7.2, -2.6]],
    solids: [[-3, 5, 3, 17, 'plaster'], [0, 0, 40, 12, 'hall'], [16, .4, 5, .4, 'fount'], [17.8, 1.6, 1.4, 1.2, 'fount'],
      [32.6, 4.2, 32, 16.2, 'hall'], [37.6, 5.8, 1.5, 1.6, 'bags'], [40, 8.4, 5, .2, 'awn', { one: 1, c: 0 }], [45.8, 8.4, 5, .2, 'awn', { one: 1, c: 1 }],
      [60.7, 7.2, 8.3, 19.2, 'terrace'], [71.4, 5.2, 5.2, .2, 'gantry', { one: 1 }], [71.7, 8, 4.6, .2, 'boardtop', { one: 1 }],
      [71, 0, 43.4, 12, 'tarmac'], [77.9, 1.1, 1.5, 1.1, 'bags'], [81, 4.4, 8.6, 1.2, 'roofw'], [84.4, 5.3, 1.7, .9, 'ac']],
    look: [],
    climbs: [],
    guns: [[18.5, 1.6, 'pistol'], [38.3, 5.8, 'glove'], [48.4, 4.2, 'medkit'], [48.4, 8.4, 'shotgun'], [66, 7.2, 'blower'], [74, 8, 'sniper'], [85, 0, 'uzi'], [87.6, 4.4, 'freeze']] },

  // Open snow and a frozen pond, the chairlift over two crevasses, then the lodge on the hill.
  { name: 'Ski lift', ramps: [[59.4, .6, 64.6, 3], [77, 3, 82.2, .6], [87.4, .6, 91.4, 2.2]], ride: 'balloon', shout: 'Get to the balloon!', len: 109, goal: 102, theme: 'snow', snap: 65, snapH: 8.6,
    solids: [[-3, 6, 3, 18, 'cliff'], [0, 0, 26, 12, 'snow'], [16.4, .55, 1.9, .55, 'drift', { bounce: 9 }], [20.4, 2, 2.4, 2, 'logs'], [26, .6, 14, 12.6, 'snow'], [29, .62, 7.4, .2, 'ice', { ice: 1 }],
      [38.6, 2.2, 1.7, .16, 'chair', { one: 1, move: [13, 1.6, 11, 0] }], [38.6, 2.2, 1.7, .16, 'chair', { one: 1, move: [13, 1.6, 11, 5.5] }],
      [42.2, 0, 7, 12, 'snow'], [50.2, .3, 3.2, .35, 'icebr', { crumble: 2.2 }], [54.6, .6, 10, 13, 'snow'], [64.6, 3, 12.4, 15, 'snow'],
      [67, 7.5, 7.4, 4.5, 'lodgef'], [61.2, 5, 3, .2, 'lstation', { one: 1, leg: 3.9 }], [77, .6, 32.8, 13, 'snow'], [108.6, 7, 14, 20, 'cliff'], [91.4, 2.2, 2, 14, 'snow']],
    look: [[2.3, 5.2, 4.4], [62.95, 66, 18.6, .6], [26.9, 45, 36.9], [46, 48.9, 83.2], [56.2, 62.6, 97.4]],
    climbs: [[58.5, 67, 7.5, [[62.8, 5], [69, 7.5]]]],
    guns: [[21.6, 2, 'pistol'], [33, .6, 'blower'], [45.8, 0, 'hook'], [62.7, 5, 'shotgun'], [70.8, 7.5, 'rocket'], [92.4, 2.2, 'freeze']] },

  // Low gravity: up the crater rim, over the drop, through the base and out of its garden deck.
  { name: 'Moon base', ramps: [[13, 0, 19.4, 3], [57.4, 3, 63.8, 6.8, 1.7]], ride: 'rocket', shout: 'Get to the rocket!', len: 118, goal: 110, theme: 'moon', grav: .52, high: 13, snap: 41, snapH: 9,
    solids: [[-3, 9, 3, 21, 'moonwall'], [0, 0, 37.4, 12, 'moon'], [19.4, 3, 18, 15, 'moon'], [28.8, 5, 8.6, 2, 'rim'], [32.2, 12.8, 5.2, 7.8, 'rim'], [24.6, 11, 3.6, .3, 'hover', { one: 1, move: [0, .2, 5, 0] }], [38.7, 2.7, 2.6, .3, 'hover', { one: 1, move: [0, .5, 4, 0] }], [42.6, 3, 24, 15, 'station'], [48.6, 4, 1.4, 1, 'crateM'], [50, 5.4, 1.4, 2.4, 'crateM'], [51.4, 4, 1.4, 1, 'crateM'],
      [63.8, 6.8, 16.6, 18.8, 'station'], [71.4, 9.6, 3, 2.8, 'gtank'], [82.6, 4.4, 5, .25, 'panelM', { one: 1 }], [80.4, .4, 50, 12.4, 'moon'], [90.4, 1.6, 2.8, 1.2, 'lander'], [102, 1.2, 1.4, .8, 'tankc', { hp: 20 }]],
    look: [],
    climbs: [[21, 32.2, 12.8, [[30.4, 5], [26.2, 11], [34.4, 12.8]]]],
    guns: [[10, 0, 'pistol'], [31.3, 5, 'blower'], [34.6, 12.8, 'sniper'], [50.7, 5.4, 'shotgun'], [72.9, 9.6, 'jetpack'], [91.8, 1.6, 'swap']] },

  // A big wheel over the first drop, the fun house, and the swinging ship over the second.
  { name: 'Carnival', ride: 'coaster', shout: 'Get on the coaster!', len: 105.6, goal: 98, theme: 'fair', snap: 1, snapH: 7.6, wheel: [31.4, 2.4], ship: [73.2, 5.2],
    solids: [[11.2, 3.2, 4, .3, 'stalltop', { one: 1 }], [21.4, 3.2, 4, .3, 'stalltop', { one: 1 }], [61.2, 3.2, 4.6, .3, 'stalltop', { one: 1 }], [82.8, 3.2, 4.6, 3.2, 'stalltop'], [79.6, .5, 1.8, .5, 'tramp', { bounce: 10 }], [-3, 8, 3, 20, 'fairwall'], [0, 0, 27.6, 12, 'fair'], [16.9, .5, 1.8, .5, 'tramp', { bounce: 10.5 }],
      ...[0, 1, 2, 3, 4, 5].map(c => [30.3, 2.4, 2.2, .4, 'gondola', { one: 1, c, move: ['wheel', 3.1, 13, c/6] }]),
      [34.2, 0, 35.8, 12, 'fair'], [47, 6.8, 3.6, 1, 'mass'], [54.6, 6.8, 3.8, 1, 'mass'], [57.5, 5.8, .9, 5.8, 'mirrorw'], [48.4, .5, 1.8, .5, 'tramp', { bounce: 10 }], [53.9, 2.5, 3.6, .2, 'loft', { one: 1 }], [50.4, 4.7, 3, .2, 'loft', { one: 1 }],
      [71.2, 5.2, 4, .5, 'pirate', { move: ['swing', 4.7, .3, 4.8] }], [76.4, 0, 34, 12, 'fair']],
    rooms: [[47, 58.4, 0, 5.8, '', ['mirror', 'lamp', 'mirror', 'lamp', 'mirror']]],
    look: [[0, 6.35, 3], [17.2, 22.95, 28.6], [25.1, 30.6, 38], [38.2, 44.9, 69.8], [55.3, 58, 94.8], [58.05, 72, 97.65]],
    climbs: [[45, 57.5, 6.8, [[54.9, 2.5], [51.8, 4.7], [55.8, 6.8]]], [77.5, 82.8, 3.2, [[84.4, 3.2]]]],
    guns: [[17.8, 1.9, 'pistol'], [23.4, 3.2, 'banana'], [51.8, 4.7, 'glove'], [56.2, 6.8, 'rocket'], [63.5, 3.2, 'bat'], [85.1, 3.2, 'freeze']] },

  // A wagon, a mine cart over the canyon, then through the mine or over the mesa.
  { name: 'Desert town', ride: 'ufo', shout: 'Jump in the beam!', len: 105, goal: 98, theme: 'desert', safe: [29.6], snap: 20, snapH: 8,
    solids: [[-3, 7, 3, 20, 'mesa'], [0, 0, 36, 12, 'sand'], [19.4, 1.05, 2.5, 1.05, 'wagon'], [14.4, 3.9, 3.6, .2, 'wtower', { one: 1, leg: 3.9 }], [19.9, 3.4, 2.2, .2, 'porch', { one: 1, leg: 3.4 }], [22.1, 5.7, 5.6, 5.7, 'front'], [27.7, 4.7, 3.4, 4.7, 'front'], [31.1, 4.2, 2.9, 4.2, 'front'], [36.4, .3, 3.6, .7, 'minecart', { move: [1.8, 0, 3.8, 0] }],
      [42.2, .3, 13.8, 12.3, 'sand'], [56, 0, 21.4, 12, 'sand'], [77.4, 1.5, 7.8, 13.5, 'sand'], [86, .5, 3.4, .7, 'minecart', { move: [1.4, 0, 3.4, 1] }], [91.4, 0, 24.6, 12, 'sand'], [57.6, 1.8, 2.6, 1.8, 'rockd'], [63, 4.4, 12.4, 1.5, 'mass'], [105.4, 7, 14, 20, 'mesa']],
    rooms: [[63, 75.4, 0, 2.9, 'MINE', ['beam', 'lamp', 'beam', 'lamp', 'beam']]],
    look: [[19.4, 27.9, 22], [27.9, 31.25, 30.5, 0, 4.7], [31, 38, 36, 0, .2], [31, 37.2, 85.2, 0, .2], [57.6, 63.3, 97.2]],
    climbs: [[11, 22.1, 5.7, [[20.6, 1.05], [21, 3.4], [23.6, 5.7]]]],
    guns: [[6, 0, 'pistol'], [16.2, 3.9, 'shotgun'], [29.4, 4.7, 'uzi'], [58.9, 1.8, 'bomb'], [69, 0, 'medkit'], [69.4, 4.4, 'rocket'], [82.7, 1.5, 'swap']] },

  // A vine over the river, the step temple with a passage under it, and one more stream.
  { name: 'Jungle temple', ride: 'elephant', shout: 'Get to the elephant!', len: 106, goal: 98, theme: 'jungle', snap: 47, snapH: 8.4,
    solids: [[77.3, 3.25, 3.6, .4, 'slabtop', { one: 1 }], [-3, 7, 3, 20, 'templew'], [0, 0, 24, 12, 'jung'], [25.75, 5.6, 2.4, .45, 'vine', { move: ['swing', 5.4, .33, 4.4] }], [29.9, 0, 41.2, 12, 'jung'], [73, 5.6, 2.4, .45, 'vine', { move: ['swing', 5.4, .33, 4.4] }],
      [36.2, 1.3, 1.6, 1.3, 'column'], [44.4, 1, 2.2, 1, 'drumj', { bounce: 19 }], [48.8, 6.1, 12, 6.1, 'templef'], [51, 7.5, 7.6, 1.4, 'mass'], [77.2, 0, 38, 12, 'jung'], [83.6, 1.6, 8.4, 1.6, 'ruin'], [85.6, 3.2, 4.4, 1.6, 'ruin']],
    trees: [6, 26.6, 40, 73.85, 88],
    look: [[55.8, 58.4, 94.4, 0, 4], [58.9, 78, 97.9, 0, 7.5], [59.6, 78, 98.6, 0, undefined, 7.5]],
    climbs: [[40, 48.8, 6.1, [[45.5, 3, 'hop'], [49.9, 6.1]]]],
    guns: [[14, 0, 'pistol'], [34, 0, 'banana'], [41.6, 0, 'blower'], [54.8, 7.5, 'freeze'], [69.4, 0, 'hook'], [79.1, 3.25, 'uzi']] },

  // Over the moat on the moving bridge, through the great hall, over the outer wall.
  { name: 'Castle', ramps: [[58.6, 0, 62, 1.5], [80, 1.5, 83.4, 0]], ride: 'dragon', shout: 'Get to the dragon!', len: 106.4, goal: 98, theme: 'castle', snap: 45, snapH: 8.6,
    solids: [[82.4, 1.2, 1.7, 1.2, 'hayc'], [16.6, 1.2, 1.7, 1.2, 'hayc'], [84.7, 3.7, 5, 3.7, 'rooftop'], [-3, 7.6, 3, 20, 'keep'], [0, 0, 26, 12, 'cobble'], [27, -.3, 4.2, .4, 'draw', { move: [1.8, 0, 5, 0] }], [32.4, 0, 29.6, 12, 'cobble'], [62, 1.5, 18, 13.5, 'cobble'], [80, 0, 35, 12, 'cobble'],
      [46, 6.3, 11.4, 6.3, 'gatef'], [43, .5, 2.8, .3, 'siege', { one: 1, move: [0, 5.2, 6.4, 0] }], [38.6, 4.6, 3.8, .3, 'siege', { one: 1 }], [69.6, 3.1, 3.4, 1.6, 'banquet']],
    look: [[52.8, 58.3, 92.2], [59, 78, 98.4]],
    climbs: [[35, 46, 6.3, [[44.4, 3.4, 'ride'], [47.6, 6.3]]], [80, 84.7, 3.7, [[83.3, 1.2], [86, 3.7]]]],
    guns: [[12.4, 0, 'bomb'], [40.4, 4.6, 'shotgun'], [51.7, 6.3, 'sniper'], [71.3, 3.1, 'bat'], [87.2, 3.7, 'freeze']] },

  // Two geysers over the lava, the laboratory, and one last crack in the floor.
  { name: 'Volcano lair', ride: 'drill', shout: 'Get to the drill!', len: 106, goal: 98, theme: 'lava', water: -1.5, snap: 44, snapH: 9.4,
    solids: [[14, 3, 15.6, .3, 'pipetop', { one: 1 }], [76.8, 3, 12.6, .3, 'pipetop', { one: 1 }], [-3, 7.4, 3, 20, 'lairw'], [0, 0, 19.4, 12, 'basalt'], [22.2, 0, 7.8, 12, 'basalt'], [33.2, -.8, 2.2, .5, 'raftl', { crumble: 1.4 }], [38.6, 0, 31.6, 12, 'basalt'], [71.8, -.8, 2.2, .5, 'raftl', { crumble: 1.4 }],
      [50, 7.5, 9.8, 7.5, 'labf'], [42.4, 5.7, 4.5, .2, 'ctank', { one: 1, leg: 5.7 }], [75.6, 0, 41.6, 12, 'basalt'], [83.4, 1.7, 2.2, 1.7, 'rockl']],
    winds: [[30.2, 33, .3, 1.4, 3, 62, 2.6, 1.3], [35.6, 38.4, .3, 1.4, 3, 62, 2.6, 1.3], [46.1, 49.2, 0, 1.95, 0, 62, 2.6, 1.9]],
    look: [[0, 11.8, 2], [52.8, 80, 91.8]],
    climbs: [[41, 50, 7.5, [[47.6, 0, 'vent'], [44.6, 5.7], [51.6, 7.5]]]],
    guns: [[21, 3, 'pistol'], [34.3, -.8, 'shield'], [44.6, 5.7, 'blower'], [54.8, 7.5, 'freeze'], [65.6, 0, 'rocket'], [80, 3, 'uzi']] },

  // The beach, a rowing boat, the whole length of a ship's deck, and a galleon run aground.
  { name: 'Pirate cove', ramps: [[56.6, 0, 63.2, 3.9, 0, 'mast']], high: 7, ride: 'whale', shout: 'Get to the whale!', len: 105, goal: 98, theme: 'cove', water: -1.5, snap: 57, snapH: 9.4,
    solids: [[-3, 7, 3, 20, 'cliffp'], [0, 0, 22, 12, 'sand'], [23.4, -.8, 3.3, .6, 'rowb', { move: [0, .25, 3.4, 0] }], [27.6, .6, 22, 3.2, 'deck'], [41.6, 1.9, 2.7, 1.3, 'cabinp'],
      [52.4, 0, 28.2, 12, 'sand'], [86.6, 0, 11.4, 12, 'sand'], [82, -.8, 3.2, .6, 'rowb', { move: [0, .25, 3.4, 1.2] }], [63.2, 5.7, 13, 5.7, 'hullf'], [71.8, 7.9, 4.4, 2.2, 'mass']],
    hulk: 63.2,
    look: [[0, 11.5, 3], [20, 30.6, 28.2], [50.2, 58.9, 90]],
    climbs: [[52.4, 63.2, 5.7, [[61.8, 3.1], [64.6, 5.7]]]],
    guns: [[10, 0, 'pistol'], [33, .6, 'shotgun'], [42.9, 1.9, 'bomb'], [54.6, 0, 'glove'], [67, 5.7, 'medkit'], [74, 7.9, 'rocket'], [89.4, 0, 'swap']] },

  // Through the graveyard and the old hall, over the drop on the chandelier, then the library.
  { name: 'Haunted manor', ride: 'coach', shout: 'Get to the ghost coach!', len: 109, goal: 101, theme: 'manor', snap: 24, snapH: 8.6,
    solids: [[81, 1.5, 2.5, 1.5, 'hedge'], [89.4, 1.5, 2.5, 1.5, 'hedge'], [-3, 8, 3, 20, 'manorw'], [0, 0, 26, 12, 'grave'], [26, .2, 15.6, 12.2, 'manorf'], [44.4, 6, 2.8, .4, 'chand', { move: ['swing', 5.7, .42, 4.6] }],
      [14.6, 2.1, 3.4, 2.1, 'crypt'], [49.2, 0, 15.4, 12, 'manorf'], [53, 1.3, 7.6, 1.3, 'banquet'], [64.6, .3, 14, 12.3, 'manorf'], [64.6, 11.6, 14, 1.2, 'mass'], [74.4, 2.5, 2.8, .3, 'books', { one: 1 }], [69.2, 4.5, 4.8, .3, 'books', { one: 1 }], [77.4, 6.5, 1.2, 6.3, 'sill'], [78.6, 0, 14, 12, 'grave'], [93.9, .8, 2.2, 13, 'crypt2'], [97.4, 0, 22, 12, 'grave']],
    rooms: [[64.6, 78.6, .3, 10.4, 'LIBRARY', ['books', 'window', 'books', 'window', 'books']]],
    look: [[.9, 4.6, 5], [13.3, 38, 25.3], [53.9, 66.1, 94.9]],
    climbs: [[65, 77.4, 6.5, [[75.8, 2.5], [71.6, 4.5], [78, 6.5]]]],
    guns: [[16.3, 2.1, 'pistol'], [35.4, .2, 'shotgun'], [57, 1.3, 'blower'], [67, .3, 'bomb'], [78, 6.5, 'freeze'], [88, 0, 'bat']] }
];

const safer = (q, a, b, at) => {
  // a third block on top of each end, so that a careless hop does not carry you straight out
  for (const e of [q.filter(s => s[0] === a && s[2] < 2).pop(), q.filter(s => Math.abs(s[0] + s[2] - b) < .02 && s[2] < 2).pop()]) if (e && 0.75) q.push([e[0], e[1] + 0.75, e[2], 0.75, e[4]]);
  // once the rockets come out in a long round, the end stacks can be blown away
  for (const s of q) if (s[2] < 2 && !s[5] && (s[0] === a || Math.abs(s[0] + s[2] - b) < .02)) s[5] = { hp: 900, end: 1 };
  // the gap is a step across, not a leap
  const big = q.filter(s => s[2] > 4.6 && !s[5]).sort((x, y) => x[0] - y[0]), m = big[0], r = big.find(s => s[0] > m[0] + m[2] + 1); if (r) { const w = r[0] - m[0] - m[2]; if (w > 1.4) m[2] += w - 1.4 }
  // nobody starts beside the gap, or on top of something
  const free = x => !q.some(s => s !== m && s !== r && !s[5]?.one && s[0] < x + .9 && s[0] + s[2] > x - .9 && s[1] > m[1] + .05); at[1] = Math.min(at[1], m[0] + m[2] - 5); while (!free(at[1]) && at[1] < m[0] + m[2] - 2.5) at[1] += .2 };
/* Duel arenas, laid out by hand on the scenery of a race map: a main platform, a gap or two, something to stand on higher up, and cover.
   [map, left end, right end, where the two start, solids, how far the scenery is kept on each side] */
const ARENAS = [
  ['Rooftops', 8, 38, [12.6, 27], [[8, .8, 21.6, 13, 'cream'], [8, 1.8, .9, 1, 'crate'], [8, 2.55, .9, .75, 'crate'], [18.4, 2, 3, 1.2, 'ac'], [23.4, 3.9, 4.2, .16, 'one', { one: 1 }], [32.4, -.2, 5.6, 12, 'red'], [37.1, .8, .9, 1, 'crate'], [37.1, 1.55, .9, .75, 'crate']]],
  ['Castle', 31, 61, [35.4, 50], [[31, .3, 21.4, 12.3, 'cobble'], [31, 1.3, .9, 1, 'crate'], [31, 2.05, .9, .75, 'crate'], [38.6, 1.1, .8, .8, 'cask'], [41.6, 2.6, 4.4, .2, 'scaff', { one: 1 }], [46.4, 1.3, 1.6, 1, 'crate'], [55.4, 0, 5.6, 12, 'cobble'], [56.2, 2.3, 3, .2, 'scaff', { one: 1 }], [60.1, 1, .9, 1, 'crate'], [60.1, 1.75, .9, .75, 'crate']]],
  ['Moon base', 34, 64, [38, 52.4], [[34, 0, 21.8, 12, 'moon'], [34, 1.2, .9, 1.2, 'crate'], [34, 1.95, .9, .75, 'crate'], [43.4, 1.1, 1.8, 1.1, 'rover'], [47.4, 4.2, 4.4, .2, 'solar', { one: 1 }], [40, .5, 1.8, .5, 'pad', { bounce: 10 }], [58.8, .4, 5.2, 12.4, 'moon'], [63.1, 1.6, .9, 1.2, 'crate'], [63.1, 2.35, .9, .75, 'crate']]],
  ['Freight train', 8, 38, [12, 25], [[8, 1.3, 19.6, 2, 'boxcar'], [8, 2.3, .9, 1, 'crate'], [8, 3.05, .9, .75, 'crate'], [15.4, 3.1, 4.6, .16, 'one', { one: 1 }], [29.4, 0, 8.6, .7, 'flat'], [31.4, 1.5, 4.2, 1.5, 'tank'], [37.1, 1.3, .9, 1.3, 'crate'], [37.1, 2.05, .9, .75, 'crate']]],
  ['Jungle temple', 11, 41, [15, 30.2], [[11, 0, 22, 12, 'jung'], [11, 1.1, .9, 1.1, 'rockl'], [11, 1.85, .9, .75, 'rockl'], [18.4, .8, 9, .8, 'ruin'], [20, 1.6, 5.8, .8, 'ruin'], [21.4, 2.4, 3, .8, 'ruin'], [13.2, 2.4, 3.4, .2, 'branch', { one: 1 }], [30.2, 2.4, 3.6, .2, 'branch', { one: 1 }], [35.8, 0, 5.2, 12, 'jung'], [40.1, 1.1, .9, 1.1, 'rockl'], [40.1, 1.85, .9, .75, 'rockl']]],
  ['Harbour storm', 10, 40, [14, 30], [[10, 0, 22.4, .7, 'pier'], [10, 1, .9, 1, 'crate'], [10, 1.75, .9, .75, 'crate'], [17, 2.4, 3.6, .16, 'one', { one: 1 }], [23.4, .8, .56, .8, 'barrel', { hp: 20 }], [25, 1.7, 3, .16, 'one', { one: 1 }], [28.2, 3.4, 3.4, .16, 'one', { one: 1 }], [35.2, 0, 4.8, .7, 'pier'], [39.1, 1, .9, 1, 'crate'], [39.1, 1.75, .9, .75, 'crate']]],
  ['Ski lift', 12, 42, [16, 30], [[12, .6, 21, 12.6, 'snow'], [12, 1.7, 1.3, 1.1, 'logs'], [12, 2.45, 1.3, .75, 'logs'], [20.6, .62, 4, .2, 'ice', { ice: 1 }], [26.8, 1.5, 1, .9, 'snowman', { hp: 20, soft: 1 }], [21, 2.6, 1.9, .16, 'chair', { one: 1, move: [9, .4, 9, 0] }], [36, 0, 6, 12, 'snow'], [40.7, 1.1, 1.3, 1.1, 'logs'], [40.7, 1.85, 1.3, .75, 'logs']]],
  ['Volcano lair', 33, 63, [37, 51], [[33, .3, 21.6, 12.3, 'basalt'], [33, 1.4, .9, 1.1, 'crate'], [33, 2.15, .9, .75, 'crate'], [40.4, 1.3, 1.6, 1, 'rockl'], [43.6, 2.6, 4.4, .2, 'grate', { one: 1 }], [49, 1.1, .56, .8, 'barrel', { hp: 20 }], [57.6, 0, 5.4, 12, 'basalt'], [58.6, 2.3, 3, .2, 'grate', { one: 1 }], [62.1, 1.1, .9, 1.1, 'crate'], [62.1, 1.85, .9, .75, 'crate']]],
  ['Pirate cove', 9, 39, [13, 27], [[9, .6, 21.8, 3.2, 'deck'], [32.8, 0, 6.2, .7, 'pier'], [9, 1.6, .9, 1, 'crate'], [9, 2.35, .9, .75, 'crate'], [16.7, 1.9, 2.7, 1.3, 'cabinp'], [21.4, 3.4, 5.2, .2, 'yard', { one: 1 }], [21.8, 1.4, .56, .8, 'barrel', { hp: 20 }], [38.1, 1, .9, 1, 'crate'], [38.1, 1.75, .9, .75, 'crate']]],
  ['Haunted manor', 32, 62, [36, 50], [[32, .3, 21.4, 12.3, 'manorf'], [32, 1.4, .9, 1.1, 'crate'], [32, 2.15, .9, .75, 'crate'], [38.2, 1.1, 1.4, .8, 'coffin'], [42.6, 2.5, 4, .2, 'books', { one: 1, move: [0, .4, 4.2, 0] }], [48, 1.3, 1.4, 1, 'crate'], [56.6, 0, 5.4, 12, 'grave'], [58.4, .8, .8, .8, 'tomb'], [61.2, 1, .8, 1, 'tomb'], [61.2, 1.75, .8, .75, 'tomb']]]
].map(([name, a, b, at, solids, clip]) => { safer(solids, a, b, at); return [name, a, b, at, solids, clip] }).map(([name, a, b, at, solids, clip]) => ({ ...MAPS.find(m => m.name === name), duel: [a, b], at, clip, len: 70, look: null, rooms: null, trees: null, wheel: null, ship: null, hulk: 0, floor: 0, goal: 999, guns: [], zips: null, winds: null, solids }));
