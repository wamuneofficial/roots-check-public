'use strict';
// ================= ЭТАЖИ: до трёх, на несущих стенах и опорах =================
// Верхние этажи лежат в отдельном уровне G.lv[3]: у каждого поселения своя полоса, второй этаж слева, третий справа.
const UPW = 192, UPC = 96, UPN = 8, REACH = 3; // REACH: сколько клеток перекрытие уходит от стены или опоры
const BEAR = { wwall: 7, swall: 16, bwall: 20, mwall: 40, post: 13, spost: 30, stairs: 9 }; // что держит и сколько
const HEFT = { wwall: 1, swall: 3, bwall: 3, mwall: 3, window: 1, wdoor: 1, idoor: 1.5, sfloor: 1.2, tile: 1.2, wfloor: .6, carpet: .6, path: 1.2, statue: 6, chest: 1.4, ware: 3, shelf: 1.6, spost: 3, scope: 2, torch: .1, lamp: .1, chair: .4, pallet: .4 };
tc('t_floors', 'Высокие дома', 1, 60, { plank: 20, rope: 4 }, ['t_draft'], 'Лестницы, второй и третий этаж');
bl('stairs', 'Лестница', 2, { plank: 6 }, { solid: 1, use: 'up', tech: 't_floors', lab: 2, d: 'Ведёт на этаж выше. Верхний этаж ставится в этом же окне: переключите этаж сверху.' }); bl('hatch', 'Спуск', 9, {}, { hp: 9e9, use: 'down' });
{ const W1 = '#8a6f55', W2 = '#6d5541', W3 = '#b39372'; Object.assign(BD, { stairs: F => { F(INK, 0, 4, 16, 28); for (let k = 0; k < 6; k++) { F(k % 2 ? W1 : W3, 2, 26 - k * 4, 12, 3); F(INK, 2, 29 - k * 4, 12, 1); F(W2, 2, 28 - k * 4, 12, 1); } F(W2, 1, 5, 1, 26); F(W2, 14, 5, 1, 26); }, hatch: F => { F(INK, 1, 17, 14, 14); F('#17151d', 2, 18, 12, 12); for (let k = 0; k < 3; k++) F(k ? W2 : W1, 3, 19 + k * 4, 10, 2); F(W3, 1, 17, 14, 1); } }); }
const upOk = b => b.cat < 3 && !b.job && !b.heart && !b.heat && b.id !== 'crate' && b.id !== 'fence' || b.id === 'scope';
function genUp() { const L = new Level(UPW, UPC * UPN, 'up'); L.g.fill(GD.LAND); L.sets = []; L.caves = []; L.rec = true; return L; }
const upCol = y => G.col.find(c => c.up === (y / UPC | 0)) || null, storeyOf = (cur, x) => cur === 3 ? 1 + (x / UPC | 0) : 0;
const midOf = (c, s) => s ? [(s - 1) * UPC + UPC / 2, c.up * UPC + UPC / 2] : [c.x, c.y], flL = s => G.lv[s ? 3 : 0];
const tileAt = (c, s, dx, dy) => { const [x, y] = midOf(c, s); return (y + dy) * flL(s).w + x + dx; }, relOf = (c, s, i) => { const [x, y] = midOf(c, s), w = flL(s).w; return [i % w - x, (i / w | 0) - y]; };
function giveUp(c) { if (c.up != null) return true; for (let k = 0; k < UPN; k++) if (!G.col.some(q => q.up === k)) { c.up = k; return true; } return false; }
const realAt = c => (k, s, dx, dy) => { if (s && c.up == null) return 0; const L = flL(s), i = tileAt(c, s, dx, dy); return k === 'b' ? L.own[i] === 255 ? L.blk[i] : 0 : L.flr[i]; };
// ---------- прочность: нагрузка идёт сверху вниз к ближайшей стене или опоре ----------
function strain(c, get) {
  const bad = [], over = []; let carry = new Map(), n = 0; const R = c.r, K = (a, b) => (b + 48) * 96 + a + 48, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let s = 2; s > 0; s--) {
    const P = new Map(); for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const f = get('f', s, x, y), b = get('b', s, x, y); if (f || b) P.set(K(x, y), { x, y, w: (f ? HEFT[BLK[f].id] ?? .8 : 0) + (b && BLK[b].id !== 'hatch' ? HEFT[BLK[b].id] ?? .8 : 0) + (carry.get(K(x, y)) || 0) }); } n += P.size;
    const load = new Map(); let q = []; for (const [k, p] of P) { const b = get('b', s - 1, p.x, p.y), cap = b && BEAR[BLK[b].id]; if (cap) { p.src = k; load.set(k, { x: p.x, y: p.y, cap, n: p.w }); q.push(p); } }
    for (let d = 0; d < REACH; d++) { const nx = []; for (const p of q) for (const [a, b] of N4) { const o = P.get(K(p.x + a, p.y + b)); if (o && o.src == null) { o.src = p.src; load.get(p.src).n += o.w; nx.push(o); } } q = nx; }
    carry = new Map(); for (const [k, l] of load) { carry.set(k, l.n); if (l.n > l.cap) over.push({ s: s - 1, x: l.x, y: l.y, k: l.n / l.cap }); } for (const p of P.values()) if (p.src == null) bad.push({ s, x: p.x, y: p.y });
  } return { bad, over, n };
}
// ---------- обход верхних этажей: спальни, уют, склад, комнаты ----------
function innerOf(c, s, gb) { // клетки внутри стен на этаже
  const R0 = c.r + 2, S = R0 * 2 + 1, L = flL(s), [mx, my] = midOf(c, s), out = new Uint8Array(S * S), q = [], wall = (a, b) => { const x = mx - R0 + a, y = my - R0 + b; if (!L.in(x, y)) return false; const k = gb(L.i(x, y)); return k && BLK[k].wall === 1; }; for (let k = 0; k < S; k++) for (const v of [k, (S - 1) * S + k, k * S, k * S + S - 1]) if (!out[v]) { out[v] = 1; q.push(v); }
  while (q.length) { const v = q.pop(), a = v % S, b = v / S | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const A = a + dx, C = b + dy; if (A < 0 || C < 0 || A >= S || C >= S || out[C * S + A] || wall(A, C)) continue; out[C * S + A] = 1; q.push(C * S + A); } }
  const inn = new Set(); for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) { const x = mx - R0 + a, y = my - R0 + b; if (L.in(x, y) && !out[b * S + a] && !wall(a, b) && dist(x, y, mx, my) <= c.r) inn.add(L.i(x, y)); } return inn;
}
const doneAt = (L, gf) => i => { if (gf) return L.flr[i]; const d = L.data.get(i); return d && d.lab > 0 && !d.was || L.own[i] !== 255 ? 0 : L.blk[i]; };
function linkUp(c, base, gbS, gfS) { // приклеивает комнаты сверху к комнатам снизу через лестницы
  const st = [base]; for (let s = 1; s < 3; s++) { const inn = c.up == null ? new Set() : new Set([...innerOf(c, s, gbS(s))].filter(i => gfS(s)(i) || gbS(s)(i))); st.push(calcRooms(c, inn, gbS(s), gfS(s), flL(s))); }
  for (let s = 2; s > 0; s--) for (const r of st[s].rooms) { r.home = null; for (const i of r.t) { const [x, y] = relOf(c, s, i), b = gbS(s - 1)(tileAt(c, s - 1, x, y)); if (b && BLK[b].id === 'stairs') { const h = st[s - 1].of.get(tileAt(c, s - 1, x, y)); if (h) { r.home = h; r.via = tileAt(c, s - 1, x, y); break; } } } }
  for (let s = 2; s > 0; s--) for (const r of st[s].rooms) if (r.home) { const h = r.home; h.n += r.n; h.up = (h.up || 0) + r.n; h.fl += r.fl; h.comfort += r.comfort; h.win += r.win; h.wn += r.wn; h.sn += r.sn; for (const k in r.k) h.k[k] = (h.k[k] || 0) + r.k[k]; h.str = Math.min(h.str, r.str); }
  // под перекрытием крыша не нужна, её держит расчёт этажей
  return st;
}
function scanUp(c, st) { // спальни и вклад верхних этажей. Комната без лестницы не считается
  c.upSites = []; c.upN = 0; c.roomUp = new Set(); if (c.up == null) return; const L = G.lv[3], [mx, my] = midOf(c, 1); for (let s = 1; s < 3; s++) { const of = st[s].of; for (let y = -c.r; y <= c.r; y++) for (let x = -c.r; x <= c.r; x++) { const i = (my + y) * UPW + mx + (s - 1) * UPC + x, k = L.blk[i], f = L.flr[i], r = of.get(i), on = r && r.home; if (f) for (const m in BLK[f].cost) c.value += BLK[f].cost[m] * ITEMS[m].price; if (on) { c.upN++; c.roomUp.add(i); if (f) c.comfort += BLK[f].comfort || 0; } if (k && BLK[k].id === 'hatch') { const g = flL(s - 1); if (BLK[g.blk[tileAt(c, s - 1, x, y)]]?.id !== 'stairs') L.setB(i, 0); continue; } if (!k || L.own[i] !== 255 || BLK[k].cat === 9) continue; if (L.data.get(i)?.lab > 0) { c.upSites.push(i); continue; } const D = BLK[k]; for (const m in D.cost) c.value += D.cost[m] * ITEMS[m].price; if (D.wall != null || on) { c.cnt[D.id] = (c.cnt[D.id] || 0) + 1; c.comfort += D.comfort || 0; } if (on && D.store) c.cap += D.store; if (on && D.bed) { let g = r, v = r.via; while (g.home && g.home.home) { g = g.home; v = g.via; } c.beds.push({ i: v, q: D.bed, inn: true, up: i, r: g.home }); } } } c.value = Math.round(c.value);
}
// ---------- время: трещины и обвал ----------
function dropCells(c, l) { // l: [{s,x,y}] падает вниз и бьёт то, что под ним
  const L = G.lv[3]; let n = 0, hit = 0; for (const p of l) { const i = tileAt(c, p.s, p.x, p.y), b = L.blk[i], f = L.flr[i]; if (!b && !f) continue; n++; for (const k of [b, f]) if (k) for (const m in BLK[k].cost) { const q = Math.floor(BLK[k].cost[m] * .4 + rnd() * .5); if (q) put(c, m, q); } if (b) L.setB(i, 0); if (f) L.setF(i, 0); const D = flL(p.s - 1), j = tileAt(c, p.s - 1, p.x, p.y), u = D.blk[j]; if (u && D.own[j] === 255 && !['campfire', 'crate'].includes(BLK[u].id) && !BEAR[BLK[u].id] && chance(.35)) { D.setB(j, 0); hit++; } if (G.cur === 3 && (G.p.x | 0) === i % UPW && (G.p.y | 0) === (i / UPW | 0)) { goFloor(c, 0, p.x, p.y); hurt(16, tr('обвал')); } else if (!G.cur && dist(G.p.x, G.p.y, c.x + p.x + .5, c.y + p.y + .5) < 1.2) hurt(9, tr('обвал')); if (!G.cur) burst(c.x + p.x + .5, c.y + p.y + .5, '#8a6f55', 6, 4); }
  if (n) { c.dirty = 1; for (const w of c.workers) if (chance(.05 + n * .004)) G.npc[w.npc].hurtUntil = G.t + 24; if (dist(G.p.x, G.p.y, c.x, c.y) < c.r + 10 || G.cur === 3) { sfx('boom'); G.shake = 7; } } return [n, hit];
}
function floorsHour(c) {
  if (c.up == null) return; const g = realAt(c), q = strain(c, g); if (!q.n) { c.air = 0; return; } const say = s => { clog(c, s); toast(`${c.name}. ${s}`, 'bad'); };
  if (q.bad.length) { if (!c.air) { c.air = 1; say(tr`Перекрытие висит в воздухе, клеток: ${q.bad.length}. Через час оно рухнет. Верните стену или поставьте опору.`); sfx('alarm'); } else { const [n, hit] = dropCells(c, q.bad); c.air = 0; say(tr`Обвалился этаж: потеряны опоры. Упало клеток ${n}, разбито вещей внизу ${hit}.`); } } else c.air = 0;
  const seen = new Set(), k_ = o => tileAt(c, o.s, o.x, o.y); for (const o of q.over) { const L = flL(o.s), i = k_(o), D = BLK[L.blk[i]]; seen.add(o.s + ':' + i); const d = L.data.get(i) || {}; if (d.lab > 0) continue; d.cr = (d.cr || 0) + .012 + (o.k - 1) * .06; L.data.set(i, d); if (d.cr >= 1) { L.setB(i, 0); c.dirty = 1; say(tr`Не выдержала нагрузки: ${D.name.toLowerCase()}. Всё, что на ней лежало, держится на соседях.`); sfx('boom'); } }
  if (q.over.length && !(c.ovW > G.t - 24)) { const m = q.over.reduce((a, b) => a.k > b.k ? a : b), D = BLK[g('b', m.s, m.x, m.y)]; if (D) { c.ovW = G.t; say(tr`Пошли трещины: ${D.name.toLowerCase()} несёт ${pct(m.k)} от того, что может. Разгрузите этаж или добавьте опоры рядом.`); } }
  c.crS = (c.crS || []).filter(e => { if (seen.has(e)) return true; const [s, i] = e.split(':').map(Number), d = flL(s).data.get(i); if (!d || !d.cr) return false; d.cr = Math.max(0, d.cr - .03); if (!d.cr) { delete d.cr; if (!Object.keys(d).length) flL(s).data.delete(i); return false; } return true; }); for (const e of seen) if (!c.crS.includes(e)) c.crS.push(e);
}
// ---------- ходьба между этажами ----------
function goFloor(c, s, dx, dy) { const L = flL(s), [x, y] = midOf(c, s); let X = x + dx, Y = y + dy; if (!s) { const q = freeSpot(L, X, Y + 1); if (q != null) { X = q % L.w; Y = q / L.w | 0; } } setLevel(s ? 3 : 0, X + .5, Y + .5); }
function stairUse(i, down) {
  const L = lvl(), s = storeyOf(G.cur, i % L.w), c = G.cur === 3 ? upCol(i / L.w | 0) : colonyAt(i % L.w, i / L.w | 0); if (!c) return; if (G.raidLive) return toast(tr('Налёт: наверху не отсидеться'), 'bad'); const [dx, dy] = relOf(c, s, i), to = s + (down ? -1 : 1);
  if (to > 2) return toast(tr('Выше третьего этажа не строят'), 'bad'); if (!down) { if (!giveUp(c)) return toast(tr('Этажи есть уже в восьми поселениях, больше нельзя'), 'bad'); const U = G.lv[3], j = tileAt(c, to, dx, dy); if (U.data.get(j)?.lab > 0) U.data.delete(j); if (!U.flr[j]) { U.setF(j, B.wfloor, 255); U.own[j] = 255; } if (U.blk[j] !== B.hatch) U.setB(j, B.hatch, 255); c.dirty = 1; scanColony(c); if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !U.solid(j % UPW + a, (j / UPW | 0) + b, 'p'))) return toast(tr('Наверху ещё ничего нет. Настелите пол вокруг лестницы: окно стройки, этаж выше.'), 'info'); }
  goFloor(c, to, dx, dy); sfx('pick'); toast(to ? tr`Этаж ${to + 1}` : tr('Первый этаж'), 'info');
}
const herePos = () => { const p = G.p, c = G.cur === 3 && upCol(p.y); if (!c) return [p.x, p.y]; const [x, y] = midOf(c, storeyOf(3, p.x)); return [p.x - x + c.x, p.y - y + c.y]; }; // где игрок на карте, если он наверху
const SLEEPY = () => { const h = hourOf(); return h > 21 || h < 6; };
function upSleepers() { // ночью наверху спят те, чьи кровати там
  const c = upCol(G.p.y); if (!c || !c.beds) return; const s = storeyOf(3, G.p.x), free = c.workers.filter(w => !isSol(c, w)); free.forEach((w, k) => { const b = c.beds[k], has = G.ents.find(e => e.npc === w.npc); if (!b || !b.up || storeyOf(3, b.up % UPW) !== s || !SLEEPY()) { if (has && has.abed) has.dead = 1; return; } if (has) return; const n = G.npc[w.npc]; if (n.hurtUntil > G.t) return; const e = addNpcEnt(n, b.up % UPW + .5, (b.up / UPW | 0) + .6); if (e) e.abed = 1; });
}
// ---------- картинка ----------
const UPA = new Map(); // насколько видны верхние этажи снаружи
function drawUpper(dl, L, ox, oy, X0, X1, Y0, Y1) { // дом снаружи выглядит высоким. Подошёл вплотную или зашёл: этажи прозрачны
  const p = G.p, U = G.lv[3], px = p.x | 0, py = p.y | 0; for (const c of G.col) { if (c.up == null || c.x + c.r < X0 || c.x - c.r > X1 || c.y + c.r < Y0 || c.y - c.r > Y1) continue; let near = c.in && c.in.has(L.i(px, py)) ? 1 : 0; for (let b = -1; b <= 3 && !near; b++) for (let a = -1; a <= 1; a++) { const i = tileAt(c, 1, px - c.x + a, py - c.y + b); if (U.flr[i] || U.blk[i]) near = b > 0 ? .75 : 1; } const w0 = UPA.get(c.id) ?? 1, w = w0 + ((1 - near) - w0) * Math.min(1, FDT * 7); UPA.set(c.id, w); if (w < .03) continue;
    for (let s = 1; s < 3; s++) for (let Y = Math.max(Y0, c.y - c.r); Y <= Math.min(Y1 + 2, c.y + c.r); Y++) for (let X = Math.max(X0, c.x - c.r); X <= Math.min(X1, c.x + c.r); X++) { const i = tileAt(c, s, X - c.x, Y - c.y), f = U.flr[i], b = U.blk[i]; if (!f && !b) continue; const up = s * 18, x = X * 16 - ox, y = Y * 16 - oy - up; if (f) dl.push({ y: Y * 16 + 14.5 + s * .1, k: 7, s: SPR.b[BLK[f].id][hash2(X, Y, 2) * 3 | 0], x, Y: y, al: w, ed: s }); if (b && BLK[b].cat !== 9) { const D = BLK[b], lab = U.data.get(i)?.lab > 0; dl.push({ y: Y * 16 + 14.55 + s * .1, k: 7, s: SPR.b[D.id][0], x, Y: y - (D.wall != null ? 8 : 16), al: lab ? w * .4 : w }); } }
  }
}
const cracks = (x, X, Y, k) => { x.fillStyle = '#17151d'; const n = 3 + k * 6 | 0; let a = X + 8, b = Y + 1; for (let q = 0; q < n * 2; q++) { x.fillRect(a, b, 1, 2); a += hash2(X & 15, q, 5) > .5 ? 1 : -1; b += 1 + (q & 1); if (b > Y + 21) { b = Y + 4; a = X + 4 + q % 5; } } };
function drawBelow(x, ox, oy, X0, X1, Y0, Y1) { // наверху: под ногами двор и этаж ниже, приглушённо
  const c = upCol(G.p.y); if (!c) return; const s = storeyOf(3, G.p.x), [mx, my] = midOf(c, s), dx = c.x - mx, dy = c.y - my, A = G.lv[0], U = G.lv[3], w = A.w; const OX = ox + dx * 16, OY = oy + dy * 16; for (let r = Math.floor(OY / 256); r <= Math.floor((OY + VH) / 256); r++) for (let q = Math.floor(OX / 256); q <= Math.floor((OX + VW) / 256); q++) if (r >= 0 && q >= 0 && q * 16 < A.w && r * 16 < A.h) x.drawImage(chunk(A, q, r), q * 256 - OX, r * 256 - OY);
  const put_ = (L, i, X, Y) => { const f = L.flr[i], b = L.blk[i]; if (L !== A && f) x.drawImage(SPR.b[BLK[f].id][hash2(X, Y, 2) * 3 | 0], X * 16 - ox, Y * 16 - oy); if (b && BLK[b].cat < 6) x.drawImage(SPR.b[BLK[b].id][0], X * 16 - ox, Y * 16 - oy - (BLK[b].wall != null ? 8 : 16)); }; for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) { if (!A.in(X + dx, Y + dy)) continue; const i = A.i(X + dx, Y + dy), o = A.o[i]; if (o && OBJ[o].id !== 'cliff') { const sp = OBJ[o].id === 'herb' ? SPR.herb[A.bi[i]] : SPR.o[OBJ[o].id]?.[0]; if (sp) x.drawImage(sp, X * 16 + 8 - (sp.width >> 1) - ox, Y * 16 + 15 - sp.height - oy); } put_(A, i, X, Y); }
  if (s === 2) for (let Y = Math.max(Y0, my - c.r); Y <= Math.min(Y1, my + c.r); Y++) for (let X = Math.max(X0, mx - c.r); X <= Math.min(X1, mx + c.r); X++) put_(U, U.i(X - UPC, Y), X, Y);
  x.fillStyle = 'rgba(20,22,34,.5)'; x.fillRect(0, 0, VW, VH); for (let Y = Math.max(Y0, my - c.r); Y <= Math.min(Y1, my + c.r); Y++) for (let X = Math.max(X0, mx - c.r); X <= Math.min(X1, mx + c.r); X++) { const i = U.i(X, Y), f = U.flr[i]; if (!f) continue; const px = X * 16 - ox, py = Y * 16 - oy; x.drawImage(SPR.b[BLK[f].id][hash2(X, Y, 2) * 3 | 0], px, py); if (!U.flr[i + UPW]) { x.fillStyle = INK; x.fillRect(px, py + 16, 16, 5); x.fillStyle = '#6d5541'; x.fillRect(px, py + 16, 16, 3); } }
}
