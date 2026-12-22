'use strict';
// ================= ИГРОК: инвентарь, прокачка, потребности =================
const have = id => G.p.inv[id] || 0;
function give(id, n = 1, quiet) {
  if (n <= 0) return; const p = G.p; if (id === '@gold') { p.gold = r1(p.gold + n); return; }
  met('got', id, n); p.inv[id] = (p.inv[id] || 0) + n; if (ITEMS[id].dur && p.dur[id] == null) p.dur[id] = ITEMS[id].dur;
  if (!G.seen.item[id]) { G.seen.item[id] = 1; addRP(2, 1); if (!quiet) toast(tr('Новый предмет: ') + iname(id), 'info'); }
}
function take(id, n = 1) { const p = G.p; if ((p.inv[id] || 0) < n) return false; met('used', id, n); p.inv[id] -= n; if (p.inv[id] <= 0) { delete p.inv[id]; for (const s in p.eq) if (p.eq[s] === id) p.eq[s] = null; } return true; }
const weight = () => { let w = 0; for (const k in G.p.inv) w += ITEMS[k].w * G.p.inv[k]; return w + G.p.gold * .004 - (G.p.boat && G.p.inv.boat ? 24 : 0); };
const capacity = () => { const p = G.p; return 28 + p.at.str * 5 + (p.eq.bag ? ITEMS[p.eq.bag].carry : 0) + (hasPerk('mule') ? 20 : 0) + starB('carry') + (p.horse ? 45 : 0) + (p.buffs.might ? 12 : 0); };
const load = () => gm() ? 0 : weight() / capacity();
const lvOf = x => Math.min(20, Math.floor(Math.pow(x / 22, 1 / 1.65))), xpFor = l => 22 * Math.pow(l, 1.65);
const skill = k => lvOf(G.p.sk[k] || 0), hasPerk = k => !!(G && G.p && G.p.perks[k]);
const starB = k => { let s = 0; for (const c of STARS) if (G.stars[c.id] && c.b[k]) s += c.b[k]; return s; };
function xp(k, n) { const p = G.p, a = skill(k); p.sk[k] = (p.sk[k] || 0) + n * (1 + p.at.int * .015); const b = skill(k); if (b > a) { toast(tr`${SKILLS[k][0]}: уровень ${b}`, 'good'); sfx('level'); gainXp(6 + b * 3); } }
const needXp = l => Math.round(38 * Math.pow(l, 1.32));
function gainXp(n) { const p = G.p; p.xp += n; while (p.xp >= needXp(p.lv)) { p.xp -= needXp(p.lv); p.lv++; p.ap++; if (p.lv % 3 === 0) p.pp++; toast(tr`Уровень ${p.lv}. Очко характеристик${p.lv % 3 === 0 ? tr(' и очко таланта') : ''}`, 'good'); sfx('level'); G.newAp = 1; } }
function addRP(n, raw) { const m = raw ? 1 : 1 + skill('science') * .04 + G.p.at.int * .06 + starB('science'); n *= m * (1 + chrBonus() / 100); G.rp += n; G.rpTotal += n; }
const maxHp = () => Math.max(30, 100 + G.p.at.end * 10 + starB('hp') - G.p.scars), maxSta = () => 100 + G.p.at.end * 8;
const armor = () => { let a = 0; for (const s in G.p.eq) { const i = ITEMS[G.p.eq[s]]; if (i && i.arm) a += i.arm * mkK(G.p.eq[s]); } return a; };
const warmth = () => { let a = 0; for (const s in G.p.eq) { const i = ITEMS[G.p.eq[s]]; if (i && i.warm) a += i.warm; } return a + (G.p.buffs.warm ? 22 : 0) - (G.p.buffs.wet ? 9 : 0); };
function buff(k, h) { G.p.buffs[k] = Math.max(G.p.buffs[k] || 0, h); }

// ---------- использование предметов ----------
function useItem(id) {
  const it = ITEMS[id], p = G.p; if (!have(id)) return;
  if (it.slot) { p.eq[it.slot] = p.eq[it.slot] === id ? null : id; sfx('click'); return; }
  if (it.cat === 'tool' || it.cat === 'weapon') { p.eq.hand = p.eq.hand === id ? null : id; sfx('click'); return; }
  if (it.rp) { take(id); const v = it.rp * (hasPerk('study') ? 1.5 : 1); addRP(v); toast(tr`Изучено: +${fmt(v)} знаний`, 'good'); xp('science', 8); sfx('page'); return; }
  if (it.sapl) { p.eq.hand = p.eq.hand === id ? null : id; if (p.eq.hand) toast(tr('Саженец в лапе. Встаньте лицом к свободной земле и сажайте.'), 'info'); return; } if (it.cat === 'throw') { throwItem(id); return; } if (it.open) return it.open === 'diary' ? diaOpen() : it.open === 'tune' ? tuneUI() : creelUI();
  if (AM[id]) return setAmmo(id);
  if (!(it.food || it.water || it.san || it.hp || it.buff || it.cure)) { toast(tr('Это нельзя применить'), 'bad'); return; }
  take(id); const cook = it.cat === 'dish' ? 1 + skill('cook') * .04 : 1, al = it.cat === 'potion' ? 1 + skill('alchemy') * .05 : 1;
  if (it.food) p.food = Math.min(100, p.food + it.food * cook); if (it.water) p.water = clamp(p.water + it.water * cook, 0, 100); if (it.san) p.san = clamp(p.san + it.san * al * cook, 0, 100); if (it.hp) p.hp = Math.min(maxHp(), p.hp + it.hp * al); if (it.buff) buff(it.buff[0], it.buff[1] * al); if (it.cure) { delete p.buffs.sick; delete p.buffs.bleed; }
  if ((it.raw && chance(.55) || it.sick && chance(it.sick * (1 + G.D.id * .2))) && !hasPerk('iron')) { buff('sick', 5); toast(tr('Живот скрутило: отравление'), 'bad'); }
  if (it.cat === 'drink' || ['p_heal', 'p_calm', 'p_warm', 'p_might', 'p_swift', 'p_shade', 'p_anti'].includes(id)) give('flask', 1, 1); sfx('eat'); poseAct(it.cat === 'potion' || it.cat === 'drink' || it.water && !it.food ? 'drink' : 'eat', id);
}
function quickUse(kind) { // Q: лучшая еда или питьё из сумки
  const p = G.p, list = Object.keys(p.inv).filter(k => kind === 'water' ? ITEMS[k].water > 10 : isFood(k)); if (!list.length) return toast(kind === 'water' ? tr('Нечего пить') : tr('Нечего есть'), 'bad');
  const need = 100 - (kind === 'water' ? p.water : p.food), v = k => { const i = ITEMS[k], a = kind === 'water' ? i.water : i.food; return Math.abs(need - a) + (i.raw || i.sick ? 60 : 0) + (i.price > 40 ? 30 : 0) + (['wheat', 'flour'].includes(k) ? 40 : 0); }; list.sort((a, b) => v(a) - v(b)); useItem(list[0]);
}
function bestTool(kind) { let b = null; for (const k in G.p.inv) { const i = ITEMS[k]; if (i.tool === kind && (!b || i.tier > ITEMS[b].tier)) b = k; } return b; }
function wear(id, n = 1) { const p = G.p; if (!id || p.dur[id] == null) return; p.dur[id] -= n; if (p.dur[id] <= 0) { take(id); if (p.mk) delete p.mk[id]; if (have(id)) p.dur[id] = ITEMS[id].dur; else delete p.dur[id]; toast(iname(id) + tr(': сломано'), 'bad'); sfx('break'); } }

// ---------- окружение ----------
function indoor(L, x, y) { const i = L.i(x | 0, y | 0); if (L.kind === 'up') { const c = upCol(y); return !!(c && L.flr[i] && c.roomUp && c.roomUp.has(i)); } if (L.kind !== 'surface') return false; const c = colonyAt(x, y); if (c && c.in && c.in.has(i)) return true; const f = L.flr[i]; return L.own[i] > 0 && L.own[i] !== 255 && f && BLK[f].id !== 'path'; }
function nearHeat(L, x, y) { for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const X = (x | 0) + a, Y = (y | 0) + b; if (!L.in(X, Y)) continue; const k = L.blk[L.i(X, Y)]; if (k && BLK[k].heat && !(L.data.get(L.i(X, Y))?.lab > 0) && a * a + b * b <= (BLK[k].heat > 5 ? 17 : 6)) return BLK[k].heat; } return 0; }
function nearLight(L, x, y) { for (const i of L.lights) { const X = i % L.w, Y = i / L.w | 0; if (Math.abs(X - x) < 6 && Math.abs(Y - y) < 6) return true; } return false; }
function envTemp() { const L = lvl(), p = G.p; if (L.kind === 'cave') return 9; if (L.kind === 'void') return 4; const c = L.kind === 'up' && upCol(p.y), b = BIOMES[c ? G.lv[0].bi[G.lv[0].i(c.x, c.y)] : L.bi[L.i(p.x | 0, p.y | 0)]]; return b.temp + SEASON_TEMP[season()] * (b.id === 'desert' ? .5 : 1) + (isNight() ? (b.id === 'desert' ? -22 : -6) : 0) + (WEATHERS[G.wx.k].temp || 0) - Math.max(0, hgt(p.x, p.y) - .22) * 28; }
function sanityRate() { // в час; вторым значением - причины
  const L = lvl(), p = G.p, inn = indoor(L, p.x, p.y), fire = nearHeat(L, p.x, p.y), lit = fire || nearLight(L, p.x, p.y), out = []; const add = (n, v) => { if (Math.abs(v) > .02) out.push([n, v]); };
  const b = BIOMES[L.kind === 'surface' ? L.bi[L.i(p.x | 0, p.y | 0)] : L.kind === 'cave' ? 7 : L.kind === 'up' ? curBiome() : 8]; add(b.name, b.san * 2.2);
  if (L.kind === 'surface') { const w = WEATHERS[G.wx.k]; let v = w.san * 2.6; if (v > 0 && G.o.dl && isNight()) v = 0; if (v < 0) { if (inn) v *= .12; if (hasPerk('calm')) v *= .5; if (G.wx.k === 'spores' && (p.eq.head === 'ihelm' || p.eq.head === 'shelm')) v *= .3; } add(w.name, v); if (isNight() && !inn) add(lit ? tr('Ночь у огня') : tr('Ночь без света'), lit ? .3 : G.o.dl ? -4.2 : -2.4); }
  if (inn) add(tr('Крыша над головой'), 1.6); if (fire) add(tr('Тепло огня'), 1.6 + starB('calm') * 10); const c = colonyAt(p.x, p.y); if (c && L.kind !== 'cave' && L.kind !== 'void') add(tr('Дом: ') + c.name, Math.min(3, .5 + (c.comfort || 0) * .02)); if (c && c.smog > 25 && G.cur === 0) add(tr('Дым'), -(c.smog - 20) * .025); if (p.food < 20) add(tr('Голод'), -2.4); if (p.water < 20) add(tr('Жажда'), -2.8); if (p.hp < 30) add(tr('Боль'), -1.6); if (p.buffs.wet) add(tr('Мокрая шерсть'), -.7); if (p.comp) add(tr('Друг рядом'), 1.3); if (p.curl) add(tr('Клубком у огня'), 5); if (p.buffs.rested) add(tr('Выспались'), .8); if (p.buffs.tipsy) add(tr('Хмель'), 1);
  if (TK() !== 1) for (const q of out) q[1] *= TK(); // длинные сутки: темп разума прежний в минутах
  let s = 0; const k = G.D.san * Math.pow(.94, p.at.wil) * (1 - (ITEMS[p.eq.amulet]?.calm || 0)); for (const o of out) { if (o[1] < 0) o[1] *= k; s += o[1]; } return [s, out];
}
function needsTick(h, asleep) {
  if (gm()) return godTick();
  const p = G.p, L = lvl(), nd = G.D.need * Math.pow(.97, skill('survival')) * (asleep ? .45 : p.run ? 1.35 : 1), et = envTemp(), inn = indoor(L, p.x, p.y), fire = nearHeat(L, p.x, p.y), eff = et + warmth() + (fire ? 20 : 0) + (inn ? 9 : 0);
  const rf = G.o.dl ? HOUR / 12 : 2.5, rw = G.o.dl ? HOUR / 12 : 3.2; /* полная шкала за 20 минут */ p.food = Math.max(0, p.food - rf * nd * (1 - starB('hunger')) * h); p.water = Math.max(0, p.water - rw * nd * (1 - starB('thirst')) * (eff > 44 ? 1.9 : 1) * h);
  const wet = L.kind === 'surface' && !inn && ['rain', 'storm'].includes(G.wx.k); if (wet) buff('wet', .6); if (fire) delete p.buffs.wet;
  let dmg = 0; if (p.food <= 0) dmg += 5; if (p.water <= 0) dmg += 7; if (p.san <= 0) dmg += 5; if (p.buffs.sick) dmg += 4; if (p.buffs.bleed) dmg += 10; delete p.buffs.cold; delete p.buffs.heat; if (eff < 2) { p.buffs.cold = 1; if (!hasPerk('bear')) dmg += (2 - eff) * .38; } if (eff > 48) { p.buffs.heat = 1; if (!hasPerk('bear')) dmg += (eff - 48) * .2; } if (load() > 1.3) p.sta = Math.min(p.sta, 40); instinct();
  h *= TK(); p.eff = eff; if (dmg) hurt(dmg * h * (.6 + G.D.edmg * .4), 'needs'); else if (p.food > 35 && p.water > 35) p.hp = Math.min(maxHp(), p.hp + (asleep ? 9 : 4) * G.D.regen * h + (ITEMS[p.eq.amulet]?.regen || 0) * h * 4);
  h /= TK(); const [sr] = sanityRate(); p.san = clamp(p.san + (asleep ? Math.max(1.8 * TK(), sr) : sr) * h, hasPerk('anchor') ? 20 : 0, 100);
  for (const k in p.buffs) if (k !== 'cold' && k !== 'heat') { p.buffs[k] -= h; if (p.buffs[k] <= 0) delete p.buffs[k]; }
}
function hurt(d, src) { const p = G.p; if (G.over || p.dead || G.flags.god || gm()) return; p.hp -= d; if (p.hp > 0) instinct(); if (src !== 'needs') { G.shake = Math.min(6, 2 + d * .12); G.hitFlash = .18; sfx('hurt'); } if (p.hp <= 0) { if (hasPerk('second') && (G.flags.second || -1) < day() && src !== 'needs') { p.hp = 1; G.flags.second = day(); p.inv_t = 2; toast(tr('Второе дыхание'), 'good'); return; } die(src); } }

// ---------- смерть и возрождение ----------
// кошачий инстинкт: раз в сутки даёт шанс убежать, когда здоровье или разум на исходе
function instinct() { const p = G.p; if (p.dead || G.cur === 2 || (G.flags.inst ?? -1) === day() || !(p.hp < maxHp() * .15 || p.san < 15 && !asleep_())) return; G.flags.inst = day(); buff('inst', 30 / HOUR); p.sta = Math.max(p.sta, maxSta() * .7); toast(tr('Кошачий инстинкт: полминуты вы быстрее. Уходите.'), 'goal'); sfx('horn'); }
const asleep_ = () => !!G.fade;
function die(src) {
  met('die');
  const p = G.p, D = G.D; p.dead = 1; G.stats.deaths++; G.p.lastDeath = G.t; sfx('death'); const lost = [], L = lvl();
  const cause = src === 'needs' ? (p.food <= 0 ? tr('голод') : p.water <= 0 ? tr('жажда') : p.san <= 0 ? tr('безумие') : p.buffs.cold ? tr('холод') : p.buffs.heat ? tr('зной') : tr('болезнь')) : src && MOBS[src] ? MOBS[src].name.toLowerCase() : src || tr('неизвестность');
  if (!D.hard && (D.loot ? D.loot !== 'keep' : D.death > 0)) { const bag = {}, dl = Math.max(1, D.death), keep = new Set(dl === 1 ? Object.values(p.eq).filter(Boolean) : ['knife', 'hoodie']); for (const k in p.inv) if (!keep.has(k) && ITEMS[k].cat !== 'quest') { bag[k] = p.inv[k]; delete p.inv[k]; } for (const s in p.eq) if (p.eq[s] && !p.inv[p.eq[s]]) p.eq[s] = null; const g = Math.floor(p.gold * [0, .3, .7, 1][dl]); p.gold = r1(p.gold - g); bag.$gold = g; if (Object.keys(bag).length > 1 || g) { const q = D.loot === 'lose' ? null : freeSpot(L, p.x, p.y); if (q != null && L.kind !== 'void') { L.setB(q, B.grave, 255); L.data.set(q, { inv: bag, until: G.t + [0, 96, 48, 24][dl] }); G.marks = G.marks.filter(m => !m.grave); G.marks.push({ x: q % L.w, y: q / L.w | 0, lv: G.cur, n: tr('Ваши вещи'), c: '#a8323c', grave: 1 }); lost.push(tr('Вещи остались на месте гибели. ') + (D.death > 1 ? tr('Заберите их, пока не растащили.') : tr('Их можно забрать.'))); } else if (D.loot === 'grave') { for (const k in bag) if (k !== '$gold') p.inv[k] = bag[k]; p.gold = r1(p.gold + g); lost.push(tr('Пустота вытолкнула вас вместе с вещами.')); } else lost.push(D.loot === 'lose' ? tr('Всё, что было в сумке, пропало.') : tr('Пустота забрала всё, что было в сумке.')); } } if (!D.hard && D.death > 0) { if (D.death >= 2) { for (const k in p.sk) p.sk[k] *= D.death === 3 ? .82 : .92; lost.push(tr('Часть навыков забыта.')); } if (D.death === 3) { p.scars = Math.min(60, p.scars + 6); lost.push(tr('Шрам: запас здоровья -6 навсегда.')); } }
  if (p.comp) { const n = G.npc[p.comp]; if (n) n.rel -= 5; p.comp = null; } p.horse = false; showDeath(cause, lost);
}
function respawn() { const p = G.p; const c = p.home != null ? G.col.find(c => c.id === p.home) : null; if (G.cur !== 0) setLevel(0, 0, 0); if (c) scanColony(c); const [x, y] = homeSpot(); p.x = x; p.y = y; p.hp = maxHp() * .6; p.food = Math.max(45, p.food); p.water = Math.max(45, p.water); p.san = Math.max(50, p.san); p.sta = maxSta(); p.buffs = {}; p.dead = 0; p.inv_t = 3; G.ents = G.ents.filter(e => e.t === 'npc'); G.boss = null; advance(6, 1); }
function freeSpot(L, x, y) { x |= 0; y |= 0; for (let r = 0; r < 6; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (!L.in(x + a, y + b)) continue; const i = L.i(x + a, y + b); if (!L.blk[i] && !L.solid(x + a, y + b, 'p') && !(L.o[i] && OBJ[L.o[i]].solid) && L.g[i] >= GD.LAND) return i; } return null; }
function setLevel(n, x, y) { const lo = G.ents.filter(e => e.t === 'loot' && !e.dead).slice(-60); G.stash = G.stash || {}; if (lo.length) G.stash[G.cur] = lo; else delete G.stash[G.cur]; G.cur = n; if (n || x) { G.p.x = x; G.p.y = y; } G.ents = G.stash[n] || []; delete G.stash[n]; G.projs = []; G.fade = 1; goal(n === 1 ? 'cave' : n === 2 ? 'void' : ''); }

// ================= ПУТЬ РАЗВИТИЯ (цели песочницы) =================
const GOALS = [
  ['sticks', 'Соберите ветки и камни', 'На костёр. Кусты и россыпи камней рядом: подойдите и нажмите действие.', () => { const c = blkCost(BLK[B.campfire]); return G.col.length || Object.keys(c).every(k => have(k) >= c[k]); }], ['fire', 'Разведите костёр', 'Меню "Сумка", вкладка "Поставить". Костёр станет домом и точкой возрождения.', () => G.col.length], ['axe', 'Сделайте каменный топор', 'Сумка, вкладка "Ремесло". Нужны ветки, камень и волокно.', () => bestTool('axe')], ['crate', 'Поставьте строительный ящик', 'Сумка, вкладка "Поставить". Дерево рубят топором. Место рядом с костром.', () => G.flags.crate], ['build', 'Постройте что-нибудь в редакторе', 'Сложите ресурсы в ящик и нажмите "Построить".', () => G.stats.built > 0],
  ['eat', 'Приготовьте еду на костре', 'Подойдите к костру и откройте готовку.', () => G.flags.cooked], ['bench', 'Верстак', 'Станки, сундуки, лежанки - всё строится из ящика.', () => anyBlk('bench')], ['desk', 'Исследовательский стол', 'Открывает дерево технологий.', () => anyBlk('desk')], ['tech', 'Изучите первую технологию', 'Знания дают находки, изучение предметов и учёные.', () => Object.keys(G.tech).length], ['town', 'Найдите поселение', 'Откройте карту: дороги ведут к рынкам.', () => G.st.some(s => s.visited)], ['sell', 'Продайте товар на рынке', 'Цена падает от каждой проданной единицы.', () => G.stats.earned > 0],
  ['chest', 'Склад поселения', 'Сундук открывает общий склад: из него берут рабочие.', () => anyBlk('chest') || anyBlk('ware')], ['hire', 'Наймите рабочего', 'Нужны свободная лежанка под крышей и монеты на жалованье.', () => G.col.some(c => c.workers.length)], ['lv1', 'Развейте стоянку до хутора', 'Окно поселения, вкладка "Развитие".', () => G.col.some(c => c.lv >= 1)], ['contract', 'Выполните контракт', 'Доска объявлений в любом поселении.', () => G.goals.contract], ['friend', 'Заведите друга', 'Подход к каждому характеру свой. Дружба от 60.', () => Object.values(G.npc).some(n => n.rel >= 60)], ['metal', 'Выплавьте металл', 'Плавильня и руда.', () => G.seen.item.iron || G.seen.item.copper],
  ['mail', 'Подключитесь к почте', 'Почтовый ящик в поселении. Почтальон возит вести и письма.', () => anyBlk('mailbox')], ['lv2', 'Вырастите деревню', 'Нужна ратуша.', () => G.col.some(c => c.lv >= 2)], ['root', 'Срубите корневой узел', 'Каждый узел ослабляет налёты.', () => G.flags.root], ['star', 'Запишите созвездие', 'Телескоп, ясная ночь.', () => Object.keys(G.stars).length], ['cavego', 'Спуститесь в глубины', 'Входы есть в горах и гнили.', () => G.goals.cave], ['power', 'Дайте поселению энергию', 'Ветряк, пар, солнце.', () => anyBlk('windmill') || anyBlk('steam') || anyBlk('solar')], ['auto', 'Автоматизируйте добычу', 'Автобур или автоферма.', () => anyBlk('drill') || anyBlk('afarm')], ['comp', 'Соберите компьютер', 'Биржа, правила торговли и расчёт Провала.', () => anyBlk('comp')], ['lab', 'Откройте лабораторию', 'Высшая наука.', () => anyBlk('lab')], ['reso', 'Соберите резонатор', 'Он открывает Печать Провала в глубинах.', () => have('resonator') || G.flags.gate], ['boss', 'Победите Безмолвного', 'Он ждёт в пустоте под миром.', () => G.flags.won],
].map(g => ({ id: g[0], n: g[1], d: g[2], ok: g[3] }));
const anyBlk = id => G.col.some(c => c.cnt && c.cnt[id]);
function goal(k) { if (k) G.goals[k] = 1; }
function checkGoals() { clsCheck(); let shown = 0; for (const g of GOALS) { if (G.goals['_' + g.id]) continue; if (g.ok()) { G.goals['_' + g.id] = 1; addRP(6, 1); gainXp(12); toast(tr`Цель: ${g.n}. +6 знаний`, 'goal'); } else if (++shown >= 6) break; } }
const nextGoals = n => GOALS.filter(g => !G.goals['_' + g.id]).slice(0, n);

// ---------- ремесло игрока ----------
function stationsNear() { const L = lvl(), p = G.p, s = new Set(gm() ? Object.keys(STATIONS) : ['hand']); for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const X = (p.x | 0) + a, Y = (p.y | 0) + b; if (!L.in(X, Y)) continue; const i = L.i(X, Y), k = L.blk[i]; if (k && BLK[k].station && !(L.data.get(i)?.lab > 0)) s.add(BLK[k].station); } if (s.has('kitchen')) s.add('fire'); return s; }
const recKnown = r => !r.tech || G.tech[r.tech] || gm();
function recMax(r, src) { let m = 99; if (gm()) return m; for (const k in r.in) m = Math.min(m, Math.floor(((src || G.p.inv)[k] || 0) / r.in[k])); return m; }
const craftQ = []; // очередь: {r, n, t}
function queueCraft(r, n = 1) { n = Math.min(n, recMax(r)); if (n <= 0) return; if (gm()) { give(r.out, r.n * n); return sfx('craft'); } for (const k in r.in) take(k, r.in[k] * n); craftQ.push({ r, n, t: 0 }); }
function craftTick(dt) {
  if (!craftQ.length) return; const q = craftQ[0], r = q.r; q.t += dt; const need = (r.t * 2.2 + .25) / (1 + skill(r.skill) * .08 + G.p.at.int * .04); q.need = need; if (q.t < need) return; q.t = 0; q.n--;
  give(r.out, r.n); mkTry(r); if (r.back) give(r.back, 1, 1); for (const k in r.in) if (chance(skill(r.skill) * .015)) give(k, 1, 1); xp(r.skill, 1.5 + r.t * 6); if (r.st === 'fire' || r.st === 'kitchen') G.flags.cooked = 1; sfx('craft'); if (r.out === 'resonator') toast(tr('Резонатор гудит. Печать Провала ждёт.'), 'goal'); if (q.n <= 0) craftQ.shift(); refreshUI();
}
function cancelCraft() { for (const q of craftQ) for (const k in q.r.in) give(k, q.r.in[k] * q.n, 1); craftQ.length = 0; }

// ---------- технологии ----------
const techCost = t => gm() ? 0 : Math.round(t.rp * G.D.tech * (hasPerk('genius') ? .8 : 1));
const techReady = t => t.req.every(r => G.tech[r]);
function research(t) { const c = techCost(t); if (G.tech[t.id] || !techReady(t) || G.rp < c) return false; if (!gm()) { for (const k in t.items) if (have(k) < t.items[k]) return false; for (const k in t.items) take(k, t.items[k]); } G.rp -= c; G.tech[t.id] = 1; xp('science', 10 + t.era * 12); gainXp(15 + t.era * 15); toast(tr('Изучено: ') + t.name, 'goal'); sfx('level'); return true; }
function studyValue(id) { const n = G.seen.study[id] || 0; return n >= 4 ? 0 : Math.max(1, Math.round((2 + Math.sqrt(ITEMS[id].price) * 1.5) * Math.pow(.6, n) * (hasPerk('study') ? 1.5 : 1))); }
function study(id) { const v = studyValue(id); if (!v || !take(id)) return; G.seen.study[id] = (G.seen.study[id] || 0) + 1; addRP(v); xp('science', 3 + v * .4); toast(tr`${iname(id)}: +${fmt(v)} знаний`, 'good'); sfx('page'); }

// ---------- сон и ожидание ----------
function sleep(q) { const p = G.p; if (G.ents.some(e => e.t === 'mob' && MOBS[e.k].ai === 'hostile' && dist(e.x, e.y, p.x, p.y) < 14)) return toast(tr('Рядом враги, уснуть нельзя'), 'bad'); if (hourOf() > 7 && hourOf() < 19) return toast(tr('Слишком светло для сна'), 'bad'); const until = hourOf() > 12 ? 30.5 - hourOf() : 6.5 - hourOf(); G.fade = 1; poseAct('sleep', null, 1.8); let h = 0; while (h < until && !p.dead) { advance(.5, 1); h += .5; if (G.raidLive) { toast(tr('Вас разбудил шум: налёт'), 'bad'); break; } if (chance(.012 * G.D.spawn) && !indoor(lvl(), p.x, p.y)) { toast(tr('Вас разбудили шаги'), 'bad'); spawnMobNear(6); break; } } p.sta = maxSta(); buff('rested', q > 1 ? 12 : 7); if (q > 1) p.san = Math.min(100, p.san + 8); toast(tr('Утро. ') + SEASONS[season()] + tr(', день ') + (day() + 1), 'info'); saveGame(); }
