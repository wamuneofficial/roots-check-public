'use strict';
// ================= СПРАЙТЫ: всё рисуется кодом =================
const INK = '#1c1b22', PAPER = '#f4f4f0';
const SPR = {};
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const f = v => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }
function art(str, pal, outline) { // строка 'aa/bb' -> canvas
  const rows = str.split('/'), w = Math.max(...rows.map(r => r.length)), o = outline ? 1 : 0, [c, x] = mkCanvas(w + o * 2, rows.length + o * 2);
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const p = pal[r[i]]; if (p) { x.fillStyle = p; x.fillRect(i + o, j + o, 1, 1); } } });
  if (outline) addOutline(c, x, outline === true ? INK : outline); return c;
}
function addOutline(c, x, col) {
  const { width: w, height: h } = c, d = x.getImageData(0, 0, w, h).data, a = (i, j) => i >= 0 && j >= 0 && i < w && j < h && d[(j * w + i) * 4 + 3] > 0;
  x.fillStyle = col; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!a(i, j) && (a(i - 1, j) || a(i + 1, j) || a(i, j - 1) || a(i, j + 1))) x.fillRect(i, j, 1, 1);
}
function flip(c) { if (c._f) return c._f; const [d, x] = mkCanvas(c.width, c.height); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); c._f = d; d._f = c; d._sh = null; return d; }
function white(c) { if (c._w) return c._w; const [d, x] = mkCanvas(c.width, c.height); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return c._w = d; }
// косая тень, падает влево-вниз, как на снежном референсе
function shadowOf(c, k = 1, base = 0) {
  if (c._sh) return c._sh;
  const w = c.width, h = c.height - base, d = c.getContext('2d').getImageData(0, 0, w, c.height).data, sw = w + Math.ceil(h * .5 * k), sh = Math.ceil(h * .62 * k) + 2, [s, x] = mkCanvas(sw, sh), ox = sw - w; x.fillStyle = '#9fb2c0';
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 0) { const q = h - 1 - j; x.fillRect(Math.round(ox + i - q * .5 * k), Math.round(q * .62 * k), 1, 1); }
  s.ox = ox; return c._sh = s;
}

// ---------- деревья ----------
function conifer(seed, h, w, snow) {
  const r = new RNG(seed), W = w + 3 | 1, [c, x] = mkCanvas(W, h), m = W >> 1;
  for (let y = 0; y < h - 2; y++) {
    const t = y / (h - 2), per = 4 + (h > 30 ? 1 : 0), ph = (y % per) / per, half = Math.max(.4, (.12 + t * .88) * w / 2 * (.5 + .62 * ph));
    for (let i = -Math.ceil(half); i <= half; i++) {
      const e = Math.abs(i) / (half + .6); if (r.next() < e * .55 && Math.abs(i) > 1) continue;
      let col = INK; const lit = i < 0 ? .3 : .13; if (r.next() < lit * (snow ? 1.7 : 1) && y > 3) col = snow && r.next() < .45 ? '#c3d2dc' : '#f6f7f5'; else if (r.next() < .12) col = '#3d3c46';
      x.fillStyle = col; x.fillRect(m + i, y, 1, 1);
    }
  }
  x.fillStyle = INK; x.fillRect(m, 0, 1, h); x.fillRect(m, h - 3, 2, 3); return c;
}
function leafy(seed, R0) {
  const r = new RNG(seed), W = R0 * 2 + 5, H = R0 * 2 + 9, [c, x] = mkCanvas(W, H), n = makeNoise(seed), cx = W / 2, cy = R0 + 1;
  x.fillStyle = INK; x.fillRect(cx - 1, cy + R0 - 4, 3, 10); x.fillRect(cx - 3, H - 2, 7, 1);
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) {
    const d = Math.hypot((i - cx) / R0, (y - cy) / (R0 * .92)) + n(i * .23, y * .23) * .3; if (d > 1) continue;
    const l = (i - cx) * -.03 + (y - cy) * -.045 + n(i * .4, y * .4) * .7, b = ((i + y) % 2) * .22; x.fillStyle = d > .86 ? INK : l + b > .28 ? '#f1f2ec' : l + b > .02 ? '#aab09f' : l + b > -.25 ? '#565a55' : INK; x.fillRect(i, y, 1, 1);
  }
  return c;
}
function deadTree(seed) {
  const r = new RNG(seed), W = 23, H = 30, [c, x] = mkCanvas(W, H); x.fillStyle = '#2b2933';
  const br = (px, py, a, l, w) => { for (let i = 0; i < l; i++) { px += Math.cos(a); py += Math.sin(a); a += (r.next() - .5) * .35; x.fillRect(px | 0, py | 0, w, 1); if (i > l * .3 && r.next() < .16 && l > 5) br(px, py, a + (r.next() < .5 ? -.8 : .8), l * .55, 1); } };
  br(11, 29, -Math.PI / 2, 20, 2); br(11, 18, -2.4, 9, 1); br(12, 15, -.7, 9, 1); return c;
}
function willow(seed) {
  const r = new RNG(seed), W = 27, H = 30, [c, x] = mkCanvas(W, H); x.fillStyle = INK; x.fillRect(12, 10, 3, 20); x.fillRect(10, 28, 7, 2);
  for (let i = 1; i < W - 1; i++) { const t = Math.abs(i - 13) / 13, top = 3 + t * t * 9 + r.next() * 2, len = 12 + r.next() * 11 - t * 3; for (let y = 0; y < len; y++) { if (r.next() < .18 + y / len * .3) continue; x.fillStyle = r.next() < .22 && i < 14 ? '#d8dccd' : r.next() < .4 ? '#565a4c' : INK; x.fillRect(i, top + y, 1, 1); } }
  return c;
}
function cactus(seed) {
  const r = new RNG(seed), [c, x] = mkCanvas(17, 24), v = r.int(0, 1), col = (X, y0, y1, w) => { for (let y = y0; y < y1; y++) for (let i = 0; i < w; i++) { x.fillStyle = i === 0 || i === w - 1 ? INK : i % 2 && (y + i) % 3 ? '#8f9b80' : '#4d5648'; x.fillRect(X + i, y, 1, 1); } x.fillStyle = INK; x.fillRect(X + 1, y0 - 1, w - 2, 1); };
  col(6, 2, 24, 5); if (v) { col(1, 8, 13, 4); x.fillRect(2, 13, 5, 3); } col(12, 5 + r.int(0, 3), 14, 4); x.fillStyle = INK; x.fillRect(10, 14, 5, 2); x.fillStyle = '#c2577a'; x.fillRect(8, 0, 2, 2); return c;
}
function rockSpr(seed, vein, big) {
  const n = makeNoise(seed), r = new RNG(seed), W = big ? 18 : 15, H = big ? 16 : 12, [c, x] = mkCanvas(W, H);
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) {
    const d = Math.hypot((i - W / 2 + .5) / (W / 2 - .5), (y - H * .62) / (H * (y < H * .62 ? .62 : .38))) + n(i * .3, y * .3) * .28; if (d > 1) continue;
    const l = -(i - W / 2) * .05 - (y - H / 2) * .07 + n(i * .35 + 9, y * .35) * .6; x.fillStyle = d > .88 ? INK : l > .2 ? '#f0f0ee' : l > -.1 ? '#b9b9c0' : (i + y) % 2 ? '#7b7b85' : '#55555f'; x.fillRect(i, y, 1, 1);
  }
  if (vein) for (let k = 0; k < (big ? 8 : 6); k++) { const a = r.int(3, W - 5), b = r.int(H * .3 | 0, H - 4); x.fillStyle = vein; x.fillRect(a, b, r.int(1, 3), 2); x.fillStyle = shade(vein.length === 7 ? vein : '#ffffff', .5); x.fillRect(a, b, 1, 1); }
  return c;
}
function smallObj(kind, seed, col) {
  const r = new RNG(seed), [c, x] = mkCanvas(16, 16), f = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X, Y, w, h); };
  if (kind === 'bush' || kind === 'berrybush') { const n = makeNoise(seed); for (let y = 4; y < 16; y++) for (let i = 0; i < 16; i++) { const d = Math.hypot((i - 7.5) / 7, (y - 11) / 5.4) + n(i * .4, y * .4) * .35; if (d < 1) f(d > .8 ? INK : r.next() < .3 ? '#eceee6' : r.next() < .5 ? '#6c7267' : INK, i, y); } if (kind === 'berrybush') for (let k = 0; k < 7; k++) f('#a8323c', r.int(3, 12), r.int(7, 13), 2, 2); }
  if (kind === 'pebble') for (let k = 0; k < 4; k++) { const X = r.int(2, 11), Y = r.int(8, 13); f(INK, X, Y, 4, 3); f('#c4c4ca', X + 1, Y, 2, 2); }
  if (kind === 'grass') for (let k = 0; k < 9; k++) { const X = r.int(2, 13), h = r.int(4, 8); f(k % 3 ? '#6d7462' : INK, X, 15 - h, 1, h); f('#9aa28a', X + (k % 2 ? 1 : -1), 14 - h, 1, 2); }
  if (kind === 'reeds') for (let k = 0; k < 7; k++) { const X = 2 + k * 2, h = r.int(8, 13); f('#5b6150', X, 15 - h, 1, h); f('#7a5a3e', X, 14 - h, 1, 4); }
  if (kind === 'wwheat') for (let k = 0; k < 7; k++) { const X = 2 + k * 2, h = r.int(8, 11); f('#a58a45', X, 15 - h, 1, h); f('#d1ab4e', X - 1 + k % 2, 14 - h, 2, 4); }
  if (kind === 'herb') { for (let k = 0; k < 4; k++) { const X = 4 + k * 2.6, h = r.int(5, 9); f('#4c5546', X, 15 - h, 1, h); f(col, X - 1, 13 - h, 3, 3); f('#fff', X, 14 - h); } f(INK, 3, 15, 10, 1); }
  if (kind === 'shroom') for (const [X, Y, s] of [[3, 9, 3], [8, 6, 4], [11, 11, 2]]) { f(INK, X - 1, Y, s + 2, 3); f('#a98a68', X, Y, s, 2); f('#fff', X + 1, Y); f('#e8e2d4', X + (s >> 1), Y + 3, 1, 15 - Y - 3); f(INK, X + (s >> 1) + 1, Y + 3, 1, 15 - Y - 3); }
  if (kind === 'claypit' || kind === 'dune') { const a = kind === 'dune' ? '#dcc797' : '#b07a5c'; for (let y = 8; y < 15; y++) { const w = Math.sin((y - 7) / 8 * Math.PI) * 7; f(shade(a, (y - 11) * -.07), 8 - w, y, w * 2, 1); } f(shade(a, -.35), 3, 13, 10, 1); f(shade(a, -.35), 5, 10, 4, 1); }
  if (kind === 'stump') { f(INK, 4, 9, 8, 6); f('#b59a78', 5, 9, 6, 2); f('#8a6f55', 7, 9, 2, 1); f('#4d3f33', 5, 12, 6, 2); }
  if (kind === 'hive') { f(INK, 4, 3, 8, 12); f('#d99b2b', 5, 4, 6, 10); f('#8a5a1c', 5, 6, 6, 1); f('#8a5a1c', 5, 9, 6, 1); f('#8a5a1c', 5, 12, 6, 1); f(INK, 7, 10, 2, 2); }
  if (kind === 'fallen') { f(INK, 1, 9, 14, 5); f('#9aa3b2', 2, 10, 5, 3); f('#d5d8de', 2, 10, 4, 1); f('#5f6b7d', 8, 10, 5, 3); f(INK, 4, 11, 2, 1); f('#5d7a4a', 6, 8, 1, 3); f('#7fa04e', 7, 7, 2, 2); f('#5d7a4a', 12, 8, 2, 2); f('#c4c7cf', 13, 4, 1, 9); f(INK, 12, 6, 3, 1); }
  if (kind === 'cache') { f(INK, 1, 5, 14, 10); f('#8a6f55', 2, 6, 12, 3); f('#6d5541', 2, 10, 12, 4); f('#d9a63a', 7, 9, 2, 3); f('#b39372', 2, 6, 12, 1); }
  return c;
}
function rootNode(f) {
  const [c, x] = mkCanvas(32, 34), r = new RNG(5); const F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X | 0, Y | 0, w, h); };
  for (let k = 0; k < 9; k++) { let X = 16, Y = 24, a = Math.PI * (k / 8) + Math.PI * .0, px; for (let i = 0; i < 17; i++) { X += Math.cos(a) * 1.05; Y += Math.sin(a) * .55 - (i < 5 ? .7 : -.15); a += (r.next() - .5) * .4; F(INK, X - 1, Y - 1, 3, 3); F(i % 3 ? '#4a4356' : '#6c6480', X, Y, 1, 1); } }
  for (let y = 6; y < 28; y++) { const w = 5 + Math.sin(y * .5 + f) * 1 + Math.sin((y - 6) / 22 * Math.PI) * 4; F(INK, 16 - w - 1, y, w * 2 + 2, 1); F('#4a4356', 16 - w, y, w * 2, 1); F('#6c6480', 16 - w + 1, y, 2, 1); }
  F('#d5e6b4', 13, 13 + (f ? 1 : 0), 6, 6); F('#7fa04e', 12, 14, 8, 4); F(INK, 15, 14, 2, 4); for (let k = 0; k < 6; k++) { const a = k; F('#7fa04e', 16 + Math.cos(a) * 9, 9 + Math.sin(a) * 6, 2, 2); } return c;
}
function caveSpr(kind) {
  const [c, x] = mkCanvas(34, 28), n = makeNoise(kind === 'cavein' ? 3 : 8);
  for (let y = 0; y < 28; y++) for (let i = 0; i < 34; i++) { const d = Math.hypot((i - 17) / 16, (y - 27) / 26) + n(i * .2, y * .2) * .16; if (d > 1) continue; const inn = Math.hypot((i - 17) / 8.5, (y - 28) / 15) < 1; x.fillStyle = inn ? '#050508' : d > .93 ? INK : (i + y) % 2 && n(i * .3, y * .3) < 0 ? '#5b5b66' : n(i * .2 + 4, y * .2) > .05 ? '#e6e6e4' : '#a6a6ae'; x.fillRect(i, y, 1, 1); }
  if (kind !== 'cavein') { x.fillStyle = 'rgba(244,244,230,.9)'; for (let y = 15; y < 28; y++) for (let i = 10; i < 24; i++) if ((i + y) % 2 && Math.hypot((i - 17) / 7, (y - 28) / 13) < 1) x.fillRect(i, y, 1, 1); } return c;
}
function gateSpr(open) {
  const [c, x] = mkCanvas(48, 44), F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X | 0, Y | 0, w, h); };
  for (let a = 0; a < TAU; a += .01) for (let k = 17; k < 22; k++) F(k === 17 || k === 21 ? '#f4f4f0' : '#2b2a33', 24 + Math.cos(a) * k, 22 + Math.sin(a) * k * .95);
  for (let y = 5; y < 39; y++) for (let i = 7; i < 41; i++) { const d = Math.hypot(i - 24, (y - 22) / .95); if (d < 17) F(open ? (((Math.atan2(y - 22, i - 24) * 3 / Math.PI + d * .28 + 20) % 1) < .24 ? '#f4f4f0' : '#000') : '#0b0b10', i, y); }
  if (!open) { const r = new RNG(3); for (let k = 0; k < 8; k++) { let X = 24 + Math.cos(k * .8) * 20, Y = 22 + Math.sin(k * .8) * 19, a = k * .8 + Math.PI; for (let i = 0; i < 34; i++) { X += Math.cos(a); Y += Math.sin(a); a += (r.next() - .5) * .5; F('#1c1b22', X - 1, Y - 1, 3, 3); F('#7d7492', X, Y); } } F('#d9a63a', 20, 18, 8, 8); F(INK, 22, 20, 4, 4); }
  return c;
}

// ---------- фигура в плаще (игрок и все жители) ----------
const CLOAK = {
  down: '.....rrrr...../....rlrrrr..../...rlrrrrrr.../...rrbbbbrr.../..rrbbbbbbrr../..rdbbbbbbdr../..rdbbbbbbdr../...rdbbbbdr.../...ddrddrdd.../...rrrrrrrr.../..rlrrrrrrrr../..rlrdrrdrrr../..rrrdrrdrrd../.rlrrdrrdrrrd./.rrrddrrddrrd./.rrrdrrrrdrrd./.rrddrrrrddrd./..rdrrddrrdd../..rr..rr..rd..',
  up: '.....rrrr...../....rlrrrr..../...rlrrrrrr.../...rrrrrrrr.../..rrrrddrrrr../..rrrdrrdrrd../..rrrrrrrrrd../...rrrrrrrd.../...dddddddd.../...rrrrrrrr.../..rlrrddrrrr../..rlrrddrrrr../..rrdrddrdrd../.rlrdrrrrdrrd./.rrrdrrrrdrrd./.rrddrddrddrd./.rrdrrddrrdrd./..rdrrddrrdd../..rr..rr..rd..',
  side: '....rrrrr...../...rlrrrrr..../..rlrrrbbbr.../..rrrrbbbbb.../..rdrrbbbbb.../..rddrbbbbb.../...rddbbbbr.../....dddddd..../...rrrrrrrr.../...rlrrrrrr.../..rdlrrrrrr.../..rdrrdrrrrr../.rddrrdrrrrr../.rrdrrddrrrr../rrddrrrdrrrr../rr.ddrrddrrr../...ddrrrdrrd../....rrr.ddr.../.....r...r....',
  sd: '.....rrrr...../....rlrrrr..../...rlrrrrrr.../..rrrrbbbbr.../..rrrbbbbbbr../..rdrbbbbbbd../..rddbbbbbbd../...rddbbbbr.../...dddrddd..../...rrrrrrrr.../..rlrrrrrrrr../..rlrdrrrdrr../.rrrdrrrrdrr../.rrrdrrdrrdrr./rrrddrrddrrdr./rrddrrrrdrrrd./rr.drrrrddrrd./...ddrrddrrdd./...rr..rr..r..',
  su: '.....rrrr...../....rlrrrr..../...rlrrrrrr.../..rrrrrrrrbr../..rrrrddrrbb../..rrrdrrdrbb../..rdrrrrrrbr../...rdrrrrdd.../...ddddddd..../...rrrrrrrr.../..rlrrddrrrr../..rlrrddrrrr../.rrrdrrddrdr../.rlrdrrrrdrrr./rrrddrrrrddrr./rrddrrddrrrdr./rr.drrrddrrrd./...ddrrddrrdd./....rr..rr.r..',
};
const HOODS = ['Капюшон', 'Кошачьи уши', 'Рога оленя', 'Шляпа путника', 'Корона', 'Листья', 'Лисьи уши'];
const PATTERNS = ['Гладкий', 'Полосы', 'Кайма', 'Пятна', 'Звёзды', 'Ромбы'];
const FACES = ['Пустота', 'Точки', 'Узкие', 'Один глаз', 'Крест', 'Маска'];
const _cloak = new Map();
// o: {col, hood, pat, face, eye, armor}
// кадры 0–7: стоит, полы колышет ветер; 8–15: идёт, лапы переступают, полы приподнимаются над шагнувшей лапой
function cloakSprite(o, dir, fr, bl = 0) { // bl: 1–3, насколько полы отлетают назад; кадр тогда шире на 6 с каждой стороны
  const key = [o.col, o.hood, o.pat, o.face, o.eye, o.helm, dir, fr, bl].join(); if (_cloak.has(key)) return _cloak.get(key);
  const [c, x] = mkCanvas(bl ? 30 : 18, 27), rows = CLOAK[dir].split('/'), D = shade(o.col, -.42), Lc = shade(o.col, .16), ox = bl ? 8 : 2, oy = 7, dark = parseInt(o.col.slice(1, 3), 16) + parseInt(o.col.slice(3, 5), 16) + parseInt(o.col.slice(5, 7), 16) < 150;
  const patc = dark ? '#d9d9dc' : shade(o.col, .55), walk = fr > 7, sw = [0, .5, 1, .5, 0, -.5, -1, -.5][fr % 8], sg = Math.sign(sw), am = Math.abs(sw), prof = dir === 'side', vert = walk && !prof;
  if (walk) { const P = (X, Y) => { x.fillStyle = INK; x.fillRect(X + ox - 1, Y + oy - 1, 3, 3); x.fillStyle = '#6b6470'; x.fillRect(X + ox, Y + oy, 1, 1); }; if (prof) { P(Math.round(6 + sw * 3), am > .7 ? 17 : 18); P(Math.round(6 - sw * 3) + 1, am > .7 ? 18 : 17); } else { const up = dir === 'up' || dir === 'su' ? -1 : 1; P(dir === 'su' || dir === 'sd' ? 4 + sg : 4, 18 + (sg > 0 && am > .3 ? (up > 0 ? 0 : -1) : sg < 0 ? -1 : 0)); P(dir === 'su' || dir === 'sd' ? 10 - sg : 9, 18 + (sg < 0 && am > .3 ? (up > 0 ? 0 : -1) : sg > 0 ? -1 : 0)); } }
  rows.forEach((r, j) => {
    if (vert && j > 10 && fr > 11) r = [...r].reverse().join(''); // складки плаща меняются местами с каждым шагом
    let s = j > 13 && !vert ? sg * Math.round(am * (j > 16 ? 1 : .7)) : 0; if (bl && j > 9) { const k = (j - 9) / 9, a = fr / 8 * TAU, w = Math.sin(a - j * .8), sid = dir === 'side' || dir === 'sd' || dir === 'su', e = Math.max(0, Math.round(bl * (sid ? 1.5 : .7) * k + w * .7 * k * bl * .6)), q = [...r].findIndex(p => p !== '.'), z = r.length - 1 - [...r].reverse().findIndex(p => p !== '.'); if (sid) s -= Math.round(bl * .5 * k); for (let i = 1; i <= e; i++) { x.fillStyle = i === e ? D : (i + j) % 4 === 0 ? Lc : o.col; x.fillRect(q - i + ox + s, j + oy - (sid && k > .5 ? i >> 1 : 0), 1, 1); if (!sid) x.fillRect(z + i + ox + s, j + oy, 1, 1); } }
    for (let i = 0; i < r.length; i++) {
      let p = r[i]; if (p === '.') continue; let col = p === 'r' ? o.col : p === 'd' ? D : p === 'l' ? Lc : '#07070a';
      if (p !== 'b' && p !== 'd' && j > 8) { if (o.pat === 1 && (j % 3 === 0)) col = patc; if (o.pat === 2 && j >= 16) col = patc; if (o.pat === 3 && hash2(i, j, 3) > .78) col = patc; if (o.pat === 4 && hash2(i, j, 9) > .9) col = '#fff'; if (o.pat === 5 && ((i + j) % 4 === 0 && (i - j + 40) % 4 === 0)) col = patc; }
      if (p !== 'b' && o.pat === 2 && j === 9) col = patc;
      const lift = vert && j > 15 && am > .3 && (i < 7) === (sg > 0) ? 1 : 0; x.fillStyle = col; x.fillRect(i + ox + s, j + oy - lift, 1, 1);
    }
  });
  const F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X + ox, Y + oy, w, h); }, H = o.hood | 0, side = dir === 'side', sd = dir === 'sd';
  if (H === 1 || H === 6) { const t = H === 6 ? 4 : 3; for (const e of side ? [3, 7] : sd ? [3, 8] : [3, 9]) { for (let k = 0; k < t; k++) F(k === 0 && H === 6 ? '#f4f4f0' : o.col, e + (e < 6 ? k >> 1 : (2 - k) >> 1), 1 - t + k + 0, 1 + (k >> 1) + (k > 1 ? 1 : 0), 1); if (dir !== 'up' && dir !== 'su') F(D, e + 1, 1); } }
  if (H === 2) { for (const s of [0, 1]) { const X = s ? 10 : 3; F('#7a5f48', X, -3, 1, 4); F('#7a5f48', X + (s ? 1 : -1), -5, 1, 3); F('#7a5f48', X + (s ? -1 : 1), -3, 1, 1); F('#7a5f48', X + (s ? 2 : -2), -3, 1, 1); } }
  if (H === 3) { F(INK, 0, 1, 14, 2); F('#8a6f55', 1, 1, 12, 1); F(INK, 4, -3, 6, 4); F('#a98a68', 5, -3, 4, 3); F('#a8323c', 4, 0, 6, 1); }
  if (H === 4) { F('#d9a63a', 4, -1, 6, 2); for (const e of [4, 6, 9]) F('#f0cf6a', e, -3, 1, 2); }
  if (H === 5) { F('#5d7a4a', 6, -3, 1, 4); F('#7fa04e', 7, -4, 3, 2); F('#7fa04e', 3, -3, 3, 2); F('#5d7a4a', 9, -2, 2, 1); }
  if (o.helm) { const m = o.helm; F(shade(m, .3), 4, 0, 6, 1); F(m, 3, 1, 8, 2); F(shade(m, -.4), 3, 3, 1, 4); F(shade(m, -.4), 10, 3, 1, 4); }
  if (dir === 'su') { if (o.face) F(o.face === 5 ? PAPER : o.eye, 11, 4, 1, o.face === 2 ? 1 : 2); } else if (dir !== 'up') {
    const e = o.eye, a = side ? 7 : sd ? 6 : 5, b = side ? 10 : sd ? 9 : 8;
    if (o.face === 1) { F(e, a, 5, 1, 1); F(e, b, 5, 1, 1); F(e, a, 4, 1, 1); F(e, b, 4, 1, 1); } if (o.face === 2) { F(e, a - (side ? 0 : 1), 5, 2, 1); F(e, b, 5, 2 - (side ? 1 : 0), 1); }
    if (o.face === 3) { F(e, side ? 8 : sd ? 7 : 6, 4, 2, 2); } if (o.face === 4) { const X = side ? 8 : sd ? 7 : 6; F(e, X, 3, 1, 5); F(e, X + 1, 3, 1, 5); F(e, X - 1, 5, 4, 1); }
    if (o.face === 5) { F(PAPER, side ? 6 : sd ? 5 : 4, 4, side ? 5 : 6, 4); F('#07070a', a, 5, 1, 2); F('#07070a', b, 5, 1, 2); F('#a8323c', side ? 8 : sd ? 7 : 6, 7, 2, 1); }
  }
  _cloak.set(key, c); if (_cloak.size > 900) _cloak.clear(); return c;
}

// ---------- четвероногие ----------
const QUAD = {
  deer: { c: '#7b5a2e', L: 9, H: 4, leg: 5, neck: 4, head: 4, horn: 'antler', tail: '#f4f4f0', big: 1 }, hare: { c: '#a39684', L: 5, H: 3, leg: 2, neck: 1, head: 3, ear: 3 }, wolf: { c: '#5c5c66', L: 9, H: 4, leg: 4, neck: 1, head: 4, ear: 1, tail: '#46464f', long: 1, eye: '#e6c15a' },
  boar: { c: '#4b3d36', L: 9, H: 5, leg: 3, neck: 0, head: 4, horn: 'tusk', mane: '#241d1a' }, bison: { c: '#5a4334', L: 12, H: 6, leg: 4, neck: 0, head: 5, horn: 'horn', hump: 1, mane: '#2e221b', big: 1 }, fox: { c: '#b5622f', L: 7, H: 3, leg: 3, neck: 1, head: 3, ear: 2, tail: '#f4f4f0', long: 1 },
  arctic: { c: '#eef1f3', L: 7, H: 3, leg: 3, neck: 1, head: 3, ear: 2, tail: '#ffffff', long: 1 }, musk: { c: '#4a3a32', L: 12, H: 7, leg: 2, neck: 0, head: 5, horn: 'horn', mane: '#8d7564', big: 1 }, bear: { c: '#e4e7ea', L: 13, H: 7, leg: 4, neck: 0, head: 5, ear: 1, big: 1 },
  camel: { c: '#c19a63', L: 11, H: 5, leg: 7, neck: 5, head: 4, hump: 2, big: 1 }, goat: { c: '#c9c9cc', L: 8, H: 4, leg: 4, neck: 2, head: 3, horn: 'back', ear: 0, beard: 1 }, horse: { c: '#6b4a35', L: 11, H: 5, leg: 6, neck: 5, head: 4, mane: '#241d1a', tail: '#241d1a', long: 1, big: 1 }, post: { c: '#efeeea', L: 11, H: 5, leg: 6, neck: 5, head: 4, mane: '#8d95a1', tail: '#8d95a1', long: 1, big: 1 },
};
function quadSprite(q, fr, id = 0) { // id: кадр на месте, см. alive.js
  const W = q.L + 14, H = q.H + q.leg + q.neck + 11, [c, x] = mkCanvas(W, H), F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X | 0, Y | 0, w, h); };
  const D = shade(q.c, -.35), Lc = shade(q.c, .2), bx = 4, by = H - 1 - q.leg - q.H, A = q.leg > 4 ? 2 : 1, sw = Math.round([0, .6, 1, .6, 0, -.6, -1, -.6][fr] * A), u1 = fr > 4 ? 1 : 0, u2 = fr > 0 && fr < 4 ? 1 : 0;
  const legs = [[bx + 1, sw, u1], [bx + q.L - 2, -sw, u2]], far = [[bx + 2, -sw, u2], [bx + q.L - 3, sw, u1]]; const lw = q.big && q.H > 5 ? 2 : 1;
  for (const [X, s, u] of far) { F(shade(q.c, -.55), X, by + q.H - 1, lw, q.leg >> 1); F(shade(q.c, -.55), X + s, by + q.H - 1 + (q.leg >> 1), lw, Math.max(0, q.leg - 1 - (q.leg >> 1) - u)); F(INK, X + s, by + q.H + q.leg - 2 - u, lw, 1); }
  const br = id === 1 ? 1 : 0, dn = id === 5 || id === 6, tu = id === 3 ? 2 : 0, tw = id === 4 ? 1 : 0; for (const [X, s, u] of legs) { F(D, X, by + q.H - 1, lw, q.leg >> 1); F(D, X + s, by + q.H - 1 + (q.leg >> 1), lw, Math.ceil(q.leg / 2) - u); F(INK, X + s, by + q.H + q.leg - 1 - u, lw, 1); }
  F(q.c, bx, by, q.L, q.H); F(q.c, bx + 1, by - 1 - br, q.L - 2, 1 + br); F(Lc, bx + 1, by - 1 - br, q.L - 3, 1); F(D, bx + 1, by + q.H - 1, q.L - 1, 1);
  if (q.hump === 1) { F(q.c, bx + q.L - 6, by - 3, 5, 3); F(Lc, bx + q.L - 5, by - 3, 3, 1); } if (q.hump === 2) { F(q.c, bx + 1, by - 3, 3, 3); F(q.c, bx + 6, by - 3, 3, 3); F(Lc, bx + 1, by - 3, 2, 1); F(Lc, bx + 6, by - 3, 2, 1); }
  if (q.mane && q.H > 5) for (let i = 0; i < q.L; i++) F(q.mane, bx + i, by + q.H - 1, 1, 1 + hash2(i, 1, 2) * 2 | 0);
  const hx = bx + q.L - 1, low = H - 1 - (q.head > 4 ? 5 : q.head > 3 ? 4 : 3) + (id === 6 ? 0 : 1), hy = dn ? low : by - q.neck; if (dn) { const n = Math.max(1, hy - by), sx = q.neck > 3 ? 3 : 2; for (let k = 0; k <= n; k++) F(k ? q.c : Lc, hx - 1 + Math.round(k / n * sx), by + k, 3, 1); if (q.mane && q.neck > 3) for (let k = 0; k < n; k++) F(q.mane, hx - 2 + Math.round(k / n * sx) + 3, by + k - 1, 1, 1); } else if (q.neck) for (let k = 0; k <= q.neck; k++) F(k === 0 ? Lc : q.c, hx + Math.round((q.neck - k) * .35) - 1, hy + k, 3, 1); if (!dn && q.mane && q.neck > 3) for (let k = 0; k < q.neck; k++) F(q.mane, hx + Math.round((q.neck - k) * .35) - 2, hy + k, 1, 2);
  const X = hx + (dn ? (q.neck > 3 ? 3 : 2) : Math.round(q.neck * .35)), hh = q.head > 4 ? 5 : q.head > 3 ? 4 : 3, fc = q.face || q.c; if (q.fluff) for (let i = 0; i < q.L; i += 2) { F(Lc, bx + i, by - 2 - br, 2, 1); F(D, bx + i + 1, by + q.H - 2, 1, 1); F(D, bx + i, by + 1, 1, 1); } F(fc, X, hy - 1, q.head, hh); F(fc, X + q.head, hy + 1, 1, hh - 2); F(INK, X + q.head, hy + 1); F(id === 7 ? D : q.eye || INK, X + q.head - 2, hy); F(D, X, hy + hh - 2, q.head, 1);
  if (q.ear) for (let k = 0; k < q.ear; k++) { F(fc, X, hy - 2 - k); if (id !== 2) F(D, X + 2, hy - 2 - k); else F(D, X + 2 + k, hy - 2); } if (q.beard) F(D, X + q.head - 1, hy + 2, 1, 2);
  const hc = '#8d7a62'; if (q.horn === 'antler') { F(hc, X, hy - 4, 1, 3); F(hc, X - 1, hy - 6, 1, 3); F(hc, X + 1, hy - 5); F(hc, X + 2, hy - 3, 1, 2); F(hc, X + 3, hy - 6, 1, 3); F(hc, X + 4, hy - 4); } if (q.horn === 'tusk') { F('#fff', X + q.head - 1, hy + 2); F('#fff', X + q.head, hy + 1); } if (q.horn === 'horn') { F('#d9d4c4', X - 1, hy - 2, 2, 1); F('#d9d4c4', X - 1, hy - 3); F('#d9d4c4', X + 3, hy - 2, 2, 1); F('#d9d4c4', X + 4, hy - 3); } if (q.horn === 'back') { F('#6b6b74', X, hy - 3, 1, 2); F('#6b6b74', X - 1, hy - 4, 1, 1); F('#6b6b74', X - 2, hy - 4); }
  if (q.tail) { if (q.long) { F(q.c, bx - 1, by, 1, 2); F(q.c, bx - 2, by + 1 - tu, 1, 3); F(q.tail, bx - 3 - (sw > 0 || tw ? 1 : 0), by + 2 - tu * 2, 1, 4 - tw); } else F(q.tail, bx - 1 - tw, by - (tu >> 1), 1, 2); } else F(D, bx - 1 - tw, by - (tu >> 1), 1, 2);
  addOutline(c, x, INK); return c;
}
const CRIT = {
  scorp: ['.......dd.../......d..d../.....dd...c./....dd..c.../c.cddddcc.c./.cddddddddc./c.dkddddd.c./..c.c.c.c.../', { d: '#6d4433', c: '#3b2620', k: '#e6c15a' }], snake: ['......cc../.....cdkc./.....cc.rr/.cc..dc.../cddc.cc.../dc.dcdd.../c...cc..../', { c: '#b98f4f', d: '#7a5c30', k: INK, r: '#a8323c' }],
  toad: ['..kk..kk../..cccccc../.cclcclcc./.cccccccc./ccdccccdcc/cdd.dd.ddc/', { c: '#76805a', l: '#a9b387', d: '#4d553b', k: '#e6c15a' }], heron: ['....ccoo../....cc..../....c...../..ccc...../.cclcc..../ccllccc.../.ccccc..../...k.k..../...k.k..../...k.k..../..kk.kk.../', { c: '#c5ccd4', l: '#fff', o: '#d98a3a', k: INK }],
  leech: ['....cccc..../..cclcccc.../.cclcccccc../.ccckcckcc../ccccccccccc./cddcddcddcc./ccccccccccd./.dcddcddcdd./..d..dd..d../', { c: '#55603f', l: '#93a06c', d: '#333a26', k: '#e6e1a0' }], bat: ['c........c/cc..cc..cc/ccccrrcccc/.cccccccc./..c.cc.c../', { c: '#2b2933', r: '#d9d2ff' }], bat2: ['....cc..../..ccrrcc../.cccccccc./cc..cc..cc/c........c/', { c: '#2b2933', r: '#d9d2ff' }],
  golem: ['.....cccc...../....cllccd..../....ckcckd..../..ccccccccdd../.clllcccccddd./cllcccdccccddd/clcccccccccddd/cc.cccccccd.dd/cc.cdccccdd.dd/ccc.ccccdd.ddd/ccc.cccddd.ddd/...ccc.ddd..../...ccc.ddd..../..cccc.dddd.../', { c: '#a6a6ae', l: '#e6e6e4', d: '#6b6b74', k: '#e6c15a' }], shade: ['...kkkk.../..kkkkkk../..kwkkwk../..kkkkkk../.kkkkkkkk./.kkkkkkkk./kkkkkkkkkk/kk.kkkk.kk/k..kk.kk.k/...k...k../', { k: '#0b0b10', w: '#fff' }],
};
// ---------- растения в доспехах ----------
const KNI = {
  squire: { m: '#a7acb5', g: '#5d7a4a', g2: '#8fb35e', helm: 0, wep: 'sword' }, burr: { m: '#b3a88f', g: '#7d7a42', g2: '#b8486a', helm: 1, wep: 'mace' }, frost: { m: '#b9ccd8', g: '#6d94a8', g2: '#e4f2f8', helm: 2, wep: 'spear' }, cactk: { m: '#c9b68c', g: '#4d6b3f', g2: '#c2577a', helm: 1, wep: 'mace', wide: 1 },
  sundew: { m: '#8b8b8f', g: '#a8323c', g2: '#e07a86', helm: 0, wep: 'staff' }, mossk: { m: '#8d95a1', g: '#5d7a4a', g2: '#7fa04e', helm: 3, wep: 'club', wide: 2 }, captain: { m: '#d9d9de', g: '#39502f', g2: '#8fb35e', helm: 4, wep: 'great', wide: 2, cape: '#8e2530' },
};
function knightSprite(k, fr, pose = 0) {
  const w2 = k.wide || 0, W = 30 + w2 * 2 + (pose ? 26 : 0), H = 34 + (pose ? 6 : 0), [c, x] = mkCanvas(W, H), cx = W >> 1, F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X | 0, Y | 0, w, h); };
  const m = k.m, l = shade(m, .5), d = shade(m, -.45), g = k.g, g2 = k.g2, sw = [0, 1, 2, 1, 0, -1, -2, -1][fr] * (pose ? 0 : 1), b = 32, bw = 4 + w2, cs = Math.sign(sw); if (pose) x.translate(0, 6);
  if (k.cape) { F(k.cape, cx - bw - 1, 13, bw * 2 + 1, 15); F(shade(k.cape, -.4), cx - bw - 1 + cs, 26, bw * 2, 3); }
  F(d, cx - 3 - (w2 >> 1), b - 7, 3, 6 - Math.max(0, sw)); F(m, cx + 1 + (w2 >> 1), b - 7, 3, 6 - Math.max(0, -sw)); F(INK, cx - 4 - (w2 >> 1), b - 1 - Math.max(0, sw), 4, 1); F(INK, cx + 1 + (w2 >> 1), b - 1 - Math.max(0, -sw), 4, 1);
  F(g, cx - 1, b - 9, 3, 4); // корень вместо живота
  F(m, cx - bw, 14, bw * 2 + 1, 9); F(l, cx - bw, 14, 3, 7); F(d, cx + bw - 1, 14, 2, 9); F(d, cx - bw, 21, bw * 2 + 1, 1); F(INK, cx, 15, 1, 6); F(g, cx - 2, 18, 2, 1); F(g2, cx + 1, 16, 2, 2);
  F(l, cx - bw - 2, 13, 4, 4); F(m, cx - bw - 2, 15, 4, 2); F(m, cx + bw - 1, 13, 4, 4); F(d, cx + bw - 1, 15, 4, 2);
  const ay = [Math.abs(sw) > 1 ? cs : 0, -2, -5, 3, 1][pose], tilt = [0, -.25, -.55, 1.05, .5][pose], cut = [1, 1, 1, .7, .9][pose]; F(g, cx - bw - 2, 17, 2, 5); F(g, cx + bw + 1, 17 + ay, 2, 5);
  // шлем
  const hy = 5; if (k.helm === 0) { F(m, cx - 3, hy, 7, 8); F(l, cx - 3, hy, 2, 7); F(d, cx + 3, hy + 1, 1, 7); F(INK, cx - 2, hy + 3, 6, 2); } if (k.helm === 1) { F(m, cx - 4, hy + 1, 9, 7); F(l, cx - 3, hy, 6, 2); F(d, cx + 3, hy + 2, 2, 6); F(INK, cx - 3, hy + 4, 7, 1); F(INK, cx, hy + 2, 1, 5); }
  if (k.helm === 2) { F(m, cx - 3, hy, 7, 8); F(l, cx - 1, hy - 3, 2, 4); F(l, cx - 3, hy, 2, 8); F(INK, cx - 2, hy + 3, 5, 1); F(INK, cx - 1, hy + 5, 3, 1); } if (k.helm === 3) { F(m, cx - 5, hy, 11, 9); F(l, cx - 5, hy, 3, 8); F(d, cx + 4, hy + 1, 2, 8); F(INK, cx - 3, hy + 4, 8, 2); F(g, cx - 5, hy - 1, 11, 2); F(g2, cx - 2, hy - 2, 5, 1); }
  if (k.helm === 4) { F(m, cx - 4, hy, 9, 9); F(l, cx - 4, hy, 3, 8); F(d, cx + 4, hy + 1, 1, 8); F(INK, cx - 3, hy + 3, 7, 2); F(INK, cx, hy + 3, 1, 5); F('#d9a63a', cx - 6, hy - 3, 2, 5); F('#d9a63a', cx + 5, hy - 3, 2, 5); }
  F('#e8f7b8', cx - 1, hy + 3 + (k.helm === 1 || k.helm === 3 ? 1 : 0), 1, 1); F('#e8f7b8', cx + 2, hy + 3 + (k.helm === 1 || k.helm === 3 ? 1 : 0), 1, 1);
  const r = new RNG(strSeed(k.m + k.g)); for (let i = 0; i < 9; i++) { const X = cx - 5 + r.int(0, 10), Y = 1 + r.int(0, 5) + (i % 2 && sw > 1 ? 1 : 0); F(i % 2 ? g2 : g, X, Y, r.int(1, 3), 1); F(g, X, Y + 1, 1, 2); } for (let i = 0; i < 5; i++) F(g, cx - bw - 3 + r.int(0, 2), 20 + r.int(0, 6), 1, 2);
  // оружие
  const X = cx + bw + 3, Y = 19 + ay; { const f0 = F; const T = (a, X0, Y0, w = 1, h = 1) => { if (!pose) return f0(a, X0, Y0, w, h); for (let j = 0; j < h; j++) { const q = Y - (Y0 + j); f0(a, X0 + Math.round(q * tilt), Y - Math.round(q * cut), w, 1); } }; weapon(T, k, X, Y, l, d, g, g2); }
  x.setTransform(1, 0, 0, 1, 0, 0); addOutline(c, x, INK); return c;
}
function weapon(F, k, X, Y, l, d, g, g2) {
  if (k.wep === 'sword') { F('#d5d8de', X, Y - 11, 1, 11); F(l, X + 1, Y - 10, 1, 9); F(INK, X - 1, Y, 4, 1); } if (k.wep === 'mace' || k.wep === 'club') { F('#5a4a3c', X, Y - 8, 1, 12); F(k.wep === 'mace' ? d : '#5a4a3c', X - 1, Y - 12, 4, 5); F(g2, X - 2, Y - 10, 1, 1); F(g2, X + 3, Y - 11, 1, 1); } if (k.wep === 'spear') { F('#5a4a3c', X, Y - 11, 1, 20); F(l, X - 1, Y - 13, 3, 3); F(l, X, Y - 15, 1, 2); } if (k.wep === 'staff') { F(g, X, Y - 11, 1, 20); F(g2, X - 1, Y - 14, 4, 4); F('#fff', X, Y - 13); } if (k.wep === 'great') { F('#e8e8ee', X, Y - 17, 2, 18); F(l, X + 2, Y - 15, 1, 14); F('#d9a63a', X - 2, Y, 6, 1); F(INK, X, Y + 1, 2, 4); }
}

// ---------- блоки 16x32, тайл в нижней половине ----------
const BIGD = {}, BD = {}; { // F(цвет,x,y,w,h), y от верха спрайта
  const W1 = '#8a6f55', W2 = '#6d5541', W3 = '#b39372', S1 = '#b9b9c0', S2 = '#85858f', S3 = '#55555f', M1 = '#9aa3b2', M2 = '#5f6b7d', M3 = '#3d434f';
  const box = (F, x, y, w, h, a, b) => { F(INK, x, y, w, h); F(a, x + 1, y + 1, w - 2, Math.max(1, h * .45 | 0)); F(b, x + 1, y + 1 + (h * .45 | 0), w - 2, h - 2 - (h * .45 | 0)); };
  Object.assign(BD, {
    pallet: F => { F(INK, 2, 17, 12, 14); F('#cfcab8', 3, 18, 10, 12); for (let i = 0; i < 5; i++) F('#a9a288', 3, 19 + i * 2.4 | 0, 10, 1); F(W1, 3, 18, 10, 2); }, bed: F => { F(INK, 1, 14, 14, 17); F(W1, 2, 15, 12, 3); F('#fff', 3, 18, 10, 4); F('#c9c2b2', 3, 21, 10, 1); F('#8e2530', 2, 22, 12, 8); F('#6b1b24', 2, 27, 12, 3); F('#b44a55', 2, 22, 12, 1); },
    table: F => { box(F, 0, 19, 16, 8, W3, W1); F(INK, 1, 26, 2, 5); F(INK, 13, 26, 2, 5); F('#eceae0', 4, 20, 4, 2); }, chair: F => { F(INK, 4, 16, 8, 15); F(W3, 5, 17, 6, 5); F(W1, 5, 23, 6, 3); F('#0000', 6, 27, 4, 4); }, torch: F => { F(INK, 7, 20, 3, 11); F(W1, 8, 20, 1, 10); F('#d9a63a', 6, 15, 4, 5); F('#fff3c4', 7, 16, 2, 3); F('#b5532c', 7, 13, 2, 2); },
    lamp: F => { F(INK, 7, 15, 2, 16); F(INK, 4, 9, 8, 7); F('#fffbe0', 5, 10, 6, 5); F('#fff', 6, 11, 2, 3); F(M2, 5, 30, 6, 1); }, hearth: F => { box(F, 1, 12, 14, 19, S1, S2); F(INK, 4, 20, 8, 10); F('#d9a63a', 5, 24, 6, 5); F('#fff3c4', 7, 25, 2, 4); F(S3, 2, 17, 12, 1); F(S3, 5, 13, 1, 4); F(S3, 10, 13, 1, 4); },
    chest: F => { box(F, 1, 18, 14, 13, W3, W1); F(INK, 1, 23, 14, 1); F('#d9a63a', 7, 22, 2, 4); }, ware: F => { F(INK, 0, 8, 16, 23); F(W2, 1, 9, 14, 21); for (const y of [14, 20, 26]) { F(INK, 1, y, 14, 1); } F(W3, 2, 10, 4, 4); F(S1, 8, 11, 5, 3); F('#c9c2b2', 3, 16, 5, 4); F('#b0644c', 10, 17, 4, 3); F(S2, 2, 22, 6, 4); F(W3, 9, 22, 5, 4); },
    shelf: F => { F(INK, 1, 8, 14, 23); F(W2, 2, 9, 12, 21); for (const y of [15, 22]) F(INK, 2, y, 12, 1); const bc = ['#8e2530', '#eceae0', '#5f6b7d', '#d9a63a', '#3f6b52']; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) F(bc[(i * 3 + r) % 5], 2 + i * 2, 10 + r * 7 + (i % 3 ? 0 : 1), 1, 5 - (i % 3 ? 0 : 1)); },
    statue: F => { box(F, 2, 23, 12, 8, S1, S2); F(INK, 4, 8, 8, 16); F('#e6e6e4', 5, 10, 6, 13); F(INK, 4, 6, 2, 3); F(INK, 10, 6, 2, 3); F('#e6e6e4', 5, 8, 1, 2); F('#e6e6e4', 10, 8, 1, 2); F(INK, 6, 12, 1, 1); F(INK, 9, 12, 1, 1); F('#d9a63a', 6, 16, 4, 1); F(S2, 9, 17, 2, 6); },
    crate: F => { box(F, 0, 15, 16, 16, W3, W1); for (let i = 0; i < 14; i++) { F(INK, 1 + i, 16 + i, 1, 1); F(INK, 14 - i, 16 + i, 1, 1); } F(INK, 0, 22, 16, 1); F('#d9a63a', 6, 20, 4, 4); }, campfire: F => { for (const [a, b] of [[2, 27], [5, 29], [9, 29], [12, 27], [3, 24], [11, 24]]) { F(INK, a, b, 3, 2); F(S1, a, b, 2, 1); } F(W2, 4, 26, 8, 2); F('#b5532c', 5, 19, 6, 7); F('#d9a63a', 6, 20, 4, 6); F('#fff3c4', 7, 22, 2, 4); F('#b5532c', 7, 16, 1, 3); },
    bench: F => { box(F, 0, 17, 16, 9, W3, W1); F(INK, 1, 25, 3, 6); F(INK, 12, 25, 3, 6); F(M1, 3, 15, 1, 4); F(INK, 2, 14, 3, 2); F(M1, 8, 18, 5, 1); F(INK, 8, 19, 5, 1); }, kitchen: F => { box(F, 0, 14, 16, 17, S1, S2); F(INK, 2, 15, 5, 3); F('#b5532c', 3, 16, 3, 1); F(INK, 9, 11, 5, 5); F(M1, 10, 12, 3, 3); F(INK, 4, 22, 8, 7); F('#d9a63a', 5, 24, 6, 4); F('#eee', 11, 8, 1, 2); F('#eee', 12, 6, 1, 2); },
    furnace: F => { box(F, 1, 7, 14, 24, S1, S2); F(S3, 2, 12, 12, 1); F(S3, 2, 17, 12, 1); F(S3, 6, 8, 1, 4); F(S3, 10, 13, 1, 4); F(INK, 4, 20, 8, 9); F('#b5532c', 5, 22, 6, 6); F('#f3c44e', 6, 24, 4, 4); F(INK, 5, 3, 6, 5); F(S2, 6, 3, 4, 4); }, anvil: F => { F(INK, 1, 18, 14, 5); F(M1, 2, 19, 12, 2); F(INK, 5, 22, 6, 4); F(M2, 6, 22, 4, 4); F(INK, 3, 26, 10, 5); F(M2, 4, 27, 8, 2); F(W1, 10, 14, 1, 4); F(M3, 8, 12, 5, 3); },
    loom: F => { F(INK, 1, 9, 2, 22); F(INK, 13, 9, 2, 22); F(INK, 1, 9, 14, 2); F('#eceae0', 3, 12, 10, 12); for (let i = 0; i < 5; i++) F('#a8323c', 3, 13 + i * 2, 10, 1); F(W1, 2, 24, 12, 2); for (let i = 0; i < 10; i += 2) F('#8d8d92', 3 + i, 26, 1, 4); }, alch: F => { box(F, 0, 20, 16, 11, W3, W2); F(INK, 2, 12, 5, 8); F('#b03a44', 3, 15, 3, 4); F('#bcd3de', 3, 13, 3, 2); F(INK, 9, 10, 5, 10); F('#6f8a4e', 10, 14, 3, 5); F('#bcd3de', 10, 11, 3, 3); F('#fff', 11, 8, 1, 2); },
    draft: F => { F(INK, 0, 13, 16, 12); F('#5b7ca3', 1, 14, 14, 10); for (let i = 0; i < 4; i++) { F('#8fb0d2', 1, 15 + i * 2.6 | 0, 14, 1); F('#8fb0d2', 3 + i * 3, 14, 1, 10); } F('#fff', 4, 16, 6, 1); F('#fff', 4, 16, 1, 5); F('#fff', 9, 16, 1, 5); F('#fff', 4, 21, 6, 1); F(INK, 2, 25, 2, 6); F(INK, 12, 25, 2, 6); }, desk: F => { box(F, 0, 18, 16, 8, W3, W1); F(INK, 1, 25, 5, 6); F(W2, 2, 26, 3, 4); F(INK, 12, 25, 3, 6); F('#eceae0', 3, 18, 5, 3); F(INK, 4, 19, 3, 1); F('#8e2530', 10, 14, 4, 5); F('#eceae0', 11, 15, 1, 3); },
    scope: F => { F(INK, 7, 18, 2, 7); F(INK, 3, 25, 2, 6); F(INK, 11, 25, 2, 6); F(INK, 7, 24, 2, 7); F(INK, 4, 23, 8, 2); for (let i = 0; i < 11; i++) { F(INK, 2 + i, 17 - i, 4, 4); F(i < 3 ? '#d9a63a' : M1, 3 + i, 18 - i, 2, 2); } F('#bcd3de', 13, 6, 3, 3); }, lab: F => { box(F, 0, 13, 16, 18, '#e6e6ea', M1); F(INK, 1, 6, 6, 8); F('#9ed8c0', 2, 8, 4, 5); F(INK, 9, 4, 6, 10); F('#d9d2ff', 10, 6, 4, 7); F('#fff', 11, 7, 1, 4); F('#7fa04e', 2, 24, 2, 2); F('#a8323c', 5, 24, 2, 2); F(INK, 9, 23, 5, 5); F('#9ed8c0', 10, 24, 3, 1); },
    comp: F => { box(F, 0, 21, 16, 10, M1, M2); F(INK, 1, 7, 14, 13); F('#0e1512', 2, 8, 12, 10); for (let i = 0; i < 4; i++) F(i % 2 ? '#f4f4f0' : '#9ed8c0', 3, 9 + i * 2, 4 + (i * 5) % 7, 1); F(INK, 6, 19, 4, 3); F('#f4f4f0', 3, 23, 8, 1); F('#d9a63a', 13, 23, 1, 1); },
    field: F => { F('#8b7762', 0, 16, 16, 16); for (let i = 0; i < 4; i++) { F('#6b5a49', 0, 18 + i * 4, 16, 1); F('#a08c75', 0, 17 + i * 4, 16, 1); } F(INK, 0, 16, 16, 1); F(INK, 0, 31, 16, 1); }, barn: F => { F(INK, 0, 10, 16, 21); F('#8e2530', 1, 15, 14, 15); for (let i = 0; i < 6; i++) F(INK, 2 + i, 14 - i, 12 - i * 2, 1); F('#b44a55', 3, 13, 10, 1); F(INK, 5, 20, 6, 10); F('#f4f4f0', 5, 20, 6, 1); for (let i = 0; i < 6; i++) { F('#f4f4f0', 5 + i, 22 + i, 1, 1); F('#f4f4f0', 10 - i, 22 + i, 1, 1); } },
    well: F => { F(INK, 1, 20, 14, 11); F(S1, 2, 21, 12, 3); F('#5d7d92', 4, 21, 8, 2); F(S2, 2, 25, 12, 5); F(S3, 5, 25, 1, 5); F(S3, 10, 25, 1, 5); F(INK, 2, 9, 1, 12); F(INK, 13, 9, 1, 12); F(INK, 0, 7, 16, 3); F(W1, 1, 8, 14, 1); F(W3, 7, 10, 2, 8); }, lumber: F => { for (const [a, b] of [[0, 25], [5, 25], [10, 25], [3, 20], [8, 20], [5, 15]]) { F(INK, a, b, 6, 6); F('#b39372', a + 1, b + 1, 4, 4); F(W1, a + 2, b + 2, 2, 2); } F(M1, 12, 12, 3, 4); F(INK, 11, 12, 1, 8); },
    quarry: F => { F(INK, 1, 12, 14, 19); F('#050508', 3, 16, 10, 14); F(W1, 1, 13, 2, 17); F(W1, 13, 13, 2, 17); F(W3, 1, 12, 14, 3); F(S2, 5, 26, 6, 4); F('#c27b4c', 6, 26, 2, 1); F('#eee', 7, 18, 2, 1); }, hunter: F => { F(INK, 2, 12, 12, 19); for (let i = 0; i < 9; i++) F(i % 2 ? '#8c6a4f' : '#a5815f', 8 - i * .6 - 1, 13 + i * 2, 2 + i * 1.2, 2); F(INK, 6, 24, 4, 7); F('#d9d4c4', 3, 9, 1, 4); F('#d9d4c4', 12, 9, 1, 4); },
    fisher: F => { F(INK, 0, 23, 16, 8); F(W3, 1, 24, 14, 2); F(W1, 1, 27, 14, 3); F(INK, 11, 5, 1, 18); F('#8d8d92', 4, 5, 7, 1); F('#8d8d92', 4, 5, 1, 12); F('#8fa5b3', 2, 17, 5, 3); }, cellar: F => { box(F, 1, 17, 14, 14, S1, S2); F(INK, 3, 20, 10, 9); F(W1, 4, 21, 4, 7); F(W1, 9, 21, 3, 7); F('#bcd3de', 2, 18, 12, 1); },
    stall: F => { F(INK, 0, 7, 16, 8); for (let i = 0; i < 5; i++) F(i % 2 ? '#f4f4f0' : '#8e2530', 1 + i * 3, 8, 3, 6); F(INK, 1, 14, 1, 17); F(INK, 14, 14, 1, 17); box(F, 0, 22, 16, 9, W3, W1); F('#d1ab4e', 3, 20, 3, 3); F('#a8323c', 7, 20, 3, 3); F('#8fa5b3', 11, 20, 3, 3); }, stable: F => { F(INK, 0, 9, 16, 22); F(W1, 1, 14, 14, 16); F(INK, 0, 9, 16, 4); F(W3, 1, 10, 14, 2); F(INK, 3, 17, 10, 13); F('#6b4a35', 5, 18, 6, 6); F(INK, 9, 19, 1, 1); F(W3, 3, 24, 10, 1); F('#d1ab4e', 4, 27, 8, 3); },
    mailbox: F => { F(INK, 7, 20, 3, 11); F(INK, 2, 12, 12, 9); F('#8e2530', 3, 13, 10, 7); F('#b44a55', 3, 13, 10, 2); F('#f4f4f0', 5, 16, 6, 1); F('#d9a63a', 14, 10, 1, 5); F('#d9a63a', 14, 10, 2, 2); }, tower: F => { F(INK, 2, 14, 2, 17); F(INK, 12, 14, 2, 17); for (let i = 0; i < 8; i++) { F(W1, 4 + i, 18 + i, 1, 1); F(W1, 11 - i, 18 + i, 1, 1); } F(INK, 0, 4, 16, 11); F(W3, 1, 9, 14, 5); F('#050508', 3, 5, 10, 4); F(INK, 0, 2, 16, 3); F(W1, 1, 3, 14, 1); F('#d9a63a', 7, 6, 2, 2); },
    hall: F => { F(INK, 0, 9, 16, 22); F('#b0644c', 1, 12, 14, 18); F('#8a4a38', 1, 17, 14, 1); F('#8a4a38', 1, 23, 14, 1); F(INK, 3, 5, 10, 5); F('#e6e6e4', 4, 6, 8, 3); F(INK, 6, 1, 4, 5); F('#d9a63a', 7, 2, 2, 2); F(INK, 6, 22, 4, 8); F('#bcd3de', 2, 13, 3, 3); F('#bcd3de', 11, 13, 3, 3); F('#f4f4f0', 7, 6, 2, 2); }, windmill: F => { F(INK, 5, 10, 6, 21); F('#e6e6e4', 6, 11, 4, 19); F(S1, 9, 11, 1, 19); F(INK, 7, 24, 2, 6); },
    steam: F => { box(F, 0, 16, 16, 15, M1, M2); F(INK, 2, 5, 4, 12); F(M3, 3, 6, 2, 10); F('#b5532c', 9, 23, 5, 5); F('#f3c44e', 10, 25, 3, 3); F('#d9a63a', 9, 18, 3, 3); F(INK, 10, 19, 1, 1); F('#eee', 2, 1, 3, 3); F(INK, 8, 13, 7, 4); F(M1, 9, 14, 5, 2); }, solar: F => { F(INK, 7, 22, 2, 9); F(INK, 0, 12, 16, 12); F('#33507a', 1, 13, 14, 10); for (let i = 1; i < 4; i++) F('#8fb0d2', i * 4 - 1, 13, 1, 10); F('#8fb0d2', 1, 17, 14, 1); F('#fff', 2, 14, 2, 1); },
    drill: F => { box(F, 0, 9, 16, 10, '#d9a63a', '#a87a20'); F(INK, 5, 18, 6, 13); F(M1, 6, 19, 4, 3); F(M2, 6, 23, 4, 2); F(M1, 6, 26, 3, 2); F(M2, 7, 29, 2, 2); F(INK, 1, 18, 2, 13); F(INK, 13, 18, 2, 13); F(INK, 3, 12, 4, 3); F('#9ed8c0', 4, 13, 2, 1); }, afarm: F => { F(INK, 0, 24, 16, 7); F(M2, 1, 25, 14, 3); F(INK, 7, 6, 2, 19); F(INK, 1, 8, 14, 3); F('#d9a63a', 2, 9, 12, 1); for (let i = 0; i < 4; i++) F('#8fb0d2', 2 + i * 4, 12 + i % 2 * 2, 1, 4); F('#7fa04e', 3, 22, 3, 3); F('#7fa04e', 11, 22, 3, 3); },
    esmelt: F => { box(F, 0, 9, 16, 22, M1, M2); F(INK, 3, 17, 10, 9); F('#f3c44e', 4, 19, 8, 6); F('#fff3c4', 6, 20, 4, 4); F('#a8323c', 2, 12, 2, 2); F('#7fa04e', 5, 12, 2, 2); F('#d9a63a', 9, 5, 3, 5); F(INK, 10, 4, 1, 6); }, akitchen: F => { box(F, 0, 12, 16, 19, '#e6e6ea', M1); F(INK, 2, 14, 5, 3); F(INK, 9, 14, 5, 3); F('#b5532c', 3, 15, 3, 1); F('#b5532c', 10, 15, 3, 1); F(INK, 3, 20, 10, 8); F('#c08d4d', 5, 23, 6, 3); F(M2, 7, 5, 2, 8); F(M2, 7, 5, 6, 2); F(M2, 11, 6, 2, 5); },
    afab: F => { F(INK, 0, 21, 16, 10); F(M3, 1, 22, 14, 3); for (let i = 0; i < 4; i++) F(M1, 1 + i * 4, 23, 2, 1); F('#d9a63a', 2, 18, 4, 3); F(INK, 9, 6, 2, 13); F(M1, 5, 6, 8, 2); F(M2, 5, 8, 2, 6); F('#a8323c', 5, 14, 2, 2); F(M2, 1, 26, 14, 4); }, turret: F => { box(F, 3, 22, 10, 9, M1, M2); F(INK, 4, 14, 8, 9); F(M1, 5, 15, 6, 4); F(M2, 5, 19, 6, 3); F(INK, 11, 16, 5, 3); F('#a8323c', 6, 16, 2, 2); }, drone: F => { box(F, 0, 24, 16, 7, M1, M2); F('#d9a63a', 6, 26, 4, 1); F(INK, 3, 12, 10, 4); F('#e6e6ea', 4, 13, 8, 2); F(INK, 0, 9, 6, 1); F(INK, 10, 9, 6, 1); F(INK, 2, 10, 1, 3); F(INK, 13, 10, 1, 3); F('#a8323c', 7, 13, 2, 1); },
    market: F => { F(INK, 0, 6, 16, 9); for (let i = 0; i < 5; i++) F(i % 2 ? '#f4f4f0' : '#5f6b7d', 1 + i * 3, 7, 3, 7); F(INK, 1, 14, 1, 17); F(INK, 14, 14, 1, 17); box(F, 0, 22, 16, 9, W3, W1); F('#d9a63a', 2, 20, 3, 3); F('#b0644c', 6, 19, 4, 4); F('#7fa04e', 11, 20, 3, 3); }, board: F => { F(INK, 2, 10, 2, 21); F(INK, 12, 10, 2, 21); F(INK, 0, 11, 16, 13); F(W1, 1, 12, 14, 11); F('#eceae0', 2, 13, 5, 6); F('#eceae0', 9, 14, 5, 5); F(INK, 3, 15, 3, 1); F(INK, 3, 17, 3, 1); F(INK, 10, 16, 3, 1); F('#a8323c', 4, 13, 1, 1); },
    vchest: F => { box(F, 1, 18, 14, 13, '#c9b18f', W1); F(INK, 1, 23, 14, 1); F('#a8323c', 7, 22, 2, 4); }, grave: F => { F(INK, 3, 16, 10, 15); F('#8e2530', 4, 20, 8, 10); F(INK, 6, 17, 4, 4); F('#b44a55', 5, 21, 3, 6); F('#d9a63a', 7, 25, 2, 2); }, vmill: F => { F(INK, 3, 8, 10, 23); F('#e6e6e4', 4, 10, 8, 20); F(S1, 9, 10, 3, 20); F(INK, 6, 24, 4, 7); F(W1, 3, 7, 10, 3); },
    vtower: F => { F(INK, 2, 4, 12, 27); F(S1, 3, 6, 10, 24); for (let y = 9; y < 30; y += 4) { F(S2, 3, y, 10, 1); F(S2, 5 + y % 3 * 2, y + 1, 1, 3); } F(INK, 1, 2, 3, 4); F(INK, 6, 2, 4, 4); F(INK, 12, 2, 3, 4); F(INK, 6, 24, 4, 7); F('#d9a63a', 7, 13, 2, 3); }, vlamp: F => { F(INK, 7, 14, 2, 17); F(INK, 5, 8, 6, 7); F('#fff3c4', 6, 9, 4, 5); F(INK, 6, 7, 4, 1); },
  });
  BD.vwell = BD.well; BD.vfire = BD.campfire;
}
function bigHome(kind, seed) {
  const r = new RNG(seed); if (kind === 'tipi') { const [c, x] = mkCanvas(38, 46), F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X | 0, Y | 0, w, h); }; for (let y = 5; y < 43; y++) { const w = (y - 2) * .42; F('#aab0bd', 19 - w, y, w * 2, 1); F('#c6cbd5', 19 - w, y, w * .7, 1); if (y > 14 && y < 24) for (let i = -w; i < w; i++) if (Math.abs(Math.abs(i) * .7 - (24 - y)) < 2.4) F('#666c7c', 19 + i, y); } for (let y = 26; y < 43; y++) { const w = (y - 24) * .22; F(INK, 19 - w, y, w * 2 + 1, 1); } F(INK, 15, 0, 1, 3); F(INK, 17, 2, 1, 4); F(INK, 22, 0, 1, 3); F(INK, 20, 2, 1, 4); F(INK, 18, 4, 2, 2); for (let i = 0; i < 6; i++) F(INK, 2 + i * 6.4, 42 + i % 2, 3, 1); return c; }
  if (kind === 'tent') { const [c, x] = mkCanvas(44, 34), F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X | 0, Y | 0, w, h); }, col = r.pick(['#8e2530', '#b5852c', '#5f6b7d']); for (let y = 2; y < 14; y++) { const w = 3 + (y - 2) * 1.6; F('#efe6d0', 22 - w, y, w * 2, 1); for (let i = -w; i < w; i++) if (((i + 60) / 5 | 0) % 2) F(col, 22 + i, y); } F(INK, 2, 14, 40, 1); for (let i = 0; i < 8; i++) F(i % 2 ? '#efe6d0' : col, 2 + i * 5, 15, 5, 3); F('#e2d6b8', 4, 18, 36, 15); F('#c9ba95', 28, 18, 12, 15); F(INK, 18, 20, 9, 13); F('#3a2c24', 19, 21, 3, 12); F(INK, 22, 0, 1, 3); F(col, 23, 0, 4, 2); addOutline(c, x, INK); return c; }
  const [c, x] = mkCanvas(42, 44), F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X | 0, Y | 0, w, h); }; for (let y = 3; y < 20; y++) { const w = 3 + (y - 3) * 1.02; F('#6d6a52', 21 - w, y, w * 2, 1); for (let i = -w; i < w; i++) if (r.next() < .32) F(r.next() < .5 ? '#a19c7a' : '#3e3c2e', 21 + i, y); } F('#8a6f55', 6, 20, 30, 14); for (let i = 0; i < 10; i++) F('#5a4636', 6 + i * 3, 20, 1, 14); F(INK, 17, 23, 8, 11); F('#f3dc94', 9, 24, 5, 4); F('#f3dc94', 28, 24, 5, 4); F(INK, 3, 34, 36, 2); for (const i of [5, 14, 26, 35]) F(INK, i, 36, 2, 8); F('#8a6f55', 18, 36, 6, 1); F('#8a6f55', 18, 39, 6, 1); F('#8a6f55', 18, 42, 6, 1); addOutline(c, x, INK); return c;
}
// стены: верх + дизеринг фасада (референс редактора построек)
function wallSprite(id) {
  const [c, x] = mkCanvas(16, 24), F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X, Y, w, h); }, top = { wwall: '#241f1e', swall: INK, bwall: '#2a1d1c', mwall: '#171a22', window: '#241f1e', fence: null }[id] || '#241f1e';
  if (id === 'fence') { for (let i = 0; i < 4; i++) { F(INK, i * 4, 8 + i % 2, 3, 15); F('#a98a68', i * 4 + 1, 9 + i % 2, 1, 13); } F(INK, 0, 13, 16, 1); F(INK, 0, 18, 16, 1); return c; }
  F(top, 0, 0, 16, 16); const sp = { wwall: '#3d342f', swall: '#34333d', bwall: '#46302c', mwall: '#39404f', window: '#3d342f' }[id]; for (let i = 0; i < 9; i++) F(sp, hash2(i, 1, 3) * 16 | 0, hash2(i, 2, 3) * 15 | 0, 2, 1);
  for (let y = 16; y < 24; y++) for (let i = 0; i < 16; i++) {
    let a = PAPER; if (id === 'swall') a = (i + y) % 2 ? '#3a3942' : '#c9c9ce'; if (id === 'wwall') a = i % 4 === 0 ? INK : (y + (i >> 2)) % 5 === 0 ? '#5a4636' : '#a98a68'; if (id === 'bwall') a = y % 3 === 0 ? '#e0cfc4' : (i + (y / 3 | 0) * 3) % 6 === 0 ? '#e0cfc4' : '#a35842'; if (id === 'mwall') a = y === 16 ? '#c4cad6' : (i % 8 === 2 && y % 4 === 2) ? '#e8ecf4' : '#6d7889'; if (id === 'window') a = i < 2 || i > 13 || y > 22 ? '#6d5541' : i === 8 ? INK : (i + y) % 5 === 0 ? '#fff' : '#bcd3de'; F(a, i, y);
  }
  F(INK, 0, 23, 16, 1); return c;
}
function doorSprite(id, open) { if (id === 'pgate') return gateSprite(open); const [c, x] = mkCanvas(16, 24), F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X, Y, w, h); }, a = id === 'idoor' ? '#8d95a1' : '#a98a68'; F('#241f1e', 0, 0, 16, 10); if (open) { F(INK, 0, 10, 16, 14); F('#3a332e', 3, 10, 10, 14); F(a, 1, 10, 2, 13); return c; } F(INK, 0, 10, 16, 14); F(a, 2, 10, 12, 13); F(shade(a, -.3), 2, 13, 12, 1); F(shade(a, -.3), 2, 19, 12, 1); F(shade(a, -.3), 7, 10, 1, 13); F('#d9a63a', 11, 16, 2, 2); return c; }
function floorSprite(id, v) { const [c, x] = mkCanvas(16, 16), F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X, Y, w, h); }, r = new RNG(v * 77 + 3); if (id === 'wfloor') { F('#d9cbb4', 0, 0, 16, 16); for (let i = 0; i < 4; i++) { F('#b8a688', 0, i * 4 + 3, 16, 1); F('#b8a688', r.int(2, 13), i * 4, 1, 3); } } if (id === 'sfloor' || id === 'path') { if (id === 'sfloor') F('#cfcfd3', 0, 0, 16, 16); for (let i = 0; i < (id === 'path' ? 6 : 4); i++) { if (id === 'path') { const X = r.int(0, 11), Y = r.int(0, 12); F('#a9a9b0', X, Y, 5, 3); F('#d5d5d9', X, Y, 4, 2); } else { F('#a9a9b0', 0, i * 4 + 3, 16, 1); F('#a9a9b0', (i % 2 ? 4 : 10), i * 4, 1, 4); } } } if (id === 'tile') { for (let y = 0; y < 16; y++) for (let i = 0; i < 16; i++) F(((i >> 2) + (y >> 2)) % 2 ? '#e8e2da' : '#c9b3a6', i, y); } if (id === 'carpet') { F('#8e2530', 0, 0, 16, 16); F('#6b1b24', 0, 15, 16, 1); for (let i = 0; i < 16; i += 4) { F('#d9a63a', i + 1, 7, 2, 2); F('#b44a55', i, 2, 1, 1); F('#b44a55', i + 2, 13, 1, 1); } } return c; }
const CROPC = { wheat: ['#8fa07a', '#d1ab4e'], veg: ['#6f8a4e', '#b98aa8'], h_plains: ['#6f8a4e', '#94a08a'] };
function cropSprite(crop, st) { const [c, x] = mkCanvas(16, 20), F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X, Y, w, h); }, k = CROPC[crop] || CROPC.h_plains; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const X = 2 + i * 4, Y = 8 + j * 5, h = 1 + st * 2; F(shade('#4c5546', 0), X, Y - h, 1, h); if (st > 1) F(k[0], X - 1, Y - h, 3, 1 + (st > 2 ? 1 : 0)); if (st > 2) F(k[1], X - (crop === 'wheat' ? 0 : 1), Y - h - 1, crop === 'wheat' ? 1 : 2, 3); } return c; }

// ---------- значки предметов ----------
const IC = {
  log: '....cccccd/..ccdcccdd/.cccccdcdd/llcccccdd./lwlcdcdd../lllccdd.../.lcdd...../', stick: '........cc/.......cd./...c..cd../....ccd.../....cd.cc./...cd...../..cd....../.cd......./cd......../', fiber: '.c..c..c../.c.c..c.../..cc.cc.c./..ccccc.c./...cccdc../...cccd.../..kkkkkk../...cdcd.../..cc.dcd../.c..c..dd./',
  stone: '...lll..../..llccc.../.llcccccd./.lcccccdd./lcccccccdd/lccccdcddd/.ccccddddd/..ddddddd./', lump: '...lc...../..lccd..../..cccd.lc./.lcdd.lccd/lcccd.cccd/lccccdcddd/cccccddcdd/.ccdddddd./', ore: '...ggg..../..ggwgg.../.gccggggs./.gclgggss./gggggcccss/ggcggclgss/.gccggssss/..ssssss../', crystal: '.....l..../..l.lcd.../.lcdlcd.l./.lcdlcdlcd/.lcdlcdlcd/.lcclccdcd/..cclccdd./..sssssss./',
  sack: '...k..k.../....kk..../..lccccd../.lccccccd./.lccccccd./lcccccccdd/lcccccccdd/lccccccddd/.dddddddd./', drop: '....l...../....lc..../...lcc..../...lccd.../..lcccd.../..lccccd../.lccwccd../.lccccccd./..cccccd../...dddd.../', hide: 'c.cc..cc.c/cccccccccc/.cclccccd./..clcccd../..cccccd../..clcccd../.cccccccd./cccccccccc/cc..cc..cc/', plank: '......cccc/....ccccdc/..ccccdccd/ccccdccdd./lccccdcdcc/lcdcddccdc/.dd.ccdccd/...ccdcdd./...lcddd../....d...../',
  brick: '..llllllll/.llllllllc/cccccccccd/cdcccdccdd/cccccccccd/ccccdccccd/cccccccccd/ddddddddd./', pane: '.llllllll./.lwccccccd/.lcwcccccd/.lccwccwcd/.lcccccwcd/.lccccccwd/.lcwcccccd/.lccwccccd/.dddddddd./', ingot: '..llllll../.lwllllcc./.llllllccc/llllllccdd/ccccccccdd/ccccccccdd/cccccccdd./dddddddd../', cloth: '.lllllll../lccccccld./lccccccldd/lcclccccld/lccccclcld/lcclccccld/lccccccccd/.dddddddd./',
  rope: '..cccccc../.cd.dd.dc./cd.cccc.dc/c.cd..dc.c/c.c....c.d/c.cd..cd.c/cd.cccc.dc/.cc.dd.cd./..cdcdcdc./.........c/', paper: '.wwwwwww../.wccccccw./.wckkkkcw./.wccccccw./.wckkkccw./.wccccccw./.wckkkkcw./.wccccccw./.wwwwwwwww/', bottle: '....kk..../....ww..../...cwwc.../..cwwwwc../..lccccc../..lccccd../..lccccd../..lccccd../...dddd.../', gear: '....cc..../.cc.cc.cc./.cllcclcd./..lcddcd../ccccddcccc/ccddccddcd/..cdccdd../.cccddccd./.cc.cc.dd./....cc..../',
  coil: '.cccccccc./clclclclcd/cdcdcdcdcd/clclclclcd/cdcdcdcdcd/clclclclcd/cdcdcdcdcd/.dddddddd./.c......c./', battery: '...kkkk.../.llllllll./.lccccccd./.lcwccccd./.lwwwcccd./.lcwccccd./.lccckkcd./.lccccccd./.dddddddd./', chip: '.s.s.s.s../cccccccccs/clccccccc./ccckkkcccs/ccckkkccc./ccckwkcccs/cccccccdc./ccccccccds/.s.s.s.s../', lens: '...ssss.../..sllccs../.slwwccds./.slwccccs./.slcccccs./.scccccds./..sccdds../...ssss.../...ss...../..ss....../',
  pot: '..kkkkkk../...cccc.../..lccccd../.lccccccd./.wwkwwkww./.lkccckcd./.lccccccd./..cccccd../...dddd.../', ring: '....ll..../...lwwl.../...lwwl.../....ll..../..cccccc../.cc....cd./.c......d./.cc....cd./..ccccdd../', hammer: '..sssss.../.sgggggs../.sgggggs../..sscss.../....c...../....cd..../....cd..../....cd..../....cd..../....dd..../', coat: '..cc..cc../.cccccccc./cccclccccc/cc.cccc.cd/cc.ccck.cd/cd.cccc.dd/...ccck.../..cccccd../..cccccd../..dddddd../',
  berry: '...sg...../..s.gg..../.cc...cc../cllc.cllc./clcc.clcd./.ccd..cd../...ccc..../..clccd.../..ccccd.../...cdd..../', mushroom: '...cccc.../.cclcccc../cclcccwccd/ccccwccccd/dddddddddd/...llll.../...lwll.../...lwll.../...llll.../', meat: '....cccc../..cclcccc./.cclccccccd/.clccwwcccd/.cccwwwccd/.cccccccdd/..cccccdd./.wwcccdd../www...d.../.ww......./', fish: '........c./...cccc.cc/..clllcccc/.cwkcccccd/cccccccccd/.ccccddc.d/...dddd..d/..........',
  wheat: '...c..c.../..clccl.../..cc.cc.c./...c.c.cl./..clc..cc./..cc.cc.../...sscs.../...ssss.../...sss..../..ss.ss.../', veg: '..gs.gg.../...gsg..../...cccc.../..lcwccc../..lwcccd../..ccccwd../..wwwwww../...wwww.../....ww..../....w...../', fruit: '....gg..../..k.cc.k../..ccccccc./.ccwcccccd/.cwccckccd/.ccckccccd/.ccccccccd/..ccckcdd./...cddd.../', honey: '..ssssss../..wwwwww../.scccccccs/.sclcccccs/.slccccccs/.sclcccccs/.scccccccs/..sccccss./...ssss.../',
  bread: '..cccccc../.clclclccc/clccccccccd/cllcclcclcd/ccccccccccd/cdcccccccdd/.ddddddddd./', bowl: '..w..w..../...w..w.../..w..w..../.ssssssss./sclcclccds/scclcccdcs/kggggggggk/.kgwggggk./..kggggk../...kkkk.../', pie: '...lccl.../.llcclccl./lcclccclcc/llllllllll/ggcggcggcg/.kbbbbbbk./.kbbbbbbk./..kkkkkk../', cup: '...w.w..../..w.w...../.gggggg.../.gccccggg./.gwwwwg.g./.gwwwwg.g./.gwwwwggg./.gwwwwg.../..gggg..../ssssssss../', mug: '..wwwww.../.wwwwwww../.ccccccss./.clccccds./.clccccd.s/.clccccd.s/.clccccds./.clccccss./.dddddd.../',
  flask: '....kk..../...bbbb.../....cc..../..lccccd../.lccccccd./.lcwccccd./.lcwccccd./.lccccccd./..cccccd../...dddd.../', herb: '..c....c../.ccc..ccc./..ccc..c../...s.cs.../.c.s.s..../cccs.s.cc./.c..ss.ccc/....s...c./....s...../...sss..../', potion: '...bbbb.../....ww..../....ww..../...wccw.../..wcccccw./.wclcccccw/.wclcccccw/.wccccccdw/..wccccdw./...wwww.../', bomb: '......oy../.....k.o../...ckk..../..cccccc../.cclccccc./.clcccccd./.ccccccdd./.ccccccdd./..cccddd../...dddd.../',
  knife: '.......ll./......lcc./.....lccd./....lccd../...lccd.../..kccd..../..bkd...../.bbk....../bb......../', axe: '..lll.bb../.lcccbb.../lccccbb.../lcccbbd.../.lcbbdd.../..bb.d..../.bb......./.bb......./bb......../', pick: '..cccccc../.lc...bcc./ll...bb.cc/....bb...c/...bb....d/..bb...../.bb......./bb......../', rod: '........bb/......bb.w/.....b...w/....b....w/...b.....w/..b.....cc/.bb......c/.b......../b........./', spear: '........lc/......llcc/......lccd/.....bkcd./....bk..../...b....../..b......./.b......../b........./',
  sword: '........lc/.......lcd/......lcd./.....lcd../....lcd.../.kklcd..../..kkd...../..bkk...../.bb.k...../bb......../', bow: '.ccccc..../.w...ccc../.w.....cc./.w......cc/.w.......c/.w.......c/.w......cc/.w.....cc./.w...ccc../.ccccc..../', arrow: '.......lcc/........cc/.......b.c/......b.../.....b..../....b...../...b....../.wb......./wwb......./.ww......./', armor: '.cc....cc./cccc..cccc/clcccccccd/.clccccc d/.clcckccd./..lcckcd../..cccccd../.sssssss.s/..clcccd../..dddddd../', hat: '............/...cccc.../..clcccc../.clcccccd./.cccccccd./wwwwwwwwww/wlwwlwwlww/.wwwwwwww./',
  helm: '...cccc.../..clcccc../.clccccccd/.clccccccd/.kkkkkkkkd/.cckcckccd/.clcckcccd/.clcckcccd/..ccckcdd./', bag: '...bbbb.../..b....b../.cccccccc./clccccccccd/clcckkcccd/ccccyycccd/cccccccccd/cdccccccdd/.dddddddd./', amulet: '.y......y./.y......y./..y....y../...y..y.../....yy..../...yccy.../..yclccy../..yccccy../...yccy.../....yy..../', seed: '..c...c.../.cl..cl.../.cc..cc.c./..d...d.cl/.c...c..cc/.cl..cl..d/.cc..cc.../..d...d.../', plate: '..ccccc.../.clccccc../clcccccsc./cccsccccc./.ccccckccd/..cccccccd/...ccscd../....cdd.../.....d..../', core: '...ssss.../..scccss../.sclwccds./scclwwccds/sccwwkkcds/scccwkccds/.sccccdds./..scddss../..s.ss.s../.s..s...s./',
  seal: '..cccccc../.clcccccc./.ccyyyyccd/cccyccyccd/cccycyyccd/.ccyyccyccd/.cccccccd./..cccddd../...b..b.../..bb..bb../', scroll: 'cccccccc../clwclcwccd/ccwwwwwccd/ccwcccwccd/ccwcccwccd/ccwwwwwccd/clcccccccd/.dddddddddd/', device: '...y..y.../....yy..../..kyyyyk../.kcwwwwck./.kwkkkkwk./.kwkyykwk./.kwkkkkwk./.kcwwwwck./..kkkkkk../.kk....kk./', coin: '...yyyy.../..yoooyy../.yoyyyyoy./.yoyooyoy./.yoyooyoy./.yoyyyyoy./..yoooyy../...yyyy.../',
};
const _ic = new Map();
function itemIcon(id) { if (_ic.has(id)) return _ic.get(id); const it = id === 'gold$' ? { ic: 'coin', col: '#d9a63a' } : ITEMS[id], p = { c: it.col, d: shade(it.col, -.35), l: shade(it.col, .35), w: '#f4f4f0', g: '#a9a9b0', s: '#6b6b74', k: INK, b: '#6d5541', y: '#d9a63a', o: '#f0cf6a' }; const c = art(IC[it.ic] || IC.lump, p, true), [q, x] = mkCanvas(14, 14); x.drawImage(c, 7 - c.width / 2 | 0, 7 - c.height / 2 | 0); _ic.set(id, q); return q; }
const UIC = { heart: '.kk.kk./kkkkkkk/kkkkkkk/.kkkkk./..kkk../...k...', broken: '.kk..kk/kkk.kkk/kkkk.kk/.kk.kk./..kk.../...k...', cloud: '...kk../.kkkkk./kkkkkkk/kkkkkkk/.k.k.k./k.k.k..', coin: '.kkkkk./kk...kk/k..k..k/k..k..k/kk...kk/.kkkkk.', drop: '...k.../..kkk../..kkk../.kkkkk./.kkkkk./..kkk..', crown: 'k..k..k/kk.k.kk/kkkkkkk/kkkkkkk/......./kkkkkkk', eye: '..kkk../.k...k./k..k..k/k.kkk.k/.k...k./..kkk..', note: '...kkkk/...k..k/...k..k/.kkk.kk/kkkkkkk/.kk.kk.', spiral: '.kkkkk./k.....k/k.kkk.k/k.k.k.k/k.kk..k/k....k.', shield: 'kkkkkkk/k..k..k/kkkkkkk/k..k..k/.k.k.k./..kkk..', book: 'kkk.kkk/k..k..k/k..k..k/k..k..k/kkk.kkk/...k...', skull: '.kkkkk./kkkkkkk/k.kkk.k/kkk.kkk/.kkkkk./.k.k.k.', sleep: 'kkkk.../..k..../.k..kkk/kkkk.k./....k../....kkk', alarm: '..kkk../..kkk../...k.../...k.../......./...k...', star: '...k.../...k.../kkkkkkk/..kkk../.kk.kk./.k...k.', flag: 'kkkkk../kkkkkk./kkkkk../k....../k....../k......', home: '...k.../..kkk../.kkkkk./kkkkkkk/.kk.kk./.kk.kk.', food: '.k..kk./kkk.kk./kkk.kk./.k..kk./.k..k../.k..k..', bolt: '...kk../..kk.../.kkkk../...kk../..kk.../.kk....', mail: 'kkkkkkk/kk...kk/k.k.k.k/k..k..k/k.....k/kkkkkkk', x: 'k.....k/.k...k./..k.k../..k.k../.k...k./k.....k', key: '.kkk.../k...k../k...kkk/.kkk..k/......k/.......' };
const _ui = new Map();
function uiIcon(n, col = PAPER) { const k = n + col; if (!_ui.has(k)) _ui.set(k, art(UIC[n] || UIC.star, { k: col })); return _ui.get(k); }
function iconEl(id, s = 28) { const c = itemIcon(id), d = mkCanvas(c.width, c.height)[0]; d.getContext('2d').drawImage(c, 0, 0); d.className = 'ic'; d.style.width = d.style.height = s + 'px'; return d; }
function uiEl(n, col, s = 14) { const c = uiIcon(n, col), d = mkCanvas(c.width, c.height)[0]; d.getContext('2d').drawImage(c, 0, 0); d.className = 'ic'; d.style.width = s + 'px'; d.style.height = s * c.height / c.width + 'px'; return d; }

// ---------- сборка атласа ----------
function buildSprites() {
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  SPR.o = {
    pine: many(9, i => conifer(i * 31 + 7, 21 + i * 2.5 | 0, 13 + i * 1.3 | 0)), snowpine: many(8, i => conifer(i * 17 + 3, 19 + i * 2.9 | 0, 12 + i * 1.3 | 0, 1)), oak: many(4, i => leafy(i + 11, 8 + i)), dead: many(4, i => deadTree(i + 3)), willow: many(4, i => willow(i + 5)), cactus: many(4, i => cactus(i + 2)),
    rock: many(5, i => rockSpr(i + 20, null, i % 2)), cavewall: many(3, i => rockSpr(i + 60, null, 1)), crystal: many(3, i => { const c = art('.....l..../....lc....l/..l.lcd..lc/.lc.lcd.lcd/.lcdlcd.lcd/.lcdlcdlccd/lccdlcclccd/lcccdccccdd/.ssssssssss/', { l: '#ffffff', c: '#d9d2ff', d: '#8d85b8', s: '#3d3c46' }, true); return c; }),
    root: [rootNode(0), rootNode(1)], cavein: [caveSpr('cavein')], caveout: [caveSpr('caveout')], gate: [gateSpr(false)], gateopen: [gateSpr(true)], exit: [gateSpr(true)],
  };
  for (const k of ['berrybush', 'bush', 'pebble', 'grass', 'reeds', 'wwheat', 'shroom', 'claypit', 'dune', 'stump', 'hive', 'fallen', 'cache']) SPR.o[k] = many(3, i => smallObj(k, i * 13 + 5));
  SPR.o.diapage = [diaSpr()]; for (const k in TRK_K) SPR.o['tr_' + k] = many(2, i => trackSpr(k, i * 7 + 3));
  for (const k of ['v_copper', 'v_iron', 'v_coal', 'v_gold', 'v_quartz', 'v_salt']) SPR.o[k] = many(3, i => rockSpr(i + 40, OBJ[O[k]].vein, 1));
  for (const k in OBART) SPR.o[k] = many(3, i => { const [c, x] = mkCanvas(16, 16); OBART[k]((a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X, Y, w, h); }, i); return c; });
  SPR.herb = BIOMES.map(b => ITEMS[b.herb] && b.herb !== 'mushroom' ? smallObj('herb', strSeed(b.id), ITEMS[b.herb].col) : smallObj('shroom', 4));
  SPR.b = {}; SPR.bh = {};
  for (const b of BLK) if (b) {
    if (b.id === 'filler') continue; if (b.big) { SPR.b[b.id] = many(3, i => (BIGD[b.id] || bigHome)(b.id, i + 1)); continue; }
    if (b.floor) { SPR.b[b.id] = many(3, i => floorSprite(b.id, i)); continue; } if (b.door) { SPR.b[b.id] = [doorSprite(b.id, 0), doorSprite(b.id, 1)]; continue; } if (b.wall != null) { SPR.b[b.id] = [wallSprite(b.id)]; continue; }
    const [c, x] = mkCanvas(16, 32), F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X | 0, Y | 0, w, h); }; if (BD[b.id]) BD[b.id](F); else F('#f0f', 2, 18, 12, 12); SPR.b[b.id] = [c];
  }
  SPR.crop = {}; for (const k in CROPC) SPR.crop[k] = many(4, i => cropSprite(k, i));
  SPR.m = {}; SPR.mi = {}; for (const k in QUAD) { SPR.m[k] = many(8, i => quadSprite(QUAD[k], i)); SPR.mi[k] = many(8, i => quadSprite(QUAD[k], 0, i)); } for (const k in CRIT) if (k !== 'bat2') SPR.m[k] = [art(CRIT[k][0], CRIT[k][1], true)]; SPR.m.bat = [SPR.m.bat[0], art(CRIT.bat2[0], CRIT.bat2[1], true)]; herdSprites();
  for (const k in KNI) SPR.m[k] = many(12, i => knightSprite(KNI[k], i % 8, i > 7 ? i - 7 : 0));
  SPR.m.bandit = many(8, i => cloakSprite({ col: '#4a3a3c', hood: 0, pat: 1, face: 5, eye: '#e2606a', helm: null }, 'side', i + 8, 1));
  for (const k in MOBS) if (!SPR.m[k]) SPR.m[k] = SPR.m.squire;
  // дизеринговый круг света
  const by = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; SPR.light = {}; SPR.lightOf = rad => { rad = Math.round(rad); if (SPR.light[rad]) return SPR.light[rad]; const S = rad * 2, [c, x] = mkCanvas(S, S), im = x.createImageData(S, S); for (let y = 0; y < S; y++) for (let i = 0; i < S; i++) { const d = Math.hypot(i - rad, y - rad) / rad, v = clamp(1.25 - d * 1.25, 0, 1), th = (by[(y & 3) * 4 + (i & 3)] + .5) / 16, q = Math.floor(v * 4 + th) / 4; im.data[(y * S + i) * 4 + 3] = clamp(q, 0, 1) * 255; } x.putImageData(im, 0, 0); return SPR.light[rad] = c; };
}
