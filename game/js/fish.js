'use strict';
// ================= РЫБАЛКА И ЛОДКА =================
// w: воды (f пресная, s море, c подземная), b: местности, h: часы клёва, s: времена года, st: сила, kg: вес, d: редкость, bt: любимая наживка
const FISH = {
  f_perch: { n: 'Окунь', w: 'f', b: [0, 1, 5], h: [6, 20], kg: [.2, 1.4], st: .3, d: 10, bt: 'meat', p: 9, c: '#8a9a5a' }, f_carp: { n: 'Карась', w: 'f', b: [1, 4, 0], h: [8, 19], s: [0, 1, 2], kg: [.3, 2.2], st: .25, d: 11, bt: 'bread', p: 8, c: '#c79a4a' },
  f_pike: { n: 'Щука', w: 'f', b: [0, 4, 1], h: [4, 9, 17, 22], kg: [1.5, 9], st: .65, d: 4, bt: 'meat', p: 24, c: '#6f8a4e' }, f_trout: { n: 'Форель', w: 'f', b: [5, 2], h: [5, 12], s: [0, 1, 2], kg: [.5, 4], st: .5, d: 6, bt: 'mushroom', p: 26, c: '#c98a7a' },
  f_ice: { n: 'Ледянка', w: 'f', b: [2, 5, 0, 1], h: [9, 17], s: [3], kg: [.2, .9], st: .3, d: 8, bt: 'bread', p: 22, c: '#a9c4d6' }, f_som: { n: 'Сом', w: 'f', b: [4, 1], h: [20, 28], s: [0, 1, 2], kg: [6, 38], st: .9, d: 2.4, bt: 'meat', p: 52, c: '#5a5a62' },
  f_golets: { n: 'Песчаный голец', w: 'f', b: [3], h: [18, 30], kg: [.1, .6], st: .35, d: 8, bt: 'mushroom', p: 21, c: '#d9b77a' }, f_cod: { n: 'Треска', w: 's', h: [5, 21], kg: [1, 7], st: .4, d: 10, bt: 'meat', p: 14, c: '#9a9a8a' },
  f_tuna: { n: 'Тунец', w: 's', h: [6, 19], s: [1, 2], kg: [12, 90], st: 1, d: 2, bt: 'meat', p: 74, c: '#4a5f7d' }, f_blind: { n: 'Слепоглазка', w: 'c', h: [0, 24], kg: [.1, .8], st: .3, d: 10, bt: 'mushroom', p: 34, c: '#e0d6da' },
  f_moon: { n: 'Лунная рыба', w: 'fs', h: [22, 28], kg: [.4, 2], st: .7, d: .7, bt: 'mushroom', p: 130, c: '#d9d2ff' }, f_lamp: { n: 'Рыба-удильщик', w: 'c', h: [0, 24], kg: [3, 14], st: .95, d: 1.2, bt: 'meat', p: 150, c: '#6a5a8a' }
};
// рецепты хранятся в сохранении по номеру: новые добавлять только после этих
for (const k in FISH) { const f = FISH[k]; I(k, f.n, clamp((f.kg[0] + f.kg[1]) / 3, .4, 6), f.p, 'food', 'fish', f.c, { food: 10, raw: 1, rot: .2, fishy: 1 }); const n = Math.round(clamp((f.kg[0] + f.kg[1]) / 2.4, 1, 9)); rc('fish', n, { [k]: 1 }, 'hand', .15, { from: k }); }
I('rod2', 'Крепкая удочка', 1.1, 78, 'tool', 'rod', '#5d6b7a', { tool: 'rod', tier: 2, dur: 260 }); I('boat', 'Лодка', 12, 95, 'misc', 'boat', '#8a6f55', { d: 'Лежит в сумке. Войдите в воду, и вы в лодке. Держит и море.' }); I('ukha', 'Наваристая уха', .8, 62, 'dish', 'bowl', '#d9a86a', { food: 52, water: 20, san: 10, buff: ['rested', 6], rot: .08 });
rc('rod2', 1, { rod: 1, rope: 2, iron: 1 }, 'bench', .7); rc('boat', 1, { plank: 8, rope: 2, resin: 3 }, 'bench', 1.6); rc('ukha', 1, { f_pike: 1, f_perch: 1, veg: 1, water: 1 }, 'kitchen', .6, { tech: 't_cook', back: 'flask' }); rc('p_calm', 4, { f_moon: 1, water: 1 }, 'alch', .6, { tech: 't_alch' });
const BAITS = { bread: 'Хлеб: любит карась и ледянка', meat: 'Мясо: берут хищники', mushroom: 'Грибы: для гор, песков, ночи и глубин' };
const inHours = (h, l) => { for (let i = 0; i < l.length; i += 2) if ((h >= l[i] && h < l[i + 1]) || (h + 24 >= l[i] && h + 24 < l[i + 1])) return true; return false; };
const waterKind = w => G.cur === 1 ? 'c' : w === 2 ? 's' : 'f', spotKey = () => G.cur + ':' + (G.p.x >> 5) + ':' + (G.p.y >> 5);
// сколько рыбы осталось в этом месте: вылов распугивает, за сутки возвращается часть
function stockAt(add) { const F = G.fishAt || (G.fishAt = {}), k = spotKey(), q = F[k] || (F[k] = [0, day()]); q[0] = Math.max(0, q[0] - (day() - q[1]) * 3); q[1] = day(); if (add) q[0] += add; const ks = Object.keys(F); if (ks.length > 40) for (const z of ks) if (day() - F[z][1] > 5) delete F[z]; return clamp(1 - q[0] * .09, .15, 1); }
function fishPool(kind, bait) { const b = curBiome(), h = hourOf(), s = season(), o = []; for (const k in FISH) { const f = FISH[k]; if (!f.w.includes(kind) || (f.b && !f.b.includes(b)) || !inHours(h, f.h) || (f.s && !f.s.includes(s))) continue; o.push([k, f.d * (bait && f.bt === bait ? 2.6 : bait ? .7 : f.st > .5 ? .25 : 1) * (f.d < 3 ? 1 + skill('survival') * .06 : 1)]); } if (kind !== 'c' && !o.some(q => FISH[q[0]].st < .5)) o.push(['fish', 6]); return o; }
const rodOf = () => have('rod2') ? 'rod2' : have('rod') ? 'rod' : null;
function fishStart(w) {
  const p = G.p; if (!rodOf()) return toast(tr('Нужна удочка (верстак)'), 'bad'); const go = bait => { p.bait = bait; if (bait && !take(bait)) bait = null; const z = G.cur === 0 && frontPond(), s = z ? clamp(pondCount(z) / 6, .3, 1) : stockAt(); if (z && !pondPool(z).length) return toast(tr('В пруду нет рыбы. Выпустите живую из садка.'), 'bad'); p.fish = { ph: 'wait', pond: z ? z.id : null, w: waterKind(w), bait, t: rfloat(3, 9) * (bait ? .7 : 1.25) * (G.wx.k === 'rain' ? .7 : 1) / Math.max(.3, s) * (1 - skill('survival') * .02) * (glowNear(p.x, p.y, 7) ? .55 : 1), bite: 0 }; toast(s < .5 ? tr('Рыбу здесь распугали. Клёв слабый, поищите другое место.') : tr('Ждите поклёвки и подсекайте'), 'info'); };
  const l = Object.keys(BAITS).filter(k => have(k)); if (!l.length) return go(null); if (p.bait && have(p.bait) && p.baitKeep) return go(p.bait);
  actionMenu(tr('На что ловить'), [...l.map(k => [`${BAITS[k]} (${have(k)})`, () => go(k)]), [tr('Без наживки: мелкая рыба, клёв реже'), () => go(null)], [tr('Запомнить прошлую наживку и не спрашивать'), () => { p.baitKeep = 1; go(p.bait && have(p.bait) ? p.bait : l[0]); }]]);
}
function fishTick(dt) {
  const p = G.p, f = p.fish; if (f.ph !== 'reel') { if (f.bite > 0) { f.bite -= dt; if (f.bite <= 0) { p.fish = null; toast(tr('Сорвалась. Наживку съели.'), 'bad'); } } else if ((f.t -= dt) <= 0) { f.bite = 1.1; sfx('bite'); popText(p.x, p.y - .8, tr('Клюёт!'), '#a8323c'); } return; }
  // вываживание: держать, чтобы тянуть, отпускать, когда рыба рвётся
  const F = FISH[f.k] || { st: .2 }, R = f.rod === 'rod2' ? 1.5 : 1, pull = held('use') || held('atk') || held('atka') || T_.use || T_.atk; f.bt -= dt; if (f.bt <= 0) { f.b = f.b ? 0 : 1; f.bt = f.b ? rfloat(.4, .7 + F.st * .8) : rfloat(.7, 1.6); if (f.b) { sfx('bite'); f.a = (p.ang || 0) + rfloat(-.7, .7); } }
  f.tn += (pull ? (.42 + F.st * (f.b ? 1.25 : .25)) / R / (1 + skill('survival') * .03) : -(.85 - (f.b ? F.st * .3 : 0))) * dt; f.d += (pull ? -(1.25 - F.st * (f.b ? .8 : .35)) : f.b ? F.st * .8 : .12) * dt; f.el += dt;
  if (f.tn >= 1) { p.fish = null; wear(f.rod); wear(f.rod); toast(tr('Леска лопнула: тянули, когда рыба рвалась'), 'bad'); sfx('break'); return; } if (f.tn < 0) { f.tn = 0; f.sl = (f.sl || 0) + dt; } else f.sl = 0; if (f.sl > 2.2 && !pull || f.d > f.d0 + 2.5) { p.fish = null; toast(tr('Сошла: леска провисла'), 'bad'); return; } if (f.d <= 0) fishLand(f);
}
function fishPull() {
  const p = G.p, f = p.fish; if (!f || f.ph === 'reel') return; if (!(f.bite > 0)) { p.fish = null; toast(tr('Рано. Рыба ушла.'), 'bad'); return; } const z = f.pond != null && (G.ponds || []).find(q => q.id === f.pond); if (!z && chance(.035) && f.w !== 'c') return fishFind(f); const l = z ? pondPool(z, f.bait) : fishPool(f.w, f.bait); if (!l.length) { p.fish = null; return toast(tr('Пусто. В этот час здесь не клюёт.'), 'info'); }
  const k = weighted(l), F = FISH[k] || { st: .2, kg: [.2, 1] }, u = Math.pow(rnd(), 1.6), kg = lerp(F.kg[0], F.kg[1], u); const d = 1.1 + F.st * 2.6 + u * .8; Object.assign(f, { ph: 'reel', k, kg, tn: .3, d, d0: d, b: 0, bt: rfloat(.6, 1.2), rod: rodOf(), a: p.ang || 0, el: 0 }); sfx('dash'); if (!G.flags.reel) { G.flags.reel = 1; toast(tr('Держите действие, чтобы тянуть. Рыба рвётся: отпустите, пока полоска не покраснела.'), 'info'); }
}
function fishLand(f) {
  const p = G.p, n = f.k === 'fish' ? 1 + (chance(.3) ? 1 : 0) : 1, S = G.seen.fish || (G.seen.fish = {}), q = S[f.k], kg = Math.round(f.kg * 100) / 100, F = FISH[f.k]; p.fish = null; const z = f.pond != null && (G.ponds || []).find(q => q.id === f.pond); if (!liveAdd(f.k)) give(f.k, n); wear(f.rod); if (z) pondTake(z, f.k); else stockAt(1); xp('survival', 6 + (F ? F.st * 14 : 0)); gainXp(F ? 2 + F.st * 6 : 1); sfx('pick'); G.stats.fish = (G.stats.fish || 0) + n; popText(p.x, p.y - .7, `+${n} ${iname(f.k)}`);
  if (F) { if (!q) { S[f.k] = [1, kg, day()]; addRP(4 + (F.d < 3 ? 6 : 0), 1); toast(tr`Новая рыба: ${F.n}, ${fmt(kg)} кг`, 'goal'); } else { q[0]++; if (kg > q[1]) { q[1] = kg; q[2] = day(); toast(tr`Рекорд: ${F.n}, ${fmt(kg)} кг`, 'goal'); } } }
}
function fishFind(f) { // редкий улов: то, что утонуло не само
  const p = G.p, L = G.lv[0]; p.fish = null; sfx('pick'); const c = G.cur === 0 && L.caches && L.caches.filter(c => L.o[c[1] * L.w + c[0]] === O.cache && !explored(L, c[0], c[1])).sort((a, b) => dist(a[0], a[1], p.x, p.y) - dist(b[0], b[1], p.x, p.y))[0];
  if (c && chance(.55)) { G.marks.push({ x: c[0], y: c[1], lv: 0, n: tr('Клад из бутылки'), c: '#d9a63a' }); return toast(tr('В бутылке записка: кто-то спрятал своё, пока шли рыцари, и не вернулся. Место отмечено.'), 'goal'); } const g = pick([['jewel', 1, tr('Украшение. Соскользнуло с чьей-то лапы у моста.')], ['scrap', 2, tr('Обломки доспеха. Рыцарь дошёл до воды и тут остался.')], ['@gold', rint(6, 22), tr('Кошель с монетами. Дно лодки чинили хуже, чем считали деньги.')]]); give(g[0], g[1]); toast(g[2], 'goal');
}
// ---------- лодка ----------
const afloat = (x = G.p.x, y = G.p.y) => G.cur === 0 && have('boat') > 0 && lvl().water(x | 0, y | 0) > 0;
function boatTick() { // раз в 0,7 с: без лодки в море не остаются
  const p = G.p, L = lvl(); p.boat = afloat() ? 1 : 0; if (p.boat || G.cur || L.g[L.i(p.x | 0, p.y | 0)] !== GD.SEA) return; for (let r = 1; r < 260; r += r < 20 ? 1 : 4) for (let k = 0; k < 24; k++) { const x = p.x + Math.cos(k * TAU / 24) * r | 0, y = p.y + Math.sin(k * TAU / 24) * r | 0; if (L.in(x, y) && L.g[L.i(x, y)] >= GD.LAND && !L.solid(x, y, 'p')) { p.x = x + .5; p.y = y + .5; p.sta = 0; buff('wet', 3); toast(tr('Без лодки вас вынесло на берег'), 'bad'); return; } }
}
let _boat = null;
function boatSpr() { if (_boat) return _boat; const [c, x] = mkCanvas(30, 12), F = (a, X, Y, W, H) => { x.fillStyle = a; x.fillRect(X, Y, W, H); }; F(INK, 1, 2, 28, 1); F(INK, 2, 3, 26, 5); F(INK, 4, 8, 22, 1); F(INK, 6, 9, 18, 1); F('#a98a68', 2, 3, 26, 1); F('#8a6f55', 3, 4, 24, 2); F('#6d5541', 4, 6, 22, 2); F('#5a4535', 7, 8, 16, 1); F('#c6d3dc', 0, 10, 6, 1); F('#c6d3dc', 22, 11, 7, 1); return _boat = c; }
function drawReel(x, px, py, t) { // полоска натяжения над героем
  const f = G.p.fish; if (!f || f.ph !== 'reel') return; const X = Math.round(px - 12), Y = Math.round(py - 14), W = 42; x.fillStyle = INK; x.fillRect(X - 1, Y - 1, W + 2, 6); x.fillStyle = '#33333c'; x.fillRect(X, Y, W, 4); x.fillStyle = f.tn > .78 ? '#d8505c' : f.tn > .55 ? '#d9a63a' : '#7d8a6a'; x.fillRect(X, Y, Math.round(W * clamp(f.tn, 0, 1)), 4); x.fillStyle = '#f4f4f0'; const q = Math.round(W * clamp(1 - f.d / f.d0, 0, 1)); x.fillRect(X + q, Y - 2, 1, 8); if (f.b && (t * 8 | 0) % 2) { x.fillStyle = '#d8505c'; x.fillRect(X + W + 3, Y - 1, 2, 4); x.fillRect(X + W + 3, Y + 4, 2, 1); }
}
function fishBook(only) { const S = G.seen.fish || {}; return el('div', 'cards', Object.entries(FISH).filter(([k]) => !only || only.has(k)).map(([k, f]) => { const q = S[k]; return el('div', 'card beast', el('div', { class: 'pic', style: q ? '' : 'filter:brightness(0) invert(1);opacity:.18' }, iconEl(k, 42)), el('h3', null, q ? f.n : tr('Неизвестно')), el('small', null, [q && tr`Поймано ${q[0]}, рекорд ${fmt(q[1])} кг, день ${q[2] + 1}.`, { f: tr('Пресная вода'), s: tr('Море'), c: tr('Подземная вода'), fs: tr('Любая вода') }[f.w] + (f.b ? ': ' + f.b.map(b => BIOMES[b].name.toLowerCase()).join(', ') : '') + '.', q && f.s && tr`Время года: ${f.s.map(s => SEASONS[s].toLowerCase()).join(', ')}.`, q && tr`Наживка: ${iname(f.bt).toLowerCase()}.`].filter(Boolean).join(' '))); })); }
rc('sap', 4, { h_blight: 2, salt: 1 }, 'alch', .4, { tech: 't_alch' });
rc('ink', 2, { iron_ore: 1, resin: 1, water: 1 }, 'bench', .4, { back: 'flask' }); rc('jewel', 1, { gold_ore: 3, glass: 1, coal: 1 }, 'furnace', 1.4, { tech: 't_glass' });
rc('tea', 1, { h_snow: 1, water: 1 }, 'fire', .3, { back: 'flask' });
