'use strict';
// ---------- портреты котов: двухцветный трафарет, свой у каждого персонажа ----------
const CAT_COATS = ['Белый', 'Чёрный', 'Полосатый', 'Маска', 'Пятнистый', 'Смокинг', 'Серый штрих'];
const CAT_EARS = ['Острые', 'Круглые', 'Кисточки', 'Висячие', 'Рваное ухо'];
const CAT_EYES = ['Спокойные', 'Прищур', 'Круглые', 'Раскосые', 'Разные', 'Пустые'];
const CAT_ACC = ['Нет', 'Шарф', 'Монокль', 'Повязка', 'Шлем', 'Шляпа', 'Капюшон', 'Очки', 'Корона', 'Серьга'];
function catFromSeed(seed, acc) {
  const r = new RNG(seed * 7 + 13);
  return { seed, coat: r.int(0, 6), ears: r.int(0, 4), eyes: r.int(0, 5), acc: acc != null ? acc : r.chance(.55) ? 0 : r.int(1, 9), wide: r.float(.9, 1.14), inv: r.chance(.5) };
}
const _catCache = new Map();
// mood: calm, happy, angry, scared, sleepy, sad, hostile;  возвращает canvas 96x96
function catPortrait(c, mood = 'calm', blink = false, invert = null) {
  const key = [c.seed, c.coat, c.ears, c.eyes, c.acc, c.wide, c.inv, mood, blink, invert].join();
  if (_catCache.has(key)) return _catCache.get(key);
  const S = 96, [cv, x] = mkCanvas(S, S), n = makeNoise(c.seed + 5), r = new RNG(c.seed + 99);
  const cx = 48, w = c.wide, angry = mood === 'angry' || mood === 'hostile', scared = mood === 'scared', sad = mood === 'sad';
  // карта света 0..1; порог даёт трафарет
  const L = new Float32Array(S * S), M = new Uint8Array(S * S); // M: 0 фон, 1 тело, 2 голова, 3 ухо
  const headY = 50, hw = 30 * w, hh = 26;
  const put = (px, py, m, l) => { if (px >= 0 && py >= 0 && px < S && py < S) { const i = py * S + px; M[i] = m; L[i] = l; } };
  const earTilt = angry ? 10 : scared ? 7 : sad ? 5 : 0;
  const inTri = (px, py, a, b, d) => { const s = (p, q, t) => (p[0] - t[0]) * (q[1] - t[1]) - (q[0] - t[0]) * (p[1] - t[1]); const P = [px, py], u = s(P, a, b), v = s(P, b, d), z = s(P, d, a); return !((u < 0 || v < 0 || z < 0) && (u > 0 || v > 0 || z > 0)); };
  const base = [.86, .16, .72, .8, .82, .24, .6][c.coat];
  for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
    const ed = n(px * .22, py * .22) * 2.6 + n(px * .6, py * .6) * 1.4, dx = (px - cx) / hw, dy = (py - headY) / hh;
    // тело
    const by = py - 74, bw = 24 * w + by * .55 + ed;
    if (by > -6 && Math.abs(px - cx) < bw) {
      let l = base - .05 + (px - cx) / 90;
      if (c.coat === 2 || c.coat === 6) l -= Math.sin(py * .75 + n(px * .08, py * .1) * 5) > .35 ? .55 : 0;
      if (c.coat === 5) l = Math.abs(px - cx) < 9 + by * .3 ? .95 : .1;
      if (c.coat === 4 && n(px * .07 + 9, py * .07) > .15) l = .12;
      put(px, py, 1, l);
    }
    // уши
    for (const s of [-1, 1]) {
      const ex = cx + s * 20 * w, tipx = cx + s * (27 * w + earTilt * 1.1), tipy = (c.ears === 1 ? 17 : c.ears === 3 ? 27 : 9) + earTilt * 1.5;
      let a = [ex - s * 11, 31], b = [ex + s * 9.5, 41], d = [tipx, tipy];
      if (c.ears === 3) d = [cx + s * 38 * w, 36];
      const wob = ed * .5;
      if (inTri(px + wob, py + wob * .4, a, b, d) || (c.ears === 1 && Math.hypot(px - (tipx - s * 4), py - tipy - 6) < 9 + ed * .5)) {
        const inner = inTri(px, py, [ex - s * 5, 33], [ex + s * 6, 39], [tipx - s * 1, tipy + 7]);
        if (c.ears === 4 && s === 1 && py < 21 + ed) continue;
        put(px, py, 3, inner ? (base > .5 ? .22 : .7) : base);
      }
      if (c.ears === 2 && Math.abs(px - tipx - (tipy - py) * .2 * s) < 1.2 && py < tipy + 3 && py > tipy - 6) put(px, py, 3, base > .5 ? .1 : .9);
    }
    // голова с пушистыми щеками
    const cheek = py > headY ? 1 + .1 * smooth(clamp((py - headY) / 16, 0, 1)) : 1;
    const rr = (dx / cheek) ** 2 + dy ** 2 * (dy < 0 ? 1.05 : .95);
    if (rr < 1 + ed * .035) {
      let l = base - dy * .1 + (px - cx) * -.0022;
      const ax = Math.abs(px - cx) / w;
      if (c.coat === 2) { // полосатый
        if (py < 38 && Math.abs(Math.sin(ax * .52 + .3)) > .78 && py > 23 + ax * .25) l = .1;
        if (py > 46 && ax > 17 && Math.sin((py - ax * .35) * .72 + n(px * .1, py * .1) * 2.4) > .3) l = .1;
        if (ax < 6 && py > 30 && py < 42 && r && n(px * .4, py * .4) > .18) l = .15;
      }
      if (c.coat === 3 && (py < 47 + n(px * .1, 3) * 7) && ax > 5 - (47 - py) * .12) l = .12;
      if (c.coat === 4 && n(px * .06 + c.seed % 40, py * .06) > .13) l = .12;
      if (c.coat === 5 && (ax < 4 + (py - 40) * .42 && py > 40)) l = .95;
      if (c.coat === 6) l += n(px * .16, py * .5) * (ax > 20 || py < 36 ? 1.1 : .12) + .12;
      if (c.coat === 1 && rr > .82 && n(px * .5, py * .5) > .05) l = .7;
      put(px, py, 2, l);
    }
  }
  // порог и зерно
  const inv = invert != null ? invert : c.inv, bgL = inv ? 1 : 0, im = x.createImageData(S, S), D = im.data;
  const out = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) {
    const px = i % S, py = i / S | 0; let v;
    if (!M[i]) v = bgL; else {
      const g = (hash2(px, py, c.seed) - .5) * .1 + n(px * .33, py * .33) * .16; v = L[i] + g > .5 ? 1 : 0;
      // контур, если тело сливается с фоном
      const edge = !M[i - 1] || !M[i + 1] || !M[i - S] || (py < S - 1 && !M[i + S]);
      if (edge && v === bgL) v = 1 - bgL;
    }
    out[i] = v;
  }
  const P = (px, py, v) => { px |= 0; py |= 0; if (px >= 0 && py >= 0 && px < S && py < S) out[py * S + px] = v; };
  const disc = (X, Y, rx, ry, v, cut) => { for (let py = -ry - 1; py <= ry + 1; py++) for (let px = -rx - 1; px <= rx + 1; px++) if ((px / rx) ** 2 + (py / ry) ** 2 <= 1 && (!cut || cut(px, py))) P(X + px, Y + py, v); };
  const line = (x0, y0, x1, y1, v, t = 1) => { const L2 = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4 | 0; for (let i = 0; i <= L2; i++) for (let k = 0; k < t; k++) P(lerp(x0, x1, i / L2), lerp(y0, y1, i / L2) + k, v); };
  // глаза
  const dark = c.coat === 1 || c.coat === 5 || c.coat === 3, eyeW = dark ? 1 : 0;
  for (const s of [-1, 1]) {
    const ex = cx + s * 13 * w, ey = 48; let rx = 7.6, ry = 6;
    if (c.eyes === 1) ry = 3.6; if (c.eyes === 2) { rx = 7.4; ry = 7.2; } if (c.eyes === 4 && s > 0) { rx = 5; ry = 4; }
    if (scared) { rx = 7.6; ry = 8; }
    const shut = blink || mood === 'sleepy' || (c.acc === 3 && s < 0);
    if (shut || mood === 'happy') { const up = mood === 'happy' && !blink; for (let k = -6; k <= 6; k++) for (let t = 0; t < 2; t++) P(ex + k, ey + (up ? 1 : -1) * (k * k / 14 - 1) + t, eyeW); if (dark) continue; else continue; }
    const slant = c.eyes === 3 || angry ? s * -.32 : sad ? s * .25 : 0;
    const cut = (px, py) => (angry ? py > -1.5 + s * px * -.35 : c.eyes === 1 ? py > -2 : true);
    if (dark) disc(ex, ey, rx + 1, ry + 1, 1, cut); else disc(ex, ey, rx + 1.6, ry + 1.6, 0, cut);
    if (c.eyes === 5) { disc(ex, ey, rx, ry, dark ? 1 : 0, cut); continue; }
    disc(ex + slant * 2, ey, scared ? 2.4 : rx * .8, scared ? 2.6 : ry * .92, 0, cut);
    if (scared && !dark) { disc(ex, ey, rx, ry, 1); disc(ex, ey, 2.2, 2.4, 0); }
    if (!dark && !scared) { for (let k = -rx + 1; k < rx - 1; k++) P(ex + k, ey + ry * .78 - Math.abs(k) * .1, 1); }
    P(ex + 2, ey - 3, 1); P(ex + 3, ey - 3, 1); P(ex + 2, ey - 2, 1);
    if (angry) line(ex - s * -9, ey - 9, ex - s * 7, ey - 4, eyeW ? 1 : 0, 2);
    if (sad) line(ex + s * 8, ey - 5, ex - s * 6, ey - 9, eyeW ? 1 : 0, 2);
  }
  // нос, рот, усы
  const nv = c.coat === 1 ? 1 : 0; for (let k = 0; k < 7; k++) for (let q = -(6 - k); q <= 6 - k; q++) P(cx + q * .9, 58 + k * .8, nv);
  if (nv === 0) { P(cx - 2, 59, 1); P(cx - 1, 59, 1); P(cx, 59, 1); }
  line(cx, 63, cx, 66, nv);
  const mc = mood === 'happy' ? 3 : angry || sad ? -3 : 1;
  for (const s of [-1, 1]) { line(cx, 66, cx + s * 5, 66 + Math.abs(mc) * (mc > 0 ? 1 : .3), nv); line(cx + s * 5, 66 + (mc > 0 ? mc : 1), cx + s * 10, 66 + (mc > 0 ? 0 : 4), nv); }
  if (angry) { line(cx - 4, 67, cx - 4, 70, 1); line(cx + 4, 67, cx + 4, 70, 1); }
  if (scared) { disc(cx, 69, 3, 2.4, nv); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) for (let t = 0; t < 20; t++) { const X = cx + s * (17 * w + t), Y = 60 + k * 4 + (k - 1) * t * .16 + Math.sin(t * .25 + k) * .7, i = (Y | 0) * S + (X | 0); if (X < 1 || X > S - 2) continue; P(X, Y, M[i] ? (L[i] > .5 ? 0 : 1) : 1 - bgL); }
  // аксессуары
  const acc = c.acc, fg = 1 - bgL;
  if (acc === 1) for (let py = 76; py < 88; py++) for (let px = 16; px < 80; px++) { const cv2 = 84 - ((px - 48) / 32) ** 2 * 7; if (Math.abs(py - cv2) < 5) P(px, py, Math.abs(py - cv2) > 3.6 ? 0 : (px + py) % 6 < 2 ? 0 : 1); }
  if (acc === 2 || acc === 7) for (const s of acc === 2 ? [1] : [-1, 1]) for (let a = 0; a < TAU; a += .05) for (const q of [9.6, 10.6]) P(cx + s * 13 * w + Math.cos(a) * q, 48 + Math.sin(a) * q, (M[(48 + Math.sin(a) * q | 0) * S + (cx + s * 13 * w + Math.cos(a) * q | 0)] && !dark) ? 0 : 1);
  if (acc === 2) for (let t = 0; t < 26; t++) P(cx + 13 * w + 10 + Math.sin(t * .2) * 1.5, 50 + t, dark ? 1 : 0);
  if (acc === 7) line(cx - 3, 47, cx + 3, 47, dark ? 1 : 0, 2);
  if (acc === 3) { disc(cx - 13 * w, 48, 9, 8, 0); for (let px = 14; px < 84; px++) { const Y = 45 - (px - 34) * .22; P(px, Y, 0); P(px, Y + 1, 0); } for (let a = 0; a < TAU; a += .08) P(cx - 13 * w + Math.cos(a) * 9.4, 48 + Math.sin(a) * 8.4, 1); }
  if (acc === 4) for (let py = 12; py < 46; py++) for (let px = 14; px < 83; px++) { const q = ((px - 48) / (31 * w)) ** 2 + ((py - 44) / 30) ** 2; if (q < 1 && (py < 40 || Math.abs(px - 48) < 3)) P(px, py, q > .88 || Math.abs(px - 48) < 1.4 || py > 37 && py < 40 || (px + py * 2) % 11 < 1 ? 0 : 1); }
  if (acc === 5) for (let py = 6; py < 36; py++) for (let px = 8; px < 88; px++) { const brim = Math.abs(py - 32 - ((px - 48) / 40) ** 2 * -5) < 3, top = py < 31 && Math.abs(px - 48) < 19 - (31 - py) * .15; if (brim || top) P(px, py, brim ? (py % 2 ? 0 : 0) : py > 24 && py < 29 ? 1 : 0); if ((brim || top) && bgL === 0 && (px + py) % 3 === 0) P(px, py, 1); }
  if (acc === 6) for (let py = 4; py < 96; py++) for (let px = 4; px < 92; px++) { const q = ((px - 48) / 40) ** 2 + ((py - 50) / 44) ** 2, in2 = ((px - 48) / (30 * w + 1)) ** 2 + ((py - 52) / 31) ** 2; if (q < 1 && in2 > 1 || py > 78 && q < 1.4 && in2 > 1) P(px, py, ((px - 48) * .5 + py * .3 + n(px * .1, py * .05) * 9) % 9 < 1.6 ? fg : in2 < 1.12 ? fg : q > .93 ? fg : (px * 2 + py) % 4 === 0 && bgL ? 0 : bgL ? 0 : (px + py) % 2 ? 1 : 0); }
  if (acc === 8) for (let py = 8; py < 27; py++) for (let px = 28; px < 69; px++) { const z = (px - 28) % 10, tooth = 8 + Math.abs(z - 5) * 2.2; if (py > tooth) P(px, py, py > 21 && py < 25 && z % 5 === 2 ? 0 : py === 26 || py < tooth + 1.5 ? 0 : 1); }
  if (acc === 9) for (let a = 0; a < TAU; a += .1) P(cx + 25 * w + Math.cos(a) * 3.4, 36 + Math.sin(a) * 4, dark ? 1 : 0);
  // рваные помехи трафарета
  for (let i = 0; i < 26; i++) { const px = r.int(6, 90), py = r.int(20, 92); if (M[py * S + px] === 1) { P(px, py, 1 - out[py * S + px]); P(px + 1, py, out[py * S + px]); } }
  for (let i = 0; i < S * S; i++) { const v = out[i] ? 244 : 10; D[i * 4] = v; D[i * 4 + 1] = v; D[i * 4 + 2] = out[i] ? 240 : 12; D[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0);
  if (_catCache.size > 260) _catCache.clear();
  _catCache.set(key, cv); return cv;
}
