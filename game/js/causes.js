'use strict';
// ================= ПРИЧИНЫ И ПОСЛЕДСТВИЯ: шина событий, метки, цепочки, предвестники, память мира =================
// emit(вид, {x, y, n, why, set, col, from, a})  сообщить о событии; from: id события, из которого оно выросло
// on(вид, fn)                                   подписаться; fn получает событие целиком
// later(часы, вид, данные)                      emit через столько игровых часов. Очередь лежит в сохранении, данные только простые
// Если у вида есть строка в CAUSES, событие попадает в журнал «Причины и последствия». Виды с точкой в начале служебные.
const CAU_MAX = 72, CAU_ON = {};
const cauS = () => G.cau || (G.cau = { id: 1, log: [], q: [], cut: {}, mem: [], rd: {}, sap: [] });
const on = (k, f) => { (CAU_ON[k] || (CAU_ON[k] = [])).push(f); };
function emit(k, o) {
  const S = cauS(), e = Object.assign({ id: S.id++, k, t: Math.round(G.t * 10) / 10 }, o), K = CAUSES[k];
  if (K) {
    const p = e.from && S.log.find(q => q.id === e.from); e.r = p ? p.r : e.id; if (K.hid || K.far && !cauSeen(e)) e.u = 1; S.log.push(e);
    while (S.log.length > CAU_MAX) { const r = S.log[0].r; S.log = r === e.r ? S.log.slice(1) : S.log.filter(q => q.r !== r); }
    if (K.far) addNews(K.news || 'wild', nearestSet(e.x, e.y), K.t(e), 0, { cau: e.id });
  }
  for (const f of CAU_ON[k] || []) f(e); return e;
}
function later(h, k, o) { const S = cauS(); S.q.push({ at: G.t + h, k, o: o || {} }); if (S.q.length > 240) S.q.shift(); }
const cauSeen = e => e.x == null || G.cur === 0 && dist(e.x, e.y, G.p.x, G.p.y) < 90 || G.col.some(c => dist(e.x, e.y, c.x, c.y) < c.r + 60); // видно самому или из своего дома, иначе узнают из вестей
const cauKnown = n => { const e = n.data && n.data.cau && cauS().log.find(q => q.id === n.data.cau); if (e) delete e.u; cvKnow(n); casHear(n); }; // весть услышана: шаг цепочки виден в журнале
const cauVisit = set => { if (G.cau) for (const e of G.cau.log) if (e.u && e.set === set) delete e.u; };
const cauNear = (e, r = 150) => G.cur === 0 && dist(e.x, e.y, G.p.x, G.p.y) < r;
const cauAt = e => { const c = e.col != null ? G.col.find(c => c.id === e.col) : e.x != null && colonyAt(e.x, e.y); return c ? c.name : sname(e.set ?? nearestSet(e.x, e.y)); };
const cauWhy = e => e.why ? CAU_WHY[e.why] || e.why : '';

// ---------- тексты: что случилось, что будет дальше и что можно сделать ----------
const CAU_WHY = { you: 'вы рубили лес', lum: 'лесорубы поселения', both: 'вы и ваши лесорубы', coal: 'паровые машины жгут уголь', thr: 'угроза корней растёт со временем', noise: 'машины и дома поселения слышно издалека', rich: 'поселение разбогатело', storm: 'молния', bomb: 'взрыв' };
const CAUSES = {
  cut1: { t: e => tr`${cauAt(e)}: в лесу стало тихо, срублено деревьев ${e.n}`, h: 'Звери скоро уйдут. Посадите саженцы: они падают с деревьев.' },
  cut2: { far: 1, t: e => tr`${cauAt(e)}: звери ушли из вырубленного леса, охотникам пусто`, h: 'Следом придут вредители. Саженцы вернут лес быстрее, чем он вырастет сам.' },
  cut3: { far: 1, t: e => tr`${cauAt(e)}: некому ловить жуков и мышей, вредители вышли на поля`, h: 'Пугало бережёт часть урожая. Пока лес не вернётся, вредители не уйдут.' },
  cut4: { end: 1, t: e => tr`${cauAt(e)}: молодой лес поднялся, звери вернулись` },
  smoke1: { t: e => tr`${cauAt(e)}: дым стоит над крышами, жители кашляют`, h: 'Посадите деревья вокруг, выключите часть машин или ставьте ветряки и солнечные панели.' },
  smoke2: { t: e => tr`${cauAt(e)}: от дыма болит голова, работа идёт медленнее`, h: 'Деревья рядом с машинами забирают дым. Ветер тоже помогает.' },
  smoke3: { t: e => tr`${cauAt(e)}: дышать нечем, люди злятся и работают вполсилы`, h: 'Остановите часть машин хотя бы на день, иначе начнут уходить.' },
  smoke0: { end: 1, t: e => tr`${cauAt(e)}: воздух снова чистый` },
  un1: { t: e => tr`${cauAt(e)}: рабочие ропщут`, h: 'Пока только слова. Устраните причину, и всё успокоится.' },
  un2: { t: e => tr`${cauAt(e)}: рабочие прислали требования`, h: 'До забастовки около суток. В окне поселения можно пойти навстречу.' },
  un3: { t: e => tr`${cauAt(e)}: забастовка, работа стоит`, h: 'Сутки без работы. Надбавка вернёт людей сразу.' },
  un0: { end: 1, t: e => tr`${cauAt(e)}: люди успокоились` },
  scouts: { t: e => tr`${cauAt(e)}: чужие считают ваших стражников`, h: 'Налёт дня через полтора. Перебейте разведчиков: корни придут позже и слабее.' },
  scoutx: { t: e => tr`${cauAt(e)}: разведчик убит, корни идут вслепую`, h: 'Налёт отложен и ослаблен.' },
  raid: { t: e => tr`${cauAt(e)}: налёт, сила ${e.n}`, h: 'Стены, стража и турели.' },
  raidw: { end: 1, t: e => tr`${cauAt(e)}: налёт отбит, на поле боя остались павшие` },
  raidl: { end: 1, t: e => tr`${cauAt(e)}: налёт прорвался` },
  tremor: { far: 1, news: 'root', t: e => tr`${cauAt(e)}: земля дрожит, где-то лезет корень`, h: 'Найдите вспученную землю и раскопайте её, пока узел не пробился.' },
  root: { far: 1, news: 'root', t: e => tr`Возле ${cauAt(e)} пробился корневой узел.`, h: 'Узел кормит налёты. Срубите его.' },
  rootx: { end: 1, t: e => e.n ? tr`${cauAt(e)}: росток выкопан раньше, чем окреп` : tr`${cauAt(e)}: корневой узел срублен` },
  crime: { t: e => tr`${cauAt(e)}: вас поймали`, h: 'Весть разойдётся с почтальонами. Штраф на месте закрывает дело.' },
  badname: { hid: 1, t: e => tr`${sname(e.set)}: сюда дошла дурная слава, источник ${sname(e.a[0])}`, h: 'Заплатите штраф там, где вас поймали: молва о прощении тоже разойдётся.' },
  robbed: { t: e => e.n ? tr`${sname(e.set)}: вы ограбили их караван, груз: ${iname(e.a[0]).toLowerCase()}` : tr`${sname(e.set)}: вы напали на их караван`, h: 'Торговец убежал и всё расскажет.' },
  known: { far: 1, news: 'talk', t: e => tr`${sname(e.set)}: торговец добрался и описал вас`, h: 'Ворота закрыты, пока не уплачен штраф.' },
  dear: { far: 1, news: 'talk', t: e => tr`${sname(e.set)}: караван не пришёл, ${iname(e.a[0]).toLowerCase()} дорожает`, h: 'Привезите этот товар сами: заплатят больше обычного, и имя поправится.' },
  short: { far: 1, news: 'talk', t: e => tr`${sname(e.set)}: ${CAU_SHORT[e.a[1]].n}`, h: 'Нехватка кончится, когда дойдут новые караваны.' },
  guards: { far: 1, news: 'talk', t: e => tr`${sname(e.set)}: караваны теперь ходят со стражей`, h: 'Грабить на этой дороге стало опаснее.' },
  ash: { t: e => tr`${cauAt(e)}: сгорело дерево, осталось пепелище`, h: 'На пепле через два-три дня вырастут редкие грибы.' },
  ashcap: { end: 1, t: e => tr`${cauAt(e)}: на пепелище выросли пепельные грибы` },
  bloom: { end: 1, t: e => tr`${cauAt(e)}: на месте боя взошли травы` },
};
// чего не хватает, если не дошёл товар: что ещё дорожает следом
const CAU_SHORT = {
  salt: { n: 'без соли портятся мясо и рыба', g: ['salt'], hit: ['meat', 'fish', 'ffish', 'roast', 'salted'], mul: 1.4, lose: .7 },
  bread: { n: 'хлеба мало, доедают запасы', g: ['wheat', 'flour', 'bread', 'veg'], hit: ['bread', 'veg', 'berry', 'meat', 'fish'], mul: 1.25, lose: .85 },
  iron: { n: 'кузница стоит без металла, инструмент в цене', g: ['iron_ore', 'copper_ore', 'iron', 'copper', 'steel', 'coal'], hit: ['toolset', 'parts', 'iron', 'spear', 'sword1'], mul: 1.3, lose: 1 },
  cloth: { n: 'шить не из чего, одежда дорожает', g: ['cloth', 'hide', 'leather', 'fiber'], hit: ['clothes', 'furcoat', 'hat', 'rope'], mul: 1.3, lose: 1 },
  herb: { n: 'лекарств мало, больные ждут', g: ['h_forest', 'h_plains', 'h_snow', 'h_desert', 'h_swamp', 'h_mount', 'honey', 'p_heal'], hit: ['p_heal', 'p_anti', 'tea'], mul: 1.35, lose: 1 },
};
// метки вещей, построек, растений и зверей и правила между ними. Новое правило: строка здесь и on(вид, …)
const CTAGS = { fire: 'огонь', water: 'вода', volt: 'ток', poison: 'яд', spore: 'споры', metal: 'металл', organic: 'органика', wood: 'дерево', salt: 'соль', smoke: 'дым' };
const CRULES = [
  ['water', 'fire', '.douse', 'Вода гасит огонь: в дождь деревья от бомб не загораются.'], ['fire', 'wood', '.burn', 'Огонь сжигает дерево. На пепелище растут пепельные грибы.'],
  ['volt', 'water', '.shock', 'Ток идёт по воде: мокрых и стоящих в воде молния бьёт в полтора раза сильнее.'], ['salt', 'organic', '.keep', 'Соль бережёт еду: пока на складе есть соль, припасы портятся на треть медленнее.'],
  ['smoke', 'wood', '.filter', 'Деревья забирают дым: посадите их вокруг машин.'], ['smoke', 'organic', '.cough', 'Дым изводит живых: падают разум, настроение и работа.'],
  ['poison', 'spore', '.wither', 'Гербицид губит корни и рыцарей-растения.'],
];
XROOTS.push(CAU_WHY, CAUSES, CAU_SHORT, CTAGS, CRULES);
const _ctag = new Map(), CMETAL = /iron|steel|copper|gold|wire|parts|toolset|scrap|circuit|sword|spear|blade|axe|pick/, CWOOD = /^(wood|plank|stick|resin|rope)$/;
function tagsOf(kind, id) { // kind: i вещь, b постройка, o растение или камень, m зверь
  const key = kind + id; let t = _ctag.get(key); if (t) return t; t = new Set(); const add = (c, ...k) => c && k.forEach(q => t.add(q));
  if (kind === 'i') { const d = ITEMS[id]; add(CWOOD.test(id), 'wood'); add(CMETAL.test(id), 'metal'); add(d.food || d.rot || ['herb', 'seed', 'food', 'dish'].includes(d.cat) || /hide|fiber|cloth|leather/.test(id), 'organic'); add(/water/.test(id) || d.cat === 'drink', 'water'); add(id === 'salt' || id === 'salted', 'salt'); add(/herbicide|^sap$/.test(id), 'poison'); add(/bomb|torch/.test(id), 'fire'); }
  if (kind === 'b') { const d = BLK[B[id]], c = Object.keys(d.cost || {}); add(c.some(k => CWOOD.test(k)), 'wood'); add(c.some(k => CMETAL.test(k)), 'metal'); add(d.heat || id === 'torch', 'fire'); add(d.kw, 'volt'); add(d.fuel, 'smoke'); add(d.field, 'organic'); add(/well|barrel/.test(id), 'water'); }
  if (kind === 'o') { const d = OBJ[O[id]]; add(d.tree || d.skill === 'wood', 'wood', 'organic'); add(d.enemy || id === 'heave', 'spore', 'organic'); add(d.hand && d.skill !== 'mining', 'organic'); add(d.vein, 'metal'); }
  if (kind === 'm') { const d = MOBS[id]; add(1, 'organic'); add(d.plant, 'spore'); add(d.poison, 'poison'); add(d.chill, 'water'); add(id === 'golem', 'metal'); }
  _ctag.set(key, t); return t;
}
function react(A, B_, o) { for (const [a, b, k] of CRULES) if (A.has(a) && B_.has(b)) { emit(k, o); return k; } return null; } // первое подошедшее правило срабатывает
const CT = (...k) => new Set(k), youWet = () => G.p.buffs.wet || lvl().water(G.p.x | 0, G.p.y | 0) ? CT('water') : CT('organic');

// ---------- саженцы, вспученная земля, пепельный гриб ----------
IC.sapling = '....g...../..g.gg..../..gggg.g../...gg.gg../....bgg.../....bb..../....b...../...bbb..../..ddddd.../...ddd....';
I('sapling', 'Саженец', .2, 4, 'seed', 'sapling', '#5d7a4a', { sapl: 1, d: 'Возьмите в лапу и сажайте на свободную землю. Дерево вырастет за четыре дня, вернёт зверей и заберёт дым.' });
I('ashcap', 'Пепельный гриб', .1, 19, 'herb', 'mushroom', '#8d8d99', { food: 5, san: 9, d: 'Растёт только на пепелищах. Успокаивает разум, дорого стоит.' });
ob('sapl', 'Молодое деревце', { hp: 10, tool: 'axe', skill: 'wood', drop: [['stick', 1, 1]] });
ob('heave', 'Вспученная земля', { hp: 60, tool: 'any', skill: 'survival', drop: [['fiber', 1, 2], ['sap', 0, 1]] });
ob('ashcap', 'Пепельные грибы', { hp: 1, hand: 1, skill: 'survival', drop: [['ashcap', 1, 2]] });
for (const k of ['pine', 'oak', 'snowpine', 'willow']) OBJ[O[k]].drop.push(['sapling', 0, 1]);
rc('p_calm', 2, { ashcap: 1, h_plains: 1, water: 2 }, 'alch', .6, { tech: 't_alch' });
const OBART = { // рисунки предметов мира из новых файлов: вид -> (F, вариант)
  sapl: (F, v) => { F('#5a4a3c', 7, 8, 2, 7); F(INK, 6, 14, 4, 1); for (const [x, y, w] of [[5, 6, 6], [4, 4, 5], [7, 3, 5], [6, 1 + v, 3]]) { F(INK, x - 1, y, w + 2, 3); F(v % 2 ? '#5d7a4a' : '#6f8a4e', x, y, w, 2); } F('#a9b387', 6, 4); F('#a9b387', 9, 3); },
  heave: (F, v) => { for (let y = 0; y < 7; y++) { const w = 3 + y * .8 | 0; F(INK, 7 - w, 8 + y, w * 2 + 2, 1); F(y < 2 ? '#8a7352' : '#6d5a3c', 8 - w, 8 + y, w * 2, 1); } F(INK, 5 + v, 9, 1, 5); F(INK, 6 + v, 11, 3, 1); F(INK, 9, 9, 1, 3); F('#7fa04e', 6, 7 - v % 2, 1, 3); F('#7fa04e', 9, 6, 1, 3); F('#a8c06a', 9, 5); },
  ashcap: (F, v) => { F('#4a4a52', 1, 13, 14, 2); F('#6b6b74', 3, 12, 9, 1); for (const [x, y, s] of [[3, 8, 3], [8, 5 + v % 2, 4], [11, 10, 2]]) { F(INK, x - 1, y, s + 2, 3); F('#8d8d99', x, y, s, 2); F('#e9e9ee', x + 1, y); F('#d9d9d6', x + (s >> 1), y + 3, 1, 12 - y); } },
};
const treeFor = (L, i) => { const b = L.bi[i]; return b === BIO.snow ? O.snowpine : b === BIO.swamp ? O.willow : b === BIO.mount ? O.pine : b === BIO.plains ? O.oak : b === BIO.forest ? (chance(.55) ? O.pine : O.oak) : 0; };
function canPlant(i) { const L = G.lv[0], o = L.o[i]; if (G.cur) return tr('Сажать можно только на поверхности'); if (L.g[i] !== GD.LAND || L.blk[i] || L.flr[i]) return tr('Здесь не посадить'); if (!treeFor(L, i)) return tr('Здесь саженец не приживётся'); if (o && o !== O.stump && !(OBJ[o].hand && OBJ[o].hp === 1 && ['grass', 'herb'].includes(OBJ[o].id))) return tr('Сначала расчистите место'); }
function plantAt(i) {
  const L = G.lv[0], x = i % L.w, y = i / L.w | 0, e = canPlant(i); if (e) return toast(e, 'bad'); if (!take('sapling')) return; L.setO(i, O.sapl); L.reg.delete(i); cauS().sap.push([i, day() + 4, treeFor(L, i)]); xp('survival', 3); burst(x + .5, y + .5, '#6d5a3c', 4, 2); sfx('leaf'); G.stats.planted = (G.stats.planted || 0) + 1; cutAt(x, y, -2); emit('planted', { x, y });
}
function plantDay() { // деревца подрастают, зимой ждут
  const S = cauS(), L = G.lv[0]; if (!S.sap.length || season() === 3) return; S.sap = S.sap.filter(q => { if (L.o[q[0]] !== O.sapl) return false; if (day() < q[1] || L === lvl() && dist(q[0] % L.w, q[0] / L.w | 0, G.p.x, G.p.y) < 1.5) return true; L.setO(q[0], q[2]); cutAt(q[0] % L.w, q[0] / L.w | 0, -1.5); return false; });
}

// ---------- цепочка 1: вырубка, звери уходят, вредители, лес возвращается ----------
const CUTC = 32, cutLim = () => [48, 38, 34, 30][G.D.id] ?? 36;
function cutAt(x, y, n, who) {
  const S = cauS(), k = (x / CUTC | 0) + ',' + (y / CUTC | 0); if (n < 0 && !S.cut[k]) return; const c = S.cut[k] || (S.cut[k] = { n: 0, s: 0, x: Math.round(x), y: Math.round(y), w: who }); c.n = Math.max(0, c.n + n); if (who && c.w !== who) c.w = 'both';
  if (!c.s && c.n >= cutLim()) { c.s = 1; const e = emit('cut1', { x: c.x, y: c.y, n: Math.round(c.n), why: c.w }); c.e = e.id; if (cauNear(e, 60)) toast(tr('В лесу стало тихо: слишком много пней'), 'info'); later(rint(10, 18), '.cut2', { c: k }); }
}
on('.cut2', o => { const c = cauS().cut[o.c]; if (!c || c.s !== 1) return; if (c.n < cutLim() * .75) { c.s = 0; return; } c.s = 2; c.e = emit('cut2', { x: c.x, y: c.y, from: c.e, why: c.w }).id; later(rint(40, 60), '.cut3', o); });
on('.cut3', o => {
  const c = cauS().cut[o.c]; if (!c || c.s !== 2) return; if (c.n < cutLim() * .7) return; const near = G.col.filter(q => dist(q.x, q.y, c.x, c.y) < 70), st = G.st[nearestSet(c.x, c.y)], s = G.lv[0].sets[st.id], town = dist(s.x, s.y, c.x, c.y) < 90; if (!near.length && !town || season() === 3) return later(24, '.cut3', o);
  c.s = 3; c.e = emit('cut3', { x: c.x, y: c.y, from: c.e, why: c.w }).id; for (const q of near) { clog(q, tr('Вредители из вырубки едят посевы и зерно')); if (cauNear(q, q.r + 40)) toast(tr`${q.name}: вредители на полях`, 'bad'); } if (town) st.ev.push({ k: 'pest', n: tr('Вредители'), goods: ['wheat', 'veg', 'flour', 'bread'], mul: 1.3, until: day() + 5 });
});
function cutDay() { const S = cauS(), w = season() === 3 ? .98 : .93; for (const k in S.cut) { const c = S.cut[k]; c.n *= w; if (c.s >= 2 && c.n < cutLim() * .5) { emit('cut4', { x: c.x, y: c.y, from: c.e }); c.s = 0; gainXp(10); } if (!c.s && c.n < 1) delete S.cut[k]; } for (const c of G.col) c.pest = Object.values(S.cut).some(q => q.s === 3 && dist(q.x, q.y, c.x, c.y) < 70) ? (c.cnt && c.cnt.scare ? .4 : 1) : 0; }
function faunaK(x, y) { const C = G.cau && G.cau.cut; if (!C) return 1; const X = x / CUTC | 0, Y = y / CUTC | 0; let k = 1; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const c = C[(X + a) + ',' + (Y + b)]; if (c && c.s >= 2) k = Math.min(k, a || b ? .6 : .3); } return k; }
const pestK = c => 1 - .3 * (c.pest || 0);

// ---------- цепочка 2: ограбленный караван, молва, стража, цены, нехватка ----------
function carRobbed(t, lost, big) { // lost: сколько товара забрали
  const p = G.p, e = emit('robbed', { x: Math.round(p.x), y: Math.round(p.y), set: t.from, n: lost, a: [t.good, t.to] }), s = G.lv[0].sets[nearestSet(p.x, p.y)];
  later(clamp(dist(s.x, s.y, p.x, p.y) / SPD.car * 1.6, 2, 14), '.known', { from: e.id, set: t.from, to: t.to, a: lost ? 1 : 0, big }); if (lost) later(clamp((t.len - t.d) / SPD.car + 5, 6, 60), '.dear', { from: e.id, set: t.to, a: [t.good, lost] }); toast(tr('Торговец убежал. Скоро о вас узнают.'), 'info'); return e;
}
let cauMute = 0;
function crimeMark(set, sev, why) { if (cauMute) return; const s = G.lv[0].sets[set], e = emit('crime', { set, n: sev, why, x: s.x, y: s.y }); G.news[G.news.length - 1].cau = e.id; }
function badName(n, set) { const S = cauS(); if (!n.cau || S.log.filter(e => e.k === 'badname' && e.from === n.cau).length > 2) return; const s = G.lv[0].sets[set]; emit('badname', { set, from: n.cau, a: [n.set], x: s.x, y: s.y }); }
on('.known', o => { cauMute = 1; crime(o.set, o.big ? 3 : 2, o.a ? tr('ограбил караван') : tr('напал на караван')); cauMute = 0; const nw = G.news[G.news.length - 1]; const e = emit('known', { set: o.set, from: o.from, x: G.lv[0].sets[o.set].x, y: G.lv[0].sets[o.set].y }); nw.cau = e.id; if (G.st[o.to] && chance(.5)) newsArrives(nw, o.to); later(rint(18, 30), '.guards', { from: e.id, set: o.set }); if (o.big) later(rint(24, 40), '.wanted', { from: e.id, set: o.set }); });
on('.guards', o => { const R_ = cauS().rd, q = R_[o.set] || { lv: 0 }; R_[o.set] = { lv: Math.min(3, q.lv + 1), until: day() + 9 }; emit('guards', { set: o.set, from: o.from, x: G.lv[0].sets[o.set].x, y: G.lv[0].sets[o.set].y }); });
on('.dear', o => { const st = G.st[o.set], [g, n] = o.a; if (!st) return; const at = G.lv[0].sets[o.set]; st.ev.push({ k: 'lost', n: tr('Караван не пришёл'), goods: [g], mul: 1.25 + Math.min(.5, n * .012), until: day() + 6 }); const e = emit('dear', { set: o.set, from: o.from, a: [g], x: at.x, y: at.y }), k = Object.keys(CAU_SHORT).find(k => CAU_SHORT[k].g.includes(g)); if (k) later(rint(26, 40), '.short', { from: e.id, set: o.set, a: [g, k] }); });
on('.short', o => { const st = G.st[o.set], q = CAU_SHORT[o.a[1]], at = G.lv[0].sets[o.set]; if (!st || (st.stock[o.a[0]] || 0) > (st.tgt[o.a[0]] || 2) * .9) return; st.ev.push({ k: 'short', n: tr('Нехватка'), goods: q.hit, mul: q.mul, until: day() + 5 }); for (const g of q.hit) if (st.stock[g]) st.stock[g] *= q.lose; st.prosp = Math.max(3, st.prosp - 4); emit('short', { set: o.set, from: o.from, a: o.a, x: at.x, y: at.y }); });
const roadLv = set => { const q = G.cau && G.cau.rd[set]; return q && q.until > day() ? q.lv : 0; }; // насколько усилена стража на дорогах поселения
function saltK(c) { // соль на складе бережёт еду
  let n = 0; for (const k in c.store) if (ITEMS[k].rot) n += c.store[k]; if (n < 12) return 1; const q = Math.ceil(n / 70); if ((c.store.salt || 0) >= q) { pull(c, 'salt', q); c.salted = 1; return .66; } if (c.salted) { c.salted = 0; clog(c, tr('Соль кончилась: еда портится быстрее')); toast(tr`${c.name}: соль кончилась, еда портится быстрее`, 'bad'); } return 1;
}

// ---------- цепочка 3: дым машин ----------
function smokeHour(c) {
  const b = c.burn || 0, q = c.smk || { s: 0, t: G.t }; c.burn = 0; if (!b && !(c.smog > .5)) { c.smog = 0; return; } const L = G.lv[0], wind = { storm: 2.2, blizzard: 2.2, sand: 1.8, rain: 1.5, cloud: 1.1, fog: .4 }[wxOf(c).k] || .8; c.smk = q;
  let g = 0; for (let k = 0; k < 60; k++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * (c.r + 4), i = L.i(clamp(c.x + Math.cos(a) * r | 0, 0, L.w - 1), clamp(c.y + Math.sin(a) * r | 0, 0, L.h - 1)); if (L.o[i] && OBJ[L.o[i]].tree) g++; } c.green = (c.green ?? g / 60) * .8 + g / 60 * .2;
  c.smog = clamp((c.smog || 0) + b * 1.9, 0, 100) * (1 - .045 * wind * (1 + c.green * 5)); const v = c.smog, step = (s, k, x) => { q.s = s; q.t = G.t; q.e = emit(k, { x: c.x, y: c.y, col: c.id, from: q.e, why: k === 'smoke0' ? null : 'coal', n: Math.round(v) }).id; if (x) { clog(c, CAUSES[k].t({ col: c.id })); toast(CAUSES[k].t({ col: c.id }), 'bad'); } };
  if (!q.s && v > 25) { q.e = 0; step(1, 'smoke1', 1); } else if (q.s === 1 && v > 38 && G.t - q.t > 20) step(2, 'smoke2', 1); else if (q.s === 2 && v > 62 && G.t - q.t > 40) step(3, 'smoke3', 1); else if (q.s && v < 14) { step(0, 'smoke0'); q.s = 0; }
}
const smokeK = c => { const s = c.smk ? c.smk.s : 0; return s < 2 ? 1 : 1 - (s === 3 ? .26 : .14) * clamp((c.smog - 30) / 70, 0, 1); };

// ---------- предвестник: недовольство, требования, забастовка ----------
const unMood = c => c.workers.reduce((s, w) => s + w.mood, 0) / Math.max(1, c.workers.length), unPay = c => Math.max(4, Math.round(c.workers.reduce((s, w) => s + w.wage, 0) * ((c.un?.s || 0) >= 3 ? 1.6 : .8)));
const unWhy = c => { const n = {}; for (const w of c.workers) for (const y of w.why || []) n[y] = (n[y] || 0) + 1; return Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 2).join(', ') || tr('устали и не видят заботы'); };
function unrestHour(c) {
  const u = c.un || (c.un = { s: 0, t: G.t }), m = unMood(c), lim = [30, 34, 36, 38][G.D.id] ?? 34; if (c.workers.length < 2) { u.s = 0; c.strike = 0; return; }
  const step = (s, k) => { u.s = s; u.t = G.t; u.e = emit(k, { x: c.x, y: c.y, col: c.id, from: s === 1 ? 0 : u.e, why: s ? unWhy(c) : null }).id; };
  if (u.s && m >= lim + 10) { step(0, 'un0'); clog(c, tr('Люди успокоились')); c.strike = 0; return; }
  if (c.strike && c.strike <= G.t) { c.strike = 0; u.s = 1; u.t = G.t + 24; clog(c, tr('Забастовка кончилась, но люди помнят')); }
  if (!u.s && m < lim) { step(1, 'un1'); clog(c, tr`Рабочие ропщут: ${unWhy(c)}`); toast(tr`${c.name}: рабочие ропщут. Причина: ${unWhy(c)}`, 'info'); }
  else if (u.s === 1 && m < lim + 4 && G.t - u.t > 20) { step(2, 'un2'); G.mail.push({ day: day(), kind: 'warn', t: tr`Требования рабочих, ${c.name}. Причина: ${unWhy(c)}. Если за сутки ничего не изменится, мы бросим работу.` }); G.newMail = 1; toast(tr`${c.name}: рабочие прислали требования`, 'bad'); sfx('mail'); }
  else if (u.s === 2 && m < lim + 4 && G.t - u.t > 26) { step(3, 'un3'); c.strike = G.t + 24; clog(c, tr`Забастовка: ${unWhy(c)}`); toast(tr`${c.name}: забастовка, работа стоит`, 'bad'); sfx('alarm'); }
}
function unSettle(c) { const n = unPay(c); if (c.gold + G.p.gold < n) return toast(tr('Не хватает монет'), 'bad'); const a = Math.min(c.gold, n); c.gold = r1(c.gold - a); G.p.gold = r1(G.p.gold - (n - a)); for (const w of c.workers) w.mood = Math.min(100, w.mood + 16); c.strike = 0; c.un.t = G.t; if (c.un.s === 3) c.un.s = 1; xp('lead', 10); toast(tr('Люди вернулись к работе. Причину всё равно надо устранить.'), 'good'); sfx('coin'); refreshUI(); }
function unrestUI(c) { if (!c.un || !(c.un.s >= 2)) return null; return el('div', 'warnb', el('p', 'red', c.strike > G.t ? tr`Забастовка ещё ${Math.ceil(c.strike - G.t)} ч. Причина: ${unWhy(c)}` : tr`Рабочие требуют перемен. Причина: ${unWhy(c)}`), btn(tr`Пойти навстречу: ${coins(unPay(c))}`, () => unSettle(c), 'go')); }
const colMood = (c, w) => { const s = c.smk ? c.smk.s : 0; if (s) w.why.push(tr('дым')); return s ? -[0, 2, 6, 12][s] * clamp(c.smog / 60, .5, 1) : 0; }; // поправка к настроению от цепочек
function packUp(c, w, n) { if (w.pk) return true; w.pk = 1; const y = w.why[0] || tr('недоволен'); clog(c, tr`${n.name} собирает вещи: ${y}`); toast(tr`${n.name} собирает вещи: ${y}. Уйдёт завтра.`, 'bad'); return false; } // сперва собирается, уходит на следующий день

// ---------- предвестник: разведчики до налёта ----------
const raidGoal = () => G.col.filter(c => c.cnt && (c.lv > 0 || G.D.id >= 2 || c.value > 250)).sort((a, b) => b.value - a.value)[0];
function scoutHour() {
  const S = cauS(), q = S.sc; if (G.flags.won || G.D.noraid || G.raid) return; if (q && q.at === G.raidAt) { const c = G.col.find(c => c.id === q.col); if (c && q.n > q.kill && !cauNear(c, c.r + 26) && chance((c.workers.filter(w => jobOf(c, w) === 'guard' || isSol(c, w)).length * .02 + (c.cnt.tower ? .04 : 0)))) scoutDead(1); return; }
  if (G.raidAt - G.t > 38 || G.raidAt - G.t < 15) return; const c = raidGoal(); if (!c) return; const why = townNoise(c) > G.threat * .16 ? 'noise' : c.value > 900 && G.threat < 25 ? 'rich' : 'thr';
  S.sc = { at: G.raidAt, col: c.id, n: 2, kill: 0, why }; S.sc.e = emit('scouts', { x: c.x, y: c.y, col: c.id, why }).id; clog(c, tr('Возле стен видели чужих')); toast(tr`${c.name}: у стен видели чужих. Кто-то считает стражу.`, 'bad'); scoutCome();
}
function scoutCome() { convoySync(); const S = cauS(), q = S.sc, c = q && G.col.find(c => c.id === q.col); if (!c || q.at !== G.raidAt || !cauNear(c, c.r + 26) || q.n <= q.kill || G.ents.some(e => e.scout)) return; const L = G.lv[0]; for (let k = q.kill; k < q.n; k++) for (let z = 0; z < 20; z++) { const a = rnd() * TAU, r = c.r + rfloat(3, 8), x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r; if (!L.in(x | 0, y | 0) || L.solid(x | 0, y | 0, 'm') || L.water(x | 0, y | 0) || dist(x, y, G.p.x, G.p.y) < 7) continue; spawnMob(L.bi[L.i(x | 0, y | 0)] === 3 ? 'cactk' : L.bi[L.i(x | 0, y | 0)] === 2 ? 'frost' : 'squire', x, y).scout = 1; break; } }
function scoutDead(away) { const q = cauS().sc; if (!q || q.at !== G.raidAt) return; q.kill++; q.at = G.raidAt += 7; const c = G.col.find(c => c.id === q.col); if (!c) return; q.e = emit('scoutx', { x: c.x, y: c.y, col: c.id, from: q.e }).id; clog(c, away ? tr('Стража перехватила разведчика') : tr('Разведчик убит')); toast(away ? tr`${c.name}: стража перехватила разведчика` : tr('Разведчик убит. Налёт придёт позже и слабее.'), 'good'); }
const scoutK = c => { const q = G.cau && G.cau.sc; return q && q.col === c.id ? 1 - .12 * q.kill : 1; };
function raidMark(k, c, n) { const S = cauS(), q = S.sc; const from = k === 'raid' ? q && q.col === c.id ? q.e : 0 : S.re; const e = emit(k, { x: c.x, y: c.y, col: c.id, n, from, why: k === 'raid' ? q && q.col === c.id && q.why || 'thr' : null }); S.re = e.id; if (k === 'raid') { S.sc = null; return; } const L = G.lv[0], a = rnd() * TAU, x = clamp(c.x + Math.cos(a) * (c.r + 5) | 0, 4, L.w - 5), y = clamp(c.y + Math.sin(a) * (c.r + 5) | 0, 4, L.h - 5); memAdd('battle', x, y, 30, n || 10); const o = memFree(x, y, 5, clamp(Math.round((n || 8) / 16), 1, 3)); for (const i of o) L.setO(i, O.fallen); later(24 * rint(5, 8), '.bloom', { x, y, from: e.id }); }

// ---------- предвестник: дрожь земли до корня ----------
function rootStir(x, y) { // вместо мгновенного узла: дрожь, вспученная земля, и только потом корень
  const L = G.lv[0], i = L.i(x, y); L.setO(i, O.heave); const e = emit('tremor', { x, y, why: 'thr' }); shakeAt(e); for (const h of [5, 11, 17]) later(h, '.shake', { x, y }); later(rint(20, 34), '.root', { x, y, from: e.id });
}
function shakeAt(e) { if (!cauNear(e, 120) || G.lv[0].o[G.lv[0].i(e.x, e.y)] !== O.heave) return; const d = dist(e.x, e.y, G.p.x, G.p.y); G.shake = Math.max(G.shake || 0, clamp(5 - d * .04, 1, 5)); sfx('boom'); toast(d < 45 ? tr('Земля дрожит совсем рядом. Ищите вспученную землю.') : tr('Земля дрожит. Где-то пробивается корень.'), 'bad'); if (d < 70 && !G.marks.some(m => m.omen && dist(m.x, m.y, e.x, e.y) < 12)) G.marks.push({ x: e.x + rint(-4, 4), y: e.y + rint(-4, 4), lv: 0, n: tr('Дрожь земли'), c: '#7fa04e', omen: 1 }); }
const omenOff = (x, y) => G.marks = G.marks.filter(m => !(m.omen && dist(m.x, m.y, x, y) < 12));
on('.shake', shakeAt);
on('.root', o => { const L = G.lv[0], i = L.i(o.x, o.y); omenOff(o.x, o.y); if (L.o[i] !== O.heave) return; if (L.blk[i] || L.flr[i]) return; L.setO(i, O.root); emit('root', { x: o.x, y: o.y, from: o.from, why: 'thr' }); });

function objBroke(d, x, y) { // срублено, раскопано, собрано
  if (G.cur) return; if (d.tree && d.id !== 'dead') cutAt(x, y, 1, 'you'); if (d.id !== 'heave' && !d.enemy) return; const p = cauS().log.filter(e => (e.k === 'root' || e.k === 'tremor') && e.x === x && e.y === y).pop();
  emit('rootx', { x, y, n: d.enemy ? 0 : 1, from: p && p.id }); if (d.enemy) return; omenOff(x, y); G.threat = Math.max(0, G.threat - 4); gainXp(25); toast(tr('Росток выкопан. Узел здесь уже не поднимется.'), 'good');
}

// ---------- память мира ----------
function memAdd(k, x, y, days_, n) { const S = cauS(); S.mem.push({ k, x, y, n, t: G.t, d: day() + days_ }); if (S.mem.length > 50) S.mem.shift(); }
function memFree(x, y, r, n) { const L = G.lv[0], o = []; for (let k = 0; k < 40 && o.length < n; k++) { const X = x + rint(-r, r), Y = y + rint(-r, r); if (!L.in(X, Y)) continue; const i = L.i(X, Y); if (L.g[i] === GD.LAND && !L.o[i] && !L.blk[i] && !L.flr[i] && !o.includes(i)) o.push(i); } return o; }
on('.burn', e => { const S = cauS(); if (S.mem.some(m => m.k === 'ash' && dist(m.x, m.y, e.x, e.y) < 10)) return; memAdd('ash', e.x, e.y, 14); if (S.ashT > G.t) return later(rint(50, 76), '.ashcap', { x: e.x, y: e.y }); S.ashT = G.t + 20; const q = emit('ash', { x: e.x, y: e.y, why: e.why }); later(rint(50, 76), '.ashcap', { x: e.x, y: e.y, from: q.id }); });
on('.ashcap', o => { const s = memFree(o.x, o.y, 2, rint(1, 3)); for (const i of s) G.lv[0].setO(i, O.ashcap); if (s.length && o.from) emit('ashcap', { x: o.x, y: o.y, from: o.from }); });
on('.bloom', o => { const L = G.lv[0], s = memFree(o.x, o.y, 5, rint(3, 6)); for (const i of s) L.setO(i, O.herb); if (s.length) emit('bloom', { x: o.x, y: o.y, from: o.from }); });
function treeBurn(L, i, why) { if (L.kind !== 'surface') return; if (why === 'bomb') cvBoom(i); const x = i % L.w, y = i / L.w | 0, o = L.o[i]; if (!o || !OBJ[o].tree) return; if (why === 'bomb') { if (react(WETS.has(G.wx.k) ? CT('water') : CT(), CT('fire'), { x, y })) return; if (!chance(.35)) return; L.setO(i, O.dead); burst(x + .5, y - .5, '#b5532c', 12, 3); } react(CT('fire'), tagsOf('o', OBJ[o].id), { x, y, why }); }
function drawTraces(x, L, ox, oy, X0, X1, Y0, Y1) { // пепел и следы боя на земле, со временем бледнеют
  if (!G.cau) return; for (const m of G.cau.mem) { if (m.x < X0 - 6 || m.x > X1 + 6 || m.y < Y0 - 6 || m.y > Y1 + 6) continue; const f = clamp((m.d - day()) / 6, .15, 1), R = m.k === 'ash' ? 2.4 : 5, N = m.k === 'ash' ? 90 : 46; for (let k = 0; k < N; k++) { const a = hash2(m.x + k, m.y, 81) * TAU, r = Math.sqrt(hash2(m.y + k, m.x, 82)) * R, X = m.x + .5 + Math.cos(a) * r, Y = m.y + .5 + Math.sin(a) * r * .75, i = L.i(clamp(X | 0, 0, L.w - 1), clamp(Y | 0, 0, L.h - 1)); if (L.g[i] !== GD.LAND || L.flr[i]) continue; const px = X * 16 - ox | 0, py = Y * 16 - oy | 0, h = hash2(k, m.x, 83); x.globalAlpha = f * (m.k === 'ash' ? .55 : .8); if (m.k === 'ash') { x.fillStyle = h < .5 ? '#4a4a52' : h < .85 ? '#8d8d99' : '#2b2a33'; x.fillRect(px, py, h < .3 ? 3 : 2, 1 + (h * 7 & 1)); } else if (h < .7) { x.fillStyle = h < .35 ? '#5b3a36' : '#6d5a3c'; x.fillRect(px, py, 2, 1); } else { x.fillStyle = INK; x.fillRect(px, py, 5, 2); x.fillStyle = h < .85 ? '#a6a6ae' : '#8a6f55'; x.fillRect(px + 1, py, 3, 1); } } x.globalAlpha = 1; }
}
function smogHaze(x) { const c = G.cur === 0 && G.col.length && colonyAt(G.p.x, G.p.y); if (c && c.smog > 12) { x.fillStyle = `rgba(108,102,96,${clamp((c.smog - 12) / 88, 0, 1) * .26})`; x.fillRect(0, 0, VW, VH); } }

// ---------- время идёт ----------
function causesHour() {
  const S = cauS(), h = Math.floor(hourOf()); for (const c of G.col) { if (h >= 7 && h < 19 && !(c.strike > G.t)) { const n = c.workers.filter(w => jobOf(c, w) === 'lumber').length; if (n) cutAt(c.x, c.y, n * .1, 'lum'); } smokeHour(c); unrestHour(c); } scoutHour(); convoyHour();
  if (S.q.some(q => q.at <= G.t)) { const due = S.q.filter(q => q.at <= G.t); S.q = S.q.filter(q => q.at > G.t); for (const q of due.sort((a, b) => a.at - b.at)) emit(q.k, q.o); }
}
function causesDay() { const S = cauS(); convoyDay(); cutDay(); plantDay(); S.mem = S.mem.filter(m => m.d > day()); for (const k in S.rd) if (S.rd[k].until <= day()) delete S.rd[k]; for (const c of G.col) if (c.pest && season() !== 3) { let n = 0; for (const k of ['wheat', 'flour', 'veg']) { const q = Math.floor((c.store[k] || 0) * .05 * c.pest); if (q) { pull(c, k, q); n += q; } } if (n) clog(c, tr`Вредители съели ${n} ед. зерна и овощей`); } }

// ---------- что видит игрок ----------
function causesUI() {
  const by = new Map(); for (const e of cauS().log) if (!e.u) { if (!by.has(e.r)) by.set(e.r, []); by.get(e.r).push(e); } const all = [...by.values()].sort((a, b) => b[b.length - 1].t - a[a.length - 1].t).slice(0, 16);
  return sec(tr('Причины и последствия'), el('p', 'hint', tr('Каждая цепочка начинается с причины. Чем раньше вмешаться, тем мягче конец.')), all.length ? el('div', 'cauz', all.map(q => { const z = q[q.length - 1], K = CAUSES[z.k], y = cauWhy(q[0]); return el('div', 'cau' + (K.end ? ' done' : ''), y ? el('small', null, tr`Причина: ${y}`) : null, q.map(e => el('p', null, el('small', null, tr`День ${Math.floor(e.t / 24) + 1}`), el('span', null, CAUSES[e.k].t(e)))), K.h && !K.end ? el('p', 'hint', K.h) : null); })) : el('p', 'hint', tr('Пока мир живёт сам по себе. Рубка, стройка, машины и грабёж оставят здесь след.')));
}
const cauRules = () => sec(tr('Что с чем связано'), el('ul', null, CRULES.map(r => el('li', null, r[3]))));
function cauRumor(set) { // житель пересказывает то, что вокруг случилось из-за игрока
  const s = G.lv[0].sets[set], l = cauS().log.filter(e => CAUSES[e.k].h && G.t - e.t < 120 && (e.set === set || e.x != null && s && dist(e.x, e.y, s.x, s.y) < 130)); if (!l.length) return null; const e = l[l.length - 1]; delete e.u; return tr`Слыхали? ${CAUSES[e.k].t(e)}. ${CAUSES[e.k].h}`;
}
