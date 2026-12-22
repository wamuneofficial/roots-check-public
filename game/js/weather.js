'use strict';
// ================= ПОГОДА: давление, фронты, слякоть, грозы, наблюдения =================
// Погода не выпадает случайно: по миру с востока на запад, по ветру, идут области давления. Низкое давление приносит осадки,
// поэтому гроза всегда приходит после туч, её видно заранее по приметам и приборам, а в разных краях погода разная.
const WSEG = 4, WDRY = ['clear', 'aurora', 'cloud', 'fog', 'snow', 'spores', 'rain', 'sand', 'blizzard', 'storm']; // часов в отрезке; от сухой к бурной
const HARSH = new Set(['storm', 'blizzard', 'sand']), WETS = new Set(['rain', 'storm']), SNOWS = new Set(['snow', 'blizzard']);
const WXC = { clear: '#f3dc94', aurora: '#8fd6be', cloud: '#a3a9b5', fog: '#dfe4e8', snow: '#ffffff', spores: '#8fb35e', rain: '#6f93b5', sand: '#d6b47a', blizzard: '#9fc3da', storm: '#4a4a78' };
let _wn = null, _gc = new Map();
function wNoise() {
  const s = G.o.seed + 900; if (_wn && _wn.s === s) return _wn; const a = makeNoise(s), b = makeNoise(s + 1), r = new RNG(s + 2), q = [], f = (n, x, y) => a(n / 9 + x / 700 + 900.3, y / 900 + 40.7) + .38 * b(n / 3.1 + x / 260 + 700.1, y / 330 + 90.4);
  for (let k = 0; k < 1200; k++) q.push(f(r.next() * 3000, r.next() * 3000, r.next() * 3000)); q.sort((a, b) => a - b); _gc.clear(); return _wn = { s, f, q };
}
function lowQ(n, x, y) { const { f, q } = wNoise(), v = f(n, x, y); let a = 0, b = q.length; while (a < b) { const m = a + b >> 1; if (q[m] < v) a = m + 1; else b = m; } return Math.min(.9995, a / q.length); } // 0 высокое давление, 1 низкое
const hpaOf = q => 1036 - 52 * q, seasonAt = t => (Math.floor(t / 24 / SEASON_DAYS) + G.D.season) % 4;
function wxPick(b, q, ss, night) { // доли видов погоды те же, что в таблице края
  const w = BIOWEATHER[b] || BIOWEATHER[0], win = ss === 3 && b < 2, l = []; let s = 0;
  for (const k of WDRY) { let v = w[k]; if (!v || k === 'aurora' && !night) continue; let o = k; if (win && k === 'rain') o = 'snow'; if (win && k === 'storm') { o = 'blizzard'; v *= .8; } if (G.D.id > 1 && (HARSH.has(o) || o === 'spores')) v *= 1.35; l.push([o, v]); s += v; }
  let a = 0; q *= s; for (const [k, v] of l) { if (q < a + v) return [k, (q - a) / v]; a += v; } return [l[l.length - 1][0], 1];
}
const wxStr = (k, u) => k === 'rain' || k === 'snow' ? lerp(.35, 1, u) : HARSH.has(k) ? lerp(.7, 1, u) : 1;
function wxSeg(n, x, y, e = 0) { const L = G.lv[0], b = L.bi[L.i(clamp(x | 0, 0, L.w - 1), clamp(y | 0, 0, L.h - 1))], h = n * WSEG % 24, q = clamp(lowQ(n, x, y) + e, 0, .9995), [k, u] = wxPick(b, q, seasonAt(n * WSEG), h >= 20 || h < 4); return { k, q, b, str: wxStr(k, u) }; }
const segNow = () => Math.floor(G.t / WSEG), wxAt = (x, y, t = G.t) => wxSeg(Math.floor(t / WSEG), x, y);
function wxPos() { if (G.cur === 0) return G.wxp = [G.p.x | 0, G.p.y | 0]; return G.wxp || (G.wxp = G.col[0] ? [G.col[0].x, G.col[0].y] : [G.p.x | 0, G.p.y | 0]); }
function rollWeather() { const [x, y] = wxPos(), n = segNow(), w = wxSeg(n, x, y); G.wx = { k: w.k, until: (n + 1) * WSEG, b: w.b, str: w.str, q: w.q, seg: n }; }
const wxOf = c => G.col.length && Math.abs(c.x - (G.wxp || [c.x])[0]) < 90 && Math.abs(c.y - (G.wxp || [0, c.y])[1]) < 90 ? G.wx : wxAt(c.x, c.y);

// ---------- земля: размокает под дождём, сохнет, весной тает ----------
const SOAK = [1, 1, 0, .15, 1, .35, .7]; // как раскисают лес, равнина, тундра, пустыня, болото, горы, гниль
function groundAt(x, y, t = G.t) { // [слякоть, снег] от 0 до 1: складывается из погоды последних двух суток
  const n = Math.floor(t / WSEG), key = (x >> 6) * 4096 + (y >> 6); wNoise(); if (_gc.n !== n || _gc.size > 4000) { _gc.clear(); _gc.n = n; } const c = _gc.get(key); if (c) return c;
  const ss = seasonAt(t); let m = 0, s = 0, b = 0; for (let j = 0; j < 12; j++) { const w = wxSeg(n - j, x, y); if (!j) b = w.b; const p = j ? 1 : .5; if (WETS.has(w.k)) m += (w.k === 'storm' ? .75 : .5) * w.str * p * Math.pow(.8, j); if (SNOWS.has(w.k)) s += (w.k === 'blizzard' ? .6 : .35) * w.str * p * Math.pow(.93, j); }
  const ice = b === 2 || ss === 3 && (b < 2 || b === 5); m = Math.min(1, m) * (SOAK[b] ?? 1); if (b === 4) m = Math.max(.3, m); if (ice) { m = 0; s = Math.min(1, s + .2); } else { s = 0; const d = t / 24 % SEASON_DAYS; if (ss === 0 && t > 24 * SEASON_DAYS && b < 2 && d < 2.5) m = Math.max(m, .85 - d * .3); }
  const r = [m, s]; _gc.set(key, r); return r;
}
function groundWant() { const [x, y] = wxPos(), g = groundAt(x, y), k = G.wx.k, st = G.wx.str ?? .8, b = curBiome(), ice = b === 2 || season() === 3 && (b < 2 || b === 5); return [WETS.has(k) && !ice ? Math.max(g[0], (.4 + .6 * st) * (SOAK[b] ?? 1)) : g[0], SNOWS.has(k) && ice ? Math.max(g[1], .35 + .5 * st) : g[1]]; }
const softK = (g, m, s) => g === GD.ROAD ? 1 - .12 * m - .08 * s : g === GD.LAND ? 1 - .3 * m - .18 * s : 1; // мостовая, мосты и полы не раскисают
const mud = () => G.cur === 0 && G.gr ? G.gr[0] : 0, snowy = () => G.cur === 0 && G.gr ? G.gr[1] : 0;
const groundName = (m = mud(), s = snowy()) => s > .55 ? tr('глубокий снег') : s > .2 ? tr('снег') : m > .6 ? tr('слякоть') : m > .3 ? tr('грязь') : m > .1 ? tr('сыро') : tr('сухо');
function roadK(t) { const hr = G.t | 0; if (t.rh === hr) return t.rk; t.rh = hr; const p = Array.isArray(t.p) ? polyAt(t.p, t.d) : null; if (!p) return t.rk = 1; const g = groundAt(p[0], p[1]), w = wxAt(p[0], p[1]); return t.rk = Math.max(.45, 1 - .2 * g[0] - .15 * g[1] - (HARSH.has(w.k) ? .25 : 0)); } // обозы вязнут

// ---------- раз в час ----------
const SIGNS = {
  storm: ['Ласточки летают над самой землёй. Быть грозе.', 'Муравьи закрывают ходы. К большой воде.', 'Парит, и нет ни ветерка. Жди грома.'], blizzard: ['Вокруг солнца кольцо. К метели.', 'Звери ушли в чащу. Идёт метель.'],
  sand: ['Горизонт порыжел. Идёт песок.', 'Ветер стих, и песок звенит. Быть буре.'], rain: ['Роса не выпала. К дождю.', 'Дым стелется по земле. К дождю.', 'Лапа тянется умыть за ухом. К дождю.'], snow: ['Воздух пахнет железом. К снегу.'], spores: ['Гниль вздулась. Скоро пустит споры.'],
};
function weatherHour() {
  if (G.wx.seg == null && G.t < G.wx.until) { G.gr = groundWant(); return; } const was = G.wx.k; rollWeather(); const g = groundWant(), o = G.gr || g; G.gr = [lerp(o[0], g[0], .7), lerp(o[1], g[1], .7)]; if (G.cur) return;
  if (!HARSH.has(was) && HARSH.has(G.wx.k)) toast(WEATHERS[G.wx.k].name + '. ' + WEATHERS[G.wx.k].d, 'bad');
  const [x, y] = wxPos(), n = segNow() + 1, w = wxSeg(n, x, y); if (w.k !== G.wx.k && SIGNS[w.k] && G.wxs !== n) { G.wxs = n; if (chance((HARSH.has(w.k) ? .5 : .15) + skill('survival') * .05)) toast(tr(pick(SIGNS[w.k])), 'info'); }
}
function stormHour(c) { // гроза над поселением: без громоотвода молния выбивает сеть
  const w = wxOf(c); for (const i of c.by.barrel || []) { const d = G.lv[0].data.get(i) || {}; if (WETS.has(w.k)) { d.q = Math.min(40, (d.q || 0) + (w.k === 'storm' ? 9 : 6) * (w.str ?? .8)); G.lv[0].data.set(i, d); } }
  if (w.k !== 'storm') return; if ((c.by.lrod || []).length) { if (chance(.3)) { c.chg = Math.min(8, (c.chg || 0) + 4); G.flags.rod = (G.flags.rod || 0) + 1; } } else if (c.kwD > 0 && chance(.12)) { c.out = G.t + rint(2, 4); clog(c, tr('Молния выбила сеть. Поставьте громоотвод')); toast(tr`${c.name}: молния выбила сеть`, 'bad'); }
}
function fieldWater(c) { // грядки пьют дождь, а в засуху воду из бочек и колодца
  const w = wxOf(c), g = groundAt(c.x, c.y)[0]; if (WETS.has(w.k)) return 1.25; if (g > .15 || season() !== 1) return 1 + g * .2; if (c.well || pondNear(c).length) return 1; for (const i of c.by.barrel || []) { const d = G.lv[0].data.get(i); if (d && d.q >= .5) { d.q -= .5; return 1; } } return .82;
}

// ---------- каждый кадр: смена картинки, молнии, гром ----------
const WV = { k: null, a: 0 }, BOLTS = [], THQ = []; let FLASH = 0;
function weatherTick(dt) {
  const k = G.cur ? 'cloud' : G.wx.k; if (WV.k == null) { WV.k = k; WV.a = 1; } if (WV.k !== k) { if ((WV.a -= dt / 2.5) <= 0) { WV.k = k; WV.a = 0; } } else WV.a = Math.min(1, WV.a + dt / 4);
  const g = groundWant(); if (!G.gr) G.gr = g; const e = 1 - Math.exp(-dt / 18); G.gr[0] += (g[0] - G.gr[0]) * e; G.gr[1] += (g[1] - G.gr[1]) * e;
  FLASH = Math.max(0, FLASH - dt * 4); for (let i = BOLTS.length; i--;) if ((BOLTS[i].t -= dt) <= 0) BOLTS.splice(i, 1); for (let i = THQ.length; i--;) if ((THQ[i][0] -= dt) <= 0) { sfx(THQ[i][1]); THQ.splice(i, 1); }
  const inn = !G.cur && indoor(G.lv[0], G.p.x, G.p.y), st = (G.wx.str ?? .8) * WV.a, wet = WETS.has(WV.k); bed('rain', wet && !G.cur ? st * (inn ? .1 : .5) : 0); bed('roof', wet && inn ? st * .55 : 0); bed('wind', G.cur ? 0 : clamp((WND.p - .7) * .3, 0, .5) * (inn ? .45 : 1));
  if (G.cur || G.p.dead) { G.wxw = null; return; } if (G.wx.k === 'storm' && chance(dt * .15)) sky(inn);
  if (G.wxw && (G.wxw.t -= dt) <= 0) { const w = G.wxw; G.wxw = null; strikeAt(w.x, w.y); }
}
function rodNear(x, y, r = 22) { for (const c of G.col) for (const i of c.by?.lrod || []) { const X = i % G.lv[0].w, Y = i / G.lv[0].w | 0; if (dist(X, Y, x, y) < r) return [X + .5, Y + .2, c]; } return null; }
function sky(inn) {
  const p = G.p, L = G.lv[0]; if (chance(.55)) { FLASH = Math.max(FLASH, .3); THQ.push([rfloat(1.4, 5), 'far']); return; } // далёкая: сперва вспышка, гром потом
  const r = rodNear(p.x, p.y); if (r) { r[2].chg = Math.min(8, (r[2].chg || 0) + 2); return strikeAt(r[0], r[1], 1); }
  if (!inn && !G.wxw && chance((inWood(L, p.x, p.y) ? .5 : relH(L, p.x, p.y, 12) > .02 ? .34 : .16) * (1 + G.D.id * .2))) { G.wxw = { x: p.x, y: p.y, t: 1.5, T: 1.5 }; popText(p.x, p.y - .6, tr('Шерсть встаёт дыбом!'), '#a8323c'); sfx('static'); return; } // есть полторы секунды, чтобы отбежать
  let b = null; for (let k = 0; k < 14; k++) { const a = rnd() * TAU, d = rfloat(5, 13), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (!L.in(x | 0, y | 0)) continue; const s = hgt(x, y) * 10 + (inWood(L, x, y) ? 2 : 0) + rnd(); if (!b || s > b[2]) b = [x, y, s]; } if (b) strikeAt(b[0], b[1]);
}
function strikeAt(x, y, safe) {
  const L = G.lv[0], p = G.p, d = dist(x, y, p.x, p.y), X = x | 0, Y = y | 0, i = L.i(X, Y), o = L.o[i]; BOLTS.push({ x, y, t: .34, s: rint(1, 9999) }); FLASH = 1; THQ.push([d * .035, 'thunder']); G.shake = Math.max(G.shake || 0, clamp(6 - d * .35, 1, 6)); G.stats.bolts = (G.stats.bolts || 0) + 1; if (safe) return burst(x, y - .6, '#f0cf6a', 8, 3);
  burst(x, y, '#fff3c4', 14, 5); if (o && OBJ[o].tree) { treeBurn(L, i, 'storm'); L.setO(i, OBJ[o].id === 'dead' ? 0 : O.dead); dropLoot(x, y, 'coal', rint(1, 2)); burst(x, y - .8, '#b5532c', 10, 3); if (d < 16) toast(tr('Молния расколола дерево'), 'info'); }
  for (const e of G.ents) if (e.t === 'mob' && dist(e.x, e.y, x, y) < 1.8) { e.hp -= 70; e.flash = .12; if (e.hp <= 0) killEnt(e); } const c = colonyAt(X, Y); if (c && c.kwD > 0 && !(c.out > G.t)) { c.out = G.t + 2; clog(c, tr('Молния выбила сеть. Поставьте громоотвод')); toast(tr`${c.name}: молния выбила сеть`, 'bad'); }
  if (d < 1.7 && !indoor(L, p.x, p.y) && !(p.inv_t > 0)) { hurt((15 + G.D.id * 4) * (react(CT('volt'), youWet()) ? 1.5 : 1), tr('молния')); buff('sick', .5); }
}

// ---------- следы, лужи, капли на земле ----------
const TRK = []; function track(L, e, x, y) { if (L.kind !== 'surface' || !G.gr || G.gr[0] < .22 && G.gr[1] < .15) return; const l = e._tr; if (l && Math.abs(l[0] - x) + Math.abs(l[1] - y) < .42) return; const f = l && l[2] ? 0 : 1; e._tr = [x, y, f]; const i = L.i(x | 0, y | 0); if (L.flr[i] || L.g[i] < GD.LAND || L.g[i] === GD.BRIDGE) return; TRK.push(x + (f ? .1 : -.1), y + .33 + (f ? .04 : -.04), G.clock); if (TRK.length > 540) TRK.splice(0, 60); }
let _pud = null; function pudSpr(v, k) { _pud = _pud || {}; const id = v * 4 + k; if (_pud[id]) return _pud[id]; const w = [5, 8, 11, 14][k], h = [2, 3, 5, 6][k], [c, x] = mkCanvas(w + 2, h + 2), r = new RNG(v * 31 + k); for (let y = 0; y < h; y++) { const q = Math.sqrt(1 - Math.pow((y + .5 - h / 2) / (h / 2), 2)) * w / 2, a = r.int(0, 1), b = r.int(0, 1); x.fillStyle = '#5d6b78'; x.fillRect(w / 2 - q + a | 0, y + 1, q * 2 - b + 2 | 0, 1); x.fillStyle = y ? '#a9bccb' : '#8297a8'; x.fillRect((w / 2 - q + a | 0) + 1, y + 1, Math.max(0, q * 2 - b | 0), 1); } if (k > 1) { x.fillStyle = '#dfe9f0'; x.fillRect(w * .3 | 0, h * .4 + 1 | 0, k + 1, 1); } return _pud[id] = c; }
function drawGround(x, L, ox, oy, X0, X1, Y0, Y1, t) {
  if (L.kind !== 'surface' || !G.gr) return; const [m, s] = G.gr; if (m > .05) { x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgba(146,138,126,${(.34 * m).toFixed(3)})`; x.fillRect(0, 0, VW, VH); x.globalCompositeOperation = 'source-over'; }
  const wet = WETS.has(WV.k) ? WV.a * (G.wx.str ?? .8) : 0; if (m > .08 || s > .25) for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
    const h = hash2(X, Y, 41), lim = (m > .08 ? m * .34 : s * .26) * hash2(X >> 2, Y >> 2, 44); if (h > lim) continue; const i = Y * L.w + X; if (L.g[i] !== GD.LAND && L.g[i] !== GD.ROAD || L.flr[i] || L.o[i] && OBJ[L.o[i]].solid || L.blk[i]) continue; const k = clamp((lim - h) / .055 | 0, 0, 3), px = X * 16 - ox + (hash2(X, Y, 42) * 6 | 0), py = Y * 16 - oy + 4 + (hash2(X, Y, 43) * 6 | 0);
    if (m > .08) { const c = pudSpr(h * 997 % 3 | 0, k); x.drawImage(c, px, py); if (wet > .1 && k > 0) { const u = (t * 1.6 + h * 77) % 1; x.strokeStyle = `rgba(244,248,250,${(.8 * (1 - u) * wet).toFixed(2)})`; x.beginPath(); x.ellipse(px + c.width / 2, py + c.height / 2, 1 + u * (k + 2), .5 + u * (k + 1) * .5, 0, 0, TAU); x.stroke(); } } else { x.fillStyle = '#d3e0ea'; x.fillRect(px, py + 2, 5 + k * 3, 2); x.fillStyle = '#ffffff'; x.fillRect(px + 1, py, 4 + k * 3, 3); }
  }
  if (TRK.length) { const c = s > .15 ? '#9fb2c4' : '#6b6152'; for (let i = 0; i < TRK.length; i += 3) { const a = 1 - (t - TRK[i + 2]) / 26; if (a <= 0) continue; const px = TRK[i] * 16 - ox, py = TRK[i + 1] * 16 - oy; if (px < 0 || py < 0 || px > VW || py > VH) continue; x.globalAlpha = a * .75; x.fillStyle = c; x.fillRect(px | 0, py | 0, 2, 2); } x.globalAlpha = 1; while (TRK.length && t - TRK[2] > 26) TRK.splice(0, 3); }
  if (wet > .05) { const n = pn(WV.k === 'storm' ? 80 : 46) * wet | 0; for (let i = 0; i < n; i++) { const c = t * 3.2 + hash2(i, 5), sl = Math.floor(c), u = c - sl, wx = hash2(i, sl, 7) * VW + ox | 0, wy = hash2(i, sl, 8) * VH + oy | 0, q = L.in(wx >> 4, wy >> 4) ? L.i(wx >> 4, wy >> 4) : 0; if (L.own[q] === 255 && L.flr[q]) continue; const px = wx - ox, py = wy - oy, wt = L.g[q] < GD.LAND; x.fillStyle = wt ? 'rgba(248,252,255,.85)' : 'rgba(84,98,114,.7)'; if (u < .3) x.fillRect(px, py - 1, 1, 2); else if (u < .6) { x.fillRect(px - 2, py - 1, 1, 1); x.fillRect(px + 2, py - 1, 1, 1); if (wt) x.fillRect(px - 1, py + 1, 3, 1); } else if (wt || u < .75) { x.fillRect(px - 3, py, 1, 1); x.fillRect(px + 3, py, 1, 1); } } }
}

// ---------- небо ----------
function drawWeather(x, ox, oy, t, dt) {
  const k = WV.k, inn = indoor(G.lv[0], G.p.x, G.p.y), al = (inn ? .35 : 1) * WV.a, st = G.wx.str ?? .8, W = (a, n) => ((a % n) + n) % n;
  if (WETS.has(k)) { const S = k === 'storm'; x.fillStyle = S ? `rgba(48,58,82,${.3 * al})` : `rgba(70,86,104,${(.07 + .1 * st) * al})`; x.fillRect(0, 0, VW, VH); const n = pn((S ? 190 : 120) * (.4 + .6 * st)); for (const [far, col] of [[1, `rgba(96,110,130,${.4 * al})`], [0, `rgba(44,54,74,${.62 * al})`]]) { x.strokeStyle = col; x.beginPath(); for (let i = far; i < n; i += 2) { const v = far ? 240 : 380, l = far ? 5 : S ? 11 : 8, sl = S ? .42 : .22, Y = W(hash2(i, 2) * VH + t * (v + i % 5 * 28) - oy * (far ? .9 : 1), VH + 20) - 10, X = W(hash2(i, 1) * VW * 1.3 - t * v * sl - ox * (far ? .85 : .95), VW + 20) - 10; x.moveTo(X, Y); x.lineTo(X - l * sl, Y + l); } x.stroke(); } }
  if (SNOWS.has(k)) { const B = k === 'blizzard', n = pn(B ? 260 : 60 + 90 * st), v = B ? 170 : 14; if (B) { x.fillStyle = `rgba(226,234,240,${.42 * al})`; x.fillRect(0, 0, VW, VH); } for (let i = 0; i < n * WV.a; i++) { const X = W(hash2(i, 1) * VW * 1.4 - t * v * (1 + i % 3 * .3) + Math.sin(t + i) * 5 - ox * .9, VW + 10) - 5, Y = W(hash2(i, 2) * VH + t * (28 + i % 4 * 12) - oy, VH + 10) - 5; x.fillStyle = i % 3 ? '#ffffff' : '#b7c8d4'; x.fillRect(X | 0, Y | 0, i % 5 ? 1 : 2, i % 5 ? 1 : 2); } }
  if (k === 'fog' || k === 'spores') { x.globalAlpha = (k === 'fog' ? .62 : .3) * al; fogDraw(x, ox * .8 + t * 7, oy * .8 + t * 3); x.globalAlpha = 1; if (k === 'spores') for (let i = 0; i < pn(70) * WV.a; i++) { const X = W(hash2(i, 1) * VW + Math.sin(t * .5 + i) * 20 - ox, VW), Y = W(hash2(i, 2) * VH - t * (6 + i % 5 * 3) - oy, VH); x.fillStyle = i % 2 ? '#8fb35e' : '#d5e6b4'; x.fillRect(X | 0, Y | 0, 2, 2); } }
  if (k === 'sand') { x.fillStyle = `rgba(214,184,128,${.4 * al})`; x.fillRect(0, 0, VW, VH); x.fillStyle = `rgba(140,106,60,${.5 * al})`; for (let i = 0; i < pn(130); i++) { const X = W(hash2(i, 1) * VW - t * (240 + i % 5 * 40) - ox, VW + 30) - 15, Y = W(hash2(i, 2) * VH + Math.sin(t * 2 + i) * 8 - oy, VH); x.fillRect(X | 0, Y | 0, 5 + i % 7, 1); } }
  if (k === 'aurora') { x.globalAlpha = WV.a; for (let i = 0; i < VW; i += 2) { const h = 26 + Math.sin(i * .03 + t * .4) * 16 + Math.sin(i * .011 - t * .25) * 18, g = Math.sin(i * .02 + t * .3); x.fillStyle = g > .2 ? 'rgba(126,214,190,.22)' : 'rgba(172,150,226,.2)'; x.fillRect(i, 0, 2, h + 12); x.fillRect(i, 0, 2, h * .6); } x.globalAlpha = 1; }
  if (G.wxw) { const w = G.wxw, u = 1 - w.t / w.T, X = w.x * 16 - ox, Y = w.y * 16 - oy; x.strokeStyle = t * 12 % 2 < 1 ? '#fff3c4' : '#a8323c'; x.beginPath(); x.ellipse(X, Y + 4, 27 * (1.25 - u * .25), 17 * (1.25 - u * .25), 0, 0, TAU); x.stroke(); for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 3; x.beginPath(); x.moveTo(X + Math.cos(a) * 24 * (1 - u), Y + 4 + Math.sin(a) * 15 * (1 - u)); x.lineTo(X + Math.cos(a) * 27, Y + 4 + Math.sin(a) * 17); x.stroke(); } }
  for (const b of BOLTS) { const X = b.x * 16 - ox, Y = b.y * 16 - oy, r = new RNG(b.s), pts = [[X + r.int(-30, 30), Math.min(-10, Y - 170)]]; const n = 11; for (let i = 1; i < n; i++) pts.push([lerp(pts[0][0], X, i / n) + r.int(-9, 9), lerp(pts[0][1], Y, i / n)]); pts.push([X, Y]); const a = b.t > .26 || b.t < .18 && b.t > .1 ? 1 : .35; for (const [w, c] of [[5, 'rgba(190,206,255,.35)'], [3, '#f3dc94'], [1, '#ffffff']]) { x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); if (w < 5) for (const i of [3, 6]) { const s = r.int(0, 1) * 2 - 1; x.moveTo(...pts[i]); x.lineTo(pts[i][0] + s * 14, pts[i][1] + 16); x.lineTo(pts[i][0] + s * 20, pts[i][1] + 34); } x.stroke(); } x.globalAlpha = 1; x.lineWidth = 1; }
  if (FLASH > .02 && !REDUCED && !SET.gentle) { x.fillStyle = `rgba(236,240,255,${(FLASH * (BOLTS.length ? .55 : .7) * (inn ? .4 : 1)).toFixed(3)})`; x.fillRect(0, 0, VW, VH); }
}

// ---------- приборы и наблюдения ----------
tc('t_meteo', 'Метеорология', 1, 70, { glass: 3, paper: 4 }, ['t_glass'], 'Флюгер, барометр, громоотвод'); tc('t_synop', 'Синоптика', 2, 190, { lens: 2, parts: 3, paper: 8 }, ['t_meteo', 't_mech'], 'Метеостанция: карта фронтов и прогноз на двое суток');
bl('barrel', 'Бочка для дождя', 4, { plank: 5, rope: 1 }, { solid: 1, station: 'barrel', wx: 1, lab: 1, d: 'Копит чистую дождевую воду. В засуху поит грядки.' }); bl('vane', 'Флюгер', 4, { plank: 2, iron: 1 }, { solid: 1, station: 'vane', wx: 1, tech: 't_meteo', lab: 1, d: 'Ветер и погода на ближайшие часы.' });
bl('baro', 'Барометр', 3, { glass: 2, copper: 2, plank: 1 }, { solid: 1, station: 'baro', wx: 1, tech: 't_meteo', lab: 2, d: 'Давление и прогноз на полсуток.' }); bl('mets', 'Метеостанция', 5, { parts: 4, lens: 2, glass: 4, paper: 6, plank: 6 }, { solid: 1, station: 'mets', wx: 1, tech: 't_synop', lab: 5, d: 'Карта фронтов и прогноз на двое суток.' });
bl('lrod', 'Громоотвод', 5, { iron: 5, copper: 4 }, { solid: 1, station: 'lrod', wx: 1, tech: 't_meteo', lab: 2, d: 'Забирает молнии на 22 клетки вокруг и отдаёт заряд в сеть.' });
{ const W1 = '#8a6f55', W2 = '#6d5541', W3 = '#b39372', M1 = '#9aa3b2', M2 = '#5f6b7d', box = (F, x, y, w, h, a, b) => { F(INK, x, y, w, h); F(a, x + 1, y + 1, w - 2, Math.max(1, h * .45 | 0)); F(b, x + 1, y + 1 + (h * .45 | 0), w - 2, h - 2 - (h * .45 | 0)); };
  Object.assign(BD, {
    barrel: F => { F(INK, 2, 14, 12, 17); F(W3, 3, 15, 4, 15); F(W1, 7, 15, 3, 15); F(W2, 10, 15, 3, 15); F(INK, 2, 19, 12, 1); F(INK, 2, 26, 12, 1); F('#6f93b5', 3, 14, 10, 2); F('#c4d8e6', 4, 14, 4, 1); },
    vane: F => { F(INK, 7, 9, 2, 22); F(W1, 7, 12, 1, 18); F(INK, 1, 7, 14, 1); F('#a8323c', 1, 5, 4, 2); F('#a8323c', 1, 8, 4, 2); F(M1, 12, 6, 2, 3); F(INK, 6, 1, 5, 4); F('#d9a63a', 7, 2, 3, 2); F(INK, 10, 0, 1, 1); F(INK, 6, 0, 1, 1); F(INK, 4, 30, 8, 1); },
    baro: F => { box(F, 2, 10, 12, 21, W3, W1); F(INK, 4, 13, 8, 8); F('#f4f4f0', 5, 14, 6, 6); F('#a8323c', 8, 14, 1, 3); F(INK, 7, 17, 2, 1); F(M1, 7, 22, 2, 7); F('#a8323c', 7, 25, 2, 4); },
    mets: F => { for (const X of [2, 13]) F(INK, X, 18, 1, 13); F(INK, 1, 8, 14, 11); for (let i = 0; i < 4; i++) { F('#f4f4f0', 2, 9 + i * 2, 12, 1); F('#c6cbd5', 2, 10 + i * 2, 12, 1); } F(INK, 7, 1, 1, 7); F(INK, 3, 2, 9, 1); F(M2, 2, 1, 2, 3); F(M2, 11, 1, 2, 3); F('#d9a63a', 6, 12, 3, 3); },
    lrod: F => { F(INK, 7, 0, 2, 31); F(M1, 7, 1, 1, 29); F('#d9a63a', 6, 0, 4, 2); F('#c27b4c', 9, 8, 1, 20); F(INK, 3, 28, 10, 3); F(M2, 4, 29, 8, 1); for (const y of [9, 16, 23]) F(INK, 5, y, 6, 1); },
  }); }
const WXLEAD = { vane: 1, baro: 3, mets: 12 };
const wbook = () => G.wxb || (G.wxb = { n: 0, seen: {}, last: -1 }), wxErr = tool => .17 * (.28 + .72 * Math.exp(-wbook().n / 14)) * (tool === 'mets' ? .62 : 1);
const forecast = (tool, n0, j, x, y) => wxSeg(n0 + j, x, y, (hash2(n0 + j, n0, 71) - .5) * 2 * wxErr(tool) * Math.sqrt(j)); // ошибка растёт с дальностью и тает с опытом
function wxAcc(tool, x, y) { const n = segNow(), J = WXLEAD[tool]; let a = 0, b = 0; for (let k = 1; k <= 40; k++) { const j = 1 + k % J; if (n - k - j < 0) continue; b++; if (forecast(tool, n - k - j, j, x, y).k === wxSeg(n - k, x, y).k) a++; } return b > 5 ? a / b : null; } // считается по прошлым дням, а не назначается
function observe() {
  const w = wbook(), n = segNow(); if (w.last === n) return; w.last = n; w.n++; const nw = !w.seen[G.wx.k]; w.seen[G.wx.k] = (w.seen[G.wx.k] || 0) + 1; addRP(nw ? 8 : 2, 1); xp('science', 2); sfx('page'); toast(nw ? tr`Новое в журнале погоды: ${WEATHERS[G.wx.k].name}. +8 знаний` : tr('Наблюдение записано. +2 знания'), 'good');
}
function useWx(D, i, c) {
  const d = G.lv[0].data.get(i) || {}; if (D.id === 'barrel') { const q = Math.floor(d.q || 0), n = Math.min(q, have('flask')); return actionMenu(tr`Бочка: ${q} из 40`, [[tr('Напиться'), () => { if (q < 2) return toast(tr('Бочка пуста. Ждите дождя.'), 'bad'); d.q -= 2; G.lv[0].data.set(i, d); G.p.water = Math.min(100, G.p.water + 45); sfx('drink'); }], [tr`Наполнить фляги (${n})`, () => { if (!n) return toast(q ? tr('Нет пустых фляг') : tr('Бочка пуста. Ждите дождя.'), 'bad'); d.q -= n; G.lv[0].data.set(i, d); take('flask', n); give('water', n); sfx('drink'); }]]); }
  if (D.id === 'lrod') return toast(c?.chg > 0 ? tr`Громоотвод: заряда ещё на ${Math.ceil(c.chg)} ч` : tr('Громоотвод ждёт грозы'), 'info'); openUI('weather', { tool: D.id });
}
