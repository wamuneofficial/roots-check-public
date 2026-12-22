'use strict';
// ================= СОСТОЯНИЕ ИГРЫ =================
let G = null;
let HOUR = 25, NIGHT = [5.5, 20.5];  // секунд реального времени в игровом часе; рассвет и закат
const setClock = o => { HOUR = (o.dl || 10) * 2.5; NIGHT = o.dl ? [4.6, 21.4] : [5.5, 20.5]; }, TK = () => HOUR / 25; // o.dl: минут в сутках, у старых миров поля нет
const FOODS = Object.keys(ITEMS).filter(isFood);
const daysToWinter = () => { const s = season(); return s === 3 ? 0 : (3 - s) * SEASON_DAYS - day() % SEASON_DAYS; };
const day = () => Math.floor(G.t / 24), hourOf = () => G.t % 24, season = () => (Math.floor(day() / SEASON_DAYS) + G.D.season) % 4;
const isNight = () => { const h = hourOf(); return h < NIGHT[0] || h > NIGHT[1]; };
const lvl = () => G.lv[G.cur];
// честная удача: после 1/p неудач подряд следующая попытка успешна
function lucky(key, p) { const q = G.luck || (G.luck = {}); if (chance(p) || (q[key] || 0) + 1 >= 1 / p) { delete q[key]; return true; } q[key] = (q[key] || 0) + 1; return false; }

const big2 = () => G.lv[0].gen >= 2, nearSets = (x, y, d = 760) => big2() ? G.st.filter(s => { const q = G.lv[0].sets[s.id]; return dist(q.x, q.y, x, y) < d; }) : G.st; // большой мир: торгуют и слышат соседей, а не всю карту
function newGame(o) { // o: seed,size,diff,res,name,look,cat,gen
  o = Object.assign({ gen: 2, dl: 20, phys: 1 }, o); setClock(o); const D = makeD(o), L = genWorld(o), cave = genCave(o, L.caves.length), vd = genVoid(o); _route.clear();
  G = { v: 1, o, D, lv: [L, cave, vd, genUp()], cur: 0, t: 7, wx: { k: 'clear', until: 10 }, ents: [], projs: [], fx: [], npc: {}, st: [], col: [], trav: [], news: [], mail: [], con: [], marks: [], known: {}, heard: {}, rp: 0, rpTotal: 0, tech: {}, seen: { item: {}, bio: {}, mob: {}, study: {} }, stars: {}, bps: [], threat: 4, raid: null, raidAt: 24 * (D.raid + 2), uid: 1, goals: {}, log: [], stats: { kills: 0, deaths: 0, built: 0, earned: 0, spent: 0, stolen: 0, days: 0 }, flags: {} };
  G.p = { x: L.start[0] + .5, y: L.start[1] + .5, hp: 100, food: 82, water: 78, san: 92, sta: 100, dir: 'down', face: 1, inv: { berry: 4, flask: 1 }, dur: {}, eq: { hand: 'knife', body: 'hoodie', head: null, bag: 'bag', amulet: null }, gold: D.gold, sk: {}, xp: 0, lv: 1, ap: 0, pp: 0, at: { str: 0, end: 0, wil: 0, cha: 0, agi: 0, int: 0 }, perks: {}, buffs: {}, home: null, scars: 0, comp: null, horse: false, name: o.name, look: o.look, cat: o.cat };
  G.p.inv.knife = 1; G.p.dur.knife = ITEMS.knife.dur; for (const k in SKILLS) G.p.sk[k] = 0;
  initSettlements(new RNG(o.seed + 31)); initTravel(); explore(L, G.p.x, G.p.y, 18);
  for (let k = 0; k < 14; k++) { econDay(true); for (let q = 0; q < Math.max(8, L.sets.length * .7); q++) { spawnCaravan(); for (const t of G.trav) if (t.kind === 'car') { G.st[t.to].stock[t.good] = (G.st[t.to].stock[t.good] || 0) + t.q; t.gone = 1; } G.trav = G.trav.filter(t => !t.gone); } }  // прогрев рынков
  for (let k = 0; k < Math.max(6, L.sets.length / 2); k++) spawnCaravan();
  for (let k = 0; k < Math.max(2, L.sets.length / 6); k++) worldEvent(); makeContracts(); makeContracts(); econIndex();
}

// ---------- почтовая карета: по дорогам между знакомыми поселениями ----------
const coachFare = d => Math.round(4 + d * .065), coachTime = d => Math.max(.5, d / 130);
function coachRide(a, b) {
  const L = G.lv[0], p = G.p, D = roadTree(a).D[b], f = coachFare(D), rt = routeBetween(a, b); if (p.gold < f) return toast(tr`Нужно ${coins(f)}`, 'bad'); if (p.horse) toast(tr('Лошадь идёт следом на привязи'), 'info'); p.gold = r1(p.gold - f); closeWin(); G.fade = 1.2; sfx('horn'); G.ents = []; G.projs = [];
  const rob = chance(Math.min(.32, D / 1000 * .1 * G.D.threat * (isNight() ? 1.4 : 1))) ? rfloat(.25, .75) : 1, T = coachTime(D) * rob; let h = 0; const at = u => polyAt(rt.p, rt.len * u).slice(0, 2); for (let u = 0; u <= rob; u += Math.min(.5, 10 / Math.max(20, rt.len))) explore(L, ...at(u), 9); while (h < T && !p.dead) { const s = Math.min(.5, T - h); [p.x, p.y] = at(Math.min(rob, h / T * rob)); advance(s, 1); h += s; } if (p.dead) return;
  if (rob < 1) { const [x, y] = at(rob), q = freeSpot(L, x, y); if (q != null) { p.x = q % L.w + .5; p.y = (q / L.w | 0) + .5; } const n = G.D.id > 1 ? 3 : 2; for (let k = 0; k < n; k++) spawnMobNear(6, 'bandit'); toast(tr`Карету остановили разбойники: дорога от ${sname(a)} до ${sname(b)} без охраны. Дальше пешком.`, 'bad'); addNews('event', nearestSet(p.x, p.y), tr`На дороге между ${sname(a)} и ${sname(b)} ограбили почтовую карету.`, 1.2); return; }
  const s = L.sets[b], q = freeSpot(L, s.x, s.y + 3); p.x = q % L.w + .5; p.y = (q / L.w | 0) + .5; cam.x = -9999; toast(tr`${s.name}. В пути ${fmt(r1(T))} ч.`, 'good'); npcSync(); saveGame();
}

// ================= РЫНКИ =================
function initSettlements(r) {
  const v2 = big2(); for (const s of G.lv[0].sets) {
    if (v2) { const st = mkSettle(s); st.purse = purseCap(st) * .8; G.st.push(st); continue; }
    const c = CULT[s.biome], pop = r.int(18, 34), st = { id: s.id, pop, prosp: r.int(42, 66), purse: 0, stock: {}, tgt: {}, cons: {}, prod: {}, ev: [], ban: 0, rep: 0, visited: false, loan: null, down: 0 };
    const goods = new Set([...Object.keys(c.prod), ...Object.keys(c.need), ...Object.keys(COMMON_NEED), ...TRADE_EXTRA]);
    for (const g of goods) { const pr = (c.prod[g] || 0) * r.float(.8, 1.25), cn = ((c.need[g] || 0) + (COMMON_NEED[g] || 0)) * pop / 10 * r.float(.8, 1.2); st.prod[g] = pr; st.cons[g] = cn; st.tgt[g] = Math.max(pr * 5, cn * 8, ITEMS[g].price > 60 ? 1.5 : 5); st.stock[g] = Math.round(pr ? st.tgt[g] * r.float(.8, 1.3) : st.tgt[g] * r.float(.15, .7) * (TRADE_EXTRA.includes(g) && !cn ? r.chance(.35) ? 1 : 0 : 1)); }
    st.purse = purseCap(st) * .8; G.st.push(st);
    // жители
    const roles = ['elder', 'trader', 'trader', { 0: 'alch', 1: 'scholar', 2: 'alch', 3: 'scholar', 4: 'alch', 5: 'smith' }[s.biome], 'guard', 'guard', 'hire', 'hire', 'folk', 'folk'];
    roles.forEach((role, k) => makeNpc(s.id * 20 + k, s.id, role, r, s.homes[k % s.homes.length]));
  }
  const L = G.lv[0], h = makeNpc(9001, -1, 'hermit', r, [L.blight[0] + 4, L.blight[1] + 5]); h.temper = 'mad'; h.name = tr('Сэр Ус'); h.cat.acc = 4; h.rel = 5;
}
const CLOAKC = { 0: ['#5d6b52', '#7b6a4e', '#46524a'], 1: ['#b39a5e', '#9a7f58', '#c4a878'], 2: ['#8fa5b8', '#c6ccd6', '#66788a'], 3: ['#c08a4a', '#b5653c', '#d9c08a'], 4: ['#5f6a4a', '#6f6a86', '#46543e'], 5: ['#6b6b74', '#84746a', '#4b4f5c'] };
// большой мир: рынок и жители поселения выводятся из зерна, поэтому в файле мира лежат только изменения
function mkSettle(s) {
  const r = new RNG(G.o.seed + 31 + s.id * 7919), c = CULT[s.biome], pop = s.big ? r.int(54, 86) : r.int(16, 34), st = { id: s.id, pop, prosp: r.int(s.big ? 52 : 40, s.big ? 72 : 64), purse: 0, stock: {}, tgt: {}, cons: {}, prod: {}, ev: [], ban: 0, rep: 0, visited: false, loan: null, down: 0 }, k = s.big ? 1.9 : 1;
  for (const g of new Set([...Object.keys(c.prod), ...Object.keys(c.need), ...Object.keys(COMMON_NEED), ...TRADE_EXTRA])) { const pr = (c.prod[g] || 0) * r.float(.8, 1.25) * k, cn = ((c.need[g] || 0) + (COMMON_NEED[g] || 0)) * pop / 10 * r.float(.8, 1.2); st.prod[g] = r1(pr * 10) / 10; st.cons[g] = r1(cn * 10) / 10; st.tgt[g] = r1(Math.max(pr * 5, cn * 8, ITEMS[g].price > 60 ? 1.5 * k : 5 * k)); st.stock[g] = Math.round(pr ? st.tgt[g] * r.float(.8, 1.3) : st.tgt[g] * r.float(.15, .7) * (TRADE_EXTRA.includes(g) && !cn ? r.chance(s.big ? .7 : .3) ? 1 : 0 : 1)); }
  return st;
}
function ensureNpcs(id) { // жители появляются, когда поселение впервые рядом
  const s = G.lv[0].sets[id]; if (!s || !big2() || G.npc[id * 20]) return; const r = new RNG(G.o.seed + 57 + id * 6007), extra = { 0: 'alch', 1: 'scholar', 2: 'alch', 3: 'scholar', 4: 'alch', 5: 'smith' }[s.biome], roles = ['elder', 'trader', 'trader', extra, 'guard', 'guard', 'hire', 'hire', 'folk', 'folk']; if (s.big) roles.push('trader', 'trader', 'smith', 'scholar', 'guard', 'guard', 'hire', 'hire', 'folk');
  const has = new Set(); roles.forEach((role, k) => { if (k > 9 && role === extra && has.has(role)) role = 'alch'; has.add(role); makeNpc(id * 20 + k, id, role, r, s.homes[k % s.homes.length]); });
}
function makeNpc(id, set, role, r, home) {
  const seed = r.int(1, 1e6), temper = r.pick(Object.keys(TEMPERS)), b = set >= 0 ? G.lv[0].sets[set].biome : 0, guard = role === 'guard';
  const n = { id, set, role, seed, name: r.pick(NAMES), temper: guard ? r.pick(['strict', 'proud', 'grump', 'coward', 'strict']) : temper, rel: 0, met: 0, talk: 0, gift: 0, mood: r.int(40, 70), cat: catFromSeed(seed, guard ? 4 : null), hx: home[0] + .5, hy: home[1] + .5, trait: r.pick(Object.keys(TRAITS)), lvl: r.int(1, 4), gold: r.int(5, 60) };
  n.look = { col: r.pick(CLOAKC[b]), hood: 1, pat: r.int(0, 5), face: r.int(1, 4), eye: r.pick(['#f0cf6a', '#f4f4f0', '#9ed8c0', '#e8f7b8']), helm: guard ? '#8d95a1' : null }; if (role === 'elder') n.look.hood = 4; if (role === 'trader') n.look.hood = 3; if (role === 'post') n.look.col = '#3b5c8e';
  G.npc[id] = n; return n;
}
const purseCap = st => st.pop * 11 * (.4 + st.prosp / 80) * G.D.purse * (hasPerk('broker') ? 1.4 : 1);
const evMul = (st, g) => { let m = 1; for (const e of st.ev) if (e.goods.includes(g)) m *= e.mul; return m; };
function price(st, g) { const it = ITEMS[g]; if (!(g in st.tgt)) return it.price * .55; const pr = Math.pow((st.tgt[g] + 4) / (st.stock[g] + 4), .72); return it.price * clamp(clamp(pr, .3, 2.7) * evMul(st, g), .22, 4.2) * (st.prod[g] > 0 ? .82 : 1.1); }
function disc(st) { const p = G.p; let d = skill('trade') * .012 + p.at.cha * .01 + clamp(st.rep, -100, 100) * .0009 + starB('trade'); let f = false; for (let k = st.id * 20; k < st.id * 20 + 20; k++) { const n = G.npc[k]; if (n && n.set === st.id && n.role === 'trader' && n.rel >= 60) { f = true; break; } } return d + (f ? .05 : 0); }
function buyPrice(st, g) { const p = price(st, g), s = G.D.spread; return Math.max(.1, Math.round(p * Math.max(1 + s * .12 + .03, 1 + s - disc(st)) * 10) / 10); }
const wanted = (st, g) => !(g in st.tgt) || st.prod[g] || st.cons[g] ? 1 : .6; // чего здесь не делают и не тратят, берут за шесть десятых цены
function sellPrice(st, g) { const p = price(st, g) * wanted(st, g), s = G.D.spread; return Math.max(.1, Math.round(p * Math.min(1 - s * .12 - .03, 1 - s + disc(st) * .8) * 10) / 10); }
function quote(st, g, n, sell) { // цена партии с учётом сдвига рынка
  const s0 = st.stock[g] || 0; let sum = 0; for (let k = 0; k < n; k++) { sum += sell ? sellPrice(st, g) : buyPrice(st, g); st.stock[g] = Math.max(0, (st.stock[g] || 0) + (sell ? 1 : -1)); } st.stock[g] = s0; return Math.round(sum * 10) / 10;
}
function doBuy(st, g, n) { n = Math.min(n, Math.floor(st.stock[g] || 0)); while (n > 0 && quote(st, g, n) > G.p.gold + 1e-6) n--; if (n <= 0) return 0; const c = quote(st, g, n); G.p.gold = r1(G.p.gold - c); st.purse += c * .7; st.stock[g] -= n; give(g, n); G.stats.spent += c; xp('trade', c * .09); st.rep = Math.min(100, st.rep + c * .004); return n; }
function doSell(st, g, n) { n = Math.min(n, have(g)); while (n > 0 && quote(st, g, n, 1) > st.purse) n--; if (n <= 0) return 0; const c = quote(st, g, n, 1); G.p.gold = r1(G.p.gold + c); st.purse -= c; if (!(g in st.tgt)) { st.tgt[g] = 2; st.cons[g] = 0; st.prod[g] = 0; } st.stock[g] = (st.stock[g] || 0) + n; take(g, n); G.stats.earned += c; xp('trade', c * .14); st.rep = Math.min(100, st.rep + c * .006); return n; }
const r1 = v => Math.round(v * 10) / 10;

// ---------- суточный пересчёт экономики мира ----------
function econDay(warm) {
  const ss = season();
  for (const st of G.st) {
    st.ev = st.ev.filter(e => e.until > day()); if (st.down > 0) st.down--;
    const f = (.6 + st.prosp / 125) * (st.down ? .4 : 1); let want = 0, got = 0;
    for (const g in st.tgt) {
      const crop = g === 'wheat' || g === 'veg' || g === 'berry' || g === 'mushroom' || ITEMS[g].cat === 'herb', ev = evMul(st, g);
      const pr = st.prod[g] * f * rfloat(.8, 1.2) * (crop ? [1.05, 1.25, 1.1, .35][ss] : 1) * (ev > 1.3 ? .4 : ev < .8 ? 1.7 : 1); let cn = st.cons[g] * rfloat(.8, 1.2); if (ss === 3 && (g === 'wood' || g === 'coal')) cn *= 1.7;
      const have0 = st.stock[g] + pr, eat = Math.min(have0, cn); st.stock[g] = have0 - eat; if (ITEMS[g].food) { want += cn; got += eat; }
      if (st.stock[g] > st.tgt[g] * 2.2) st.stock[g] *= .93; if (!st.prod[g] && !st.cons[g] && st.stock[g] > st.tgt[g]) st.stock[g] -= Math.max(.2, (st.stock[g] - st.tgt[g]) * .2);
      if (!st.prod[g] && !st.cons[g] && chance(.03)) st.stock[g] += 1;
      if (!st.prod[g] && st.cons[g] && st.stock[g] < 1) st.stock[g] += cn * .35; // собирают кое-как сами
    }
    const fed = want ? got / want : 1; st.prosp = clamp(st.prosp + (fed - .55) * 5 - (st.prosp - 50) * .085 + rfloat(-1, 1), 3, 100);
    st.purse = Math.min(purseCap(st), st.purse + purseCap(st) * .3); if (st.prosp > 72 && chance(.25)) st.pop++; if (st.prosp < 18 && st.pop > 8 && chance(.4)) st.pop--;
    if (st.rep < 0) st.rep += .5; if (st.ban && st.ban <= day()) { st.ban = 0; }
    if (st.loan && !warm) { const l = st.loan; l.sum = r1(l.sum * (1 + G.D.interest)); if (day() > l.due && !l.late) { l.late = 1; st.rep -= 25; addNews('debt', st.id, tr`${G.p.name} не вернул долг поселению ${sname(st.id)}. Торговать в долг больше не дадут.`, 1); toast(tr('Просрочен долг: ') + sname(st.id), 'bad'); } if (l.late && G.D.id >= 1 && chance(.3)) G.flags.collect = (G.flags.collect || 0) + 1; }
  }
  if (warm) return;
  if (big2()) { for (let k = 0; k < G.st.length; k++) if (chance(.035)) worldEvent(); } else if (chance(.42)) worldEvent(); makeContracts(); econIndex();
  for (const c of G.con) if (c.taken && !c.done && c.until < day()) { c.done = 1; G.st[c.set].rep -= 10; toast(tr('Контракт сорван: ') + c.title, 'bad'); } G.con = G.con.filter(c => !c.done && c.until >= day());
  G.news = G.news.filter(n => day() - n.day < 14);
}
function econIndex() { const o = [[0, 0], [0, 0], [0, 0]]; for (const st of G.st) for (const g in st.tgt) { if (!st.cons[g] && !st.prod[g]) continue; const c = ITEMS[g].cat, k = ITEMS[g].food ? 0 : c === 'raw' || c === 'herb' ? 1 : 2; o[k][0] += price(st, g) / ITEMS[g].price; o[k][1]++; } G.idx = G.idx || []; G.idx.push(o.map(q => Math.round(q[0] / Math.max(1, q[1]) * 100))); if (G.idx.length > 40) G.idx.shift(); }
const sname = id => G.lv[0].sets[id] ? G.lv[0].sets[id].name : tr('дорога');
const EVENTS = [
  { k: 'drought', n: 'Неурожай', b: [1, 0], goods: ['wheat', 'veg', 'bread', 'flour'], mul: 1.9, d: 6, t: 'Поля высохли. Хлеб в цене.' }, { k: 'fest', n: 'Праздник', goods: ['ale', 'pie', 'meat', 'roast', 'jewel', 'honey', 'feast'], mul: 1.7, d: 2, t: 'Большой праздник: скупают эль, пироги и украшения.', p: 5 },
  { k: 'vein', n: 'Новая жила', b: [5, 3, 2], goods: ['iron_ore', 'copper_ore', 'coal', 'iron', 'copper', 'stone'], mul: .6, d: 6, t: 'Нашли богатую жилу. Руда подешевела.', p: 4 }, { k: 'plague', n: 'Хворь', goods: ['p_heal', 'p_anti', 'tea', 'h_forest', 'honey'], mul: 2.3, d: 5, t: 'Жителей косит хворь. Лекарства берут по любой цене.', p: -8 },
  { k: 'cold', n: 'Стужа', goods: ['wood', 'coal', 'furcoat', 'hat', 'clothes', 'tea'], mul: 1.9, d: 4, t: 'Ударил мороз. Нужны дрова, уголь и тёплая одежда.', s: 3 }, { k: 'fall', n: 'Обвал', b: [5], goods: ['stone', 'iron_ore', 'iron', 'coal', 'toolset'], mul: 1.9, d: 5, t: 'Завалило шахту. Металл растёт в цене.', p: -5 },
  { k: 'roots', n: 'Налёт корней', goods: ['spear', 'sword1', 'iron', 'herbicide', 'wood', 'plank', 'bomb'], mul: 2, d: 4, t: 'Железные сорняки прорвались за ограду. Есть раненые.', p: -14, raid: 1 }, { k: 'guests', n: 'Переселенцы', goods: ['bread', 'cloth', 'clothes', 'wood'], mul: 1.4, d: 4, t: 'Пришли переселенцы, ищут работу и кров.', pop: 4 },
  { k: 'fashion', n: 'Новая мода', goods: ['clothes', 'cloth', 'jewel', 'pottery'], mul: 1.8, d: 5, t: 'Все хотят одеваться как в столице.' }, { k: 'dry', n: 'Колодец обмелел', b: [3], goods: ['water', 'cfruit', 'tea'], mul: 2.6, d: 4, t: 'Вода на исходе. Платят за каждую флягу.', p: -6 }, { k: 'glut', n: 'Богатый улов', b: [2, 4], goods: ['fish', 'ffish', 'salted'], mul: .5, d: 3, t: 'Сети полны. Рыба почти даром.', p: 3 },
];
function worldEvent() {
  const st = pick(G.st), b = G.lv[0].sets[st.id].biome, ok = EVENTS.filter(e => !st.ev.some(q => q.k === e.k) && (!e.b || e.b.includes(b)) && (e.s == null || e.s === season()) && (!e.raid || G.threat > 12)); const e = pick(ok); if (!e) return;
  st.ev.push({ k: e.k, n: e.n, goods: e.goods, mul: e.mul, until: day() + e.d }); if (e.p) st.prosp = clamp(st.prosp + e.p, 3, 100); if (e.pop) st.pop += e.pop;
  if (e.raid) { for (const g in st.stock) st.stock[g] *= .65; st.down = 2; G.threat += 1.5; } addNews(e.k, st.id, `${sname(st.id)}: ${e.n.toLowerCase()}. ${e.t}`, 0, { goods: e.goods, mul: e.mul });
}
function addNews(kind, set, text, sev = 0, data) { const n = { id: G.uid++, kind, set, text, sev, day: day(), known: [set], data }; G.news.push(n); return n; }
function hear(n) { if (!n || G.heard[n.id]) return false; G.heard[n.id] = 1; G.log.unshift({ d: n.day, t: n.text, k: n.kind }); if (G.log.length > 60) G.log.pop(); cauKnown(n); return true; }
function hearAll(set) { let c = 0; cauVisit(set); for (const n of G.news) if (n.known.includes(set) && hear(n)) c++; return c; }
function learnPrices(id, d = day()) { const st = G.st[id], o = {}; for (const g in st.tgt) if (st.stock[g] >= 1 || st.cons[g] || st.prod[g]) o[g] = [buyPrice(st, g), sellPrice(st, g), Math.floor(st.stock[g])]; G.known[id] = { d, p: o, m: Math.floor(st.purse) }; }

// ---------- контракты ----------
const setTier = id => { const L = G.lv[0], s = L.sets[id]; return L.lands && L.Q > 1 && s.land != null ? 1 + L.lands[s.land].tier * .12 : 1; }; // в дальних краях за ту же работу платят больше
function makeContracts() {
  if (big2()) G.con = G.con.filter(c => c.taken || dist(G.lv[0].sets[c.set].x, G.lv[0].sets[c.set].y, G.p.x, G.p.y) < 900);
  for (const st of nearSets(G.p.x, G.p.y)) {
    const mine = G.con.filter(c => c.set === st.id); if (mine.length >= 3 || !chance(.5)) continue; const el_ = Object.values(G.npc).find(n => n.set === st.id && n.role === 'elder'); const lvK = 1 + G.p.lv * .06;
    const roll = rnd(); if (roll < .62) { const gs = Object.keys(st.cons).filter(g => st.cons[g] > 0 && ITEMS[g].price > 1 && (st.stock[g] < st.tgt[g] * .6)); if (!gs.length) continue; const g = pick(gs), n = clamp(Math.round(rfloat(28, 80) * lvK / ITEMS[g].price), 2, 60), pay = Math.round(n * ITEMS[g].price * rfloat(1.45, 1.9) * G.D.contract * setTier(st.id)); G.con.push({ id: G.uid++, kind: 'goods', set: st.id, good: g, n, pay, until: day() + rint(4, 8), rep: 7, title: `${iname(g)} x${n}: ${sname(st.id)}` }); }
    else if (roll < .85) { const b = G.lv[0].sets[st.id].biome, m = pick(Object.values(MOBS).filter(m => m.b.includes(b) && m.ai === 'hostile' && !m.big)), n = rint(2, 5); G.con.push({ id: G.uid++, kind: 'kill', set: st.id, mob: m.id, n, c: 0, pay: Math.round((n * m.xp * .9 * G.D.contract + 12) * setTier(st.id)), until: day() + rint(4, 8), rep: 8, title: tr`Охота: ${m.name} x${n}` }); }
    else { const to = big2() ? G.st[pick(roadTree(st.id).near.slice(0, 14)) ?? (st.id ? 0 : 1)] : pick(G.st.filter(s => s.id !== st.id)); const len = routeBetween(st.id, to.id).len; G.con.push({ id: G.uid++, kind: 'letter', set: st.id, to: to.id, pay: Math.round(14 + len * .13 * G.D.contract), until: day() + 2 + Math.ceil(len / 260), rep: 6, title: tr`Письмо в ${sname(to.id)}` }); }
  }
}
function finishContract(c) { const st = G.st[c.set]; if (c.kind === 'goods') { if (have(c.good) < c.n) return false; take(c.good, c.n); st.stock[c.good] = (st.stock[c.good] || 0) + c.n; } if (c.kind === 'kill' && c.c < c.n) return false; c.done = 1; G.p.gold = r1(G.p.gold + c.pay); G.stats.earned += c.pay; G.stats.contracts = (G.stats.contracts || 0) + 1; st.rep = Math.min(100, st.rep + c.rep); xp('trade', 16); gainXp(20); goal('contract'); toast(tr`Контракт выполнен: +${coins(c.pay)}`, 'good'); sfx('coin'); return true; }

// ---------- преступления и молва ----------
function crime(set, sev, why) {
  const st = G.st[set]; if (!st) return; const until = day() + Math.ceil(G.D.ban * sev); st.ban = Math.max(st.ban, until); st.banF = set; st.rep = Math.max(-100, st.rep - 22 * sev); st.fine = (st.fine || 0) + Math.round(35 * sev * (1 + G.D.id * .6));
  for (const n of Object.values(G.npc)) if (n.set === set) n.rel = clamp(n.rel - 14 * sev, -100, 100); addNews('crime', set, tr`${sname(set)}: ${G.p.name} ${why}. Приметы разосланы.`, sev); toast(tr`Вас заметили. ${sname(set)} закрывает ворота на ${days(until - day())}`, 'bad'); sfx('alarm'); crimeMark(set, sev, why);
}
function newsArrives(n, set) { if (n.known.includes(set) || (n.known.length > 30 && n.sev < 1)) return; n.known.push(set); const st = G.st[set]; if (!st) return; if (n.kind === 'crime') { st.rep = Math.max(-100, st.rep - 12 * n.sev); if (n.sev >= 2 || G.D.id >= 2) { if (!st.ban) st.banF = n.set; st.ban = Math.max(st.ban, day() + Math.ceil(G.D.ban * n.sev * .5)); st.fine = (st.fine || 0) + Math.round(20 * n.sev); badName(n, set); } } if (n.kind === 'debt') st.rep -= 8; if (n.kind === 'pardon' && st.banF === n.set) { st.rep = Math.max(st.rep, -5); st.ban = 0; st.fine = 0; } if (n.kind === 'hero') st.rep = Math.min(100, st.rep + 6 * n.sev); }

// ================= ПУТНИКИ: почта и караваны =================
function initTravel() { const v2 = big2(), n = v2 ? Math.ceil(G.st.length / 6) : G.st.length > 9 ? 3 : 2, r = new RNG(G.o.seed + 91); for (let k = 0; k < n; k++) { const m = makeNpc(9100 + k, -1, 'post', r, [0, 0]); m.temper = pick(['merry', 'strict', 'coward', 'grump']); m.look.hood = 3; G.trav.push({ kind: 'post', id: G.uid++, npc: m.id, at: Math.floor(k * G.st.length / n), wait: 1, p: null, d: 0, len: 0, carry: [], letters: [], last: {}, dead: 0 }); if (v2) { const t = G.trav[G.trav.length - 1]; t.z = [t.at, ...roadTree(t.at).near.slice(0, 11)]; } } } // у каждого почтальона свой округ, округа перекрываются
const SPD = { post: 125, car: 58, pcar: 64 };
function spawnCaravan() {
  const v2 = big2(); if (G.trav.filter(t => t.kind === 'car').length >= Math.ceil(G.st.length * .6)) return; let best = null; for (let k = 0; k < 26; k++) { const a = pick(G.st), b = v2 ? G.st[pick(roadTree(a.id).near.slice(0, 16)) ?? a.id] : pick(G.st); if (a === b || a.down || b.down) continue; const gs = Object.keys(a.prod).filter(g => a.prod[g] > 0 && a.stock[g] > 4); if (!gs.length) continue; const g = pick(gs), pf = (price(b, g) - price(a, g)) * Math.min(a.stock[g] * .4, 14); if (!best || pf > best[0]) best = [pf, a, b, g]; }
  if (!best || best[0] <= 0) return; const [, a, b, g] = best, q = Math.max(2, Math.floor(Math.min(a.stock[g] * .45, 18))); a.stock[g] -= q; const rt = routeBetween(a.id, b.id), id = v2 ? 20000 + G.uid % 5000 : 9200 + G.uid % 90; const m = makeNpc(id, -1, 'caravan', R, [0, 0]); m.look.col = pick(CLOAKC[G.lv[0].sets[a.id].biome]);
  G.trav.push({ kind: 'car', id: G.uid++, npc: id, from: a.id, to: b.id, good: g, q, p: rt.p, len: rt.len, d: 0, col: null }); if (v2) G.trav[G.trav.length - 1].rt = [a.id, b.id];
}
function travelTick(h) { // h - часы
  if (!G.trav.some(t => t.kind === 'post')) return;
  for (const t of G.trav) {
    if (t.dead > 0) { t.dead -= h; if (t.dead <= 0) { t.at = t.z ? pick(t.z) : rint(0, G.st.length - 1); delete t.rt; t.wait = 1; t.p = null; t.carry = []; } continue; }
    if (t.halt > 0) { t.halt -= h; continue; }
    if (t.p) { t.d += SPD[t.kind] * h * roadK(t); if (t.d >= t.len) arrive(t); continue; }
    if (t.kind === 'post') { t.wait -= h; if (t.wait <= 0) postNext(t); }
  }
  if (G.trav.some(t => t.gone)) { for (const t of G.trav) if (t.gone && t.npc >= 20000 && t.npc < 25000) delete G.npc[t.npc]; G.trav = G.trav.filter(t => !t.gone); }
}
function postNext(t) {
  delete t.rt; const c = G.col.find(c => c.mailbox && (!t.z || t.z.includes(nearestSet(c.x, c.y))) && (t.last['c' + c.id] || -99) < G.t - 26 && !G.trav.some(o => o !== t && o.toCol === c.id));
  if (c && t.at >= 0) { const s = G.lv[0].sets[t.at], p = findPath(G.lv[0], s.x, s.y + 1, c.x, c.y + 2); if (p) { t.p = p; t.len = polyLen(p); t.d = 0; t.toCol = c.id; t.to = -1; t.last['c' + c.id] = G.t; return; } }
  let best = null; for (const s of t.z ? t.z.map(i => G.st[i]) : G.st) if (s.id !== t.at) { const v = (t.last[s.id] || -50) + rnd() * 14 + (t.at >= 0 ? (t.z ? roadTree(t.at).D[s.id] : routeBetween(t.at, s.id).len) / 22 : 0); if (!best || v < best[0]) best = [v, s.id]; }
  if (t.at < 0) { const c0 = G.col.find(c => c.id === t.fromCol), s = G.lv[0].sets[best[1]], p = c0 && findPath(G.lv[0], c0.x, c0.y + 2, s.x, s.y + 1); if (!p) { t.at = best[1]; t.wait = 1; return; } t.p = p; } else { t.p = routeBetween(t.at, best[1]).p; if (t.z) t.rt = [t.at, best[1]]; } t.len = polyLen(t.p); t.d = 0; t.to = best[1]; t.toCol = null;
}
function arrive(t) { if (cvArrive(t)) return;
  if (t.kind === 'post') {
    if (t.toCol != null) { const c = G.col.find(c => c.id === t.toCol); t.at = -1; t.fromCol = t.toCol; t.toCol = null; t.p = null; t.wait = 1.6; if (c) mailDelivery(c, t); return; }
    t.at = t.to; t.p = null; delete t.rt; t.wait = 1.2; t.last[t.at] = G.t; for (const id of t.carry) { const n = G.news.find(n => n.id === id); if (n) newsArrives(n, t.at); } for (const n of G.news) if (n.known.includes(t.at) && !t.carry.includes(n.id)) t.carry.push(n.id); t.carry = t.carry.filter(id => G.news.some(n => n.id === id)); if (!t.prices) t.prices = {}; const st = G.st[t.at], o = {}; for (const g in st.tgt) if (st.cons[g] || st.prod[g] || st.stock[g] >= 1) o[g] = [buyPrice(st, g), sellPrice(st, g), Math.floor(st.stock[g])]; t.prices[t.at] = { d: day(), p: o }; if (t.z) { const ks = Object.keys(t.prices); if (ks.length > 12) delete t.prices[ks.sort((a, b) => t.prices[a].d - t.prices[b].d)[0]]; }
    for (const l of t.letters.filter(l => l.set === t.at)) deliverLetter(l); t.letters = t.letters.filter(l => l.set !== t.at); return;
  }
  if (t.kind === 'car') { const st = G.st[t.to]; st.stock[t.good] = (st.stock[t.good] || 0) + t.q; st.prosp = Math.min(100, st.prosp + .4); t.gone = 1; return; }
  if (t.kind === 'pcar') pcarArrive(t);
}
// письма друзьям и ответы
function deliverLetter(l) { const n = G.npc[l.npc]; if (!n) return; n.rel = clamp(n.rel + 4, -100, 100); if (l.gift && ITEMS[l.gift]) n.rel = clamp(n.rel + giftValue(n, l.gift), -100, 100); if (n.rel > 20) G.mail.push({ day: day(), ready: G.t + 10, from: n.id, kind: 'reply', t: letterText(n), gift: n.rel > 45 && chance(.6) ? friendGift(n) : null }); }
function friendGift(n) { const b = n.set >= 0 ? G.lv[0].sets[n.set].biome : 0, gs = Object.keys(CULT[b].prod); const g = pick(gs), k = clamp(Math.round(n.rel * .35 / ITEMS[g].price), 1, 15); return [g, k]; }
function letterText(n) { const s = n.set >= 0 ? G.st[n.set] : null, ev = s && s.ev[0]; const o = [`${pick(SAY[n.temper].hiFriend)}`]; if (ev) o.push(tr`У нас ${ev.n.toLowerCase()}, цены на ${iname(ev.goods[0]).toLowerCase()} пляшут.`); else o.push(pick(BIOTALK[n.set >= 0 ? G.lv[0].sets[n.set].biome : 0])); if (chance(.35)) o.push(pick(LORE)); o.push(`${n.name}, ${n.set >= 0 ? sname(n.set) : tr('дорога')}`); return o.join(' '); }
function mailDelivery(c, t) {
  t.letters.push(...(G.outbox || [])); G.outbox = []; for (const id of t.carry) hear(G.news.find(n => n.id === id)); for (const k in t.prices || {}) if (!G.known[k] || G.known[k].d < t.prices[k].d) G.known[k] = t.prices[k];
  const fr = Object.values(G.npc).filter(n => n.rel >= 35 && n.role !== 'post' && !n.gone && !G.col.some(c => c.workers.some(w => w.npc === n.id))); if (fr.length && chance(.7)) { const n = pick(fr); G.mail.push({ day: day(), from: n.id, kind: 'friend', t: letterText(n), gift: chance(.55) ? friendGift(n) : null }); }
  const st = pick(nearSets(c.x, c.y)) || G.st[0]; if (!st.ban && chance(.6)) { const cs = G.con.filter(q => !q.taken && q.kind === 'goods'); if (cs.length) { const q = pick(cs); G.mail.push({ day: day(), kind: 'contract', con: q.id, t: tr`${sname(q.set)} ищет поставщика: ${iname(q.good)}, ${q.n} шт. Оплата ${coins(q.pay)}, срок ${days(q.until - day())}.` }); } }
  if (G.raid && G.raid.col === c.id && !G.raid.warn) { G.raid.warn = 1; G.mail.push({ day: day(), kind: 'warn', t: tr`Дозорные видели железные ряды. Они идут к ${c.name}.` }); }
  if (c.lv > 0 && c.workers.length < popCap(c) && chance(.3)) { const m = makeNpc(big2() ? 30000 + G.uid++ : 9300 + G.uid++ % 600, -1, 'hire', R, [0, 0]); G.mail.push({ day: day(), kind: 'join', npc: m.id, t: tr`${m.name} (${TEMPERS[m.temper].name.toLowerCase()}, ${TRAITS[m.trait][0].toLowerCase()}) просится в ${c.name}. Согласен на ${coins(wageOf(m))} в день без платы за найм.` }); }
  if (G.mail.length > 40) G.mail.splice(0, G.mail.length - 40); G.newMail = 1; toast(tr('Почтальон доставил вести'), 'info'); sfx('mail');
}
const travPos = t => t.p ? polyAt(t.p, t.d) : t.at >= 0 ? [G.lv[0].sets[t.at].x + 2.5, G.lv[0].sets[t.at].y + 2.5, 0, 0] : (() => { const c = G.col.find(c => c.id === t.fromCol); return c ? [c.x + 2.5, c.y + 2.5, 0, 0] : [0, 0, 0, 0]; })();
