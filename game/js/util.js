'use strict';
// ---------- математика, шум, генератор случайных чисел, DOM ----------
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const smooth = t => t * t * (3 - 2 * t);

function hash2(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 16), 2246822519);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
function strSeed(str) {
  let h = 2166136261;
  for (const c of String(str)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}
class RNG {
  constructor(seed) { this.s = (seed >>> 0) || 1; }
  next() {
    let t = this.s += 0x6D2B79F5; this.s >>>= 0;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  int(a, b) { return a + Math.floor(this.next() * (b - a + 1)); }
  float(a, b) { return a + this.next() * (b - a); }
  pick(a) { return a[Math.floor(this.next() * a.length)]; }
  chance(p) { return this.next() < p; }
  shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = this.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }
}
const R = new RNG(Date.now());            // общий "живой" генератор, на генерацию мира не влияет
const rnd = () => R.next();
const pick = a => a[Math.floor(rnd() * a.length)];
const chance = p => rnd() < p;
const rint = (a, b) => R.int(a, b);
const rfloat = (a, b) => R.float(a, b);
function weighted(pairs, r = rnd()) {
  let sum = 0; for (const p of pairs) sum += p[1];
  let t = r * sum; for (const p of pairs) if ((t -= p[1]) <= 0) return p[0];
  return pairs[pairs.length - 1][0];
}

function makeNoise(seed) {
  const r = new RNG(seed), p = new Uint8Array(512), a = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = r.int(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  for (let i = 0; i < 512; i++) p[i] = a[i & 255];
  const g = (h, x, y) => { switch (h & 7) { case 0: return x + y; case 1: return x - y; case 2: return -x + y; case 3: return -x - y; case 4: return x * 1.4; case 5: return -x * 1.4; case 6: return y * 1.4; default: return -y * 1.4; } };
  return (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, xi = X & 255, yi = Y & 255;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const A = p[xi] + yi, B = p[xi + 1] + yi;
    return lerp(lerp(g(p[A], fx, fy), g(p[B], fx - 1, fy), u), lerp(g(p[A + 1], fx, fy - 1), g(p[B + 1], fx - 1, fy - 1), u), v) * 0.7;
  };
}
const fbm = (n, x, y, o = 4) => { let s = 0, a = 1, f = 1, m = 0; for (let i = 0; i < o; i++) { s += n(x * f, y * f) * a; m += a; a *= .5; f *= 2; } return s / m; };

// ---------- текст ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n, a, b, c) => { n = Math.abs(Math.round(n)); if (LANG !== 'ru') return n === 1 ? a : c; const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d >= 2 && d <= 4 && (h < 12 || h > 14) ? b : c; };
const coins = n => `${fmt(n)} ${plural(n, tr('монета'), tr('монеты'), tr('монет'))}`;
const days = n => `${fmt(n)} ${plural(n, tr('день'), tr('дня'), tr('дней'))}`;
const fmt = n => { n = Math.round(n * 10) / 10; if (Math.abs(n) >= 100) n = Math.round(n); if (LANG !== 'ru') return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, n >= 10000 ? ',' : ''); return String(n).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, n >= 10000 ? ' ' : ''); };
const pct = v => Math.round(v * 100) + '%';
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- DOM ----------
const $ = s => document.querySelector(s);
Element.prototype.append = (f => function (...a) { return f.apply(this, a.filter(x => x != null && x !== false)); })(Element.prototype.append);
function el(tag, a, ...kids) {
  const e = document.createElement(tag);
  if (typeof a === 'string') e.className = a;
  else if (a) for (const k in a) {
    const v = a[k]; if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v; else if (v === true) e.setAttribute(k, ''); else e.setAttribute(k, v);
  }
  for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }

// упаковка битов для сохранения
function packBits(a) { let s = ''; for (let i = 0; i < a.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) if (a[i + j]) b |= 1 << j; s += String.fromCharCode(b); } return btoa(s); }
function unpackBits(s, n) { const d = atob(s), a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = d.charCodeAt(i >> 3) >> (i & 7) & 1; return a; }
