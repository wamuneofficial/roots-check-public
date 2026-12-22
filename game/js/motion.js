'use strict';
// ================= ДВИЖЕНИЕ, часть 2: плащ на бегу, позы кота, станки за работой, гибель врагов, прибой, дым. Только картинка =================
// ---------- герой: сидит, спит, ест, пьёт, несёт мешок ----------
const HPZ = { idle: 0, warm: 0, wt: 0, a: null, bl: 0, k: '' }; // что сейчас изображает герой
const poseAct = (k, id, T = 1.1) => { HPZ.a = { k, id, t: 0, T }; if (k === 'wait') { HPZ.a = null; HPZ.idle = 9; } };
function poseTick(p, dt) { // решает, какую позу показать. Любое дело сразу поднимает кота
  const busy = p.moving || p.dead || p.dash > 0 || p.climb || p.atkT > 0 || p.fish || p.draw > 0 || p.crouch || p.boat || p.horse && G.cur === 0 || G.hitFlash > 0 || HV.t < HV.T, a = HPZ.a; if (a && (a.t += dt) > a.T) HPZ.a = null; if (busy) { HPZ.idle = 0; if (a && a.k === 'sleep') HPZ.a = null; } else HPZ.idle += dt;
  if ((HPZ.wt -= dt) < 0) { HPZ.wt = .6; HPZ.warm = HPZ.idle > 1 && G.cur !== 2 && nearHeat(lvl(), p.x, p.y) ? 1 : 0; }
  const w = p.dash > 0 ? 3 : p.moving ? p.horse && G.cur === 0 ? 3 : p.run ? 2.2 : WND.p > 1.4 && !G.cur ? 1 : 0 : WND.p > 1.7 && !G.cur ? 1 : 0; HPZ.bl += (w - HPZ.bl) * (1 - Math.exp(-dt * (w > HPZ.bl ? 9 : 4)));
  HPZ.k = busy ? '' : p.curl || HPZ.a?.k === 'sleep' || HPZ.warm && HPZ.idle > 28 && isNight() ? 'sleep' : HPZ.warm && HPZ.idle > 3.2 || HPZ.idle > 50 ? 'sit' : '';
}
const _psz = new Map(), PAWC = '#6b6470', TAILC = '#3d3a44';
function poseSprite(o, dir, k, f) { // сидя: голова та же, ниже свёрнутый плащ, лапы и хвост. Спит: клубок
  const key = [o.col, o.hood, o.pat, o.face, o.eye, o.helm, dir, k, f].join(); let c = _psz.get(key), x; if (c) return c; if (_psz.size > 160) _psz.clear(); const D = shade(o.col, -.42), Lc = shade(o.col, .16);
  if (k === 'sit') {
    [c, x] = mkCanvas(24, 27); const s = cloakSprite(o, dir, 0), W = [9, 11, 12, 13, 14, 15, 15, 14], back = dir === 'up' || dir === 'su'; W.forEach((w, j) => { const a = 12 - (w >> 1), y = 18 + j; x.fillStyle = INK; x.fillRect(a - 1, y, w + 2, 1); x.fillStyle = o.col; x.fillRect(a, y, w, 1); x.fillStyle = D; x.fillRect(a + w - 3 + (j >> 2), y, 2, 1); if (j > 2) x.fillRect(12 - (j & 1), y, 1, 1); x.fillStyle = Lc; x.fillRect(a + 1, y, 1, 1); }); x.fillStyle = INK; x.fillRect(5, 26, 14, 1);
    if (!back) { x.fillStyle = INK; x.fillRect(8, 23, 8, 3); x.fillStyle = PAWC; x.fillRect(9, 24, 2, 1); x.fillRect(13, 24, 2, 1); } x.fillStyle = INK; const tw = f & 1; for (const [X, Y] of [[19, 24], [20, 23], [21, 22], [21, 21 - tw], [20, 20 - tw]]) x.fillRect(X, Y, 2, 2); x.fillStyle = TAILC; for (const [X, Y] of [[19, 24], [20, 23], [21, 22], [21, 21 - tw]]) x.fillRect(X, Y, 1, 1);
    x.drawImage(s, 0, 0, 18, 17, 3, 3 + (f > 1 ? 1 : 0), 18, 17);
  } else {
    [c, x] = mkCanvas(26, 18); const b = f & 1; for (let y = 0; y < 12 + b; y++) { const u = (y + .5) / (12 + b) * 2 - 1, w = Math.round(11 * Math.sqrt(1 - u * u * .92)); x.fillStyle = INK; x.fillRect(12 - w, 5 - b + y, w * 2 + 1, 1); if (y > 0 && y < 11 + b) { x.fillStyle = y < 3 ? Lc : y > 7 ? D : o.col; x.fillRect(13 - w, 5 - b + y, w * 2 - 1, 1); if (o.pat === 1 && y % 3 === 0) { x.fillStyle = D; x.fillRect(14 - w, 5 - b + y, w * 2 - 3, 1); } } }
    x.fillStyle = D; for (let k = 0; k < 7; k++) x.fillRect(13 + k, 8 + (k * k >> 3), 1, 1); // складка
    const hx = 2, hy = 7; x.fillStyle = INK; x.fillRect(hx, hy, 10, 9); x.fillRect(hx + 1, hy - 1, 8, 11); x.fillRect(hx + 1, hy - 3, 3, 3); x.fillRect(hx + 6, hy - 3, 3, 3); x.fillStyle = o.col; x.fillRect(hx + 1, hy, 8, 3); x.fillRect(hx + 2, hy - 2, 1, 2); x.fillRect(hx + 7, hy - 2, 1, 2); x.fillStyle = '#07070a'; x.fillRect(hx + 1, hy + 3, 8, 5); x.fillStyle = shade(o.eye, -.4); x.fillRect(hx + 2, hy + 5, 2, 1); x.fillRect(hx + 6, hy + 5, 2, 1);
    x.fillStyle = INK; for (let k = 0; k < 12; k++) x.fillRect(8 + k, 14 + (k < 3 ? 1 : 0), 2, 3); x.fillStyle = TAILC; for (let k = 0; k < 11; k++) x.fillRect(9 + k, 15 + (k < 3 ? 1 : 0), 1, 1);
  }
  _psz.set(key, c); return c;
}
function heroPose(x, p, t, al) { // рисует позу вместо стоящего кота. Возвращает true, если нарисовал
  const k = HPZ.k; if (!k) return false; const f = k === 'sleep' ? Math.sin(t * 1.6) > 0 ? 1 : 0 : (Math.sin(t * 1.1) > .86 ? 1 : 0) + (Math.sin(t * 1.7) > .2 ? 2 : 0), s0 = poseSprite(heroLook(p), lookDir(p), k, REDUCED ? 0 : f), s = p.face < 0 ? flip(s0) : s0; x.globalAlpha = al;
  if (k === 'sleep') { x.drawImage(s, HX - 13, HY - 10); if (!REDUCED) for (let q = 0; q < 2; q++) { const u = (t * .45 + q * .5) % 1; x.globalAlpha = al * Math.sin(u * Math.PI); x.fillStyle = darkness() > .4 || G.cur ? '#f4f4f0' : INK; const X = HX - 6 * (p.face < 0 ? -1 : 1) + Math.sin(u * 5) * 2 | 0, Y = HY - 14 - u * 13 | 0; x.fillRect(X, Y, 4, 1); x.fillRect(X + 2, Y + 1, 1, 1); x.fillRect(X + 1, Y + 2, 1, 1); x.fillRect(X, Y + 3, 4, 1); } } else x.drawImage(s, HX - 12, HY - 20); x.globalAlpha = 1; return true;
}
const _sack = {}; function sackSpr(big) { if (_sack[big]) return _sack[big]; const w = big ? 13 : 11, h = big ? 14 : 11, [c, x] = mkCanvas(w, h); for (let y = 0; y < h; y++) { const u = y < 3 ? .34 + y * .1 : 1 - Math.pow((y - h * .66) / (h * .66), 2) * .5, q = Math.max(1, Math.round((w / 2 - .5) * Math.min(1, u))); x.fillStyle = INK; x.fillRect((w >> 1) - q, y, q * 2 + 1, 1); if (y && y < h - 1) { x.fillStyle = y > h * .7 ? '#7a6148' : '#a98a68'; x.fillRect((w >> 1) - q + 1, y, q * 2 - 1, 1); } } x.fillStyle = '#6d3a32'; x.fillRect((w >> 1) - 1, 2, 3, 1); x.fillStyle = '#c4a682'; x.fillRect((w >> 1) - 2, 5, 1, big ? 5 : 3); x.fillStyle = '#7a6148'; x.fillRect((w >> 1) + 2, 6, 1, big ? 4 : 2); return _sack[big] = c; }
let _ldT = -9, _ldV = 0; const heroLoad = () => { if (Math.abs((G.clock || 0) - _ldT) > .5) { _ldT = G.clock || 0; _ldV = load(); } return _ldV; };
function heroSack(x, p, px, py, front) { // мешок за спиной: виден, когда груз больше половины
  const l = heroLoad(); if (l < .55 || p.boat || HPZ.k) return; const d = lookDir(p), back = d === 'up' || d === 'su'; if (back !== front) return; const big = l > .95 ? 1 : 0, s = sackSpr(big), f = p.dir === 'side' || d === 'sd' || d === 'su' ? p.face < 0 ? 1 : -1 : 0, w = s.width >> 1; if (f) x.drawImage(s, px + 9 + f * (big ? 8 : 7) - w, py + 12 - (big ? 2 : 0)); else x.drawImage(s, px + 9 - w, py + (back ? 13 : 10) - (big ? 2 : 0));
}
function heroMeal(x, p, px, py) { // еда у рта: укус, крошки. Питьё: склянка наклоняется
  const a = HPZ.a, d = lookDir(p); if (!a || a.k === 'sleep' || !a.id || d === 'up' || d === 'su') return; const s = itemIcon(a.id), u = a.t / a.T, f = p.face < 0 ? -1 : 1, X = px + 9 + f * (p.dir === 'side' ? 7 : 4), Y = py + 15 + (HPZ.k === 'sit' ? 4 : 0); if (a.k === 'eat') { const n = Math.min(2, u * 3 | 0), b = Math.sin(u * 3 * Math.PI) > .6 ? -1 : 0, w = 10 - n * 3; x.drawImage(s, 0, 0, s.width * w / 10, s.height, X - 5 | 0, Y - 4 + b, w, 10); if (a.n !== n) { a.n = n; for (let k = 0; k < 3; k++) fx({ k: 'p', x: p.x + f * .25, y: p.y - .3, vx: rfloat(-.6, .6), vy: rfloat(-.9, -.2), g: 5, t: .35, c: ITEMS[a.id].col || '#d1ab4e' }); } }
  else { x.save(); x.translate(X, Y); x.rotate(-f * .9 * Math.sin(Math.PI * Math.min(1, u * 1.2))); x.drawImage(s, -5, -7, 10, 10); x.restore(); }
}

// ---------- жители: сон ночью и дело у станка ----------
const NAPS = [[0, -.4], [-1, -.85], [.9, -.75], [-.1, -1.25], [-1.1, -.1]];
function dozing(e) { // спит ли житель и где: -1 свернулся на полу, иначе номер клетки с кроватью. Пересчёт дважды в секунду
  const now = G.clock || 0, n = G.npc[e.npc]; if (Math.abs(now - (e.zt ?? -9)) < .5) return e.zz != null && G.talk !== e.npc; e.zt = now; e.zz = null; if (!n || e.foe || e.scare > 0 || e.kb > 0 || G.p.comp === n.id || (VIS.get(e)?.m || 0) > .12) return false; const L = lvl();
  if (e.abed) e.zz = Math.floor(e.y - .1) * L.w + (e.x | 0); else if (e.wk) { const c = G.col.find(c => c.id === e.wk[0]), w = e.wk[1], b = c && SLEEPY() && !isSol(c, w) && c.beds && c.beds[c.workers.slice(0, c.workers.indexOf(w)).filter(v => !isSol(c, v)).length]; if (b && b.i != null && !b.up && dist(e.x, e.y, b.i % L.w + .5, (b.i / L.w | 0) + 1.35) < 1) e.zz = b.i; }
  else if (n.set >= 0 && !G.cur && isNight() && n.role !== 'guard' && dist(e.x, e.y, n.hx, n.hy) < .7) { let k = 0; for (let q = n.set * 20; q < n.id; q++) { const m = G.npc[q]; if (m && !m.dead && !m.gone && m.role !== 'guard' && m.hx === n.hx && m.hy === n.hy) k++; } e.zz = -1; e.zq = NAPS[k % NAPS.length]; }
  return e.zz != null && G.talk !== e.npc;
}
function dozeDraw(x, e, n, px, py, ox, oy, t) { // в кровати видна голова на подушке, на полу спит клубком
  const V = VIS.get(e); if (V) V.o = null; const s0 = poseSprite(n.look, 'down', 'sleep', !REDUCED && Math.sin(t * 1.5 + n.id) > 0 ? 1 : 0), L = lvl(); let X, Y; if (e.zz >= 0) { X = e.zz % L.w * 16 - ox + 3; Y = (e.zz / L.w | 0) * 16 - oy - 4; x.drawImage(s0, 2, 4, 10, 12, X, Y, 10, 12); } else { const l = n.id & 1, s = l ? flip(s0) : s0; px += e.zq[0] * 16; py += e.zq[1] * 16; X = Math.round(px) - 13; Y = Math.round(py) - 10; x.fillStyle = 'rgba(40,46,60,.3)'; x.fillRect(X + 2, Y + 16, 21, 2); x.drawImage(s, X, Y); if (V) { V.s = s; V.o = [X, Y, s.width, s.height]; } if (l) X += 14; }
  if (REDUCED) return; const u = (t * .4 + n.id * .37) % 1; x.globalAlpha = Math.sin(u * Math.PI); x.fillStyle = '#f4f4f0'; X = X + 5 + Math.sin(u * 5) * 2 | 0; Y = Y - 3 - u * 11 | 0; x.fillRect(X, Y, 4, 1); x.fillRect(X + 2, Y + 1, 1, 1); x.fillRect(X + 1, Y + 2, 1, 1); x.fillRect(X, Y + 3, 4, 1); x.globalAlpha = 1;
}
function workPose(e, v, t) { // мастер у станка: лицом к делу, наклоняется в такт. [сторона, влево, сдвиг по x, сдвиг по y]
  const a = e.wk && e.wk[1].at; if (typeof a !== 'number' || v.m > .12 || G.talk === e.npc || !WKS.on.has(a)) return null; const w = G.lv[0].w, dx = a % w + .5 - e.x, dy = (a / w | 0) + .5 - e.y; if (Math.hypot(dx, dy) > 2) return null; const sd = Math.abs(dx) > Math.abs(dy) * .8, u = REDUCED ? 0 : Math.sin(t * 5.5 + e.npc * 1.7) > .1 ? 1 : 0; return [sd ? 'side' : dy < 0 ? 'up' : 'down', sd && dx < 0, sd ? u * Math.sign(dx) : 0, sd ? u : -u];
}

// ---------- станки: что сейчас в работе ----------
const WKS = { t: -9, on: new Set(), hand: '' }, _wkd = new Map();
function workScan(t) { // раз в полсекунды: где стоит рабочий, где есть ток, что мастерит сам игрок
  if (Math.abs(t - WKS.t) < .5) return; WKS.t = t; const on = WKS.on; on.clear(); const L = G.lv[0], h = hourOf(), dayT = h >= 7 && h < 19; if (!G.cur) for (const c of G.col) { if (dist(c.x, c.y, G.p.x, G.p.y) > c.r + 34) continue; if (dayT) for (const w of c.workers) if (typeof w.at === 'number') on.add(w.at); for (const i of c.sta || []) { const D = BLK[L.blk[i]]; if (!D) continue; if (D.kw < 0 && (c.eff ?? 0) > .2 && !L.data.get(i)?.off && !facIdle(c, i)) on.add(i); if (D.id === 'steam' && c.kwS > 0 && !L.data.get(i)?.off) on.add(i); } }
  WKS.hand = craftQ.length ? craftQ[0].r.st : ''; if (WKS.hand && WKS.hand !== 'hand') { const l = lvl(), p = G.p; let b = null; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const X = (p.x | 0) + u, Y = (p.y | 0) + v; if (!l.in(X, Y)) continue; const i = l.i(X, Y), D = BLK[l.blk[i]]; if (D && (D.station === WKS.hand || D.id === 'kitchen' && WKS.hand === 'fire') && (!b || Math.hypot(u, v) < b[1])) b = [i, Math.hypot(u, v)]; } if (b) on.add(b[0]); }
}
const spk = (X, Y, c, n = 3, g = 6) => { for (let k = 0; k < n; k++) fx({ k: 'p', x: X + rfloat(-.1, .1), y: Y, vx: rfloat(-1.6, 1.6), vy: rfloat(-2, -.7), g, t: rfloat(.2, .4), c }); };
// каждый станок: F(цвет, x, y, w, h) поверх готового спрайта, u: время с личным сдвигом, X, Y: клетка, r(в секунду): случай без зависимости от частоты кадров
const WORKFX = {
  anvil: (F, u, X, Y, r, d) => { const q = u * 1.5 % 1, y = q < .75 ? lerp(13, 3, smooth(q / .75)) : lerp(3, 13, (q - .75) / .25), n = u * 1.5 | 0; F('#d8743c', 4, 18, 6, 1); F('#f3c44e', 5, 18, 3, 1); F(INK, 5, y | 0, 6, 4); F('#9aa3b2', 6, (y | 0) + 1, 4, 2); F('#8a6f55', 11, (y | 0) + 1, 4, 1); if (q > .95 && d.n !== n) { d.n = n; spk(X + .45, Y + .15, '#f3c44e', 4); spk(X + .45, Y + .15, '#fff3c4', 2); } },
  bench: (F, u, X, Y, r) => { const q = Math.round(Math.sin(u * 7) * 3); F(INK, 2 + q, 14, 9, 3); F('#c9d0da', 3 + q, 15, 7, 1); F('#8a6f55', 10 + q, 13, 2, 3); if (r(5)) spk(X + .5, Y + .1, '#d6bb94', 1, 4); },
  loom: (F, u) => { const q = u * 1.1 % 2, a = q < 1 ? q : 2 - q, y = 13 + (u * 1.1 | 0) % 5 * 2; F('#d9a63a', 3 + a * 7 | 0, y, 3, 1); F('#8a6f55', 3, 23 + (u * 2.2 | 0) % 2, 10, 1); for (let k = 0; k < 5; k++) F(k % 2 === (u * 2.2 | 0) % 2 ? '#c9c2b2' : '#8d8d92', 3 + k * 2, 26, 1, 3); },
  alch: (F, u, X, Y, r) => { for (const [x0, y0, h, c] of [[3, 18, 4, '#f2a0a8'], [10, 18, 5, '#c9e69a']]) for (let k = 0; k < 2; k++) { const v = (u * .8 + k * .5 + x0 * .07) % 1; F(c, x0 + (k * 2 + (u | 0)) % 3, y0 - v * h | 0, 1, 1); } if (r(1.2)) puff(X + .7, Y - .6, '#a8bf8e', 3, .9); },
  lab: (F, u, X, Y, r) => { for (let k = 0; k < 3; k++) { const v = (u * .7 + k * .33) % 1; F('#e8fff4', 2 + (k * 2 + (u | 0)) % 4, 12 - v * 4 | 0, 1, 1); F('#ffffff', 10 + (k + (u * 2 | 0)) % 4, 12 - v * 6 | 0, 1, 1); } F((u * 3 | 0) % 2 ? '#c6f08a' : '#5d7a4a', 2, 24, 2, 2); F((u * 2 | 0) % 3 ? '#a8323c' : '#ff8a94', 5, 24, 2, 2); F('#2d4a40', 10, 24, 3, 3); for (let k = 0; k < 3; k++) F('#d8fff0', 10 + k, 26 - Math.abs(Math.sin(u * 5 + k * 1.3)) * 2 | 0, 1, 1); if (hash2(u * 9 | 0, 4) > .8) for (let k = 0; k < 4; k++) F('#cfe6ff', 6 + k, 7 + hash2(u * 9 | 0, k) * 4 | 0, 1, 1); if (r(1.3)) puff(X + (chance(.5) ? .25 : .75), Y - 1, '#dfeee8', 3, 1.1); },
  comp: (F, u) => { F('#0e1512', 2, 8, 12, 10); for (let k = 0; k < 4; k++) { const n = (u * 2 | 0) + k; F(n % 3 ? '#9ed8c0' : '#f4f4f0', 3, 9 + k * 2, 2 + n * 5 % 9, 1); } F((u * 4 | 0) % 2 ? '#d9a63a' : '#6d5520', 13, 23, 1, 1); },
  desk: (F, u) => { const q = u * 1.3 % 3 * 1.4 | 0, v = Math.sin(u * 14) > 0 ? 0 : 1; F(INK, 4 + q, 15 + v, 1, 4); F('#f4f4f0', 5 + q, 12 + v, 1, 4); },
  kitchen: (F, u, X, Y, r) => { F((u * 8 | 0) % 2 ? '#fff3c4' : '#f3c44e', 5 + (u * 9 | 0) % 5, 24, 2, 3); if (Math.sin(u * 13) > .3) { F(INK, 9, 10, 5, 1); } if (r(2.4)) puff(X + .75, Y - .4, '#e4e6e8', 4, 1.1); },
  akitchen: (F, u, X, Y, r) => { const v = Math.sin(u * 3) > 0 ? 1 : 0; F('#9aa3b2', 10, 11 + v, 4, 2); if (r(1.4)) puff(X + .5, Y - .3, '#e4e6e8', 3, .9); },
  furnace: (F, u, X, Y, r) => { F((u * 6 | 0) % 2 ? '#ffe9a8' : '#f3c44e', 6, 25, 4, 3); if (r(1)) spk(X + .5, Y + .6, '#f3c44e', 2, 3); },
  esmelt: (F, u) => { const v = Math.sin(u * 5) > 0; F(v ? '#ffffff' : '#ffe9a8', 5, 20, 6, 4); F(v ? '#9fe26a' : '#5d7a4a', 5, 12, 2, 2); },
  steam: (F, u) => { const q = Math.sin(u * 6) > 0 ? 1 : 0; F(INK, 9, 11 - q, 5, 3); F('#c9d0da', 10, 12 - q, 3, 1); F((u * 7 | 0) % 2 ? '#ffe9a8' : '#f3c44e', 10, 25, 3, 3); },
  drill: (F, u, X, Y, r) => { const q = u * 9 % 4 | 0; for (let y = 0; y < 12; y++) F((y + q) % 4 < 2 ? '#c9d0da' : '#5f6b7d', 6, 19 + y, 4, 1); if (r(5)) spk(X + .5, Y + .9, '#9a8a74', 1, 5); if (r(1.5)) puff(X + .5, Y + .8, '#a99c88', 3, .7); },
  afab: (F, u) => { const q = u * 6 % 4 | 0; F('#3d434f', 1, 22, 14, 3); for (let k = 0; k < 4; k++) F('#9aa3b2', 1 + (k * 4 + q) % 14, 23, 2, 1); F('#d9a63a', 1 + (u * 5 | 0) % 11, 19, 4, 3); const v = Math.max(0, Math.sin(u * 3)) * 3 | 0; F('#5f6b7d', 5, 14, 2, v); F('#a8323c', 5, 14 + v, 2, 2); },
  afarm: (F, u) => { for (let k = 0; k < 4; k++) F('#8fb0d2', 2 + k * 4, 12 + (u * 9 + k * 3 | 0) % 10, 1, 2); },
  rig: (F, u, X, Y, r) => { const q = u * 7 % 4 | 0; for (let y = 0; y < 18; y++) F((y + q) % 4 < 2 ? '#c9d0da' : '#5f6b7d', 7, 7 + y, 2, 1); F((u * 2 | 0) % 2 ? '#ff8a94' : '#a8323c', 7, 1, 2, 2); if (r(4)) spk(X + .5, Y + .75, '#9a8a74', 2, 5); if (r(1.2)) puff(X + .5, Y + .6, '#a99c88', 3, .8); },
  asm: (F, u, X, Y, r) => { const q = u * 6 % 4 | 0, v = Math.abs(Math.sin(u * 3)) * 3 | 0; for (let k = -1; k < 4; k++) { const a = 1 + k * 4 + q; if (a > 0 && a < 13) F('#d9a63a', a, 26, 3, 3); } F(INK, 7, 15, 2, 1 + v); F('#9ed8c0', 6, 16 + v, 4, 1); F((u * 5 | 0) % 2 ? '#d8fff0' : '#24332c', 12, 16, 1, 1); if (v === 2 && r(4)) spk(X + .5, Y + .2, '#f3c44e', 1, 4); },
  atree: (F, u, X, Y, r) => { const v = u * .6 % 2, a = 2 + (v < 1 ? v : 2 - v) * 10 | 0; F(INK, a, 24, 3, 2); F('#c9d0da', a, 23, 3, 1); if (r(2)) spk(X + a / 16, Y + .4, '#d6bb94', 1, 4); },
  lumber: (F, u, X, Y, r) => { if (r(1.5)) spk(X + .8, Y + .1, '#d6bb94', 2, 5); }, quarry: (F, u) => { const v = (u * .25 % 1) * 8 | 0; F('#8a6f55', 7, 16, 1, 3 + v); F(INK, 5, 19 + v, 6, 3); F('#85858f', 6, 19 + v, 4, 2); }, drone: (F, u) => { for (const a of [0, 10]) F((u * 20 | 0) % 2 ? '#c9d0da' : INK, a, 9, 6, 1); F((u * 2 | 0) % 2 ? '#ff8a94' : '#a8323c', 7, 13, 2, 1); }
};
const perSec = q => chance(q * FDT);
function workDraw(x, D, i, px, py, X, Y, t) { const f = WORKFX[D.id]; if (!f || REDUCED || !WKS.on.has(i)) return; let d = _wkd.get(i); if (!d) { if (_wkd.size > 200) _wkd.clear(); _wkd.set(i, d = {}); } f((a, u, v, w = 1, h = 1) => { if (h <= 0) return; x.fillStyle = a; x.fillRect(px + u, py + v, w, h); }, t + hash2(X, Y, 31) * 9, X, Y, perSec, d); }

// ---------- дым: клубы, которые растут, светлеют и уходят по ветру ----------
const _pf = new Map(); function puffSpr(c, r) { const k = c + r; let s = _pf.get(k), x; if (s) return s; [s, x] = mkCanvas(r * 2 + 1, r * 2 + 1); x.fillStyle = c; for (let y = -r; y <= r; y++) for (let a = -r; a <= r; a++) { const d = Math.hypot(a, y) / (r + .3); if (d < .72 || d < 1 && hash2(a + 9, y + 9, r) > (d - .6) * 2.2) x.fillRect(a + r, y + r, 1, 1); } _pf.set(k, s); return s; }
function puff(X, Y, c, r = 4, T = 1.6) { if (REDUCED || SET.few && chance(.6)) return; T *= rfloat(.8, 1.2); fx({ k: 'm', x: X, y: Y, vx: (G.cur ? 0 : WND.dir * WND.p * .7) + rfloat(-.15, .15), vy: -rfloat(.75, 1.1), g: .32, t: T, T, r, c }); }
function drawPuff(x, f, px, py) { const u = 1 - f.t / f.T, s = puffSpr(f.c, Math.max(1, Math.round(lerp(1.4, f.r, Math.sqrt(u))))); x.globalAlpha = .55 * Math.min(1, u * 5) * (1 - u); x.drawImage(s, Math.round(px - s.width / 2), Math.round(py - s.height / 2)); x.globalAlpha = 1; }
const SMK = { campfire: [.5, .1, 4, 1.7, '#9a9aa4'], vfire: [.5, .1, 4, 1.7, '#9a9aa4'], hearth: [.5, -.35, 4, 1.6, '#8d8d96'], furnace: [.5, -.9, 5, 2, '#7a7a84'], steam: [.25, -1.05, 5, 1.7, '#8d8d96'] };
function smokeAt(D, i, X, Y) { // на кадр для видимого очага: темп не зависит от частоты кадров
  const q = SMK[D.id]; if (!q || D.id === 'steam' && !WKS.on.has(i)) return; const op = D.id === 'campfire' || D.id === 'vfire', wet = !G.cur && WETS.has(WV.k) && op; if (perSec(D.id === 'furnace' && WKS.on.has(i) || wet || D.id === 'steam' ? 3 : 1.7)) puff(X + q[0], Y + q[1], wet ? '#dfe6ea' : q[4], q[2], q[3]); if (op && perSec(1.6)) fx({ k: 'p', x: X + rfloat(.35, .65), y: Y + .1, vx: WND.dir * WND.p * .5 + rfloat(-.3, .3), vy: -rfloat(1, 1.7), g: -.2, t: rfloat(.5, 1), c: pick(FLC) });
}
function homeSmoke(s, X, Y) { const h = hourOf(); if (!(h > 5.5 && h < 9 || h > 16.5 && h < 22.5) || !perSec(2.3) || hash2(X, Y, 88) > .75) return; puff(X + .5, Y + 1.25 - s.height / 16, '#a0a0aa', 5, 2.4); } // дома топят утром и вечером

// ---------- гибель: латы рассыпаются, звери валятся набок, плащ оседает ----------
const dieT = e => { const m = MOBS[e.k]; return e.t === 'npc' || !m || e.k === 'bandit' ? .75 : m.plant ? 1.15 : .95; };
function deathDraw(x, f, px, py) {
  const e = f.e, v = VIS.get(e), s = v && v.s; if (!s) return; const m = MOBS[e.k], u = 1 - f.t / f.T, sc = m?.big ? 1.35 : 1, W = s.width * sc, H = s.height * sc, fade = clamp((1 - u) / .35, 0, 1), sd = (e.wd || (e.wd = rnd())) * 97 | 0, fl = Math.max(0, 1 - u * 6);
  if (e.t !== 'npc' && m && (m.plant || e.k === 'golem')) { // латы и камень: куски разлетаются, отскакивают и лежат
    const nx = 3, ny = 4, cw = s.width / nx, ch = s.height / ny, T = u * f.T; x.globalAlpha = fade; for (let k = 0; k < nx * ny; k++) { const a = k % nx, b = k / nx | 0, h = hash2(k, sd, 1), g = hash2(k, sd, 2), y0 = H - (b + .5) * ch * sc, vx = (a - 1) * 16 + (h - .5) * 26 + (e.kx || 0) * 3, vy = 34 + g * 46; let z = y0 + vy * T - 210 * T * T, X = vx * T; if (z < 2) { const t0 = (vy + Math.sqrt(vy * vy + 840 * Math.max(0, y0 - 2))) / 420, r = Math.max(0, T - t0); X = vx * Math.min(T, t0 + .12); z = 2 + Math.max(0, 30 * (1 - g * .5) * r - 210 * r * r) - (k % 3) + 1; } x.drawImage(s, a * cw | 0, b * ch | 0, Math.ceil(cw), Math.ceil(ch), Math.round(px + (a - 1) * cw * sc + X - cw * sc / 2), Math.round(py + 7 - z - ch * sc / 2), Math.ceil(cw * sc), Math.ceil(ch * sc)); }
  } else if (e.t === 'npc' || e.k === 'bandit' || !m) { // пустой плащ оседает складками
    const q = smooth(Math.min(1, u * 1.7)), h = Math.max(4, H * (1 - q * .74)), w = W * (1 + q * .28); x.globalAlpha = fade; x.drawImage(s, Math.round(px - w / 2), Math.round(py + 7 - h), Math.round(w), Math.round(h));
  } else if (W > H * 1.05 && !m.fly) { // четвероногий: ноги подламываются, перекат на спину
    const q = Math.min(1, u * 2.8), k = q < .35 ? 1 - q * .9 : lerp(.68, -.82, smooth((q - .35) / .65)), z = Math.sin(Math.min(1, q) * Math.PI) * 3; x.save(); x.globalAlpha = fade; x.translate(Math.round(px), Math.round(py + 7 - z)); x.rotate(Math.sin(q * Math.PI) * .22 * (e.face < 0 ? -1 : 1)); x.scale(1, Math.abs(k) < .12 ? .12 : k); x.drawImage(s, Math.round(-W / 2), k < 0 ? 0 : Math.round(-H), Math.round(W), Math.round(H)); x.restore();
  } else { // остальные: подлом, падение набок, короткий отскок
    const q = Math.min(1, u * 2.6), a = (q < 1 ? q * q : 1 - Math.sin(Math.min(1, (u - .385) * 6) * Math.PI) * .07) * Math.PI / 2 * (e.face < 0 ? -1 : 1), z = m.fly ? 8 * (1 - q * q) : 0; x.save(); x.globalAlpha = fade; x.translate(Math.round(px), Math.round(py + 6 - z)); x.rotate(a * .92); x.drawImage(s, Math.round(-W / 2), Math.round(-H + (Math.abs(a) > .8 ? W * .16 : 0)), Math.round(W), Math.round(H)); x.restore();
  }
  if (fl > 0) { x.globalAlpha = fl * .8; x.drawImage(white(s), Math.round(px - W / 2), Math.round(py + 7 - H), Math.round(W), Math.round(H)); } x.globalAlpha = 1; if (!f.dn && u > .3) { f.dn = 1; for (let k = 0; k < pn(5); k++) puff(f.x + rfloat(-.4, .4), f.y + .3, G.cur ? '#55555f' : '#b9b3a4', 3, .6); if (m && m.plant) for (let k = 0; k < pn(6); k++) leafFall(f.x + rfloat(-.4, .4), f.y - rfloat(.1, .9), ['#5d7a4a', '#7fa04e']); }
}

// ---------- вода у берега: пена набегает и отходит, на глади играют блики ----------
const _fm = [], FMQ = [0, 1, 2, 3, 2, 1];
function foamOf(cn, f, dark) { // кадры прибоя для куска земли, рисуются при первом показе. cn._wat: где вода
  const M = cn._wat; if (!cn._fm) { const D = cn._fd = new Uint8Array(65536); for (let k = 0; k < 65536; k++) D[k] = M[k] ? 9 : 0; for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const k = y << 8 | x; if (x) D[k] = Math.min(D[k], D[k - 1] + 1); if (y) D[k] = Math.min(D[k], D[k - 256] + 1); } for (let y = 255; y >= 0; y--) for (let x = 255; x >= 0; x--) { const k = y << 8 | x; if (x < 255) D[k] = Math.min(D[k], D[k + 1] + 1); if (y < 255) D[k] = Math.min(D[k], D[k + 256] + 1); } cn._fm = []; _fm.push(cn); }
  if (cn._fm[f]) return cn._fm[f]; const [c, x] = mkCanvas(256, 256), im = x.createImageData(256, 256), d = im.data, D = cn._fd, W = dark ? [150, 158, 176] : [255, 255, 255]; for (let y = 0; y < 256; y++) for (let a = 0; a < 256; a++) { const k = y << 8 | a, q = D[k]; if (!q) continue; let o = 0; if (q < 9) { const n = hash2(a >> 3, y >> 3, 17), r = 2 + Math.round(f * 1.15 + n * 2); if (q === r && hash2(a >> 2, y >> 1, 23) > .24) o = 205 - f * 34; else if (q === r - 1 && hash2(a, y, 29) > .62) o = 105; } else if (hash2(a >> 2, y, 91 + f) > .9965) o = 170; if (o) { const z = k * 4; d[z] = W[0]; d[z + 1] = W[1]; d[z + 2] = W[2]; d[z + 3] = o; } } x.putImageData(im, 0, 0); return cn._fm[f] = c;
}
function drawFoam(x, L, vis, t) { // vis: [кусок, x, y] на экране
  if (REDUCED || SET.few || !vis.length) return; const u = t * 1.35; for (const [cn, X, Y] of vis) x.drawImage(foamOf(cn, FMQ[Math.floor(u) % 6], L.kind !== 'surface'), X, Y); const max = vis.length + 6; while (_fm.length > max) { const k = _fm.findIndex(c => !vis.some(v => v[0] === c)); if (k < 0) break; const c = _fm.splice(k, 1)[0]; c._fm = c._fd = null; }
}
