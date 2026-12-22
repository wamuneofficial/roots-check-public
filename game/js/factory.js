'use strict';
// ================= ФАБРИКА: ленты, манипуляторы, сортировщики, сборщики =================
// Всё движется тактами: один такт переносит предмет на клетку. Рядом с игроком такты идут по ходу времени, вдали
// те же самые такты досчитываются раз в игровой час, поэтому итог не зависит от того, смотрит игрок или нет.
const FHZ = 50, FDX = [1, 0, -1, 0], FDY = [0, 1, 0, -1], FACG = new WeakMap(); // тактов в игровом часе; вправо, вниз, влево, вверх
const FRIG = 4, FTREE = { wood: 1.6, stick: .7, resin: .35 }, FASM = 3, FLINK = 1.5; // выработка в час; станок с лентой не ждёт носильщиков
tc('t_conv', 'Конвейеры', 3, 420, { parts: 10, wire: 8 }, ['t_auto'], 'Ленты, манипуляторы, сортировщики');
tc('t_fab', 'Фабрика', 4, 640, { circuit: 4, parts: 14 }, ['t_conv', 't_circ'], 'Сборщик, буровая вышка, лесная ферма');
bl('belt', 'Конвейер', 5, { iron: 1, plank: 1 }, { fac: 'belt', fk: .04, hp: 40, lab: .5, tech: 't_conv', d: 'Везёт предметы по стрелке. Ведите мышью: лента сама повернёт. Кладёт в сундук, станок или на другую ленту.' });
bl('bcross', 'Перекрёсток лент', 5, { iron: 2, parts: 1 }, { fac: 'cross', fk: .08, hp: 60, tech: 't_conv', d: 'Две ленты проходят друг через друга и не смешиваются.' });
bl('sorter', 'Сортировщик', 5, { iron: 2, parts: 2, wire: 1 }, { fac: 'sort', fk: .25, hp: 60, tech: 't_conv', d: 'Выбранные предметы пускает прямо, остальные в стороны. Без выбора делит поток поровну.' });
bl('manip', 'Манипулятор', 5, { iron: 2, parts: 2, wire: 1 }, { solid: 1, fac: 'arm', fk: .5, hp: 70, lab: 2, tech: 't_conv', d: 'Берёт позади себя и кладёт вперёд по стрелке: со склада, с ленты или из станка.' });
bl('asm', 'Сборщик', 5, { steel: 10, parts: 12, circuit: 3 }, { solid: 1, kw: -6, auto: 'asm', tech: 't_fab', lab: 8, d: 'Делает выбранную вещь из того, что ему привезли. Умеет всё, что умеют станки поселения.' });
bl('rig', 'Буровая вышка', 5, { steel: 16, parts: 16, circuit: 2 }, { solid: 1, kw: -10, auto: 'rig', tech: 't_fab', lab: 10, d: 'Бурит глубже автобура, породу можно выбрать. Отдаёт только на ленту или манипулятору.' });
bl('atree', 'Лесная ферма', 5, { steel: 8, parts: 10, wire: 8 }, { solid: 1, kw: -5, auto: 'tree', tech: 't_fab', lab: 8, d: 'Сама растит и пилит деревья: брёвна, ветки и смола на ленту.' });
{ const M1 = '#9aa3b2', M2 = '#5f6b7d', M3 = '#3d434f', Y1 = '#d9a63a', W1 = '#8a6f55'; Object.assign(BD, {
  belt: F => facBeltArt(F, 0, 1, 0), bcross: F => facCrossArt(F, 0, 0), sorter: F => facSortArt(F, 0, 0),
  manip: F => { F(INK, 2, 22, 12, 9); F(M2, 3, 23, 10, 3); F(M3, 3, 26, 10, 4); F(Y1, 3, 29, 10, 1); F(INK, 5, 18, 6, 5); F(Y1, 6, 19, 4, 3); },
  asm: F => { F(INK, 0, 8, 16, 23); F(M1, 1, 9, 14, 4); F(M2, 1, 13, 14, 17); F(INK, 2, 14, 12, 9); F('#24332c', 3, 15, 10, 7); F(Y1, 4, 20, 8, 1); F(INK, 1, 24, 14, 1); for (let k = 0; k < 4; k++) F(k % 2 ? INK : Y1, 1 + k * 4, 26, 3, 3); F(INK, 3, 4, 4, 5); F(M1, 4, 5, 2, 3); F(INK, 10, 5, 3, 4); F('#a8323c', 11, 6, 1, 2); },
  rig: F => { F(INK, 1, 24, 14, 7); F(M2, 2, 25, 12, 2); F(M3, 2, 27, 12, 3); for (let k = 0; k < 20; k++) { const s = k * .27 | 0; F(INK, 7 - s, 4 + k, 2, 1); F(INK, 8 + s, 4 + k, 2, 1); } for (const y of [9, 14, 19]) F(Y1, 7 - ((y - 4) * .27 | 0), y, 2 + ((y - 4) * .27 | 0) * 2, 1); F(M1, 7, 6, 2, 20); F(INK, 5, 2, 6, 3); F('#a8323c', 7, 1, 2, 2); },
  atree: F => { F(INK, 0, 22, 16, 9); F(M2, 1, 23, 14, 2); F('#4a3b2c', 1, 25, 14, 5); F(INK, 0, 6, 16, 2); F(INK, 0, 6, 1, 17); F(INK, 15, 6, 1, 17); F('#9ed8c0', 1, 8, 14, 1); for (const [a, h] of [[2, 9], [7, 12], [12, 8]]) { F(W1, a, 23 - h + 5, 1, h - 3); F('#3f6b52', a - 1, 23 - h, 3, h - 4); F('#7fa04e', a - 1, 23 - h, 2, 2); } F(M1, 3, 27, 10, 1); }
}); }
// лента: f сдвиг рисунка, open какие края открыты (1 сзади, 2 слева по ходу, 4 справа), on горит ли ток
function facBeltArt(F, f, open, y0 = 16) { const Y = y0 || 16; F('#2b2e37', 0, Y, 16, 16); F('#3d434f', 0, Y + 2, 16, 12); for (let k = -1; k < 3; k++) for (let q = 0; q < 5; q++) { const x = k * 8 + f + (q > 2 ? 4 - q : q); if (x >= 0 && x < 15) F('#6b7486', x, Y + 4 + q * 2 - (q > 2 ? 0 : 0), 2, 2); } const R = '#9aa3b2'; if (!(open & 2)) { F(INK, 0, Y, 16, 1); F(R, 0, Y + 1, 16, 1); } if (!(open & 4)) { F(R, 0, Y + 14, 16, 1); F(INK, 0, Y + 15, 16, 1); } if (!(open & 1)) { F(INK, 0, Y, 1, 16); F(R, 1, Y + 1, 1, 14); } }
function facCrossArt(F, f) { F('#2b2e37', 0, 16, 16, 16); F('#3d434f', 0, 19, 16, 10); F('#3d434f', 3, 16, 10, 16); for (let k = -1; k < 3; k++) { const a = k * 8 + f; if (a >= 0 && a < 15) { F('#6b7486', a, 21, 2, 6); F('#6b7486', 5, 16 + a, 6, 2); } } for (const [a, b] of [[0, 16], [13, 16], [0, 29], [13, 29]]) { F(INK, a, b, 3, 3); F('#d9a63a', a + 1, b + 1, 1, 1); } }
function facSortArt(F, f) { facBeltArt(F, f, 7); F(INK, 3, 16, 10, 16); F('#d9a63a', 4, 17, 8, 14); F('#a87a20', 4, 27, 8, 4); F(INK, 6, 21, 4, 1); F(INK, 6, 25, 4, 1); F(INK, 9, 22, 2, 3); F('#24332c', 5, 18, 6, 2); F('#9ed8c0', 6, 18, 2, 1); }
const _fsp = new Map(); // картинка блока с поворотом
function facSp(D, r = 0, f = 0, open = 1) {
  if (!D.fac || D.fac === 'arm') return SPR.b[D.id][0]; const k = D.id + r + '_' + f + '_' + open; if (_fsp.has(k)) return _fsp.get(k); const [a, x] = mkCanvas(16, 32), F = (c, X, Y, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(X | 0, Y | 0, w, h); };
  if (D.fac === 'belt') facBeltArt(F, f, open); else if (D.fac === 'cross') facCrossArt(F, f); else facSortArt(F, f); if (!r || D.fac === 'cross') { _fsp.set(k, a); return a; } const [b, y] = mkCanvas(16, 32); y.translate(8, 24); y.rotate(r * Math.PI / 2); y.drawImage(a, 0, 16, 16, 16, -8, -8, 16, 16); _fsp.set(k, b); return b;
}
const facTurns = D => !!D && !!D.fac && D.fac !== 'cross'; // есть ли у блока направление
const facDirTo = (a, b, W) => { const x = b % W - a % W, y = (b / W | 0) - (a / W | 0); return Math.abs(x) + Math.abs(y) !== 1 ? -1 : x > 0 ? 0 : x < 0 ? 2 : y > 0 ? 1 : 3; }; // куда из клетки a смотрит клетка b
function facArrow(x, px, py, r, c = '#d9a63a') { x.fillStyle = c; for (let k = 0; k < 4; k++) { const w = 7 - k * 2, q = 2 + k; if (w < 1) break; if (r === 0) x.fillRect(px + 8 + q, py + 8 - (w >> 1), 1, w); if (r === 2) x.fillRect(px + 8 - q - 1, py + 8 - (w >> 1), 1, w); if (r === 1) x.fillRect(px + 8 - (w >> 1), py + 8 + q, w, 1); if (r === 3) x.fillRect(px + 8 - (w >> 1), py + 8 - q - 1, w, 1); } }

// ---------- схема поселения: кто кому отдаёт ----------
const facG = c => FACG.get(c), facNode = (c, i) => c && facG(c)?.n.get(i), facHas = (c, i) => !!facNode(c, i)?.lnk, facIdle = (c, i) => { const n = facNode(c, i); return !!n && n.lnk && n.y !== 0 && n.y !== 'part'; };
function facScan(c) {
  c.fkw = 0; if (!['belt', 'bcross', 'sorter', 'manip', 'asm', 'rig', 'atree'].some(k => c.cnt[k])) { FACG.delete(c); return; }
  const L = G.lv[0], W = L.w, g = { c, L, W, n: new Map(), o: [], m: [], a: [], loops: [], st: new Set(['hand']), T: 1, work: 0 };
  for (let Y = c.y - c.r; Y <= c.y + c.r; Y++) for (let X = c.x - c.r; X <= c.x + c.r; X++) {
    if (!L.in(X, Y) || dist(X, Y, c.x, c.y) > c.r) continue; const i = L.i(X, Y), b = L.blk[i]; if (!b || L.own[i] !== 255) continue; const D = BLK[b], q = L.data.get(i); if (q && q.lab > 0) continue; if (D.station) g.st.add(D.station);
    const k = D.fac || (D.auto ? 'mach' : D.store ? 'store' : null); if (!k) continue; let d = q; if (!d) { d = {}; if (k !== 'store') L.data.set(i, d); } if (D.fac && d.r == null) d.r = 0; const n = { i, k, D, d, mt: 0, y: 0 }; g.n.set(i, n); if (D.fk) c.fkw += D.fk; if (k === 'arm') g.a.push(n); if (k === 'mach') { n.own = ['asm', 'rig', 'tree'].includes(D.auto); n.outs = []; g.m.push(n); }
  }
  const nx = (i, r) => i + FDX[r] + FDY[r] * W; g.nx = nx; const out = n => n.k === 'belt' ? [n.d.r] : n.k === 'sort' ? [n.d.r, (n.d.r + 1) % 4, (n.d.r + 3) % 4] : n.k === 'cross' ? [0, 1, 2, 3] : [];
  const conv = n => n && (n.k === 'belt' || n.k === 'sort' || n.k === 'cross'); for (const n of g.n.values()) if (conv(n)) n.inn = [];
  for (const n of g.n.values()) { for (const r of out(n)) { const t = g.n.get(nx(n.i, r)); if (!t) continue; if (t.k === 'mach' && n.k !== 'cross') t.fed = 1; if (t.k === 'belt' && n.k === 'belt') t.inn.push(n); } if (n.k === 'arm') { const a = g.n.get(nx(n.i, n.d.r)), b = g.n.get(nx(n.i, n.d.r ^ 2)); if (a && a.k === 'mach') a.fed = 1; if (b && b.k === 'mach') b.arm = 1; } if (n.k === 'mach') for (let r = 0; r < 4; r++) { const t = g.n.get(nx(n.i, r)); if (t && t.k === 'belt' && (t.d.r === r || ['mine', 'farm', 'rig', 'tree'].includes(n.D.auto) && t.d.r !== (r ^ 2))) n.outs.push([t.i, r]); } } // добытчики кладут и на ленту, идущую мимо
  for (const m of g.m) { m.lnk = !!(m.own || m.fed || m.outs.length || m.arm); if (m.lnk && m.d.why) m.d.why = ''; }
  // порядок хода: сначала те, кто впереди по течению. Замкнутые кольца крутятся целиком
  const seen = new Map(); for (const s of g.n.values()) { if (!conv(s) || seen.has(s.i)) continue; const st = [[s, out(s), 0]]; seen.set(s.i, 1); while (st.length) { const f = st[st.length - 1]; if (f[2] < f[1].length) { const t = g.n.get(nx(f[0].i, f[1][f[2]++])); if (!conv(t)) continue; const v = seen.get(t.i); if (!v) { seen.set(t.i, 1); st.push([t, out(t), 0]); } else if (v === 1) { const k = st.findIndex(q => q[0] === t), l = st.slice(k).map(q => q[0]); if (l.length > 1 && l.every(q => q.k === 'belt')) g.loops.push(l); } } else { seen.set(f[0].i, 2); g.o.push(f[0]); st.pop(); } } }
  if (c.ft == null || c.ft > G.t || G.t - c.ft > 48) c.ft = G.t; FACG.set(c, g);
}

// ---------- кто что принимает ----------
const facHave = (c, k) => (c.store[k] || 0) - (k === 'coal' ? (c.cnt.steam || 0) * 6 : 0); // уголь паровым машинам механизмы не трогают, иначе сеть погаснет и сама не встанет
const facWell = (g, k) => k === 'water' && g.c.well, facRec = m => { const r = RECIPES[m.d.rec]; return r && recKnown(r) ? r : null; };
const facWant = (g, m, id) => { if (m.D.auto !== 'craft' && m.D.auto !== 'asm') return false; const r = facRec(m); if (!r || !r.in[id] || facWell(g, id)) return false; return ((m.d.in || {})[id] || 0) < Math.max(r.in[id] * 2, r.in[id] + 1); };
function facCan(g, j, id, dir) { // 0: примет; иначе почему нет
  const n = g.n.get(j); if (!n) return 'end'; if (n.k === 'belt') return (n.d.r ^ 2) === dir ? 'end' : n.d.it ? 'busy' : 0; if (n.k === 'sort') return n.d.r !== dir ? 'end' : n.d.it ? 'busy' : 0; if (n.k === 'cross') return (dir & 1 ? n.d.v : n.d.h) ? 'busy' : 0;
  if (n.k === 'store') return g.c.cap - storeW(g.c) >= ITEMS[id].w ? 0 : 'store'; if (n.k === 'mach') return facWant(g, n, id) ? 0 : 'jam'; return 'end';
}
function facGive(g, j, id, dir, slide) {
  const n = g.n.get(j), d = n.d; if (n.k === 'store') { put(g.c, id, 1); return; } if (n.k === 'mach') { (d.in || (d.in = {}))[id] = (d.in[id] || 0) + 1; return; }
  if (n.k === 'cross') { d[dir & 1 ? 'v' : 'h'] = { it: id, r: dir }; n[dir & 1 ? 'mv' : 'mh'] = g.T; return; } d.it = id; if (slide) d.pv = dir; else delete d.pv; n.mt = g.T;
}
// ---------- такт ----------
function facTick(g) {
  g.T++; const c = g.c; if (c.fbad && pull(c, 'parts', 1)) { c.fbad = 0; c.fw = 0; } g.mv = 0; g.work = 0; const slow = c.fbad ? .4 : 1;
  for (const m of g.m) if (m.lnk) facMach(g, m, slow); for (const a of g.a) facArm(g, a);
  for (const l of g.loops) if (l.every(n => n.d.it && n.mt !== g.T)) { const its = l.map(n => n.d.it); l.forEach((n, k) => { const p = (k + l.length - 1) % l.length; n.d.it = its[p]; n.d.pv = l[p].d.r; n.mt = g.T; n.y = 0; }); g.mv += l.length; }
  for (const n of g.o) n.k === 'belt' ? facBelt(g, n) : n.k === 'sort' ? facSort(g, n) : facCross(g, n);
  c.fw = (c.fw || 0) + g.mv * .00004 + g.work * .02 / FHZ; if (c.fw >= 1 && !c.fbad) { if (pull(c, 'parts', 1)) c.fw -= 1; else c.fbad = 1; }
}
function facBelt(g, n) {
  const d = n.d; if (n.mt === g.T) return; if (!d.it) { n.y = 0; return; } const j = g.nx(n.i, d.r), t = g.n.get(j); let e = facCan(g, j, d.it, d.r); if (!e && t.inn && t.inn.length > 1) { if (t.lf === n.i && t.inn.some(q => q !== n && q.d.it && q.mt !== g.T)) { t.lf = 0; return; } t.lf = n.i; }
  n.y = e; if (e) return; facGive(g, j, d.it, d.r, 1); delete d.it; delete d.pv; g.mv++;
}
function facSort(g, n) {
  const d = n.d; if (n.mt === g.T) return; if (!d.it) { n.y = 0; return; } const L_ = (d.r + 3) % 4, R_ = (d.r + 1) % 4, f = d.f || [], on = f.includes(d.it), dirs = f.length ? on ? [d.r] : d.a ? [L_, R_] : [R_, L_] : [[d.r, R_, L_], [R_, L_, d.r], [L_, d.r, R_]][(d.a || 0) % 3]; let e = 'end';
  for (const r of dirs) { const j = g.nx(n.i, r), q = facCan(g, j, d.it, r); if (!q) { facGive(g, j, d.it, r, 1); delete d.it; delete d.pv; g.mv++; n.y = 0; if (!on || !f.length) d.a = f.length ? (d.a ? 0 : 1) : ((d.a || 0) + 1) % 3; return; } if (e === 'end') e = q; } n.y = e;
}
function facCross(g, n) { n.y = 0; for (const [k, m] of [['h', 'mh'], ['v', 'mv']]) { const q = n.d[k]; if (!q || n[m] === g.T) continue; const j = g.nx(n.i, q.r), e = facCan(g, j, q.it, q.r); if (e) { n.y = e; continue; } facGive(g, j, q.it, q.r, 1); delete n.d[k]; g.mv++; } }
function facArm(g, n) {
  const d = n.d, r = d.r, j = g.nx(n.i, r), c = g.c; if (d.it) { const e = facCan(g, j, d.it, r); n.y = e; if (e) return; facGive(g, j, d.it, r, 0); delete d.it; n.mt = g.T; g.mv++; return; }
  const s = g.n.get(g.nx(n.i, r ^ 2)), t = g.n.get(j), f = d.f || []; n.yk = null; if (!s || s.k === 'arm' || s.k === 'cross' || s.k === 'sort') { n.y = 'src'; return; } if (!t) { n.y = 'end'; return; } const want = id => (!f.length || f.includes(id)) && !facCan(g, j, id, r); let id = null;
  if (s.k === 'belt') { if (s.d.it && s.mt !== g.T && want(s.d.it)) { id = s.d.it; delete s.d.it; delete s.d.pv; } } else if (s.k === 'mach') { const o = s.d.o || {}; id = Object.keys(o).find(k => o[k] >= 1 && want(k)) || null; if (id) { o[id] -= 1; if (o[id] < 1e-6) delete o[id]; } }
  else { const rc = t.k === 'mach' ? facRec(t) : null, l = f.length ? f : rc ? Object.keys(rc.in).filter(k => !facWell(g, k)) : null; if (!l) { n.y = t.k === 'mach' ? 'jam' : 'flt'; return; } for (let k = 0; k < l.length; k++) { const q = l[(k + (d.k || 0)) % l.length]; if (facHave(c, q) >= 1 + (d.mn || 0) && want(q)) { pull(c, q, 1); id = q; d.k = ((d.k || 0) + k + 1) % l.length; break; } if (n.yk == null && facHave(c, q) < 1 + (d.mn || 0)) n.yk = q; } }
  if (id) { d.it = id; n.mt = g.T; n.y = 0; } else n.y = n.yk ? 'in' : 'wait';
}
function facMach(g, m, slow) {
  const d = m.d, c = g.c, o = d.o || (d.o = {}); if (d.off) { m.y = 'off'; return; } for (const [j, r] of m.outs) { let b = null; for (const k in o) if (o[k] >= 1 && (!b || o[k] > o[b])) b = k; if (b && !facCan(g, j, b, r)) { facGive(g, j, b, r, 1); o[b] -= 1; if (o[b] < 1e-6) delete o[b]; g.mv++; } }
  if (!m.own && !m.outs.length && !m.arm) for (const k in o) { const q = Math.floor(o[k]); if (q > 0) { const a = put(c, k, q); o[k] -= a; if (o[k] < 1e-6) delete o[k]; } } let tot = 0; for (const k in o) tot += o[k]; const A = m.D.auto, way = m.outs.length || m.arm || !m.own;
  if (A === 'farm') { m.y = tot >= 60 ? 'full' : 0; return; }
  if (A === 'mine' || A === 'rig' || A === 'tree') { m.y = !way ? 'way' : tot >= 16 ? 'full' : 0; if (tot >= 16) return; g.work++; const q = slow / FHZ; if (A === 'tree') { for (const k in FTREE) facMade(c, o, k, FTREE[k] * q); return; } const T = facOre(c), v = (A === 'mine' ? 2.1 * FLINK : FRIG) * q * (c.site || (c.site = siteOf(g.L, c.x, c.y))).ore, sh = facShare(T, A === 'rig' ? d.ore : null); for (const k in sh) facMade(c, o, k, v * sh[k]); return; }
  const r = facRec(m); if (!r) { m.y = 'rec'; return; } if (A === 'asm' && !g.st.has(r.st)) { m.y = 'st'; m.yk = r.st; return; } if (d.lim && (c.store[r.out] || 0) >= d.lim) { m.y = 'lim'; return; } const I = d.in || (d.in = {});
  for (const k in I) if (!r.in[k]) { const a = put(c, k, I[k]); I[k] -= a; if (I[k] < 1e-6) delete I[k]; } if (d.go != null && d.go !== r.id) { const w = RECIPES[d.go]; for (const k in w.in) if (!facWell(g, k)) put(c, k, w.in[k]); delete d.go; d.q = 0; }
  if (d.go == null) { if ((o[r.out] || 0) >= Math.max(4, r.n * 3)) { m.y = way ? 'full' : 'way'; return; } const st = k => A === 'asm' ? 0 : Math.max(0, facHave(c, k)); for (const k in r.in) if (!facWell(g, k) && (I[k] || 0) + st(k) < r.in[k]) { m.y = 'in'; m.yk = k; d.q = 0; return; } for (const k in r.in) { if (facWell(g, k)) continue; const a = Math.min(I[k] || 0, r.in[k]); if (a) { I[k] -= a; if (I[k] < 1e-6) delete I[k]; } if (r.in[k] > a) pull(c, k, r.in[k] - a); } d.go = r.id; }
  m.y = !way ? 'way' : c.fbad ? 'part' : 0; g.work++; d.q = (d.q || 0) + (A === 'asm' ? FASM : 1.7 * FLINK) * slow / FHZ; if (d.q >= r.t) { d.q = Math.min(d.q - r.t, .06); delete d.go; facMade(c, o, r.out, r.n); if (r.back && !c.well) put(c, r.back, 1); }
}
function facMade(c, o, k, q) { o[k] = Math.round(((o[k] || 0) + q) * 1e6) / 1e6; const m = c.made || (c.made = {}); m[k] = (m[k] || 0) + q; if (!G.seen.item[k]) { G.seen.item[k] = 1; addRP(2, 1); } }
const facOre = c => GEOLOGY[G.lv[0].bi[G.lv[0].i(c.x, c.y)]] || GEOLOGY[0];
function facShare(T, f) { let s = 0; for (const k in T) s += T[k]; const o = {}; if (!f || !T[f]) { for (const k in T) o[k] = T[k] / s; return o; } const a = clamp(T[f] / s * 2.2, .12, .8), z = s - T[f]; for (const k in T) o[k] = k === f ? a : (1 - a) * T[k] / z * .35; return o; } // выбранной породы больше, но общий выход меньше
function facFarm(c, n) { const g = facG(c); if (!g) return false; const l = g.m.filter(m => m.D.auto === 'farm' && (m.outs.length || m.arm)); if (!l.length) return false; const t = m => Object.values(m.d.o || {}).reduce((a, b) => a + b, 0), m = l.sort((a, b) => t(a) - t(b))[0]; if (t(m) >= 60) return false; for (const k in n) if (k.startsWith('s_')) make(c, k, n[k]); else facMade(c, m.d.o || (m.d.o = {}), k, n[k]); return true; }

// ---------- время ----------
const facNear = c => G.cur === 0 && dist(c.x, c.y, G.p.x, G.p.y) < c.r + 40, facStep = c => 1 / (FHZ * (c.eff ?? 1));
function facCatch(c, to) { if (c.dirty && facG(c)) scanColony(c); const g = facG(c); if (!g) return; if (c.ft > to) return; if ((c.eff ?? 1) < .05) { c.ft = to; return; } const s = facStep(c); while (c.ft + s <= to) { c.ft += s; facTick(g); } }
function facHour(k) { for (const c of G.col) facCatch(c, k); } // до смены часа всё идёт на прежнем токе
function facNow() { for (const c of G.col) if (facNear(c)) facCatch(c, G.t); }
function facPush(dt) { const p = G.p; if (G.cur || p.dead || p.climb || p.dash > 0 || p.boat || !G.col.length) return; const L = G.lv[0], i = L.i(p.x | 0, p.y | 0), D = BLK[L.blk[i]]; if (!D || D.fac !== 'belt') return; const c = colonyAt(p.x, p.y); if (!c || (c.eff ?? 1) < .05 || !facNode(c, i)) return; const r = L.data.get(i)?.r || 0, v = dt * FHZ / HOUR * (c.eff ?? 1) * .9; moveE(p, FDX[r] * Math.min(v, .1), FDY[r] * Math.min(v, .1), 'p'); }

// ---------- картинка ----------
const _fic = new Map(), facIcon = id => { let q = _fic.get(id); if (!q) { const [c, x] = mkCanvas(11, 11); x.imageSmoothingEnabled = false; x.drawImage(itemIcon(id), 0, 0, 14, 14, 0, 0, 11, 11); _fic.set(id, q = c); } return q; };
const facU = c => (c.eff ?? 1) < .05 ? 1 : clamp((G.t - c.ft) / facStep(c), 0, 1);
function facShape(D, d, L, i) { // кадр ленты с учётом соседей
  const c = colonyAt(i % L.w + .5, (i / L.w | 0) + .5), g = c && facG(c), r = d?.r || 0; if (!g || !D.fac || D.fac === 'arm') return facSp(D, r); const f = (c.eff ?? 1) < .05 ? 0 : (g.T + facU(c)) * 16 % 8 | 0; if (D.fac !== 'belt') return facSp(D, r, f);
  let o = 0; const from = q => { const n = g.n.get(g.nx(i, q ^ 2)); return n && (n.k === 'belt' && n.d.r === q || n.k === 'cross' || n.k === 'sort' && (n.d.r ^ 2) !== q || n.k === 'mach' && n.lnk && n.outs.some(o => o[0] === i)); }; if (from(r)) o |= 1; if (from((r + 1) % 4)) o |= 2; if (from((r + 3) % 4)) o |= 4; return facSp(D, r, f, o || 1);
}
function facList(dl, L, ox, oy, X0, X1, Y0, Y1) { // предметы и руки манипуляторов поверх лент
  for (const c of G.col) { const g = facG(c); if (!g || c.x + c.r < X0 || c.x - c.r > X1 || c.y + c.r < Y0 || c.y - c.r > Y1) continue; const u = facU(c); for (const n of g.n.values()) { if (n.k === 'store') continue; const X = n.i % L.w, Y = n.i / L.w | 0; if (X < X0 || X > X1 || Y < Y0 || Y > Y1) continue; const px = X * 16 - ox, py = Y * 16 - oy, d = n.d;
    const it = (id, pv, mt, dy = 0) => { const k = mt === g.T && pv != null ? 1 - u : 0; dl.push({ y: Y * 16 + 9 + dy, k: 9, s: facIcon(id), x: Math.round(px + 2.5 - (pv != null ? FDX[pv] : 0) * 16 * k), Y: Math.round(py + 1.5 - (pv != null ? FDY[pv] : 0) * 16 * k) }); };
    if (n.k === 'belt' || n.k === 'sort') { if (d.it) it(d.it, d.pv, n.mt); } else if (n.k === 'cross') { if (d.h) it(d.h.it, d.h.r, n.mh); if (d.v) it(d.v.it, d.v.r, n.mv); }
    else if (n.k === 'arm') { const a = d.it ? n.mt === g.T ? u : 1 : n.mt === g.T ? 1 - u : 0; dl.push({ y: Y * 16 + 15, k: 9, arm: smooth(a), r: d.r, it: d.it, x: px, Y: py, bad: ['src', 'end', 'flt'].includes(n.y) }); } else if (n.lnk) dl.push({ y: Y * 16 + 14.2, k: 9, lamp: n.y === 0 ? 2 : ['in', 'wait', 'lim', 'part'].includes(n.y) ? 1 : 0, x: px, Y: py }); } }
}
const facSeg = (x, x0, y0, x1, y1, w, c) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; x.fillStyle = c; for (let k = 0; k <= n; k++) x.fillRect(Math.round(x0 + (x1 - x0) * k / n) - w, Math.round(y0 + (y1 - y0) * k / n) - w, w * 2, w * 2); };
function facDraw(x, d, t) {
  if (d.s) { x.fillStyle = 'rgba(16,17,24,.4)'; x.fillRect(d.x + 1, d.Y + 9, 9, 3); x.drawImage(d.s, d.x, d.Y); return; }
  if (d.lamp != null) { x.fillStyle = INK; x.fillRect(d.x + 12, d.Y - 9, 4, 4); x.fillStyle = d.lamp === 2 ? '#7fa04e' : d.lamp ? '#d9a63a' : t * 2 % 1 > .5 ? '#ff5b5b' : '#6b1b24'; x.fillRect(d.x + 13, d.Y - 8, 2, 2); if (!d.lamp && t * 2 % 1 > .5) { x.fillStyle = INK; x.fillRect(d.x + 5, d.Y - 21, 6, 11); x.fillStyle = '#ff5b5b'; x.fillRect(d.x + 7, d.Y - 20, 2, 5); x.fillRect(d.x + 7, d.Y - 13, 2, 2); } return; }
  const A = d.r * Math.PI / 2 + Math.PI * (1 - d.arm), cx = d.x + 8, cy = d.Y + 4, hx = cx + Math.cos(A) * 13, hy = cy + Math.sin(A) * 9 + 2 - Math.sin(Math.PI * d.arm) * 3, mx = (cx + hx) / 2, my = (cy + hy) / 2 - 5; facSeg(x, cx, cy, mx, my, 2, INK); facSeg(x, mx, my, hx, hy, 2, INK); const C = d.bad ? '#a8323c' : '#d9a63a'; facSeg(x, cx, cy, mx, my, 1, C); facSeg(x, mx, my, hx, hy, 1, C); x.fillStyle = INK; x.fillRect(hx - 3 | 0, hy - 1 | 0, 6, 3); if (d.it) x.drawImage(facIcon(d.it), Math.round(hx - 5.5), Math.round(hy)); x.fillStyle = INK; x.fillRect(mx - 1 | 0, my - 1 | 0, 3, 3);
}

// ---------- почему стоит ----------
const facPower = c => c.kwD > 0 && (c.eff ?? 1) < .95;
function facWhy(c, n) { // [текст, плохо ли]
  const y = n.y, nm = k => iname(k).toLowerCase(); if ((c.eff ?? 1) < .05) return [tr('Стоит: в сети нет тока. Нужны ветряк, паровая машина с углём или солнечные панели.'), 1];
  if (y === 'off') return [tr('Выключено.'), 0]; if (y === 'rec') return [tr('Стоит: не выбрано, что делать.'), 1]; if (y === 'st') return [tr`Стоит: в поселении нет станка, на котором это делают: ${(STATIONS[n.yk] || n.yk).toLowerCase()}.`, 1]; if (y === 'in' && n.yk === 'coal' && c.cnt.steam && c.store.coal >= 1) return [tr`Ждёт: ${c.cnt.steam * 6} угля на складе оставлено паровым машинам.`, 1]; if (y === 'in') return [n.k === 'arm' ? tr`Ждёт: на складе мало: ${nm(n.yk)}.` : tr`Ждёт сырьё: ${nm(n.yk)}.`, 1];
  if (y === 'full') return [tr('Забито: готовое не успевают увозить.'), 1]; if (y === 'way') return [tr('Некуда отдавать: пустите ленту от станка или поставьте рядом манипулятор.'), 1]; if (y === 'lim') return [tr('Норма на складе выполнена.'), 0]; if (y === 'part') return [tr('Изношено: работает медленно. Положите на склад механизмы для ремонта.'), 1];
  if (y === 'end') return [tr('Упирается: впереди некому принять груз.'), 1]; if (y === 'busy') return [tr('Затор: впереди занято.'), 1]; if (y === 'store') return [tr('Склад полон: груз не помещается.'), 1]; if (y === 'jam') return [n.k === 'arm' ? tr('Ждёт: станку впереди это сейчас не нужно.') : tr`Затор: станок впереди не берёт ${n.d.it ? nm(n.d.it) : tr('этот груз')}. Поставьте перед ним сортировщик.`, n.k === 'arm' ? 0 : 1];
  if (y === 'src') return [tr('Не из чего брать: позади нужен сундук, станок или лента.'), 1]; if (y === 'flt') return [tr('Выберите, что брать со склада.'), 1]; if (y === 'wait') return [tr('Ждёт груз.'), 0]; if (n.k === 'mach' && !n.lnk) return [tr('Работает со складом. С лентой пойдёт в полтора раза быстрее.'), 0]; return [c.fbad && n.k === 'mach' ? tr('Изношено: работает медленно. Положите на склад механизмы для ремонта.') : tr('Работает.'), c.fbad && n.k === 'mach' ? 1 : 0];
}
const facDirN = r => [tr('вправо'), tr('вниз'), tr('влево'), tr('вверх')][r];
function facItems(c) { const o = new Set(Object.keys(G.seen.item).filter(k => ITEMS[k])); for (const k in c.store) o.add(k); return [...o].sort(catSort); }
function facCard(c, i, sv) {
  const n = facNode(c, i), L = G.lv[0]; if (!n) return []; const d = n.d, D = n.D, out = [], [tx, bad] = facWhy(c, n), chip = l => el('div', 'row wrap', Object.entries(l || {}).filter(q => q[1] >= .01).map(([k, q]) => el('span', 'facit', iconEl(k, 20), `${iname(k)} ${fmt(q)}`))), upd = () => { c.dirty = 1; scanColony(c); refreshUI(); };
  out.push(el('p', { class: bad ? 'red' : 'ok' }, tx)); if (facPower(c)) out.push(el('p', 'red', tr`Тока не хватает: всё идёт на ${pct(c.eff)} скорости.`));
  if (facTurns(D)) out.push(el('div', 'row', el('span', 'grow', n.k === 'arm' ? tr`Кладёт ${facDirN(d.r)}, берёт с другой стороны` : tr`Направление: ${facDirN(d.r)}`), btn(tr('Повернуть'), () => { d.r = (d.r + 1) % 4; sfx('click'); upd(); }, 'go')));
  if (d.it) out.push(el('div', 'row', iconEl(d.it, 22), el('span', 'grow', tr`Сейчас: ${iname(d.it).toLowerCase()}`)));
  if (n.k === 'sort' || n.k === 'arm') { const f = d.f || []; out.push(sec(n.k === 'sort' ? tr('Пускать прямо') : tr('Что брать'), f.length ? el('div', 'row wrap', f.map(k => el('button', { type: 'button', class: 'btn sm', onclick: () => { d.f = f.filter(q => q !== k); if (!d.f.length) delete d.f; refreshUI(); } }, iconEl(k, 20), iname(k), el('small', null, ' ' + tr('убрать'))))) : el('p', 'hint', n.k === 'sort' ? tr('Ничего не выбрано: поток делится поровну на три стороны.') : tr('Ничего не выбрано: берёт всё, что нужно станку впереди. Со склада на ленту нужен выбор.')), f.length < 6 ? el('select', { 'aria-label': tr('Добавить предмет'), onchange: e => { if (e.target.value) { d.f = f.concat(e.target.value); redo(e); } } }, el('option', { value: '' }, tr('Добавить предмет')), facItems(c).filter(k => !f.includes(k)).map(k => el('option', { value: k }, iname(k)))) : null)); }
  if (n.k === 'arm') out.push(el('div', 'row', el('span', 'grow', tr('Оставлять на складе не меньше')), numIn(d.mn || 0, v => { if (v) d.mn = v; else delete d.mn; }, { 'aria-label': tr('Запас') })));
  if (D.auto === 'rig') { const T = facOre(c), S = (c.site || {}).ore || 1; out.push(sec(tr('Что бурить'), el('div', 'list', [null, ...Object.keys(T)].map(k => { const s = facShare(T, k); return el('button', { type: 'button', class: 'li' + ((d.ore || null) === k ? ' on' : ''), onclick: () => { if (k) d.ore = k; else delete d.ore; refreshUI(); } }, k ? iconEl(k, 22) : null, el('span', 'grow', k ? iname(k) : tr('Всё подряд'), el('small', null, Object.entries(s).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([q, v]) => `${iname(q).toLowerCase()} ${fmt(v * FRIG * S)}`).join(', ') + ' ' + tr('в час')))); })))); }
  if (D.auto === 'asm') { const g = facG(c), rs = RECIPES.filter(r => recKnown(r) && !['lab', 'draft'].includes(r.st) && g.st.has(r.st)); const inp = el('input', { type: 'text', value: d.fs_ || '', placeholder: tr('Найти рецепт'), 'aria-label': tr('Найти рецепт'), oninput: e => { const v = e.target.value.toLowerCase(); for (const b of ls.children) b.style.display = b.textContent.toLowerCase().includes(v) ? '' : 'none'; } }), ls = el('div', 'list scroll', rs.map(r => el('button', { type: 'button', class: 'li' + (d.rec === r.id ? ' on' : ''), onclick: () => { d.rec = r.id; sv(); } }, iconEl(r.out, 24), el('span', 'grow', iname(r.out) + (r.n > 1 ? ` x${r.n}` : ''), el('small', null, Object.entries(r.in).map(([k, q]) => `${iname(k).toLowerCase()} ${q}`).join(', '))), el('small', null, tr`${fmt(r.n * FASM / r.t)} в час`)))); out.push(sec(tr('Что собирать'), inp, ls, el('p', 'hint', tr('Здесь рецепты станков, которые уже стоят в поселении.')), el('div', 'row', el('span', 'grow', tr('Держать на складе (0: без предела)')), numIn(d.lim || 0, v => { d.lim = v; }, { 'aria-label': tr('Норма') })))); }
  if (n.k === 'mach' && n.lnk) { if (d.in && Object.keys(d.in).length) out.push(sec(tr('Привезли'), chip(d.in))); if (d.o && Object.values(d.o).some(v => v >= .01)) out.push(sec(tr('Готово к вывозу'), chip(d.o))); } return out;
}
function facTab(body, c) { // вкладка поселения
  const g = facG(c), L = G.lv[0], num = {}; if (!g) return body.append(el('p', null, tr('Ставьте ленты и манипуляторы в редакторе, раздел "Механизмы".')), el('ul', null, [tr('Электропечь, автокухня и сборочная линия сами кладут готовое на ленту, которая уходит от них. Автобур и ферма кладут и на ту, что идёт мимо.'), tr('Лента, упёртая в сундук, складывает груз на склад. Упёртая в станок, кормит его сырьём.'), tr('Манипулятор достаёт со склада, сортировщик разводит поток.')].map(t => el('li', null, t))));
  const cnt = k => g.o.filter(n => n.k === k).length, bad = [...g.n.values()].filter(n => n.k !== 'store' && facWhy(c, n)[1]), grp = new Map(); for (const n of bad) { if (n.k === 'belt' && n.y === 'busy') continue; const t = facWhy(c, n)[0], k = n.D.name + '|' + t; grp.set(k, (grp.get(k) || []).concat(n)); }
  body.append(el('div', 'hudnums', [[tr('ленты'), cnt('belt') + cnt('cross')], [tr('сортировщики'), cnt('sort')], [tr('манипуляторы'), g.a.length], [tr('машины'), g.m.filter(m => m.lnk).length], [tr('энергия'), `${fmt(c.kwS || 0)}/${fmt(c.kwD || 0)}`], [tr('износ'), pct(Math.min(1, c.fw || 0))]].map(([n, v]) => el('div', null, n + ' ', el('b', null, v)))), el('p', { class: c.fbad ? 'red' : 'hint' }, c.fbad ? tr('Машинам нужен ремонт: на складе нет механизмов, всё работает медленнее.') : tr('Машины изнашиваются: когда шкала дойдёт до конца, со склада уйдёт один механизм.')));
  const show = n => { const i = n.i, x = i % L.w, y = i / L.w | 0; return el('small', null, tr`${Math.abs(x - c.x)} ${x < c.x ? tr('западнее') : tr('восточнее')}, ${Math.abs(y - c.y)} ${y < c.y ? tr('севернее') : tr('южнее')} костра`); };
  body.append(el('div', 'two eqc', sec(tr('Что стоит и почему'), el('div', 'list', grp.size ? [...grp.values()].map(l => el('button', { type: 'button', class: 'li', onclick: () => openUI('station', { i: l[0].i, c, back: 'fab' }) }, el('span', 'grow', el('b', null, l[0].D.name + (l.length > 1 ? ` x${l.length}` : '')), el('small', 'red', facWhy(c, l[0])[0]), show(l[0])))) : el('p', 'hint', tr('Всё работает.')))), sec(tr('Машины'), el('div', 'list', g.m.map(m => { num[m.D.id] = (num[m.D.id] || 0) + 1; const r = facRec(m); return el('button', { type: 'button', class: 'li', onclick: () => openUI('station', { i: m.i, c, back: 'fab' }) }, r ? iconEl(r.out, 22) : null, el('span', 'grow', el('b', null, `${m.D.name} ${num[m.D.id]}`), el('small', facWhy(c, m)[1] ? 'red' : null, facWhy(c, m)[0]))); })))));
}
function facSalvage(d, loose) { // что лежало в снесённом механизме, возвращается в ящик
  if (!d) return; const a = (k, q) => { q = Math.floor(q + 1e-6); if (q > 0) loose[k] = (loose[k] || 0) + q; }; if (d.it) a(d.it, 1); for (const k of ['h', 'v']) if (d[k] && d[k].it) a(d[k].it, 1); for (const k of ['in', 'o']) for (const q in d[k] || {}) if (ITEMS[q]) a(q, d[k][q]); if (d.go != null && RECIPES[d.go]) for (const k in RECIPES[d.go].in) a(k, RECIPES[d.go].in[k]);
}
