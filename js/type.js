/* The lettering: one chunky pixel alphabet, drawn by hand, used for every word in the menus and over the game.
   Capitals only, eight pixels tall, thick strokes, a dark edge, and the bottom of each letter a shade darker. */
const Type = (() => {
  const G = {
    A: '.###. ##### ##.## ##.## ##### ##### ##.## ##.##', B: '####. ##### ##.## ####. ####. ##.## ##### ####.', C: '.#### ##### ##... ##... ##... ##... ##### .####', D: '####. ##### ##.## ##.## ##.## ##.## ##### ####.',
    E: '##### ##### ##... ####. ####. ##... ##### #####', F: '##### ##### ##... ####. ####. ##... ##... ##...', G: '.#### ##### ##... ##... ##.## ##.## ##### .####', H: '##.## ##.## ##.## ##### ##### ##.## ##.## ##.##',
    I: '## ## ## ## ## ## ## ##', J: '...## ...## ...## ...## ##.## ##.## ##### .###.', K: '##..## ##.##. ####.. ###... ###... ####.. ##.##. ##..##', L: '##... ##... ##... ##... ##... ##... ##### #####',
    M: '##...## ###.### ####### ####### ##.#.## ##...## ##...## ##...##', N: '##..## ###.## ###.## ###### ###### ##.### ##.### ##..##', O: '.###. ##### ##.## ##.## ##.## ##.## ##### .###.', P: '####. ##### ##.## ##.## ##### ####. ##... ##...',
    Q: '.###.. #####. ##.##. ##.##. ##.##. #####. .##### ....##', R: '####. ##### ##.## ##.## ####. ####. ##.## ##.##', S: '.#### ##### ##... ####. .#### ...## ##### ####.', T: '###### ###### ..##.. ..##.. ..##.. ..##.. ..##.. ..##..',
    U: '##.## ##.## ##.## ##.## ##.## ##.## ##### .###.', V: '##.## ##.## ##.## ##.## ##.## ##### .###. ..#..', W: '##...## ##...## ##...## ##.#.## ####### ####### ###.### ##...##', X: '##.## ##.## ##### .###. .###. ##### ##.## ##.##',
    Y: '##..## ##..## ###### .####. ..##.. ..##.. ..##.. ..##..', Z: '##### ##### ..### .###. .###. ###.. ##### #####',
    0: '.###. ##### ##.## ##.## ##.## ##.## ##### .###.', 1: '.## ### ### .## .## .## .## .##', 2: '####. ##### ...## ..### .###. ###.. ##### #####', 3: '####. ##### ...## .#### .#### ...## ##### ####.', 4: '##.## ##.## ##.## ##### ##### ...## ...## ...##',
    5: '##### ##### ##... ####. ##### ...## ##### ####.', 6: '.#### ##... ##... ####. ##### ##.## ##### .###.', 7: '##### ##### ...## ..### ..##. .###. .##.. .##..', 8: '.###. ##### ##.## .###. ##### ##.## ##### .###.', 9: '.###. ##### ##.## ##### .#### ...## ...## ####.',
    '.': '.. .. .. .. .. .. ## ##', ',': '.. .. .. .. .. ## ## #.', '%': '##..## ##..## ...##. ..##.. ..##.. .##... ##..## ##..##', '!': '## ## ## ## ## .. ## ##', '?': '####. ##### ...## ..### .###. ..... .##.. .##..', "'": '## ## #. .. .. .. .. ..', '-': '.... .... .... #### #### .... .... ....',
    ':': '.. .. ## ## .. ## ## ..', '/': '...## ...## ..### ..##. .##.. ###.. ##... ##...', '+': '...... ..##.. ..##.. ###### ###### ..##.. ..##.. ......', '<': '...## ..### .###. ###.. ###.. .###. ..### ...##', '>': '##... ###.. .###. ..### ..### .###. ###.. ##...',
    '↑': '...##... ..####.. .######. ######## ...##... ...##... ...##... ........', ';': '.. .. ## ## .. ## ## #.',
    '←': '...##.. ..###.. .###... ####### ####### .###... ..###.. ...##..', '→': '..##... ..###.. ...###. ####### ####### ...###. ..###.. ..##...', '↓': '...##... ...##... ...##... ######## .######. ..####.. ...##... ........', ' ': '... ... ... ... ... ... ... ...', '$': '..##.. .##### ##.#.. ##### .##### ..#.## #####. ..##..',
    '✕': '##...## ###.### .#####. ..###.. ..###.. .#####. ###.### ##...##', '○': '..###.. .#####. ##...## ##...## ##...## ##...## .#####. ..###..', '□': '####### ####### ##...## ##...## ##...## ##...## ####### #######', '△': '...#... ..###.. ..###.. .##.##. .##.##. ##...## ####### #######', '"': '##.## ##.## #..#. ..... ..... ..... ..... .....'
  };
  for (const k in G) G[k] = G[k].split(' ');
  const K = { white: '#ffffff', red: '#f0483e', blue: '#4b7df0', green: '#5be04a', yellow: '#ffd93b', orange: '#ff9a3c' }, INK = '#0d0b14';
  const mix = (hex, by, f) => { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v*(1 - f) + by*f).toString(16).padStart(2, '0')).join('') };
  const clean = t => String(t).toUpperCase().replace(/[^A-Z0-9%.,;!?'"$\-:/+<>←→↑↓✕○□△ ]/g, ' ');
  const step = (c, edge) => G[c][0].length + (c === ' ' && edge > 1 ? 4 : 1), width = (t, edge) => { let w = -1; for (const c of clean(t)) w += step(c, edge); return Math.max(0, w) };
  /* One line of words on a little canvas, one pixel per dot. edge 0: bare, 1: dark edge, 2: thick dark edge with a thin white one round it. */
  function word(t, k = 'white', edge = 1) {
    t = clean(t); k = K[k] || k; const pad = [0, 1, 3][edge], w = width(t, edge), v = document.createElement('canvas'); v.width = Math.max(1, w + pad*2); v.height = 8 + pad*2 + (edge ? 1 : 0); const x = v.getContext('2d'), dots = [];
    let at = pad; for (const c of t) { G[c].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') dots.push([at + i, pad + j, j]) }); at += step(c, edge) }
    if (edge > 1) { x.fillStyle = '#fff'; for (const [a, b] of dots) { x.fillRect(a - 3, b - 2, 7, 6); x.fillRect(a - 2, b - 3, 5, 8) } }
    if (edge) { x.fillStyle = INK; const e = edge; for (const [a, b] of dots) { x.fillRect(a - e, b - 1, 1 + 2*e, e > 1 ? 4 : 4); if (e > 1) x.fillRect(a - 1, b - 2, 3, 6 - 1) } }
    const low = mix(k, k === '#ffffff' ? 120 : 0, k === '#ffffff' ? .3 : .24); for (const [a, b, j] of dots) { x.fillStyle = j < 5 ? k : low; x.fillRect(a, b, 1, 1) } return v;
  }
  const kept = new Map(), get = (t, k, edge) => { const id = t + '|' + k + '|' + edge; let v = kept.get(id); if (!v) { if (kept.size > 400) kept.clear(); kept.set(id, v = word(t, k, edge)) } return v };
  /* A rounded pixel button with a lip along the bottom. */
  function button(t, k = 'green', { w = 0, white = 1 } = {}) {
    k = K[k] || k; const label = get(t, 'white', 1), W = Math.max(w, label.width + 12), H = 21, v = document.createElement('canvas'); v.width = W + 4; v.height = H + 4; const x = v.getContext('2d'), slab = (a, b, w, h, c, r = 2) => { x.fillStyle = c; x.fillRect(a + r, b, w - 2*r, h); x.fillRect(a, b + r, w, h - 2*r); if (r > 1) x.fillRect(a + 1, b + 1, w - 2, h - 2) };
    if (white) slab(0, 0, W + 4, H + 4, '#fff', 3); slab(1, 1, W + 2, H + 2, INK, 3); slab(2, 2, W, H, mix(k, 0, .36)); slab(2, 2, W, H - 3, k); slab(3, 2, W - 2, 1, mix(k, 255, .45), 1); x.drawImage(label, 2 + Math.round((W - label.width)/2), 6); return v;
  }
  /* A line of keys and what they do: [['WE', 'leap'], ['R', 'weapon']]. */
  function keys(list, col = '#f0483e') {
    let w = 0; const parts = []; for (const [ks, t] of list) { for (const c of ks) { const n = Math.max(12, width(c) + 4); parts.push([w, c, n]); w += n + 1 } w += 2; const v = get(t, 'white', 1); parts.push([w, v, 0]); w += v.width + 7 } const v = document.createElement('canvas'); v.width = w - 6; v.height = 14; const x = v.getContext('2d');
    for (const [a, c, key] of parts) if (key) { x.fillStyle = INK; x.fillRect(a, 0, key, 14); x.fillStyle = mix(K[col] || col, 0, .35); x.fillRect(a + 1, 1, key - 2, 12); x.fillStyle = K[col] || col; x.fillRect(a + 1, 1, key - 2, 10); const s = get(c, 'white', 0); x.drawImage(s, a + Math.round((key - s.width)/2), 2) } else x.drawImage(c, a, 2); return v;
  }
  return { word: get, width, button, keys, mix, K, INK };
})();
