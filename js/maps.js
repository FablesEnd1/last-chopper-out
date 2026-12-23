/* The maps, all laid out by hand. Heights are metres above the street and go up; x goes right.
   Every race is mostly long, clear ground, so there is room for full leaps, with a few big things along the way.
   solids: [left, height of the top, width, thickness, kind, extras]
   extras: one (jump up through it), belt (carries you along), bounce (throws you up), ice (slippery), hp (breaks when shot),
           glass (shatters when you leap into it), crumble (gives way under you), move: [dx, dh, seconds for a round trip, head start],
           or move: ['wheel', radius, seconds, place on the wheel 0-1] or ['swing', rope length, how far in radians, seconds]
   zips:   [x1, height1, x2, height2] a cable you grab in the air and slide down
   winds:  [left, right, bottom, top, push x, push up, seconds per cycle, seconds on]  A geyser only lifts racers who are still above the ledges, never someone who has already fallen in.
   ramps:  [left, height there, right, height there, speed] a slope you can walk up, carrying you along if it has a speed (an escalator)
   climbs: [wall's left side, floor height, wall width, wall kind, block kind, ledge kind, tall] a wall nobody can jump: onto the block, back to the ledge behind you, then over (tall: by one more step on the wall)
   rooms:  [left, right, floor, ceiling, sign, things on the back wall]
   posts:  where a harbour lamp stands; trees: where a jungle tree stands
   look:   [from, to, new place] pieces of the theme's painted backdrop, each set down with plenty of space round it; then, if needed, how far to lower it and the height to take it from */
const MAPS = [
  // Past the shops, up the escalator into the toy shop, out over the building site on the crane, then the last block.
  { name: 'Downtown', ramps: [[22, 0, 28.6, 4.2, 1.5], [50.4, 4.2, 55.2, 7.2]], ride: 'truck', shout: 'Get to the truck!', len: 100.5, goal: 94, theme: 'street', snap: 34,
    solids: [[-3, 12, 3, 24, 'cream'], [0, 0, 40, 12, 'road'], [10.4, .75, 3.9, .75, 'car'], [11.2, 1.35, 2, .6, 'cabin'], [28.6, 4.2, 30, 16.2, 'store'],
      [55.2, 7.2, 8.8, 19.2, 'deck2'], [65, 7, 3, .3, 'girder', { one: 1, move: [1.2, .9, 5, 0] }],
      [66, 0, 48.4, 12, 'road'], [70, 4.8, 6, .25, 'planks', { one: 1 }], [70, 7.7, 6, .25, 'planks', { one: 1 }], [80.4, 1.3, 4.2, 1.3, 'sitehut']],
    climbs: [[41.4, 4.2, 2.8, 'block', 'block', 'planks']],
    look: [[36.42, 37.35, 9.4], [36.42, 37.35, 91.6]],
    guns: [[7.4, 0, 'pistol'], [12.2, 1.35, 'bat'], [19.6, 0, 'uzi'], [32.6, 4.2, 'shotgun'], [42.8, 9.8, 'rocket'], [47.4, 4.2, 'medkit'], [59, 7.2, 'blower'], [73, 7.7, 'sniper'], [73, 4.8, 'shield'], [72, 0, 'hook'], [82.4, 1.3, 'freeze'], [88, 0, 'bomb']] },

  // Four wide roofs with alleys between them; one has a stair hut and a cable, one a winter garden.
  { name: 'Rooftops', ride: 'chopper', shout: 'Get to the chopper!', len: 100.4, goal: 95, theme: 'roofs', snap: 27,
    solids: [[-3, 3.2, 3, 16, 'cream'], [0, 0, 24, 12, 'red'], [26.4, .8, 24, 13, 'cream'], [38.4, 2.5, 3, 1.7, 'hut'],
      [52.8, -.2, 25.6, 12, 'red'], [55.6, 1, 1.7, 1.2, 'ac'], [60.1, 4, 10, 1.2, 'mass'], [80.8, .6, 24, 12.6, 'cream'], [102.4, 4, 2, 4, 'cream']],
    zips: [[41, 5.1, 55.4, 1.9]], rooms: [[60.1, 70.1, -.2, 2.8, 'GARDEN', ['plant', 'window', 'plant']]],
    climbs: [[19, 0, 5, 'red', 'ac', 'planks'], [88.4, .6, 2.8, 'cream', 'ac', 'planks', 1]],
    look: [[.8, 4.9, 6], [24.9, 27.4, 31], [39.2, 44.15, 72.4], [63.4, 65.9, 99.8]],
    guns: [[9, 0, 'pistol'], [21.6, 5.6, 'uzi'], [34, .8, 'blower'], [40, 2.5, 'shotgun'], [29, .8, 'hook'], [65, -.2, 'bomb'], [65, 4, 'jetpack'], [76, -.2, 'swap'], [89.8, 8, 'sniper']] },

  // Wagon after wagon, long and mostly bare, with couplings to clear. The coach can be run through or over.
  { name: 'Freight train', ride: 'loco', shout: 'Get to the engine!', len: 101.4, goal: 97, theme: 'train', start: 1.8, snap: 61,
    solids: [[-1, 0, 15, .7, 'flat'], [15, 1.3, 14.4, 2, 'boxcar'], [30.8, 0, 13.2, .7, 'flat'], [45.4, 0, 13.6, .7, 'flat'], [46.8, 1.5, 10.8, 1.5, 'tank'],
      [60.4, 0, 12.6, .7, 'coach'], [61.8, 3.1, 8, .3, 'coachroof'], [74, 1.3, 14, 2, 'boxcar'], [89.4, 0, 7.6, .7, 'flat'], [97, 0, 5, .7, 'hide'], [101.4, 6, 2, 6, 'hide']],
    climbs: [[81.6, 1.3, 4.4, 'cont', 'cont', 'planks']],
    look: [[37.6, 50.35, 60.3]],
    guns: [[8, 0, 'pistol'], [22.4, 1.3, 'bomb'], [37.4, 0, 'hook'], [52.2, 1.5, 'rocket'], [66.4, 0, 'shotgun'], [68, 3.1, 'jetpack'], [83.8, 6.9, 'freeze'], [91.4, 0, 'shield']] },

  // Up the gangway onto the cargo ship, over its containers, through the bridge, off the bow by the crane, and along the far quay.
  { name: 'Harbour storm', ramps: [[14.6, 0, 20.6, 3.6, 0, 'gang'], [53, 3.6, 56, 4.8, 0, 'gang']], ride: 'boat', shout: 'Get to the boat!', len: 102.6, goal: 96, theme: 'dock', water: -1.5, snap: 24,
    solids: [[-3, 7.8, 3, 9, 'contwall'], [0, 0, 20.6, .7, 'pier'], [7.6, 1.2, 4.6, 1.2, 'cont', { c: 0 }], [20.6, 3.6, 36, 6.4, 'hull'],
      [27, 4.8, 4.6, 1.2, 'cont', { c: 1 }], [31.6, 4.8, 4.6, 1.2, 'cont', { c: 2 }], [29.3, 6, 4.6, 1.2, 'cont', { c: 0 }], [42, 8.2, 9.4, 1, 'mass'], [40, 5.7, 2, .2, 'loft', { one: 1 }],
      [56, 4.8, 1.4, 1.2, 'bow'], [58.4, 4.2, 3, .3, 'girder', { one: 1, move: [1.6, 1.2, 5.4, 0] }], [62, 0, 33.9, .7, 'pier'], [82.6, 4.4, 7, 1, 'mass']],
    rooms: [[42, 51.4, 3.6, 7.2, 'BRIDGE', ['screen', 'window', 'lamp', 'window', 'screen']], [82.6, 89.6, 0, 3.4, 'CUSTOMS', ['window', 'crates', 'window']]],
    climbs: [[74.6, 0, 4.6, 'cont', 'cont', 'planks', 1]],
    look: [], posts: [3.4, 66, 80.6, 91],
    guns: [[5.6, 0, 'pistol'], [9.9, 1.2, 'hook'], [24, 3.6, 'uzi'], [31.6, 6, 'rocket'], [38, 3.6, 'freeze'], [46.6, 3.6, 'medkit'], [46.6, 8.2, 'jetpack'], [68, 0, 'bat'], [76.9, 7, 'swap'], [86, 0, 'shotgun'], [86, 4.4, 'bomb'], [92.6, 0, 'shield']] },

  // From the kerb through the big hall, up the escalator to the food court, up again to the roof terrace, over by the billboard and down to the plane.
  { name: 'Airport', ride: 'plane', shout: 'Get to the plane!', len: 104.4, goal: 97, theme: 'airport', snap: 11,
    ramps: [[26, 0, 32.6, 4.2, 1.5], [56, 4.2, 60.7, 7.2, 1.5]],
    solids: [[-3, 5, 3, 17, 'plaster'], [0, 0, 40, 12, 'hall'], [16, .4, 5, .4, 'fount'], [17.8, 1.6, 1.4, 1.2, 'fount'],
      [32.6, 4.2, 32, 16.2, 'hall'], 
      [60.7, 7.2, 8.3, 19.2, 'terrace'], [71.4, 5.2, 5.2, .2, 'gantry', { one: 1 }], [71.7, 8, 4.6, .2, 'boardtop', { one: 1 }],
      [71, 0, 43.4, 12, 'tarmac'], [77.9, 1.1, 1.5, 1.1, 'bags'], [81, 4.4, 8.6, 1.2, 'roofw'], [84.4, 5.3, 1.7, .9, 'ac']],
    climbs: [[40.2, 4.2, 2.8, 'plaster', 'bags', 'gantry']],
    look: [],
    guns: [[6, 0, 'pistol'], [13, 0, 'bat'], [23.4, 0, 'uzi'], [46, 4.2, 'shotgun'], [41.6, 9.8, 'rocket'], [52.6, 4.2, 'medkit'], [64, 7.2, 'blower'], [74, 8, 'sniper'], [74, 5.2, 'freeze'], [75, 0, 'hook'], [87.6, 4.4, 'jetpack'], [92, 0, 'shield']] },

  // Open snow and a frozen pond, the chairlift over two crevasses, then the lodge on the hill.
  { name: 'Ski lift', ramps: [[59.4, .6, 64.6, 3], [77, 3, 82.2, .6]], ride: 'balloon', shout: 'Get to the balloon!', len: 109, goal: 102, theme: 'snow', snap: 65,
    solids: [[-3, 6, 3, 18, 'cliff'], [0, 0, 26, 12, 'snow'], [15, .55, 1.9, .55, 'drift', { bounce: 9 }], [26, .6, 14, 12.6, 'snow'], [29, .62, 7.4, .2, 'ice', { ice: 1 }],
      [38.6, 2.2, 1.7, .16, 'chair', { one: 1, move: [13, 1.6, 11, 0] }], [38.6, 2.2, 1.7, .16, 'chair', { one: 1, move: [13, 1.6, 11, 5.5] }],
      [42.2, 0, 7, 12, 'snow'], [50.2, .3, 3.2, .35, 'icebr', { crumble: 2.2 }], [54.6, .6, 10, 13, 'snow'], [64.6, 3, 12.4, 15, 'snow'],
      [67, 7.1, 7.4, 1.1, 'mass'], [65.8, 5, 1.2, .2, 'loft', { one: 1 }], [77, .6, 32.8, 13, 'snow'], [108.6, 7, 14, 20, 'cliff']],
    rooms: [[67, 74.4, 3, 6, 'LODGE', ['window', 'fire', 'window']]],
    climbs: [[91.4, .6, 3, 'cliff', 'snow', 'loft']],
    look: [[2.3, 5.2, 4.4], [62.95, 66, 18.6, .6], [26.9, 45, 36.9], [46, 48.9, 85], [56.2, 62.6, 97.4]],
    guns: [[9, 0, 'pistol'], [23, 0, 'shotgun'], [37.4, .6, 'freeze'], [45, 0, 'uzi'], [58, .6, 'bomb'], [73.2, 3, 'shield'], [70.8, 7.1, 'jetpack'], [84, .6, 'rocket'], [97.6, .6, 'bat']] },

  // Low gravity: up the crater rim, over the drop, through the base and out of its garden deck.
  { name: 'Moon base', ramps: [[13, 0, 19.4, 3], [57.4, 3, 63.8, 6.8, 1.7]], ride: 'rocket', shout: 'Get to the rocket!', len: 118, goal: 110, theme: 'moon', grav: .52, snap: 45,
    solids: [[-3, 9, 3, 21, 'moonwall'], [0, 0, 37.4, 12, 'moon'], [19.4, 3, 18, 15, 'moon'], [38.7, 2.7, 2.6, .3, 'hover', { one: 1, move: [0, .5, 4, 0] }], [42.6, 3, 24, 15, 'station'], [48.6, 4, 1.4, 1, 'crateM'], [50, 5.4, 1.4, 2.4, 'crateM'], [51.4, 4, 1.4, 1, 'crateM'],
      [63.8, 6.8, 16.6, 18.8, 'station'], [82.6, 4.4, 5, .25, 'panelM', { one: 1 }], [80.4, .4, 50, 12.4, 'moon'], [90.4, 1.6, 2.8, 1.2, 'lander'], [102, 1.2, 1.4, .8, 'tankc', { hp: 20 }]],
    climbs: [[33, 3, 3, 'moonwall', 'crateM', 'panelM']],
    look: [],
    guns: [[9, 0, 'pistol'], [24, 3, 'freeze'], [34.5, 13.6, 'hook'], [46, 3, 'uzi'], [50.7, 5.4, 'rocket'], [55, 3, 'medkit'], [68, 6.8, 'blower'], [76, 6.8, 'shotgun'], [85, 4.4, 'jetpack'], [85, .4, 'bomb'], [97, .4, 'swap'], [105.6, .4, 'bat']] },

  // A big wheel over the first drop, the fun house, and the swinging ship over the second.
  { name: 'Carnival', ride: 'coaster', shout: 'Get on the coaster!', len: 105.6, goal: 98, theme: 'fair', snap: 2, wheel: [31.4, 2.4], ship: [73.2, 5.2],
    solids: [[-3, 8, 3, 20, 'fairwall'], [0, 0, 27, 12, 'fair'], [8.6, .5, 1.8, .5, 'tramp', { bounce: 10.5 }],
      ...[0, 1, 2, 3, 4, 5].map(c => [30.5, 2.4, 1.8, .4, 'gondola', { one: 1, c, move: ['wheel', 3.1, 13, c/6] }]),
      [34.8, 0, 35.2, 12, 'fair'], [47, 6.8, 11.4, 1, 'mass'], [48.4, .5, 1.8, .5, 'tramp', { bounce: 10 }], [50.6, 3.2, 6.6, .2, 'loft', { one: 1 }],
      [71.2, 5.2, 4, .5, 'pirate', { move: ['swing', 4.7, .3, 4.8] }], [76.4, 0, 34, 12, 'fair']],
    rooms: [[47, 58.4, 0, 5.8, 'FUN HOUSE', ['mirror', 'lamp', 'mirror', 'lamp', 'mirror']]],
    climbs: [[19, 0, 3, 'fairwall', 'crate', 'loft'], [87.6, 0, 3, 'fairwall', 'crate', 'loft', 1]],
    look: [[0, 6.35, 3], [17.2, 22.95, 28.6], [25.1, 30.6, 38], [38.2, 44.9, 69.8], [55.3, 58, 94.8], [58.05, 72, 97.65]],
    guns: [[6, 0, 'pistol'], [20.5, 5.6, 'banana'], [42, 0, 'uzi'], [56.6, 0, 'shield'], [54.4, 3.2, 'jetpack'], [65, 0, 'bat'], [79.4, 0, 'freeze'], [93, 0, 'glove']] },

  // A wagon, a mine cart over the canyon, then through the mine or over the mesa.
  { name: 'Desert town', ramps: [[88.4, 1.5, 92, 0]], ride: 'ufo', shout: 'Jump in the beam!', len: 105, goal: 98, theme: 'desert', snap: 20,
    solids: [[-3, 7, 3, 20, 'mesa'], [0, 0, 36, 12, 'sand'], [36.4, .3, 3.6, .7, 'minecart', { move: [1.8, 0, 3.8, 0] }],
      [42.2, .3, 13.8, 12.3, 'sand'], [56, 0, 21.4, 12, 'sand'], [77.4, 1.5, 11, 13.5, 'sand'], [88.4, 0, 27.6, 12, 'sand'], [57.6, 1.8, 2.6, 1.8, 'rockd'], [63, 4.4, 12.4, 1.5, 'mass'], [105.4, 7, 14, 20, 'mesa']],
    rooms: [[63, 75.4, 0, 2.9, 'MINE', ['beam', 'lamp', 'beam', 'lamp', 'beam']]],
    climbs: [[14.6, 0, 3.4, 'mesa', 'rockd', 'planks']],
    look: [[.6, 1.75, 5], [3.8, 5, 11], [19.4, 31.25, 22], [31, 38, 36, 0, .2], [3.8, 5, 50], [10, 11.1, 82], [52.8, 57.6, 90], [57.6, 63.3, 97.2]],
    guns: [[6, 0, 'pistol'], [16.3, 5.6, 'banana'], [31, 0, 'glove'], [48.6, .3, 'shotgun'], [69, 0, 'medkit'], [69.4, 4.4, 'rocket'], [80.4, 1.5, 'uzi'], [86, 1.5, 'swap']] },

  // A vine over the river, the step temple with a passage under it, and one more stream.
  { name: 'Jungle temple', ride: 'elephant', shout: 'Get to the elephant!', len: 106, goal: 98, theme: 'jungle', snap: 47,
    solids: [[-3, 7, 3, 20, 'templew'], [0, 0, 24, 12, 'jung'], [25.75, 5.6, 2.4, .45, 'vine', { move: ['swing', 5.4, .33, 4.4] }], [29.9, 0, 43, 12, 'jung'],
      [43.7, 1.6, 2.4, 1.6, 'ruin'], [48.8, 4.4, 12, 1.5, 'mass'], [51, 5.8, 7.6, 1.4, 'mass'], [75.4, 0, 40, 12, 'jung']],
    rooms: [[48.8, 60.8, 0, 2.9, '', ['fire', 'carving', 'fire', 'carving', 'fire']]], trees: [6, 26.6, 40, 67, 88],
    climbs: [[16.6, 0, 3.6, 'templew', 'ruin', 'branch'], [84.6, 0, 3.2, 'templew', 'ruin', 'branch', 1]],
    look: [[55.8, 58.4, 94.4, 0, 4], [58.9, 78, 97.9]],
    guns: [[9, 0, 'pistol'], [22.2, 0, 'hook'], [34, 0, 'uzi'], [54.6, 0, 'shield'], [54.8, 5.8, 'sniper'], [66, 0, 'banana'], [86.2, 7.4, 'jetpack'], [90, 0, 'bat']] },

  // Over the moat on the moving bridge, through the great hall, over the outer wall.
  { name: 'Castle', ramps: [[58.6, 0, 62, 1.5], [80, 1.5, 83.4, 0]], ride: 'dragon', shout: 'Get to the dragon!', len: 106.4, goal: 98, theme: 'castle', snap: 45,
    solids: [[-3, 7.6, 3, 20, 'keep'], [0, 0, 26, 12, 'cobble'], [27.4, -.1, 3.4, .4, 'draw', { move: [1.8, 0, 5, 0] }], [33, 0, 29, 12, 'cobble'], [62, 1.5, 18, 13.5, 'cobble'], [80, 0, 35, 12, 'cobble'],
      [46, 6.8, 11.4, 1.2, 'mass'], [47.4, 2.8, 3.6, .2, 'loft', { one: 1 }], [52.2, 3.4, 4, .2, 'loft', { one: 1 }], [69.6, 3.1, 3.4, 1.6, 'rampart']],
    rooms: [[46, 57.4, 0, 5.6, '', ['fire', 'banner', 'window', 'banner', 'fire']]],
    climbs: [[16.6, 0, 3.8, 'keep', 'hayc', 'scaff']],
    look: [[0, 12.05, 1], [52.8, 58.3, 92.2], [59, 78, 98.4]],
    guns: [[8, 0, 'pistol'], [23, 0, 'hook'], [39, 0, 'shotgun'], [49, 2.8, 'bomb'], [54.4, 3.4, 'rocket'], [55.6, 0, 'medkit'], [65.6, 1.5, 'uzi'], [71.3, 3.1, 'glove'], [86, 0, 'freeze']] },

  // Two geysers over the lava, the laboratory, and one last crack in the floor.
  { name: 'Volcano lair', ride: 'drill', shout: 'Get to the drill!', len: 106, goal: 98, theme: 'lava', water: -1.5, snap: 47,
    solids: [[-3, 7.4, 3, 20, 'lairw'], [0, 0, 30, 12, 'basalt'], [33.2, -.1, 2.2, .5, 'raftl', { crumble: 1.4 }], [38.6, 0, 34, 12, 'basalt'],
      [44.8, 1.7, 2, 1.7, 'rockl'], [49.4, 4.5, 10.4, 1.5, 'mass'], [51.8, .5, 5.4, .5, 'belt', { belt: -1.3 }], [74.6, 0, 42.6, 12, 'basalt']],
    winds: [[30.2, 33, .3, 3.4, 6, 62, 2.6, 1.3], [35.6, 38.4, .3, 3.4, 6, 62, 2.6, 1.3]],
    rooms: [[49.4, 59.8, 0, 3, 'LAB', ['screen', 'tank', 'lamp', 'tank', 'screen']]],
    climbs: [[16.4, 0, 3.6, 'lairw', 'rockl', 'grate'], [84.6, 0, 3.2, 'lairw', 'rockl', 'grate']],
    look: [[0, 11.8, 2], [52.8, 80, 91.8]],
    guns: [[7, 0, 'pistol'], [25, 0, 'hook'], [34.3, -.1, 'shield'], [43, 0, 'freeze'], [58.2, 0, 'medkit'], [54.6, 4.5, 'swap'], [67, 0, 'shotgun'], [86.2, 5.6, 'uzi'], [91, 0, 'bomb']] },

  // The beach, a rowing boat, the whole length of a ship's deck, and a galleon run aground.
  { name: 'Pirate cove', ride: 'whale', shout: 'Get to the whale!', len: 105, goal: 98, theme: 'cove', water: -1.5, snap: 63,
    solids: [[-3, 7, 3, 20, 'cliffp'], [0, 0, 22, 12, 'sand'], [23.4, -.3, 3.3, .6, 'rowb', { move: [0, .4, 3.4, 0] }], [27.6, .6, 22, 3.2, 'deck'], [41.6, 1.9, 2.7, 1.3, 'cabinp'],
      [52.4, 0, 45.6, 12, 'sand'], [58.8, 1.5, 1.8, 1.5, 'crate'], [63.2, 4.4, 13, 1.4, 'mass'], [71.8, 6.6, 4.4, 2.2, 'mass']],
    rooms: [[63.2, 76.2, 0, 3, '', ['port', 'lamp', 'port', 'crates', 'port']]], hulk: 63.2,
    climbs: [[14.6, 0, 3.4, 'cliffp', 'crate', 'yard'], [87, 0, 3.2, 'cliffp', 'crate', 'yard']],
    look: [[0, 11.5, 3], [20, 30.6, 28.2], [50.2, 58.9, 90]],
    guns: [[6, 0, 'pistol'], [16.3, 5.6, 'glove'], [32, .6, 'shotgun'], [43, 1.9, 'uzi'], [56, 0, 'hook'], [73.4, 0, 'medkit'], [67, 4.4, 'swap'], [74, 6.6, 'sniper'], [88.6, 5.6, 'freeze'], [92.6, 0, 'bomb']] },

  // Through the graveyard and the old hall, over the drop on the chandelier, then the library.
  { name: 'Haunted manor', ride: 'coach', shout: 'Get to the ghost coach!', len: 109, goal: 101, theme: 'manor', snap: 27,
    solids: [[-3, 8, 3, 20, 'manorw'], [0, 0, 26, 12, 'grave'], [26, .2, 15.6, 12.2, 'manorf'], [44.4, 6, 2.8, .4, 'chand', { move: ['swing', 5.7, .42, 4.6] }],
      [49.2, 0, 15.4, 12, 'grave'], [64.6, .3, 14, 12.3, 'manorf'], [64.6, 6.9, 14, 1.2, 'mass'], [67.4, 2.9, 4.4, .2, 'balc', { one: 1 }], [73, 3.6, 4.2, .2, 'balc', { one: 1 }], [78.6, 0, 40, 12, 'grave']],
    rooms: [[64.6, 78.6, .3, 5.7, 'LIBRARY', ['books', 'window', 'books', 'window', 'books']]],
    climbs: [[17.6, 0, 3.4, 'manorw', 'crypt', 'balc'], [88.6, 0, 3.2, 'manorw', 'crypt', 'balc', 1]],
    look: [[.9, 4.6, 5], [13.3, 38, 25.3], [53.9, 66.1, 94.9]],
    guns: [[10, 0, 'pistol'], [23, 0, 'banana'], [34, .2, 'shotgun'], [39.6, .2, 'hook'], [56, 0, 'uzi'], [69.4, 2.9, 'bomb'], [75, 3.6, 'rocket'], [76.8, .3, 'medkit'], [90.2, 7.4, 'freeze'], [95, 0, 'swap']] }
];

/* Duel arenas, laid out by hand on the scenery of a race map: a main platform, a gap or two, something to stand on higher up, and cover.
   [map, left end, right end, where the two start, solids, how far the scenery is kept on each side] */
const ARENAS = [
  ['Rooftops', 9.4, 36.4, [17.5, 28.4], [[9.4, 0, 4.1, 12, 'red'], [15.1, .8, 15.1, 13, 'cream'], [19.4, 1.7, 1.8, .9, 'crate'], [21.2, 2.5, 3, 1.7, 'hut'], [25.6, 3.9, 3.8, .16, 'one', { one: 1 }], [32.3, -.2, 4.1, 12, 'red']]],
  ['Castle', 36.4, 59.4, [38.8, 49], [[36.4, .3, 14, 12.3, 'cobble'], [36.5, 1.1, .8, .8, 'cask'], [58.5, .8, .8, .8, 'cask'], [41.4, 1.1, .8, .8, 'cask'], [44, 2.9, 3.9, .2, 'scaff', { one: 1 }], [46.8, 1.3, 1.6, 1, 'crate'], [52.6, 0, 6.8, 12, 'cobble'], [53.6, 2.7, 3, .2, 'scaff', { one: 1 }]]],
  ['Moon base', 39, 63.6, [41, 54.4], [[39, 0, 16.6, 12, 'moon'], [45, 1.1, 1.8, 1.1, 'rover'], [49.4, 4.4, 4, .2, 'solar', { one: 1 }], [52.6, .5, 1.8, .5, 'pad', { bounce: 10 }], [58.2, .4, 5.4, 12.4, 'moon']]],
  ['Freight train', 11.1, 34.2, [15.6, 22.2], [[11.1, 1.3, 12.6, 2, 'boxcar'], [17, 2.9, 3.6, .16, 'one', { one: 1 }], [25.6, 0, 8.6, .7, 'flat'], [28.8, 1.5, 4.4, 1.5, 'tank']]],
  ['Jungle temple', 14.6, 38.8, [16.4, 30.2], [[14.6, 0, 17.4, 12, 'jung'], [20.2, .8, 8.6, .8, 'ruin'], [21.6, 1.6, 5.8, .8, 'ruin'], [22.9, 2.4, 3.2, .8, 'ruin'], [15.4, 3.2, 2.8, .2, 'branch', { one: 1 }], [30.4, 3.5, 3.4, .2, 'branch', { one: 1 }], [34.2, 0, 4.6, 12, 'jung']]],
  ['Harbour storm', 14.8, 36.2, [23.8, 33.8], [[14.8, -.2, 5.6, .9, 'barge', { move: [0, .3, 4.4, 0] }], [22.2, 0, 14, .7, 'pier'], [27, 2.5, 3, .16, 'one', { one: 1 }], [29, .8, .56, .8, 'barrel', { hp: 20 }], [30.6, 1.7, 2.4, .16, 'one', { one: 1 }], [33, 3.4, 2.8, .16, 'one', { one: 1 }]]],
  ['Ski lift', 16.4, 39.2, [19.4, 28.4], [[16.4, .6, 14.2, 12.6, 'snow'], [16.5, 1.4, 1.3, .8, 'logs'], [22.4, .62, 3.4, .2, 'ice', { ice: 1 }], [37.8, .8, 1.3, .8, 'logs'], [24.6, 1.5, 1, .9, 'snowman', { hp: 20, soft: 1 }], [28.6, 2.2, 1.7, .16, 'chair', { one: 1, move: [8, 1, 8, 0] }], [32.2, 0, 7, 12, 'snow'], [34, .55, 1.9, .55, 'drift', { bounce: 9 }]]],
  ['Volcano lair', 37, 59.4, [40, 49], [[37, .3, 13.6, 12.3, 'basalt'], [37.1, 1.1, .9, .8, 'crate'], [58.4, .8, .9, .8, 'crate'], [42.6, 1.4, 1.6, 1.1, 'rockl'], [45, 3, 3.6, .2, 'grate', { one: 1 }], [46.2, 1.1, .56, .8, 'barrel', { hp: 20 }], [52.8, 0, 6.6, 12, 'basalt'], [54.2, 2.7, 3, .2, 'grate', { one: 1, chain: 1 }]]],
  ['Pirate cove', 11.4, 36.6, [17, 30.8], [[11.4, -.2, 2.6, .6, 'rowb', { move: [0, .4, 3.4, 0] }], [15.4, .6, 17, 3.2, 'deck'], [18.7, 1.9, 2.7, 1.3, 'cabinp'], [22.2, 3.4, 4.6, .2, 'yard', { one: 1 }], [27.8, 1.4, .56, .8, 'barrel', { hp: 20 }], [34, -.2, 2.6, .6, 'rowb', { move: [0, .4, 3.4, 1.7] }]]],
  ['Haunted manor', 36, 59, [38.2, 46.2], [[36, .3, 13.6, 12.3, 'manorf'], [36.1, 1.1, .9, .8, 'crate'], [58, .8, .8, .8, 'tomb'], [40.2, 1.1, 1.4, .8, 'coffin'], [43, 2.9, 3.4, .2, 'books', { one: 1, move: [0, .5, 4.2, 0] }], [47.2, 1.7, 1.4, 1.4, 'crate'], [51.8, 0, 7.2, 12, 'grave'], [53.6, .8, .8, .8, 'tomb']]]
].map(([name, a, b, at, solids, clip]) => ({ ...MAPS.find(m => m.name === name), duel: [a, b], at, clip, len: 70, look: null, rooms: null, trees: null, wheel: null, ship: null, hulk: 0, floor: 0, goal: 999, guns: [], zips: null, winds: null, solids }));
