'use strict';
// ================= УРОВНИ И ГЕНЕРАЦИЯ МИРА =================
const GD = { SEA: 0, SHALLOW: 1, FRESH: 2, LAND: 3, ROAD: 4, BRIDGE: 5, CAVE: 6, ABYSS: 7, VOID: 8 };
class Level {
  constructor(w, h, kind) {
    const n = w * h; Object.assign(this, { w, h, kind, g: new Uint8Array(n), bi: new Uint8Array(n), hg: new Float32Array(n), o: new Uint8Array(n), blk: new Uint8Array(n), flr: new Uint8Array(n), own: new Uint8Array(n) });
    this.data = new Map(); this.ohp = new Map(); this.reg = new Map(); this.mod = { o: new Map(), b: new Map(), f: new Map(), w: new Map(), g: new Map() }; this.rec = false;
    this.ew = Math.ceil(w / 4); this.eh = Math.ceil(h / 4); this.exp = new Uint8Array(this.ew * this.eh); this.chunks = new Map(); this.lights = new Set(); this.seed = 1;
  }
  in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  i(x, y) { return y * this.w + x; }
  dirty(i) { this.chunks.delete((i / this.w >> 4) * 1000 + ((i % this.w) >> 4)); if (this.rec) mapDirty(this, i % this.w, i / this.w | 0); }
  setO(i, v) { this.o[i] = v; this.ohp.delete(i); if (this.rec) this.mod.o.set(i, v); }
  setB(i, v, own = 0) { const old = this.blk[i]; this.blk[i] = v; if (own || !v) this.own[i] = v || this.flr[i] ? own || this.own[i] : 0; if (old && BLK[old].light) this.lights.delete(i); if (v && BLK[v].light) this.lights.add(i); if (!v) this.data.delete(i); if (this.rec) { this.mod.b.set(i, v); this.mod.w.set(i, this.own[i]); mapDirty(this, i % this.w, i / this.w | 0); } }
  setF(i, v, own = 0) { this.flr[i] = v; if (own) this.own[i] = own; this.dirty(i); if (this.rec) { this.mod.f.set(i, v); this.mod.w.set(i, this.own[i]); } }
  // who: 'p' игрок, 'n' житель, 'm' зверь, 'f' летающий
  solid(x, y, who) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return true; const i = y * this.w + x, g = this.g[i];
    if (who === 'f') return g === GD.ABYSS ? false : !!(this.o[i] && OBJ[this.o[i]].id === 'cavewall');
    if (this.kind === 'up' && !this.flr[i] && !this.blk[i]) return true;
    if (g === GD.ABYSS || g === GD.SEA && !(who === 'p' && G && G.p.inv.boat)) return true;
    const o = this.o[i]; if (o && OBJ[o].solid && !OBJ[o].tree) return true;
    const b = this.blk[i]; if (b) { const d = BLK[b]; if (this.data.get(i)?.lab > 0 && !this.data.get(i).was) return false; if (d.door) return who === 'm'; if (d.solid) return true; }
    return false;
  }
  slow(x, y) { const o = this.in(x, y) ? this.o[this.i(x, y)] : 0; return o ? OBJ[o].slow || 1 : 1; }
  speed(x, y, who) { if (!this.in(x, y)) return 1; const k = who === 'f' ? 1 : this.slow(x, y); return k * this.ground(x, y); }
  ground(x, y) { const i = this.i(x, y), g = this.g[i], f = this.flr[i]; if (f) return BLK[f].speed || 1.05; const w = this.kind === 'surface' && G && G.gr ? softK(g, G.gr[0], G.gr[1]) : 1; if (g === GD.ROAD || g === GD.BRIDGE) return 1.15 * w; if (g === GD.FRESH || g === GD.SHALLOW || g === GD.PIT) return .5; return BIOMES[this.bi[i]].step * w; }
  water(x, y) { if (!this.in(x, y)) return 0; const i = this.i(x, y), g = this.g[i]; return this.flr[i] ? 0 : g === GD.FRESH ? 1 : g === GD.SHALLOW || g === GD.SEA ? 2 : 0; }
}
function quantile(arr, q) { const a = Float32Array.from(arr).sort(); return a[clamp(Math.floor(a.length * q), 0, a.length - 1)]; }

function genWorld(opts) {
  if (opts.gen >= 2) return genWorld2(opts);
  const N = opts.size, L = new Level(N, N, 'surface'), S = opts.seed, n1 = makeNoise(S), n2 = makeNoise(S + 1), n3 = makeNoise(S + 2), n4 = makeNoise(S + 3), n5 = makeNoise(S + 4), rg = new RNG(S + 77), T = N * N; L.seed = S;
  const H = L.hg, tp = new Float32Array(T), mo = new Float32Array(T), mt = new Float32Array(T), smp = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, nx = x / N * 2 - 1, ny = y / N * 2 - 1, d = Math.max(Math.hypot(nx, ny) * .92, Math.max(Math.abs(nx), Math.abs(ny))); H[i] = .5 + fbm(n1, x / 95, y / 95, 5) * .62 + .16 - Math.pow(d, 4) * .85; if ((x + y * 3) % 11 === 0) smp.push(H[i]); }
  const sea = quantile(smp, .33), sT = [], sM = [], sR = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (H[i] < sea) continue; tp[i] = (y / N * 2 - 1) * .75 + fbm(n2, x / 110, y / 110, 3) * .7; mo[i] = fbm(n3, x / 80, y / 80, 3); mt[i] = fbm(n4, x / 75, y / 75, 4) + (H[i] - sea) * .25; if ((x + y * 3) % 11 === 0) { sT.push(tp[i]); sM.push(mo[i]); sR.push(mt[i]); } }
  const tc_ = quantile(sT, .21), th = quantile(sT, .8), mq = quantile(sR, .86), ms = quantile(sM, .8), mf = quantile(sM, .4);
  for (let i = 0; i < T; i++) {
    const h = H[i]; if (h < sea) { L.g[i] = h > sea - .035 ? GD.SHALLOW : GD.SEA; H[i] = Math.max(0, (h - sea) * .5); L.bi[i] = 1; continue; }
    L.g[i] = GD.LAND; const m = mt[i]; let b; if (m > mq) b = 5; else if (tp[i] < tc_) b = 2; else if (tp[i] > th) b = 3; else if (mo[i] > ms) b = 4; else if (mo[i] > mf) b = 0; else b = 1;
    L.bi[i] = b; H[i] = clamp((h - sea) * .9 + .06 + (m > mq - .12 ? (m - mq + .12) * 1.5 : 0) - (b === 4 ? .08 : 0), .03, 1);
  }
  const land = (x, y) => L.in(x, y) && L.g[L.i(x, y)] >= GD.LAND, bAt = (x, y) => L.in(x, y) ? L.bi[L.i(x, y)] : 255;
  const mostly = (x, y, r, b) => { let c = 0, t = 0; for (let a = 0; a < TAU; a += .5) for (const q of [r * .5, r]) { t++; const X = x + Math.cos(a) * q | 0, Y = y + Math.sin(a) * q | 0; if (land(X, Y) && (b == null || bAt(X, Y) === b)) c++; } return c / t; };
  const spots = (b, r, tries, ok) => { let best = null, bs = -1; for (let k = 0; k < tries; k++) { const x = rg.int(18, N - 19), y = rg.int(18, N - 19); if (!land(x, y) || (b != null && bAt(x, y) !== b)) continue; const s = mostly(x, y, r, b) * (ok ? ok(x, y) : 1); if (s > bs) { bs = s; best = [x, y]; } } return best && bs > .25 ? best : null; };
  // озёра и болотные окна
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (L.g[i] !== GD.LAND) continue; const b = L.bi[i], v = fbm(n5, x / 26, y / 26, 2), t = b === 4 ? .22 : b === 3 ? .52 : b === 5 ? .5 : .4; if (v > t) { L.g[i] = GD.FRESH; H[i] = Math.max(.03, H[i] - .02); } }
  // реки
  for (let r = 0; r < Math.round(N / 50); r++) {
    const s = spots(5, 6, 60) || spots(null, 6, 30); if (!s) continue; let [x, y] = s, a = rg.float(0, TAU), fx = x, fy = y;
    for (let k = 0; k < N * 1.4; k++) { let ba = a, bs = 9e9; for (let q = -5; q <= 5; q++) { const an = a + q * .22, X = fx + Math.cos(an) * 5 | 0, Y = fy + Math.sin(an) * 5 | 0; if (!L.in(X, Y)) continue; const sc = H[L.i(X, Y)] + Math.abs(q) * .004 + n5(X / 9, Y / 9) * .03; if (sc < bs) { bs = sc; ba = an; } } a = ba; fx += Math.cos(a); fy += Math.sin(a); x = fx | 0; y = fy | 0; if (!L.in(x, y) || L.g[L.i(x, y)] <= GD.SHALLOW) break; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (land(x + dx, y + dy) && L.g[L.i(x + dx, y + dy)] === GD.LAND) L.g[L.i(x + dx, y + dy)] = GD.FRESH; }
  }
  // старт
  const nearWater = (x, y) => { for (let r = 5; r < 16; r += 3) for (let a = 0; a < TAU; a += .5) if (L.water(x + Math.cos(a) * r | 0, y + Math.sin(a) * r | 0) === 1) return 1; return .4; };
  const start = spots(0, 10, 500, (x, y) => nearWater(x, y) * (1.2 - Math.hypot(x / N - .5, y / N - .5))) || spots(null, 8, 200); L.start = start;
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (L.g[L.i(start[0] + x, start[1] + y)] === GD.FRESH) L.g[L.i(start[0] + x, start[1] + y)] = GD.LAND;
  // гниль
  const bl_ = spots(null, 14, 400, (x, y) => dist(x, y, ...start) > N * .27 ? 1 + dist(x, y, ...start) / N * .4 : .05), BR = N / 15; L.blight = bl_;
  for (let y = -BR * 1.5 | 0; y < BR * 1.5; y++) for (let x = -BR * 1.5 | 0; x < BR * 1.5; x++) { const X = bl_[0] + x, Y = bl_[1] + y; if (land(X, Y) && Math.hypot(x, y) < BR * (1 + n5(X / 8, Y / 8) * .5)) L.bi[L.i(X, Y)] = 6; }
  // поселения
  const sets = [], used = new Set(), per = N < 380 ? [1, 2, 1, 1, 1, 2] : N < 500 ? [2, 2, 2, 2, 2, 2] : [3, 3, 2, 2, 2, 3], minD = N / 8.5;
  for (let b = 0; b < 6; b++) for (let k = 0; k < per[b]; k++) {
    const s = spots(b, 11, 420, (x, y) => (sets.every(q => dist(q.x, q.y, x, y) > minD) ? 1 : 0) * (dist(x, y, ...start) > 30 ? 1 : 0) * (dist(x, y, ...bl_) > BR * 1.9 ? 1 : 0) * (b === 0 && k === 0 ? clamp(1.6 - dist(x, y, ...start) / 80, .2, 1) : 1)); if (!s) continue;
    let nm; do nm = rg.pick(TOWN_A[b]) + ' ' + rg.pick(TOWN_B); while (used.has(nm)); used.add(nm); sets.push({ id: sets.length, name: nm, biome: b, x: s[0], y: s[1], r: 14 });
  }
  L.sets = sets;
  for (const s of sets) for (let y = -s.r; y <= s.r; y++) for (let x = -s.r; x <= s.r; x++) { const X = s.x + x, Y = s.y + y; if (L.in(X, Y) && Math.hypot(x, y) < s.r - 1 + n5(X / 5, Y / 5) * 2) { const i = L.i(X, Y); L.g[i] = GD.LAND; L.bi[i] = s.biome; H[i] = Math.max(H[i], .05); } }
  // дороги
  L.nav = makeNav(L); L.roads = []; const conn = new Set([0]), edges = []; while (conn.size < sets.length) { let b = null; for (const a of conn) for (const q of sets) if (!conn.has(q.id)) { const d = dist(sets[a].x, sets[a].y, q.x, q.y); if (!b || d < b[2]) b = [a, q.id, d]; } conn.add(b[1]); edges.push(b); }
  for (let a = 0; a < sets.length; a++) for (let b = a + 1; b < sets.length; b++) { const d = dist(sets[a].x, sets[a].y, sets[b].x, sets[b].y); if (d < N * .3 && !edges.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)) && rg.chance(.4)) edges.push([a, b, d]); }
  for (const [a, b] of edges) {
    const p = findPath(L, sets[a].x, sets[a].y, sets[b].x, sets[b].y); if (!p) continue; let len = 0; for (let k = 1; k < p.length; k++) { const [x0, y0] = p[k - 1], [x1, y1] = p[k], n = Math.ceil(dist(x0, y0, x1, y1) * 1.5); len += dist(x0, y0, x1, y1); for (let q = 0; q <= n; q++) { const x = lerp(x0, x1, q / n), y = lerp(y0, y1, q / n); for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) { const X = x + dx | 0, Y = y + dy | 0; if (!L.in(X, Y)) continue; const i = L.i(X, Y); if (L.g[i] <= GD.FRESH) L.g[i] = GD.BRIDGE; else if (L.g[i] === GD.LAND && hash2(X, Y, 7) > .08) L.g[i] = GD.ROAD; } } }
    L.roads.push({ a, b, p, len });
  }
  // объекты
  const RES = opts.res || 1, cl = makeNoise(S + 9), V = [['v_copper', 'v_iron', 'v_coal', 'v_gold', 'v_quartz', 'v_salt'], []];
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
    const i = y * N + x; if (L.g[i] !== GD.LAND) continue; const b = L.bi[i], h = hash2(x, y, S), h2 = hash2(x, y, S + 5), c = cl(x / 13, y / 13) + cl(x / 5, y / 5) * .4; let o = null;
    const wat = L.g[i - 1] === GD.FRESH || L.g[i + 1] === GD.FRESH || L.g[i - N] === GD.FRESH || L.g[i + N] === GD.FRESH;
    if (wat && h < (b === 3 ? .12 : .3)) o = h2 < .75 ? 'reeds' : 'claypit';
    else if (b === 0) { if (h < .05 + c * .3) o = 'pine'; else if (h > .985) o = ['berrybush', 'shroom', 'herb'][h2 * 3 | 0]; else if (h > .965) o = h2 < .5 ? 'grass' : 'bush'; else if (h > .955) o = h2 < .35 ? 'rock' : 'pebble'; else if (h > .9535) o = 'v_coal'; else if (h > .953) o = 'hive'; }
    else if (b === 1) { if (h < .006 + Math.max(0, c - .25) * .12) o = 'oak'; else if (h > .955) o = 'grass'; else if (h > .945) o = h2 < .5 ? 'wwheat' : 'herb'; else if (h > .94) o = h2 < .4 ? 'berrybush' : 'pebble'; else if (h > .936) o = h2 < .5 ? 'claypit' : 'rock'; else if (h > .9355) o = 'hive'; else if (h > .935) o = 'v_salt'; }
    else if (b === 2) { if (h < .015 + c * .16) o = 'snowpine'; else if (h > .988) o = 'herb'; else if (h > .978) o = h2 < .6 ? 'rock' : 'pebble'; else if (h > .975) o = h2 < .5 ? 'v_quartz' : 'v_iron'; else if (h > .972) o = 'bush'; }
    else if (b === 3) { if (h < .008 + Math.max(0, c) * .035) o = 'cactus'; else if (h > .986) o = 'dune'; else if (h > .981) o = 'rock'; else if (h > .977) o = 'herb'; else if (h > .9735) o = 'v_salt'; else if (h > .9715) o = 'v_copper'; else if (h > .9707) o = 'v_gold'; }
    else if (b === 4) { if (h < .02 + c * .13) o = h2 < .7 ? 'willow' : 'dead'; else if (h > .97) o = 'reeds'; else if (h > .955) o = h2 < .5 ? 'herb' : 'shroom'; else if (h > .945) o = 'claypit'; else if (h > .941) o = 'v_coal'; else if (h > .936) o = 'grass'; }
    else if (b === 5) { if (h < .035 + Math.max(0, c) * .1) o = 'rock'; else if (h > .985) o = 'pebble'; else if (h > .978) o = 'v_iron'; else if (h > .972) o = 'v_copper'; else if (h > .965) o = 'v_coal'; else if (h > .9635) o = 'v_gold'; else if (h > .961) o = 'v_quartz'; else if (h > .955) o = 'herb'; else if (h > .945) o = 'pine'; }
    else if (b === 6) { if (h < .05 + c * .1) o = 'dead'; else if (h > .985) o = 'fallen'; else if (h > .965) o = 'herb'; else if (h > .9635) o = 'root'; }
    if (!o) continue; if (o[1] === '_' && h2 > RES * .85 && RES < 1.1) continue; if (o === 'root' && dist(x, y, ...bl_) < 5) continue; L.o[i] = O[o];
  }
  const near = (x, y, r) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (L.in(x + a, y + b)) L.o[L.i(x + a, y + b)] = 0; };
  for (const [x, y] of L.roads.flatMap(r => r.p)) near(x | 0, y | 0, 1); near(...start, 3);
  // старт: немного ресурсов рядом
  [['pebble', -2, 3], ['bush', 3, 2], ['berrybush', -4, -2], ['bush', 4, -3], ['pebble', 5, 1], ['grass', -3, 4], ['shroom', 1, 5], ['pebble', -5, 0], ['berrybush', 6, -1], ['grass', 2, -4]].forEach(([o, dx, dy]) => { const i = L.i(start[0] + dx, start[1] + dy); if (L.g[i] === GD.LAND) L.o[i] = O[o]; });
  // клады, корневые узлы в мире, пещеры
  for (let k = 0; k < N / 16; k++) { const x = rg.int(10, N - 11), y = rg.int(10, N - 11); if (land(x, y) && L.g[L.i(x, y)] === GD.LAND && dist(x, y, ...start) > 25) L.o[L.i(x, y)] = O[rg.chance(.6) ? 'cache' : 'fallen']; }
  L.rootSpots = []; for (let k = 0; k < 60 && L.rootSpots.length < N / 45; k++) { const x = rg.int(14, N - 15), y = rg.int(14, N - 15); if (L.g[L.i(x, y)] === GD.LAND && dist(x, y, ...start) > N * .16 && sets.every(s => dist(s.x, s.y, x, y) > 26)) { near(x, y, 1); L.o[L.i(x, y)] = O.root; L.rootSpots.push([x, y]); for (let q = -5; q <= 5; q++) for (let w = -5; w <= 5; w++) if (land(x + q, y + w) && Math.hypot(q, w) < 4 + n5(x + q * .3, y + w * .3) * 3) L.bi[L.i(x + q, y + w)] = 6; } }
  L.caves = []; for (const b of [5, 5, 6, 2]) { const s = spots(b, 4, 150, (x, y) => (L.caves.every(c => dist(...c, x, y) > N / 7) ? 1 : .1) * (sets.every(q => dist(q.x, q.y, x, y) > 22) ? 1 : 0)); if (s) { near(...s, 2); L.g[L.i(...s)] = GD.LAND; L.o[L.i(...s)] = O.cavein; for (const dy of [1, 2]) { L.g[L.i(s[0], s[1] + dy)] = GD.LAND; } L.caves.push(s); } }
  for (const s of sets) buildVillage(L, s, new RNG(S + s.id * 101));
  L.rec = true; return L;
}

// ---------- грубая сетка для дорог, почты и караванов ----------
const NC = 4;
function makeNav(L) { const w = Math.ceil(L.w / NC), h = Math.ceil(L.h / NC), c = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = L.i(Math.min(L.w - 1, x * NC + 1), Math.min(L.h - 1, y * NC + 1)), g = L.g[i], b = L.bi[i]; c[y * w + x] = g === GD.SEA ? 26 : g === GD.SHALLOW ? 14 : g === GD.FRESH ? 7 : b === 6 ? 9 : b === 5 ? 2.6 : b === 4 ? 1.8 : 1; } return { w, h, c }; }
function findPath(L, x0, y0, x1, y1) {
  const { w, h, c } = L.nav, sx = clamp(x0 / NC | 0, 0, w - 1), sy = clamp(y0 / NC | 0, 0, h - 1), tx = clamp(x1 / NC | 0, 0, w - 1), ty = clamp(y1 / NC | 0, 0, h - 1), nv = L.nav, wk = nv.wk && nv.wk.n === w * h ? nv.wk : nv.wk = { n: w * h, g: new Float32Array(w * h), from: new Int32Array(w * h), st: new Uint32Array(w * h), done: new Uint32Array(w * h), id: 0 }, g = wk.g, from = wk.from, id = ++wk.id;
  let hf = nv.hf || (nv.hf = new Float64Array(4096)), hi = nv.hi || (nv.hi = new Int32Array(4096)), hn = 0;
  const push = (f, i) => { if (hn === hf.length) { const a = new Float64Array(hn * 2), b = new Int32Array(hn * 2); a.set(hf); b.set(hi); nv.hf = hf = a; nv.hi = hi = b; } let k = hn++; while (k) { const p = k - 1 >> 1; if (hf[p] <= f) break; hf[k] = hf[p]; hi[k] = hi[p]; k = p; } hf[k] = f; hi[k] = i; }, pop = () => { const r = hi[0]; hn--; if (hn) { const f = hf[hn], v = hi[hn]; let k = 0; for (; ;) { let a = k * 2 + 1; if (a >= hn) break; if (a + 1 < hn && hf[a + 1] < hf[a]) a++; if (f <= hf[a]) break; hf[k] = hf[a]; hi[k] = hi[a]; k = a; } hf[k] = f; hi[k] = v; } return r; };
  { const s = sy * w + sx; g[s] = 0; from[s] = -1; wk.st[s] = id; push(0, s); } const T = ty * w + tx;
  while (hn) { const i = pop(); if (wk.done[i] === id) continue; wk.done[i] = id; if (i === T) break; const x = i % w, y = i / w | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X, ng = g[i] + c[j] * (dx && dy ? 1.41 : 1); if (wk.st[j] !== id) { wk.st[j] = id; g[j] = 1e9; from[j] = -1; } if (ng < g[j]) { g[j] = ng; from[j] = i; push(ng + Math.hypot(X - tx, Y - ty), j); } } }
  if (T !== sy * w + sx && (wk.st[T] !== id || from[T] < 0)) return null; const p = []; for (let i = T; i >= 0; i = from[i]) p.push([(i % w) * NC + 1.5 + hash2(i, 1, 5), (i / w | 0) * NC + 1.5 + hash2(i, 2, 5)]); p.reverse(); p[0] = [x0 + .5, y0 + .5]; if (p.length > 1) p[p.length - 1] = [x1 + .5, y1 + .5]; else p.push([x1 + .5, y1 + .5]); return p;
}
const _route = new Map();
function roadTree(a) { // кратчайшие пути по дорогам из a во все поселения
  const L = G.lv[0], n = L.sets.length, T = L.trees || (L.trees = new Map()); let t = T.get(a); if (t) return t; if (!L.adj) { L.adj = L.sets.map(() => []); for (const r of L.roads) { L.adj[r.a].push([r.b, r]); L.adj[r.b].push([r.a, r]); } }
  const D = new Float64Array(n).fill(1e9), prev = Array(n).fill(null), done = new Uint8Array(n); D[a] = 0; for (; ;) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i; if (u < 0) break; done[u] = 1; for (const [v, r] of L.adj[u]) if (D[u] + r.len < D[v]) { D[v] = D[u] + r.len; prev[v] = [u, r]; } }
  const near = [...D.keys()].filter(i => i !== a && D[i] < 1e9).sort((p, q) => D[p] - D[q]); t = { D, prev, near }; T.set(a, t); return t;
}
function routeBetween(a, b) { // по сети дорог между поселениями; возвращает {p,len}
  const k = a + '-' + b; if (_route.has(k)) return _route.get(k); const L = G.lv[0], prev = roadTree(a).prev; if (_route.size > 600) { const it = _route.keys(); for (let q = 0; q < 200; q++) _route.delete(it.next().value); }
  let p = [], u = b; while (prev[u]) { const [q, r] = prev[u]; p = (r.b === u ? r.p : r.p.slice().reverse()).concat(p); u = q; }
  if (!p.length) p = [[L.sets[a].x + .5, L.sets[a].y + 1.5], [L.sets[b].x + .5, L.sets[b].y + 1.5]]; const res = { p, len: polyLen(p) }; _route.set(k, res); return res;
}
const polyLen = p => { let l = 0; for (let i = 1; i < p.length; i++) l += dist(...p[i - 1], ...p[i]); return l; };
function polyAt(p, d) { for (let i = 1; i < p.length; i++) { const l = dist(...p[i - 1], ...p[i]); if (d <= l) return [lerp(p[i - 1][0], p[i][0], d / (l || 1)), lerp(p[i - 1][1], p[i][1], d / (l || 1)), p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]]; d -= l; } const e = p[p.length - 1]; return [e[0], e[1], 0, 0]; }

// ---------- деревня ----------
function buildVillage(L, s, r) {
  const c = CULT[s.biome], own = s.id + 1, put = (x, y, b, d) => { if (!L.in(x, y)) return; const i = L.i(x, y); L.o[i] = 0; L.setB(i, B[b], own); if (d) L.data.set(i, d); }, flo = (x, y, f) => { if (L.in(x, y)) { const i = L.i(x, y); L.o[i] = 0; L.setF(i, B[f], own); } };
  const RV = s.big ? 20 : 13; for (let y = -RV; y <= RV; y++) for (let x = -RV; x <= RV; x++) if (Math.hypot(x, y) < RV - .5 && L.in(s.x + x, s.y + y)) { const i = L.i(s.x + x, s.y + y); if (Math.hypot(x, y) < RV - 3 || (L.o[i] && OBJ[L.o[i]].solid)) L.o[i] = 0; }
  for (let k = -6; k <= 6; k++) { flo(s.x + k, s.y + 1, 'path'); if (Math.abs(k) < 5) flo(s.x, s.y + k + 1, 'path'); }
  put(s.x, s.y, 'vfire'); put(s.x - 3, s.y - 1, 'market'); put(s.x + 3, s.y - 1, 'market'); put(s.x + 1, s.y - 4, 'board'); put(s.x + 5, s.y + 3, 'vwell'); put(s.x - 5, s.y + 3, 'vlamp'); put(s.x + 2, s.y + 4, 'vlamp');
  s.market = [[s.x - 3, s.y - 1], [s.x + 3, s.y - 1]]; s.homes = []; s.chests = [];
  const big = { tipi: 'tipi', tent: 'tent', hut: 'hut' }[c.home], spots = big ? [[-9, -5], [-1, -8], [8, -6], [-10, 5], [-3, 9], [6, 9], [11, 2]] : [[-10, -7], [-2, -11], [6, -8], [-11, 5], [-3, 7], [6, 6]];
  if (s.big) spots.push([-18, -8], [-18, 3], [-15, 11], [13, -12], [15, 3], [12, 11], [-7, -18], [3, -18]);
  const wall = { log: 'wwall', farm: 'wwall', stone: 'swall' }[c.home], fl = { log: 'wfloor', farm: 'wfloor', stone: 'sfloor' }[c.home];
  spots.forEach(([dx, dy], k) => {
    const x = s.x + dx, y = s.y + dy; if (big) { for (const [a, b] of [[-1, 0], [1, 0], [-1, -1], [0, -1], [1, -1]]) put(x + a, y + b, 'filler'); put(x, y, big, { v: k % 3 }); s.homes.push([x, y + 1]); if (k % 2 === 0) { put(x + 2, y + 1, 'vchest'); s.chests.push(L.i(x + 2, y + 1)); } return; }
    const w = r.int(5, 6), h = 5; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j, ed = !i || !j || i === w - 1 || j === h - 1; flo(X, Y, fl); if (ed) put(X, Y, j === h - 1 && i === 2 ? 'wdoor' : (j === h - 1 && i === 4 && k % 2) ? 'window' : wall); }
    put(x + 1, y + 1, 'bed'); put(x + w - 2, y + 1, 'vchest'); s.chests.push(L.i(x + w - 2, y + 1)); if (k % 2) put(x + w - 2, y + 2, 'table'); else put(x + 1, y + 3, 'chair'); if (k % 3 === 0) put(x + 2, y + 1, 'shelf'); s.homes.push([x + 2, y + 3]); flo(x + 2, y + h, 'path');
  });
  if (c.home === 'farm') { put(s.x + 11, s.y - 4, 'vmill'); for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) if (y % 3 < 2) put(s.x - 7 + x, s.y + 12 + y, 'field', { crop: r.chance(.6) ? 'wheat' : 'veg', gr: r.float(.4, 1) }); }
  if (c.home === 'stone' || c.home === 'log') put(s.x + 11, s.y - 3, 'vtower'); if (s.biome === 5) { put(s.x + 9, s.y + 1, 'quarry'); put(s.x - 7, s.y, 'anvil'); } if (s.biome === 0) put(s.x - 7, s.y + 1, 'lumber'); if (s.biome === 4) put(s.x - 6, s.y - 1, 'alch'); if (s.biome === 3) put(s.x + 7, s.y - 1, 'loom'); if (s.biome === 2) put(s.x + 6, s.y - 1, 'fisher');
}

// ================= ГЛУБИНЫ =================
function genCave(opts, nEnt) {
  const N = opts.gen >= 2 ? opts.size > 2000 ? 336 : opts.size > 1000 ? 240 : 168 : 168, MD = N / 2, KC = N / 168, L = new Level(N, N, 'cave'), r = new RNG(opts.seed + 555), n = makeNoise(opts.seed + 556); L.seed = opts.seed + 1; let m = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) m[y * N + x] = x < 3 || y < 3 || x > N - 4 || y > N - 4 || r.next() < .45 + n(x / 20, y / 20) * .2 ? 1 : 0;
  for (let k = 0; k < 5; k++) { const q = m.slice(); for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) { let c = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) c += m[(y + a) * N + x + b]; q[y * N + x] = c >= 5 ? 1 : 0; } m = q; }
  const carve = (x, y, R0) => { for (let a = -R0; a <= R0; a++) for (let b = -R0; b <= R0; b++) if (a * a + b * b <= R0 * R0 + 1 && x + a > 2 && y + b > 2 && x + a < N - 3 && y + b < N - 3) m[(y + b) * N + x + a] = 0; };
  const pts = []; for (let k = 0; k < nEnt; k++) { const a = k / nEnt * TAU + .4; pts.push([MD + Math.cos(a) * (MD - 18) | 0, MD + Math.sin(a) * (MD - 18) | 0]); } const gate = [MD + r.int(-14, 14), MD + r.int(-14, 14)]; L.ents = pts; L.gate = gate;
  for (const p of [...pts, gate]) carve(...p, p === gate ? 8 : 4);
  const tun = (a, b) => { let [x, y] = a, k = 0; while (dist(x, y, ...b) > 2 && k++ < 900) { const an = Math.atan2(b[1] - y, b[0] - x) + (r.next() - .5) * 2.2; x += Math.cos(an) * 1.2; y += Math.sin(an) * 1.2; carve(x | 0, y | 0, r.chance(.2) ? 2 : 1); } }; pts.forEach((p, i) => tun(p, pts[(i + 1) % pts.length])); tun(pts[0], [gate[0], gate[1] + 6]); tun(pts[pts.length >> 1], [gate[0], gate[1] + 6]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x; L.bi[i] = 7; L.g[i] = GD.CAVE; L.hg[i] = .3 + n(x / 30, y / 30) * .3 + (m[i] ? .25 : 0); if (m[i]) { L.o[i] = O.cavewall; continue; } const h = r.next(), dG = dist(x, y, ...gate) / (80 * KC); let c = 0; for (const j of [i - 1, i + 1, i - N, i + N]) c += m[j];
    if (c && h < .1) L.o[i] = O[weighted([['v_iron', 5], ['v_coal', 5], ['v_copper', 3], ['v_gold', 1.6 + (1 - dG) * 2], ['v_quartz', 2.4], ['crystal', .3 + (1 - dG) * 1.6]], r.next())]; else if (h > .985) L.o[i] = O.shroom; else if (h > .981) L.o[i] = O.rock; else if (h > .9785) L.o[i] = O.fallen; else if (h > .9775) L.o[i] = O.cache; else if (h > .9768 && dG < .7) L.o[i] = O.root;
  }
  const clr = (x, y, R0) => { for (let a = -R0; a <= R0; a++) for (let b = -R0; b <= R0; b++) { const i = L.i(x + a, y + b); if (!m[i]) L.o[i] = 0; } }; for (const p of pts) { clr(...p, 3); L.o[L.i(...p)] = O.caveout; } clr(...gate, 6); L.o[L.i(...gate)] = O.gate; L.rec = true; return L;
}
// ================= ПУСТОТА =================
function genVoid(opts) {
  const N = 80, L = new Level(N, N, 'void'), n = makeNoise(opts.seed + 900); L.seed = opts.seed + 2; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, d = dist(x, y, 40, 40); L.bi[i] = 8; L.g[i] = d < 27 + n(x / 7, y / 7) * 6 || (Math.abs(x - 40) < 2 && y > 40 && y < 74) || dist(x, y, 40, 73) < 4 ? GD.VOID : GD.ABYSS; }
  L.entry = [40, 73]; L.boss = [40, 34]; L.pyl = [[24, 34], [56, 34], [30, 52], [50, 52]]; L.rec = true; return L;
}
// ---------- разведка карты ----------
function explore(L, x, y, r) { const R0 = Math.ceil(r / 4); const cx = x / 4 | 0, cy = y / 4 | 0; let c = 0; for (let b = -R0; b <= R0; b++) for (let a = -R0; a <= R0; a++) { const X = cx + a, Y = cy + b; if (X < 0 || Y < 0 || X >= L.ew || Y >= L.eh || a * a + b * b > R0 * R0 + 1) continue; const i = Y * L.ew + X; if (!L.exp[i]) { L.exp[i] = 1; c++; mapDirty(L, X * 4, Y * 4); } } if (c) { L.expV = (L.expV || 0) + 1; } return c; }
const explored = (L, x, y) => { const X = x / 4 | 0, Y = y / 4 | 0; return X >= 0 && Y >= 0 && X < L.ew && Y < L.eh && L.exp[Y * L.ew + X]; };
