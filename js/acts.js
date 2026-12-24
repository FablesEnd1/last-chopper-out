/* Works out the rest of each race map from its layout: where racers start and come back, and what the borrowed scenery brings along. */
for (const m of MAPS) { m.start ??= 2.2;
  // The climbs, built up from the wall: what stands where, and the way up for the computer racers.
  m.way = (m.climbs || []).map(([x0, x1, top, go]) => ({ x0, x1, top, go }));
  // Safe places to come back to: flat ground with nothing on it for a metre and a half each way, about eight metres apart.
  const floor = x => m.solids.filter(([l, h, w, d, k, o]) => x >= l && x <= l + w && d >= .7 && h < (m.high || (m.ramps ? 7.5 : 3.1)) && h > -1 && !o && !['hide', 'tank', 'cont', 'mass', 'fount', 'bags', 'ac', 'roofw', 'block', 'crateM', 'sitehut', 'bow', 'front', 'shopw', 'deckx', 'column', 'passp', 'bulk', 'garden', 'lodgef', 'templef', 'gatef', 'labf', 'hullf'].includes(k)).sort((p, q) => q[1] - p[1])[0],
    clear = x => { if ((m.ramps || []).some(([a, , b]) => x > a - 1 && x < b + 1)) return 0; const f = floor(x); return f && floor(x - 1.5) === f && floor(x + 1.5) === f && !m.solids.some(([l, h, w, d, k]) => l < x + 1.5 && l + w > x - 1.5 && h > f[1] + .05 && h - d < f[1] + 3 && k !== 'ice') };
  m.spawn = [m.start]; for (let x = 6; x < m.goal - 4; x += .5) if (clear(x) && x - m.spawn[m.spawn.length - 1] >= 8) m.spawn.push(x);
  if (m.safe) m.spawn = [...m.spawn, ...m.safe].sort((a, b) => a - b);
  m.quiet = []; for (let x = 11; x < m.goal - 5; x += .5) if (clear(x) && x - (m.quiet[m.quiet.length - 1] ?? 0) >= 13) m.quiet.push(x) }
/* Lamps, fires, blinking lights and steam belong to a spot on the old backdrop. A race takes only those in the pieces it uses, moved with them. */
const along = (() => { const kept = new Map(); return (m, name, list) => { if (!m.look) return list || []; const k = m.name + name; if (!kept.has(k)) kept.set(k, m.look.flatMap(([a, b, to]) => (list || []).filter(q => q[0] >= a && q[0] <= b).map(q => [q[0] - a + to, ...q.slice(1)]))); return kept.get(k) } })();
