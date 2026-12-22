'use strict';
// ================= ДВИЖЕНИЕ НЕПОДВИЖНОГО: листва, трава, пламя, звери на месте. Только картинка =================
// Кадры рисуются один раз и хранятся у самого спрайта, поэтому лес колышется по цене обычного леса.
const WIND = { clear: .5, cloud: .75, rain: 1, storm: 2, fog: .2, snow: .55, blizzard: 2.2, sand: 2, aurora: .3, spores: .35 };
// насколько гнётся: [сила, доля высоты, которая стоит на месте, шевелится ли листва]
const SWAY = { pine: [1, .16, 1], snowpine: [.8, .16, 1], oak: [.9, .3, 1], willow: [1.4, .2, 1], dead: [.45, .3, 0], bush: [.7, .1, 1], berrybush: [.7, .1, 1], grass: [1, 0, 0], reeds: [1.2, 0, 0], wwheat: [1.1, 0, 0], herb: [.9, 0, 0] };
const LEAFC = { pine: ['#3f5138', '#5d7a4a'], snowpine: ['#ffffff', '#c6d3dc'], oak: ['#7d7a42', '#b5852c'], willow: ['#76805a', '#a9b387'], dead: ['#5a4a3c', '#7b6a55'], bush: ['#5d7a4a', '#76805a'], berrybush: ['#5d7a4a', '#a8323c'], grass: ['#8f9a72', '#b7bd97'], reeds: ['#8d7d4d', '#b39d62'], wwheat: ['#d1ab4e', '#e0c877'], herb: ['#5d7a4a', '#8fb35e'] };
const PH = 8, LVS = [0, .7, 1.2, 2, 3.2]; // фаз в круге, сила качания в пикселях на верхушке
function swayed(s, id, lv, ph) {
  const S = SWAY[id]; if (!S || lv <= 0) return s; const A = LVS[Math.min(LVS.length - 1, lv)] * S[0] * (s.height > 26 ? 1 : .8), key = lv * PH + ph, bank = s._sw || (s._sw = []); if (bank[key]) return bank[key];
  const w = s.width, h = s.height, src = s.getContext('2d').getImageData(0, 0, w, h).data, P = 4, [c, x] = mkCanvas(w + P * 2, h), im = x.createImageData(w + P * 2, h), a = ph / PH * TAU;
  for (let y = 0; y < h; y++) {
    const q = clamp(((h - 1 - y) / h - S[1]) / (1 - S[1]), 0, 1), off = clamp(Math.round(A * Math.pow(q, 1.3) * (Math.sin(a) + .4 * Math.sin(a * 2 + y * .5) + (lv > 2 ? .5 : 0))), -P, P);
    for (let i = 0; i < w + P * 2; i++) {
      let X = i - P - off; if (X < 0 || X >= w) continue; let k = (y * w + X) * 4; if (!src[k + 3]) continue;
      if (S[2] && q > .1) { const r = hash2(X >> 1, y >> 1, 77); if (r < .1 + lv * .05) { const d = Math.sin(a + r * 90) > .35 ? 1 : 0, X2 = clamp(X + d, 0, w - 1), k2 = (y * w + X2) * 4; if (src[k2 + 3]) k = k2; } } // листок перевернулся
      const o = (y * (w + P * 2) + i) * 4; for (let z = 0; z < 4; z++) im.data[o + z] = src[k + z];
    }
  }
  x.putImageData(im, 0, 0); return bank[key] = c;
}
const STIR = new Map(); // кусты и кроны, которые кто-то задел: клетка -> [когда успокоится, кто]
let WND = { p: 0, dir: -1, t: 0 };
function windTick(L, t) { // ветер меняется плавно и приходит порывами
  const dt = clamp(t - WND.t, 0, .1); WND.t = t; const to = L.kind === 'surface' ? WIND[G.wx.k] ?? .5 : L.kind === 'void' ? .6 : 0; WND.p += (to - WND.p) * (1 - Math.exp(-dt * .8)); if (STIR.size) for (const [i, s] of STIR) if (s < t) STIR.delete(i); if (STIR.size > 200) STIR.clear();
}
function swayAt(s, id, X, Y, i, t) {
  if (REDUCED || !SWAY[id]) return s; const st = STIR.get(i), g = .72 + .5 * Math.sin(t * .31 - WND.dir * X * .07 + Y * .03) * Math.sin(t * .17 + X * .021 + 2), f = WND.p * g; let lv = f < .16 ? 0 : f < .62 ? 1 : f < 1.15 ? 2 : f < 1.7 ? 3 : 4, sp = .32 + WND.p * .3;
  if (st > t) { lv = Math.max(lv, st - t > .3 ? 3 : 2); sp = 2.2; } if (!lv) return s; const u = t * sp - WND.dir * -X * .09 + Y * .05 + hash2(X, Y, 19) * .35; return swayed(s, id, lv, ((Math.floor(u * PH) % PH) + PH) % PH);
}
function stir(L, e, x, y, moving, big) { // кто-то идёт сквозь зелень
  if (!moving || L.kind === 'void') return; track(L, e, x, y); const X = x | 0, Y = y | 0; if (!L.in(X, Y)) return; const i = L.i(X, Y), o = L.o[i]; if (!o) { e._ti = -1; return; } const d = OBJ[o], c = LEAFC[d.id]; if (!c) return; const t = G.clock || 0, was = STIR.get(i) || 0; STIR.set(i, t + .55);
  if (e._ti !== i || (d.slow && was < t + .1 && chance(.3))) { e._ti = i; if (d.slow) { if (dist(x, y, G.p.x, G.p.y) < 11) sfx('leaf'); for (let k = pn(d.tree ? 4 : 2); k-- > 0;) leafFall(x + rfloat(-.5, .5), y - rfloat(.2, d.tree ? 1.4 : .5), c); } else if (e === G.p && chance(.5)) sfx('grass'); }
}
const leafFall = (x, y, c) => fx({ k: 'f', x, y, vx: WND.dir * WND.p * .5 + rfloat(-.25, .25), vy: rfloat(.25, .5), g: .1, t: rfloat(1.1, 2), c: pick(c), a: rnd() * TAU });
function leaves(L, X0, X1, Y0, Y1) { // листопад: осенью и в сильный ветер
  if (REDUCED || L.kind !== 'surface') return; const s = season(), p = (s === 2 ? .05 : s === 3 ? .012 : .006) + (WND.p > 1.5 ? .05 : 0); if (!chance(p * (SET.few ? .3 : 1))) return; for (let k = 0; k < 5; k++) { const X = rint(X0, X1), Y = rint(Y0, Y1), d = OBJ[L.o[L.i(X, Y)]]; if (d && d.tree) return leafFall(X + .5, Y - 1.2, LEAFC[d.id]); }
}

// ---------- пламя: языки, жёлтая середина, белое сердце ----------
const _flm = new Map(), FLC = ['#b5532c', '#d9a63a', '#fff3c4'];
function flameFrame(w, h, f, lean) {
  const key = w * 4096 + h * 64 + f * 4 + lean + 1; let c = _flm.get(key); if (c) return c; const x0 = w / 2; let x; [c, x] = mkCanvas(w + 6, h + 5); const a = f / PH * TAU, T = (u, k, s) => h * k * Math.pow(1 - Math.pow(Math.abs(u), 1.7), .8) * (.7 + .2 * Math.sin(a + u * 4 + s) + .16 * Math.sin(a * 2 - u * 7 + s * 2));
  for (const [k, sq, col] of [[1, 1, 0], [.72, .72, 1], [.42, .44, 2]]) for (let i = 0; i < w; i++) { const u = (i + .5 - x0) / (x0 * sq); if (Math.abs(u) >= 1) continue; const n = Math.round(T(u, k, col)); for (let j = 0; j < n; j++) { x.fillStyle = FLC[col]; x.fillRect(3 + i + Math.round(lean * 1.6 * (j / h) * (j / h) + Math.sin(a + j * .7) * .55 * (j / h)), h + 4 - j, 1, 1); } }
  if (f % 3 === 0) { x.fillStyle = FLC[f % 2]; x.fillRect(3 + (x0 | 0) + (f % 4) - 1, 1 + f % 3, 1, 1); } _flm.set(key, c); return c;
}
// где горит: [середина x, низ y в спрайте, ширина, высота]
const FIRES = { campfire: [8, 28, 9, 13], vfire: [8, 28, 9, 13], hearth: [8, 30, 6, 8], torch: [8, 20, 5, 7], furnace: [8, 28, 6, 6] };
const ashOf = id => { const m = SPR.ash || (SPR.ash = {}); if (m[id]) return m[id]; const [c, x] = mkCanvas(16, 32); BD[id]((a, X, Y, w = 1, h = 1) => { if (FLC.includes(a) || a === '#f3c44e') return; x.fillStyle = a; x.fillRect(X | 0, Y | 0, w, h); }); return m[id] = c; };
function drawFire(x, id, px, py, X, Y, t) { const q = FIRES[id], out = id === 'campfire' || id === 'vfire' || id === 'torch', f = REDUCED ? 0 : Math.floor(t * 11 + X * 3) % PH, l = out && WND.p > 1.3 ? WND.dir : 0, wet = out && WETS.has(WV.k) && !(G.col.some(c => c.in?.has(Y * G.lv[0].w + X))) ? .68 : 1, s = flameFrame(q[2], q[3] * wet | 0, f, l); x.drawImage(s, px + q[0] - (s.width >> 1), py + q[1] - s.height); }

// ---------- звери на месте: дышат, водят ухом, машут хвостом, щиплют траву, прислушиваются ----------
// кадры SPR.mi: 0 стоит, 1 вдох, 2 ухо, 3 хвост вверх, 4 хвост вбок, 5 голова вниз, 6 жуёт, 7 моргнул
function idleFrame(k, seed, t, calm, graze) {
  const n = seed * 37.7 % 1, u = t * .42 + n * 50, slot = Math.floor(u), f = u - slot, r = hash2(slot, n * 9999 | 0, 5), br = Math.sin(t * 1.9 + n * 9) > .25 ? 1 : 0;
  if (graze && calm && r < .42) return f < .08 || f > .94 ? 0 : Math.sin(t * 7 + n * 9) > .3 ? 6 : 5; if (r > .42 && r < .66) { const z = f * 9 | 0; return z < 6 ? [3, 0, 4, 0, 3, 0][z] : br; } if (r > .82 && f > .3 && f < .42) return 2; if (r > .82 && f > .5 && f < .58) return 2; if (f > .7 && f < .75) return 7; return br;
}
const GRAZE = new Set(['deer', 'hare', 'bison', 'musk', 'camel', 'goat', 'horse', 'boar', 'fox', 'arctic', 'post']);
const idleSpr = (k, seed, t, calm) => SPR.mi[k] && !REDUCED ? SPR.mi[k][idleFrame(k, seed, t, calm, GRAZE.has(k))] : SPR.m[k][0];

// ---------- сквозь деревья: кого надо видеть за кроной ----------
const _see = []; function seeList() { _see.length = 0; const p = G.p; if (!p.dead) _see.push(p.x, p.y); for (const e of G.ents) if (e.t === 'mob' && (e.st === 'chase' || e.raid || e.wind > 0) && _see.length < 16 && Math.abs(e.x - p.x) < 12) _see.push(e.x, e.y); }
function crown(x0, w, y0, yb) { let a = 1; for (let k = 0; k < _see.length; k += 2) { const X = _see[k] * 16, Y = _see[k + 1] * 16; if (yb <= Y + 4 || y0 > Y + 2) continue; const d = Math.abs(X - x0 - w / 2) - w * .32; if (d < 7) a = Math.min(a, lerp(.42, 1, clamp(d / 7, 0, 1))); } return a; }
const inWood = (L, x, y) => { if (!L.in(x | 0, y | 0)) return false; const o = L.o[L.i(x | 0, y | 0)]; return !!(o && OBJ[o].tree); };
