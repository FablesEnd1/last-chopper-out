/* Works out the rest of each race map from its layout: where racers start and come back, and what the borrowed scenery brings along. */
for (const m of MAPS) { m.start ??= 2.2;
  // The climbs, built up from the wall: what stands where, and the way up for the computer racers.
  m.way = []; for (const [x, f, w, wall, box, ledge, tall] of m.climbs || []) { const z = m.grav ? 1.9 : 1, top = f + (tall ? wall === 'cont' ? 7 : 7.4 : 5.6)*z, o = c => ({ wall: 1, c }); // z: taller where leaps go higher
    if (wall === 'cont') for (let i = 0; i < (tall ? 5 : 4); i++) m.solids.push([x, f + 1.4*(i + 1), w, 1.4, 'cont', o(i*2 % 3)]); else m.solids.push([x, top, w, top - f, wall, o(0)]);
    m.solids.push([x - 2.4, f + 1.8*z, 2.4, 1.8*z, box, o(1)], [x - 5.8, f + 3.8*z, 2.4, .2, ledge, { one: 1 }]); if (tall) m.solids.push([x - 1.7, f + 5.6, 1.7, .2, ledge, { one: 1 }]);
    const base = m.solids.find(q => Math.abs(q[1] - f) < .01 && !q[5] && q[0] <= x && q[0] + q[2] > x - 1); // the ground it stands on: hop well clear of its edge first
    m.way.push({ x0: Math.max(x - 11, base ? base[0] + 1.2 : -9), x1: x, top, go: [[x - 1.2, f + 1.8*z], [x - 4.6, f + 3.8*z], ...(tall ? [[x - .85, f + 5.6]] : []), [x + w*.4, top]] }) }
  // Safe places to come back to: flat ground with nothing on it for a metre and a half each way, about eight metres apart.
  const floor = x => m.solids.filter(([l, h, w, d, k, o]) => x >= l && x <= l + w && d >= .7 && h < (m.ramps ? 7.5 : 3.1) && h > -1 && !o && !['hide', 'tank', 'cont', 'mass', 'fount', 'bags', 'ac', 'roofw', 'block', 'crateM', 'sitehut', 'bow'].includes(k)).sort((p, q) => q[1] - p[1])[0],
    clear = x => { if ((m.ramps || []).some(([a, , b]) => x > a - 1 && x < b + 1)) return 0; const f = floor(x); return f && floor(x - 1.5) === f && floor(x + 1.5) === f && !m.solids.some(([l, h, w, d, k]) => l < x + 1.5 && l + w > x - 1.5 && h > f[1] + .05 && h - d < f[1] + 3 && k !== 'ice') };
  m.spawn = [m.start]; for (let x = 6; x < m.goal - 4; x += .5) if (clear(x) && x - m.spawn[m.spawn.length - 1] >= 8) m.spawn.push(x);
  m.quiet = []; for (let x = 11; x < m.goal - 5; x += .5) if (clear(x) && x - (m.quiet[m.quiet.length - 1] ?? 0) >= 13) m.quiet.push(x) }
/* Lamps, fires, blinking lights and steam belong to a spot on the old backdrop. A race takes only those in the pieces it uses, moved with them. */
const along = (() => { const kept = new Map(); return (m, name, list) => { if (!m.look) return list || []; const k = m.name + name; if (!kept.has(k)) kept.set(k, m.look.flatMap(([a, b, to]) => (list || []).filter(q => q[0] >= a && q[0] <= b).map(q => [q[0] - a + to, ...q.slice(1)]))); return kept.get(k) } })();
