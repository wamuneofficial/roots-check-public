'use strict';
// ================= КАРАВАНЫ ДВУХ ВИДОВ: малый с одним торговцем и большой с повозками и стражей =================
// Поля в G.trav: cv: большой; carts: [{g, n}] повозки чужого каравана; cn: число повозок своего; gd: [{hp, mh, w, n, s}] стража (s: id своего солдата)
// war: игрок напал; amb: {n, until, k} напали разбойники; kn: виден на карте; thx: спасённый торговец едет в гости; v2: риск считает cvHour, а не приход
const CVKG = { small: 120, cart: 300, max: 900 }, CVARM = ['spear', 'halb', 'sword1', 'pike', 'mace'], CVE = new Map(); let CVG = null;
Object.assign(CAU_WHY, { bandits: 'разбойники на дорогах', brave: 'вы вступились за чужой караван' });
Object.assign(CAUSES, {
  waylaid: { far: 1, news: 'talk', t: e => tr`${sname(e.set)}: разбойники ограбили караван, груз: ${iname(e.a[0]).toLowerCase()}`, h: 'Там, где ждали товар, он подорожает. Дороги начнут охранять.' },
  savedcar: { t: e => tr`${sname(e.set)}: вы отбили караван у разбойников`, h: 'Торговец это запомнит.' },
  thanks: { end: 1, t: e => tr`${cauAt(e)}: спасённый торговец приехал с товаром` },
  wanted: { far: 1, news: 'talk', t: e => tr`${sname(e.set)}: за вашу голову назначили награду`, h: 'Уплатите штраф, пока вас не нашли охотники за наградой.' },
  hunters: { t: e => tr`${cauAt(e)}: вас нашли охотники за наградой`, h: 'Пока штраф не уплачен, за вами могут прийти снова.' },
  ownlost: { t: e => tr`${cauAt(e)}: ваш караван ограблен, потеряно груза ${pct(e.n)}`, h: 'Большому каравану помогает стража: наёмники или ваши солдаты.' },
  ownwon: { end: 1, t: e => tr`${cauAt(e)}: ваш караван отбился от разбойников` },
});
const cvN = t => t.cv ? t.kind === 'pcar' ? t.cn : t.carts.length : 0, cvAlive = t => (t.gd || []).filter(g => g.hp > 0), cvWorth = t => (t.carts || [{ g: t.good, n: t.q }]).reduce((a, q) => a + q.n * ITEMS[q.g].price, 0);
const cvFit = (c, w) => isSol(c, w) && fit(G.npc[w.npc], w) && !w.trip, cvCalm = () => !!(G.D.noraid || gmo('calm'));

// ---------- кто и что везёт ----------
function cvLoad(a, b) { return Object.keys(a.prod).filter(g => a.prod[g] > 0 && a.stock[g] > 14 && !g.startsWith('s_')).map(g => { const n = Math.floor(Math.min(a.stock[g] * .55, CVKG.cart / ITEMS[g].w, 240)); return { g, n, v: n * (price(b, g) * .9 - price(a, g) * .7) }; }).filter(q => q.v > 8).sort((x, y) => y.v - x.v).slice(0, 3).map(({ g, n }) => ({ g, n })); }
function cvGuards(n, set) { return Array.from({ length: n }, () => { const mh = Math.round((104 + roadLv(set) * 12) * G.D.ehp ** .5); return { hp: mh, mh, w: pick(CVARM) }; }); }
function convoyGo(near) { // большой караван: излишки двух-трёх товаров одного города едут туда, где они дороже
  let best = null; const v2 = big2(), here = v2 ? nearSets(G.p.x, G.p.y) : G.st; for (let k = 0; k < 30; k++) { const a = near || k < 15 ? pick(here) : pick(G.st), b = a && (v2 ? G.st[pick(roadTree(a.id).near.slice(0, 14)) ?? a.id] : pick(G.st)); if (!a || a === b || a.down || b.down) continue; const l = cvLoad(a, b); if (l.length < 2) continue; const v = l.reduce((s, q) => s + q.n * price(b, q.g), 0); if (!best || v > best[0]) best = [v, a, b, l]; }
  if (!best) return null; const [, a, b, carts] = best, rt = routeBetween(a.id, b.id), id = v2 ? 20000 + G.uid % 5000 : 9200 + G.uid % 90, m = makeNpc(id, -1, 'caravan', R, [0, 0]); m.look.col = pick(CLOAKC[G.lv[0].sets[a.id].biome]); m.look.hood = 3; for (const q of carts) a.stock[q.g] -= q.n;
  const t = { kind: 'car', cv: 1, id: G.uid++, npc: id, from: a.id, to: b.id, good: carts[0].g, q: carts[0].n, carts, gd: cvGuards(clamp(3 + roadLv(a.id) + rint(0, 1), 3, 6), a.id), p: rt.p, len: rt.len, d: 0, col: null, col0: m.look.col }; t.n0 = t.gd.length; if (v2) t.rt = [a.id, b.id]; G.trav.push(t);
  addNews('talk', a.id, tr`${sname(a.id)}: вышел большой караван, повозок ${carts.length}, стражи ${t.n0}. Путь: ${sname(b.id)}.`, 1, { cv: t.id }); return t;
}
const cvKnow = n => { const t = n.data && n.data.cv && G.trav.find(t => t.id === n.data.cv); if (t) t.kn = 1; }; // весть услышана: караван появляется на карте
function cvArrive(t) { // true: приход уже разобран здесь
  if (t.thx) { if (t.bk) { t.gone = 1; return true; } const c = G.col.find(c => c.id === t.home); if (!c) { t.gone = 1; return true; } t.back_ = t.p; t.p = null; t.at = -1; t.fromCol = c.id; t.stay = G.t + 14; emit('thanks', { x: c.x, y: c.y, col: c.id, from: t.e }); clog(c, tr('Приехал спасённый торговец')); toast(tr`${c.name}: спасённый торговец приехал с товаром. Он ждёт у костра.`, 'good'); return true; }
  if (t.kind === 'car' && t.cv) { const a = G.st[t.from], b = G.st[t.to]; for (const q of t.carts) b.stock[q.g] = (b.stock[q.g] || 0) + q.n; a.prosp = Math.min(100, a.prosp + .4); b.prosp = Math.min(100, b.prosp + .4 * t.carts.length); t.gone = 1; return true; }
  return false;
}

// ---------- свои караваны ----------
function cvPlan(c, r) { // вес, цена, стража и риск: одно и то же для окна и для отправки
  let w = 0; for (const g in r.goods) w += Math.min(r.goods[g], c.store[g] || 0) * ITEMS[g].w; const big = !!(r.big ?? (r.guard || w > CVKG.small)), s = G.lv[0].sets[r.to], ln = r.ln || dist(c.x, c.y, s.x, s.y) * 1.3, sols = c.workers.filter(w => cvFit(c, w)).sort((a, b) => solPow(c, b) - solPow(c, a)).slice(0, big ? clamp(r.sol || 0, 0, 6) : 0), hire = big ? clamp(r.hire ?? (r.guard ? 3 : 0), 0, 6 - sols.length) : 0, cn = big ? clamp(Math.ceil(w / CVKG.cart), 2, 3) : 0;
  const cost = r1((big ? ln * .03 * cn + cn * 6 + hire * 9 : ln * .03) * G.D.wage), pw = hire * CVPOW + sols.reduce((a, w) => a + solPow(c, w) * .9, 0), hz = 1 - Math.pow(1 - Math.min(.5, cvHaz(big)), 2 * ln / SPD.pcar), risk = cvCalm() ? 0 : hz * (1 - cvWin(pw, cvBand(big)));
  return { w, big, cn, hire, sols, cost, risk, cap: big ? CVKG.max : CVKG.small, pw };
}
const CVPOW = 4.8, cvHaz = big => .02 * G.D.threat * (1 + G.threat / 60) * (big ? 1.6 : 1), cvBand = big => big ? 5 : 2.5;
const cvWin = (pw, n) => { const S = n * 2.4 * Math.pow(G.D.edmg * G.D.ehp, .4) * (1 + Math.min(.6, day() * .008 * G.D.threat)), a = (pw + .8) ** 2; return a / (a + S * S); };
const cvCrew = (c, q, id) => [...q.sols.map(w => { w.trip = id; const h = solHp(w); return { hp: h, mh: h, s: w.npc }; }), ...cvGuards(q.hire, -1)];
function cvForm(c, f) { // выбор вида каравана и охраны в окне поселения
  const q = cvPlan(c, f), free = c.workers.filter(w => cvFit(c, w)).length, num = (k, n, mx, v) => el('label', null, n, numIn(v, v => { f[k] = clamp(v, 0, mx); refreshUI(); }, { 'aria-label': n, max: mx }));
  return el('div', null, seg([['0', tr('Малый')], ['1', tr('Большой')]], q.big ? '1' : '0', v => { f.big = v === '1'; f.hire = f.big ? f.hire || 3 : 0; refreshUI(); }), el('p', 'hint', q.big ? tr`Повозок ${q.cn}, до ${CVKG.max} кг. Разбойники нападают чаще, поэтому нужна стража: до шести бойцов.` : tr`Один торговец, до ${CVKG.small} кг, дёшево и без стражи.`), q.big ? el('div', 'row wrap', num('hire', tr`Наёмники, по ${coins(r1(9 * G.D.wage))}`, 6, q.hire), free ? num('sol', tr`Солдаты, свободно ${free}`, Math.min(6, free), q.sols.length) : null) : null);
}

// ---------- дорога: разбойники ----------
function convoyHour() {
  const S = cauS(), calm = cvCalm() || day() < 2; for (const c of G.col) for (const w of c.workers) if (w.trip && !G.trav.some(t => t.id === w.trip && !t.gone)) w.trip = 0;
  for (const t of G.trav) {
    if (t.stay && t.stay <= G.t) { t.stay = 0; t.bk = 1; t.p = t.back_.slice().reverse(); t.d = 0; t.back_ = null; } if (!t.p || t.gone || t.dead > 0 || t.kind === 'post' || t.thx || t.war) continue; if (t.gd) for (const g of t.gd) if (g.hp > 0) g.hp = Math.min(g.mh, g.hp + g.mh * .06);
    if (t.amb) { if (t.amb.until <= G.t) cvFight(t); continue; } if (calm || t.kind === 'pcar' && !t.v2) continue;
    const [x, y] = travPos(t), near = G.cur === 0 && !G.p.dead && dist(x, y, G.p.x, G.p.y) < 75; if (t.kind === 'car' && !t.cv && !near) continue; if (!chance(cvHaz(t.cv) * (t.kind === 'pcar' ? 1 : .8))) continue; if (G.lv[0].sets.some(s => dist(s.x, s.y, x, y) < 26) || G.col.some(c => dist(c.x, c.y, x, y) < c.r + 12)) continue; cvAmbush(t, near);
  }
  if (S.gn) { const used = new Set(); for (const t of G.trav) for (const g of t.gd || []) if (g.n) used.add(g.n); for (const e of G.ents) if (e.t === 'npc') used.add(e.npc); S.gn = S.gn.filter(id => used.has(id) || (delete G.npc[id], CVE.delete(id), false)); }
}
function convoyDay() { const big = G.trav.filter(t => t.cv && t.kind === 'car').length; if (day() >= 2 && big < Math.max(1, Math.ceil(G.st.length * .1)) && chance(G.st.length > 20 ? .9 : .55)) convoyGo(); }
function cvAmbush(t, near) {
  t.amb = { n: (t.cv ? rint(4, 6) : rint(2, 3)) + (G.D.id > 2 ? 1 : 0), k: 0, until: G.t + 1.5, loot: 0 }; if (!near) return cvFight(t); const [x, y] = travPos(t); t.halt = .3; t.kn = 1; G.marks = G.marks.filter(m => !m.cvm); G.marks.push({ x: x | 0, y: y | 0, lv: 0, n: tr('Бой на дороге'), c: '#d8505c', cvm: t.id }); sfx('alarm');
  toast(t.kind === 'pcar' ? tr('На ваш караван напали разбойники. Он совсем рядом, помогите отбиться.') : tr('Неподалёку шум боя: разбойники напали на караван. Помощь запомнят.'), 'bad');
}
function cvOff(t) { t.amb = null; G.marks = G.marks.filter(m => m.cvm !== t.id); for (const e of G.ents) if (e.cvA === t.id) { e.cvA = 0; e.st = 'idle'; } }
function cvPow(t) { const c = G.col.find(c => c.id === t.col); return cvAlive(t).reduce((a, g) => { const w = g.s && c && c.workers.find(w => w.npc === g.s); return a + (g.s ? w ? solPow(c, w) * .9 : 0 : CVPOW) * (.4 + .6 * g.hp / g.mh); }, 0); }
function cvFight(t) { // бой без игрока: сила стражи против числа разбойников
  const win = chance(cvWin(cvPow(t), t.amb.n)), c = t.kind === 'pcar' && G.col.find(c => c.id === t.col); for (const g of cvAlive(t)) { g.hp = Math.max(0, Math.round(g.hp - g.mh * rfloat(.05, win ? .6 : 1.3))); if (g.s && c) { const w = c.workers.find(w => w.npc === g.s); if (w) { solWear(c, w, 'hand', rint(6, 16)); solWear(c, w, 'body', rint(4, 12)); sol(w).tr += 3; if (!g.hp) G.npc[g.s].hurtUntil = G.t + 24; } } }
  if (win) { if (c) { emit('ownwon', { x: c.x, y: c.y, col: c.id, why: 'bandits' }); clog(c, tr('Караван отбился от разбойников')); } return cvOff(t); } cvRob(t, t.cv ? rfloat(.34, 1) : chance(.7) ? 1 : .5);
}
function cvRob(t, f) { // разбойники уносят долю f
  const [x, y] = travPos(t).map(Math.round); cvOff(t);
  if (t.kind === 'pcar') { const c = G.col.find(c => c.id === t.col); if (t.cv) { const n = Math.ceil(t.cn * f); f = n / t.cn; t.cn -= n; } for (const g in t.goods) t.goods[g] = Math.floor(t.goods[g] * (1 - f)); if (t.gold > 0) t.gold = r1(t.gold * (1 - f)); if (f === 1) t.gone = 1; if (!c) return; emit('ownlost', { x: c.x, y: c.y, col: c.id, n: f, why: 'bandits' }); clog(c, tr`${sname(t.to)}: по дороге разбойники забрали ${pct(f)} груза`); toast(tr`Разбойники ограбили ваш караван: потеряно ${pct(f)} груза`, 'bad'); return; }
  const lost = t.cv ? t.carts.splice(0, Math.ceil(t.carts.length * f)) : [{ g: t.good, n: Math.ceil(t.q * f) }]; if (t.cv) { if (t.carts.length) { t.good = t.carts[0].g; t.q = t.carts[0].n; } else t.gone = 1; } else if ((t.q -= lost[0].n) <= 0) t.gone = 1;
  const e = emit('waylaid', { x, y, set: t.from, why: 'bandits', n: lost[0].n, a: [lost[0].g, t.to] }); for (const q of lost) later(clamp((t.len - t.d) / SPD.car + 5, 6, 60), '.dear', { from: e.id, set: t.to, a: [q.g, q.n] }); if (t.cv) later(rint(18, 30), '.guards', { from: e.id, set: t.from });
}

// ---------- рядом с игроком караван живёт по-настоящему ----------
function cvNpc(n0) { const S = cauS(), id = 25000 + G.uid++ % 5000, n = makeNpc(id, -1, 'guard', R, [0, 0]); if (n0) Object.assign(n, n0, { id }); (S.gn || (S.gn = [])).push(id); return n; }
function cvEnt(t, n, x, y) { const L = G.lv[0], q = freeSpot(L, x, y); if (q == null) return null; const e = addNpcEnt(n, q % L.w + .5, (q / L.w | 0) + .5); e.cv = t.id; CVE.set(n.id, e); return e; }
function convoySync() {
  if (CVG !== G) { CVE.clear(); CVG = G; } if (G.cur) return;
  for (const t of G.trav) {
    if (!t.gd && !t.amb || t.gone || !t.p) continue; const [x, y] = travPos(t), d = dist(x, y, G.p.x, G.p.y); cvToll(t); if (t.war && (d > 27 || G.p.dead)) { cvEnd(t); continue; } if (d > 40) continue; if (d < 26) t.kn = 1; const c = t.kind === 'pcar' && G.col.find(c => c.id === t.col);
    (t.gd || []).forEach((g, k) => { if (g.hp <= 0) return; const id = g.s || g.n, old = id && CVE.get(id); if (old && !old.dead && G.ents.includes(old)) return; let n, w = null; if (g.s) { w = c && c.workers.find(w => w.npc === g.s); n = w && G.npc[g.s]; if (!n || n.dead) { g.hp = 0; return; } } else { n = g.n && G.npc[g.n]; if (!n) { n = cvNpc(); g.n = n.id; n.look.col = t.col0 || '#7a2a30'; } } const e = cvEnt(t, n, x + (k % 2 ? 1.6 : -1.6), y + (k >> 1) - 1); if (!e) return; e.g = g; e.k0 = k; e.hp = g.hp; e.mh = g.mh; e.ah = 1; if (w) e.wk = [c.id, w]; else e.cvw = { sol: { eq: { hand: g.w } } }; });
    if (t.war) { t.halt = .12; if (cvAlive(t).length && t.carts.length > 1 && (t.brk -= .7) < 0) { t.brk = 16; cvBreak(t); } }
    if (t.amb) { t.halt = .12; cvBattle(t, x, y); }
  }
}
function cvToll(t) { for (const g of t.gd || []) { const id = g.s || g.n, n = id && G.npc[id], e = CVE.get(id); if (g.up || !n || !(n.dead || n.hurtUntil > G.t)) continue; g.hp = 0; g.up = 1; if (g.s || !e) continue; dropLoot(e.x, e.y, '@gold', rint(3, 10)); if (chance(.22)) dropLoot(e.x, e.y, g.w, 1); if (t.war) { xp('combat', 9); gainXp(8); } } } // павшие больше не вернутся: стража не бесконечна
function cvBattle(t, x, y) {
  const A = t.amb, l = G.ents.filter(e => e.cvA === t.id); if (!l.length && A.n > 0) { for (let k = 0; k < A.n; k++) { const a = k / A.n * TAU + rnd(), q = freeSpot(G.lv[0], x + Math.cos(a) * 6, y + Math.sin(a) * 6); if (q == null) continue; const e = spawnMob('bandit', q % G.lv[0].w + .5, (q / G.lv[0].w | 0) + .5); e.cvA = t.id; e.st = 'chase'; e.tm = 60; } return; }
  if (A.n <= 0) return cvSaved(t); if (!cvAlive(t).length && l.some(e => dist(e.x, e.y, x, y) < 5)) { if ((A.loot += .7) > (t.cv ? 14 : 20)) { toast(t.kind === 'pcar' ? tr('Караван разграблен у вас на глазах') : tr('Разбойники забрали груз и уходят'), 'bad'); cvRob(t, 1); } }
}
on('slain', e => { if (e.who !== 'bandit') return; for (const t of G.trav) if (t.amb && t.amb.n > 0) { const [x, y] = travPos(t); if (dist(x, y, e.x, e.y) < 26) { t.amb.n--; if (e.p) t.amb.k++; return; } } });
function cvSaved(t) {
  const k = t.amb.k; cvOff(t); if (t.kind === 'pcar') { const c = G.col.find(c => c.id === t.col); toast(tr('Ваш караван спасён'), 'good'); if (c) { clog(c, tr('Караван отбился от разбойников')); emit('ownwon', { x: c.x, y: c.y, col: c.id, why: 'bandits' }); } return; }
  if (!k) return; const S = cauS(), n = G.npc[t.npc], a = G.st[t.from], b = G.st[t.to], g = Math.round(15 + Math.min(120, cvWorth(t) * .06)); a.rep = Math.min(100, a.rep + 8); b.rep = Math.min(100, b.rep + 5); G.p.gold = r1(G.p.gold + g); xp('trade', 12); gainXp(25); sfx('coin'); toast(tr`Караван спасён. Торговец благодарит: ${coins(g)}. О вас расскажут добрые вести.`, 'goal'); const [x, y] = travPos(t).map(Math.round);
  const e = emit('savedcar', { x, y, set: t.from, n: k, why: 'brave' }); addNews('hero', t.from, tr`${G.p.name}: караван отбит у разбойников. Торговцы встречают вас как друга.`, 1); S.thx = { name: n.name, cat: n.cat, look: n.look, temper: n.temper, set: t.from, no: 0 }; later(rint(40, 64), '.thx', { from: e.id });
}
on('.thx', o => { // память мира: спасённый приезжает в гости
  const S = cauS(), q = S.thx; if (!q) return; const c = G.col.slice().sort((a, b) => b.lv - a.lv)[0]; if (!c) { if (++q.no < 5) later(48, '.thx', { from: o.from }); else S.thx = null; return; } const L = G.lv[0], a = dist(L.sets[q.set].x, L.sets[q.set].y, c.x, c.y) < 260 ? q.set : nearestSet(c.x, c.y), s = L.sets[a], p = findPath(L, s.x, s.y + 1, c.x, c.y + 2); S.thx = null; if (!p) return;
  const st = G.st[a], g = Object.keys(st.prod).filter(g => st.prod[g] > 0 && st.stock[g] > 6 && !g.startsWith('s_')).sort((x, y) => ITEMS[y].price - ITEMS[x].price)[0] || 'bread', n = Object.assign(makeNpc(9190, -1, 'caravan', R, [0, 0]), { name: q.name, cat: q.cat, look: q.look, temper: q.temper, rel: 60, met: 1 }); G.trav.push({ kind: 'car', thx: 1, kn: 1, id: G.uid++, npc: n.id, from: a, to: a, home: c.id, good: g, q: Math.max(8, Math.floor(Math.min(st.stock[g] || 8, CVKG.small / ITEMS[g].w, 30))), p, len: polyLen(p), d: 0, col: null, e: o.from });
});
function cvBreak(t) { // пока стража держится, повозки уходят по одной
  const q = t.carts.pop(), id = big2() ? 20000 + G.uid % 5000 : 9200 + G.uid % 90, m = makeNpc(id, -1, 'caravan', R, [0, 0]), o = { kind: 'car', id: G.uid++, npc: id, from: t.from, to: t.to, good: q.g, q: q.n, p: t.p, len: t.len, d: Math.min(t.len, t.d + 3), col: null }; m.look.col = t.col0; if (t.rt) o.rt = t.rt; G.trav.push(o); toast(tr`Повозка вырвалась и уходит: ${iname(q.g).toLowerCase()} x${q.n}`, 'info');
}

// ---------- нападение игрока ----------
function cvWar(t) { const [x, y] = travPos(t), n = G.npc[t.npc]; t.war = 1; t.got = []; t.brk = 18; t.halt = .2; t.chest = Math.round(20 + Math.min(150, cvWorth(t) * .07)); convoySync(); const e = cvEnt(t, cvNpc({ name: n.name, look: n.look, cat: n.cat, role: 'caravan' }), x, y); if (e) e.run = 1; t.fled = 1; sfx('horn'); toast(tr`К оружию! Стражи: ${cvAlive(t).length}. Торговец бежит, повозки попробуют уйти.`, 'bad'); }
function cvEnd(t) { // игрок отошёл или забрал всё: дальше идут последствия
  t.war = 0; t.fled = 0; const by = {}; for (const q of t.got) by[q.g] = (by[q.g] || 0) + q.n; const l = Object.entries(by).sort((a, b) => b[1] * ITEMS[b[0]].price - a[1] * ITEMS[a[0]].price), g0 = t.good; if (l.length) t.good = l[0][0]; const e = carRobbed(t, l.length ? l[0][1] : 0, 1); t.good = g0; for (const [g, n] of l.slice(1)) later(clamp((t.len - t.d) / SPD.car + 7, 8, 62), '.dear', { from: e.id, set: t.to, a: [g, n] }); G.stats.stolen += l.length; t.got = []; if (!t.carts.length) t.gone = 1; else { t.good = t.carts[0].g; t.q = t.carts[0].n; } for (const o of G.ents) if (o.cv === t.id) o.foe = 0; memAdd('battle', e.x, e.y, 24, 8);
}
on('.wanted', o => { const st = G.st[o.set]; if (!st || !st.ban || !(st.fine > 0)) return; const s = G.lv[0].sets[o.set], e = emit('wanted', { set: o.set, from: o.from, x: s.x, y: s.y }); if (!cvCalm()) later(rint(10, 22), '.hunt', { from: e.id, set: o.set, n: 0 }); });
on('.hunt', o => { const st = G.st[o.set]; if (!st || !(st.fine > 0) || cvCalm()) return; if (G.cur || G.p.dead || isNight() && G.col.some(c => dist(c.x, c.y, G.p.x, G.p.y) < c.r)) { if (o.n < 8) later(5, '.hunt', { from: o.from, set: o.set, n: o.n + 1 }); return; } const n = 2 + (G.D.id > 1 ? 1 : 0); let k = 0; while (k < n) { const e = spawnMobNear(11, 'bandit'); if (!e) break; e.st = 'chase'; e.tm = 25; k++; } if (!k) return; toast(tr('Охотники за наградой нашли вас'), 'bad'); sfx('alarm'); emit('hunters', { x: Math.round(G.p.x), y: Math.round(G.p.y), from: o.from }); });
on('.cvhome', o => { const c = G.col.find(c => c.id === o.col); if (!c) return; put(c, o.a[0], o.a[1]); clog(c, tr`Пригнали повозку: ${iname(o.a[0]).toLowerCase()} x${o.a[1]}`); toast(tr`${c.name}: пригнали повозку, ${iname(o.a[0]).toLowerCase()} x${o.a[1]}`, 'good'); });
function cvBoom(i) { if (G.cur) return; const L = G.lv[0]; for (const t of G.trav) if (t.cv && t.p && t.kind === 'car') for (let k = 0; k < t.carts.length; k++) { const q = cvSpot(t, k); if (L.i(q[0] | 0, q[1] | 0) === i) { const c = t.carts.splice(k, 1)[0]; burst(q[0], q[1], '#8a6f55', 18, 5); if (t.war) t.got.push(c); toast(tr`Повозка разбита взрывом: ${iname(c.g).toLowerCase()} пропало`, 'bad'); dropLoot(q[0], q[1], c.g, Math.min(c.n, rint(3, 8))); if (!t.carts.length && !t.war) t.gone = 1; return; } } }

// ---------- бойцы у повозок ----------
function cvGuard(e, dt, n) { // [x, y, скорость] или null, если стоит или бьёт
  const t = G.trav.find(t => t.id === e.cv && !t.gone), g = e.g, p = G.p, dp = dist(e.x, e.y, p.x, p.y); if (g) g.hp = Math.max(0, e.hp); if (e.poise > 0) e.poise -= dt;
  if (!t || !t.p) e.run = 1; if (e.run) { e.foe = 0; if (dp > 24) { e.dead = 1; if (g && t) { g.hp = 0; g.up = 1; } } const a = Math.atan2(e.y - p.y, e.x - p.x) + Math.sin(G.clock * .8 + e.npc) * .5; return [e.x + Math.cos(a) * 4, e.y + Math.sin(a) * 4, 4.3]; }
  const q = cvSpot(t, Math.min(e.k0 >> 1, Math.max(0, cvN(t) - 1))), war = t.war && !p.dead; e.foe = war ? 1 : 0; let foe = null, bd = t.amb ? 16 : 8; for (const o of G.ents) if (o.t === 'mob' && !o.dead && o.k !== 'shade' && MOBS[o.k].ai === 'hostile' && dist(o.x, o.y, q[0], q[1]) < 15) { const d = dist(o.x, o.y, e.x, e.y); if (d < bd) { bd = d; foe = o; } } if (war && dp < bd + 3) { foe = p; bd = dp; }
  if (war && g && cvAlive(t).length <= Math.ceil(t.n0 / 3) && e.hp < e.mh * .35) { e.run = 1; say(e, tr('С меня хватит!')); return null; }
  if (e.wind > 0) { if ((e.wind -= dt) > 0) return null; e.cd = 1 + rnd() * .35; e.atkT = ATK; const it = ITEMS[e.wk ? sol(e.wk[1]).eq.hand : g.w], r = (it && !it.rg ? it.reach : 0) || 1.4; fx({ k: 's', d: e.sl = -(e.sl || 1), x: e.x, y: e.y - .3, a: e.aa, r, t: .2, T: .2, c: '#5f6b7d', m: it && it.mv }); if (!foe || bd > r + .45) return null; if (foe === p) strike({ k: tr('стража каравана'), x: e.x, y: e.y }, { dmg: 17 }, 'p', p); else { const c = e.wk && G.col.find(c => c.id === e.wk[0]); foe.hp -= (c ? Math.max(9, solDps(c, e.wk[1]) * 1.4) : 13) * (1 - (MOBS[foe.k].armor || 0)); foe.flash = .12; if (c) solWear(c, e.wk[1], 'hand', 1); if (foe.hp <= 0 && !foe.dead) { killEnt(foe, 0); if (c) { const s = sol(e.wk[1]); s.k = (s.k || 0) + 1; s.tr += 1.5; } } } return null; }
  if (foe) { const a = Math.atan2(foe.y - e.y, foe.x - e.x); if (bd < 1.45) { setDir(e, Math.cos(a), Math.sin(a)); if (!(e.cd > 0)) { e.wind = e.windM = .3; e.aa = a; } return null; } return [foe.x, foe.y, 3.6]; }
  const s = e.k0 % 2 ? 1 : -1, l = Math.hypot(q[2], q[3]) || 1, x = q[0] - q[3] / l * 1.5 * s, y = q[1] + q[2] / l * 1.5 * s, d = dist(e.x, e.y, x, y); return d > .5 ? [x, y, d > 4 ? 4.6 : d > 1.4 ? 2.6 : 1.5] : null;
}
function cvPrey(e, dp) { // за кем гонится разбойник: [цель, x, y]
  const t = G.trav.find(t => t.id === e.cvA && !t.gone); if (!t || !t.p) { e.cvA = 0; return [null, null, null]; } let b = null, bd = 14; for (const o of G.ents) if (o.t === 'npc' && o.cv === e.cvA && !o.dead && !o.run) { const d = dist(o.x, o.y, e.x, e.y); if (d < bd) { bd = d; b = o; } } if (!G.p.dead && !gmo('calm') && dp < (e.hp < e.mhp ? 9 : 4.5) && dp < bd + 1) return ['p', null, null]; if (b) return [b, null, null]; const [x, y] = travPos(t); return dist(x, y, e.x, e.y) > 1.8 ? [null, x, y] : [null, null, null];
}

// ---------- разговор и добыча ----------
function cvTalk(t, n) { // true: разговор ведём здесь
  if (t.amb) { toast(tr('Сначала отбейте разбойников'), 'bad'); return true; } if (t.war) { if (cvAlive(t).length) toast(tr`Стража не подпускает к повозкам. Осталось: ${cvAlive(t).length}`, 'bad'); else cvLootUI(t); return true; }
  const p = G.p, end = () => closeWin(), S = SAY[n.temper]; if (t.kind !== 'car' || !t.cv && !t.thx) return false; const st = G.st[t.from], l = t.thx ? [{ g: t.good, n: t.q, one: 1 }] : t.carts, m = t.thx ? .75 : 1.06;
  const buy = q => { const k = Math.min(10, q.n), c = Math.round(price(st, q.g) * m * k * 10) / 10; return [tr`Купить ${iname(q.g).toLowerCase()} x${k}: ${coins(c)}`, () => { if (p.gold < c) return D.say(tr('Монет маловато.')); p.gold = r1(p.gold - c); give(q.g, k); q.n -= k; if (q.one) t.q = q.n; else { t.carts = t.carts.filter(o => o.n > 0); if (t.carts.length) { t.good = t.carts[0].g; t.q = t.carts[0].n; } else t.gone = 1; } sfx('coin'); D.say(pick(S.good), 'happy'); D.main(); }, 'go']; };
  const ask = [tr('Спросить дорогу и цены'), () => { for (const i of t.thx ? [t.from] : [t.from, t.to]) { learnPrices(i); const s = G.lv[0].sets[i]; if (!G.marks.some(m => m.set === i)) G.marks.push({ x: s.x, y: s.y, lv: 0, n: s.name, c: '#f4f4f0', set: i }); } hearAll(t.from); D.say(t.thx ? tr`Приехал из ${sname(t.from)}. Для вас цены ниже рыночных.` : tr`Идём из ${sname(t.from)} в ${sname(t.to)}. Такой груз собирают не каждый день.`); D.main(); }];
  const fight = () => { const it = ITEMS[p.eq.hand], me = (it ? it.dmg / (it.rg ? it.rg.cd + (it.rg.dr || 0) : it.spd) : 12) * (p.hp + armor() * 4) / 100, k = me / (cvAlive(t).length ** 1.4 * 6); D.say(tr`Стражи: ${cvAlive(t).length}. ${k > 1.5 ? tr('С ними можно справиться.') : k > .8 ? tr('Бой будет равным.') : tr('Скорее всего, вас убьют.')} О нападении узнают, и это надолго.`, 'angry'); D.menu([[tr('Напасть'), () => { end(); cvWar(t); }, 'bad'], [tr('Передумать'), () => { D.say(pick(S.hi)); D.main(); }]]); };
  const main = () => [...l.filter(q => q.n > 0).map(buy), t.thx && t.stay && !t.gift ? [tr('Принять подарок'), () => { t.gift = 1; const g = pick(['p_heal', 'jewel', 'blueprint', 'am_luck']), k = g === 'p_heal' ? 3 : 1; give(g, k); toast(tr`Подарок: ${iname(g).toLowerCase()} x${k}`, 'goal'); D.say(tr('Я жив, потому что вы не прошли мимо.'), 'happy'); D.main(); }, 'go'] : null, ask, t.thx ? null : [tr('Напасть на караван'), fight, 'bad'], [tr('Доброй дороги'), end]];
  const D = dlgWin(n, { role: t.thx ? tr('Спасённый торговец') : tr('Старший каравана'), acts: main }); D.say(t.thx ? tr('Помните меня? Вы отбили мою повозку. Я обещал приехать.') : tr`Повозок ${t.carts.length}, стражи ${cvAlive(t).length}. Торгуем и на ходу.`); D.main(); return true;
}
function cvLootUI(t) {
  const p = G.p, c = G.col.slice().sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0], again = () => { t.carts = t.carts.filter(q => q.n > 0); if (!t.carts.length && !t.chest) { closeWin(); return cvEnd(t); } cvLootUI(t); }; const got = (q, k) => { q.n -= k; t.got.push({ g: q.g, n: k }); };
  showWin(tr('Повозки без охраны'), el('div', null, el('p', 'hint', tr('Берите что нужно. Когда отойдёте, торговец вернётся за остатком, и весть уйдёт в город.')), t.chest ? el('div', 'li', el('span', 'grow', tr('Сундук торговца')), btn(tr`Забрать ${coins(t.chest)}`, () => { p.gold = r1(p.gold + t.chest); t.chest = 0; sfx('coin'); again(); }, 'go')) : null, el('div', 'list', t.carts.map(q => { const k = Math.max(0, Math.min(q.n, Math.floor((capacity() * 1.4 - weight()) / ITEMS[q.g].w))); return el('div', 'li', iconEl(q.g, 24), el('span', 'grow', `${iname(q.g)} x${q.n}`, el('small', null, tr`${fmt(q.n * ITEMS[q.g].w)} кг`)), k ? btn(tr`Взять ${k}`, () => { give(q.g, k); got(q, k); sfx('pick'); again(); }, 'go') : el('small', null, tr('Не унести')), c ? btn(tr('Отогнать домой'), () => { const h = Math.max(1, dist(c.x, c.y, p.x, p.y) * 1.3 / SPD.car); later(h, '.cvhome', { col: c.id, a: [q.g, q.n] }); got(q, q.n); toast(tr`${c.name}: повозка придёт через ${Math.ceil(h)} ч`, 'good'); again(); }) : null); }))), { small: 1 });
}

// ---------- рисунок ----------
const cvSpot = (t, k) => polyAt(t.p, clamp(t.d - k * 3.2, 0, t.len)), _cvw = {};
function cvWagon(col) { // крытая повозка сбоку, 28 на 24 точки
  if (_cvw[col]) return _cvw[col]; const [c, x] = mkCanvas(28, 24), F = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X, Y, w, h); }; F(INK, 4, 1, 19, 13); F(INK, 3, 3, 21, 11); F(col, 5, 2, 17, 11); F(col, 4, 4, 19, 9); F('rgba(255,255,255,.28)', 5, 2, 17, 2); F('rgba(0,0,0,.22)', 4, 10, 19, 3); for (const X of [9, 14, 19]) F('rgba(0,0,0,.3)', X, 2, 1, 11); F(INK, 6, 6, 4, 7); F('#17161d', 7, 7, 3, 6);
  F(INK, 1, 13, 26, 5); F('#8a6f55', 2, 14, 24, 3); F('#6d5541', 2, 16, 24, 1); F('#b39372', 2, 14, 24, 1); for (const X of [3, 17]) { F(INK, X + 2, 15, 4, 9); F(INK, X, 17, 8, 5); F(INK, X + 1, 16, 6, 7); F('#6d5541', X + 2, 17, 4, 5); F('#6d5541', X + 1, 18, 6, 3); F('#b39372', X + 3, 17, 2, 5); F('#b39372', X + 1, 19, 6, 1); F(INK, X + 3, 19, 2, 1); } return _cvw[col] = c;
}
function cvDraw(x, v, ox, oy, t) {
  const n = G.npc[v.npc], mv = !(v.halt > 0), b = v.kind === 'car' && G.lv[0].sets[v.from].biome === 3 ? 'camel' : 'bison', W = cvWagon(v.kind === 'pcar' ? '#8e2530' : v.col0 || '#c9c2b2'), l = [];
  for (let k = 0; k < cvN(v); k++) { l.push([0, cvSpot(v, k), k]); l.push([1, polyAt(v.p, clamp(v.d - k * 3.2 - 1.6, 0, v.len)), k]); } l.sort((a, b) => a[1][1] - b[1][1]);
  for (const [w, q, k] of l) { const px = q[0] * 16 - ox, py = q[1] * 16 - oy; if (Math.abs(q[2]) > .01) v.f = q[2] < 0; x.fillStyle = 'rgba(40,46,58,.28)'; x.beginPath(); x.ellipse(px, py + 7, w ? 13 : 10, 3.5, 0, 0, TAU); x.fill();
    if (w) { const s = v.f ? W : flip(W); x.drawImage(s, Math.round(px - 14), Math.round(py - 15 - (mv ? Math.abs(Math.sin(t * 5 + k)) * .9 : 0))); if (!k && n && !v.fled) { const c0 = cloakSprite(n.look, 'side', 0), c = v.f ? flip(c0) : c0; x.drawImage(c, 0, 0, c.width, 16, Math.round(px + (v.f ? -20 : 2)), Math.round(py - 24), c.width, 16); } } else { const S = SPR.m[b], h0 = mv ? S[Math.floor(t * 10 + k * 3) % 8] : idleSpr(b, (v.npc * .137 + k * .3) % 1, t, true), h = v.f ? flip(h0) : h0; x.drawImage(h, Math.round(px - h.width / 2), Math.round(py + 7 - h.height)); } }
}

/* ---------- продажа в городе: кошелёк не бездонный, но закупка обратно возвращает деньги городу ---------- */
function cvTrade(m, goods, back, cap, big) {
  let sum = 0, paid = 0, k = 0, dry = false;
  const one = lim => { if (!back || k >= cap || m.have() < 1) return false; const p = m.buy(); if (p > ITEMS[back].price * 1.6 || p > lim) return false; paid += p; if (big) m.purse += p * .7; m.take(); k++; return true; };
  for (const g of Object.keys(goods)) while (goods[g] > 0) { const p = m.sell(g) * .95; if (p < ITEMS[g].price * .4) break; if (p > m.purse) { if (big && one(sum - paid)) continue; dry = true; break; } m.purse -= p; sum += p; m.add(g); goods[g]--; }
  while (one(sum + 60 - paid));
  return { sum, paid, k, dry };
}
/* к большому каравану съезжается округа: ещё покупатели и ещё деньги, но не чаще раза в CVFAIR дней на город */
const CVFAIR = 4, cvFair = (st, cn) => st.fair != null && day() - st.fair < CVFAIR ? 0 : purseCap(st) * .4 * cn;
const cvBackCap = (big, cn, g) => Math.floor(Math.min(big ? 200 : 90, (big ? cn * CVKG.cart : CVKG.small) / ITEMS[g].w));
function cvSell(t, st) {
  const ex = t.cv ? cvFair(st, t.cn) : 0, was = st.purse; if (t.cv && ex) st.fair = day();
  const m = { purse: was + ex, sell: g => sellPrice(st, g), buy: () => buyPrice(st, t.back), have: () => st.stock[t.back] || 0, take: () => { st.stock[t.back]--; },
    add: g => { st.stock[g] = (st.stock[g] || 0) + (ex ? .5 : 1); if (!(g in st.tgt)) { st.tgt[g] = 2; st.prod[g] = st.cons[g] = 0; } } };
  const q = cvTrade(m, t.goods, t.back, t.back ? t.v2 ? cvBackCap(t.cv, t.cn, t.back) : 60 : 0, !!t.cv); st.purse = Math.max(0, was - Math.max(0, q.sum - ex) + (t.cv ? q.paid * .7 : 0)); if (t.back) t.goods[t.back] = (t.goods[t.back] || 0) + q.k; return q.sum - q.paid;
}
/* оценка по тому, что игрок знает: цены и кошелёк города на день последних вестей */
function cvEst(c, f, pl) {
  const K = G.known[f.to], goods = {}, n = {}; let bk = 0; for (const g in f.goods) goods[g] = Math.min(f.goods[g], Math.floor(c.store[g] || 0));
  const kp = (g, i) => K && K.p[g] ? K.p[g][i] : [ITEMS[g].price * 1.2, ITEMS[g].price * .7, 6][i], slip = (g, d) => Math.pow((kp(g, 2) + 4) / (Math.max(0, kp(g, 2) + d) + 4), .72);
  const ex = f.big ? cvFair(G.st[f.to], pl.cn) : 0, m = { purse: (K && K.m != null ? K.m : purseCap(G.st[f.to]) * .7) + ex, sell: g => kp(g, 1) * slip(g, n[g] || 0), buy: () => kp(f.back, 0) * slip(f.back, -bk), have: () => kp(f.back, 2) - bk, take: () => { bk++; }, add: g => { n[g] = (n[g] || 0) + (ex ? .5 : 1); } }, m0 = Math.floor(m.purse);
  const q = cvTrade(m, goods, f.back, f.back ? cvBackCap(f.big, pl.cn, f.back) : 0, !!f.big), left = Object.values(goods).reduce((a, b) => a + b, 0), say = []; if (f.big) say.push(ex ? tr`К большому каравану съедется округа: у покупателей будет ещё около ${coins(Math.floor(ex))}.` : tr('Округа недавно закупилась у вашего каравана и съедется снова через несколько дней.'));
  if (q.k) say.push(tr`Обратно около ${q.k} шт., на закупку уйдёт ${coins(q.paid)}.`);
  if (left) say.push(q.dry ? f.big && !f.back ? tr`У покупателей около ${coins(m0)}, поэтому ${left} шт. не купят. Закупка обратно вернёт городу деньги, и он возьмёт больше.` : tr`У покупателей около ${coins(m0)}, поэтому ${left} шт. не купят и привезут назад.` : tr`Больше городу не нужно: ${left} шт. привезут назад.`);
  return { sum: q.sum, net: q.sum - q.paid, k: q.k, left, say };
}
