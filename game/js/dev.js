'use strict';
// ================= МЕНЮ РАЗРАБОТЧИКА И ИЗМЕРЕНИЯ =================
// Измерения лежат в самом мире и никуда не отправляются.
function met(k, a, b) {
  if (!G) return; const m = G.met || (G.met = { play: 0, menu: 0, d1: null, got: {}, used: {}, miss: {} });
  if (k === 't') { if (b) m.menu += a; else m.play += a; } else if (k === 'die') { if (m.d1 == null) m.d1 = Math.round((m.play + m.menu) / 6) / 10; } else m[k][a] = (m[k][a] || 0) + (b || 1);
}
const DEVC = {
  godmode: ['Бессмертие', () => { G.flags.god = G.flags.god ? 0 : 1; return G.flags.god ? tr('включено') : tr('выключено'); }],
  give_item: ['Выдать: give_item iron 20', (id, n = 1) => { if (id === 'gold$' || id === 'money') { G.p.gold += +n; return tr('монет ') + n; } if (!Object.hasOwn(ITEMS, id)) throw Error(tr('нет предмета ') + id); give(id, clamp(+n | 0, 1, 9999), 1); return `${iname(id)}: ${n}`; }],
  set_hp: ['Здоровье: set_hp 20', v => { G.p.hp = clamp(+v, 1, maxHp()); return G.p.hp; }], set_sanity: ['Разум: set_sanity 10', v => { G.p.san = clamp(+v, 0, 100); return G.p.san; }], set_food: ['Сытость и вода: set_food 50', v => { G.p.food = G.p.water = clamp(+v, 0, 100); return G.p.food; }],
  skip_day: ['Пропустить дни: skip_day 1', (n = 1) => { n = clamp(+n | 0, 1, 60); for (let k = 0; k < n * 24 && !G.p.dead; k++) { advance(1, 1); G.p.food = Math.max(G.p.food, 60); G.p.water = Math.max(G.p.water, 60); } return tr`день ${day() + 1}`; }],
  set_hour: ['Час суток: set_hour 22', v => { const h = clamp(+v, 0, 23.9); let d = h - hourOf(); if (d < 0) d += 24; advance(d, 1); return hourOf().toFixed(1); }],
  weather: ['Погода: weather storm', k => { if (!Object.hasOwn(WEATHERS, k)) throw Error(Object.keys(WEATHERS).join(', ')); G.wx = { k, until: G.t + 8 }; return WEATHERS[k].name; }],
  trigger_raid: ['Налёт на поселение: trigger_raid 20', pw => { const c = G.col.slice().sort((a, b) => dist(a.x, a.y, G.p.x, G.p.y) - dist(b.x, b.y, G.p.x, G.p.y))[0]; if (!c) throw Error(tr('нет поселения')); G.raid = { col: c.id, at: G.t + .2, pow: +pw || raidPower(c) }; return tr`сила ${G.raid.pow}, идут к ${c.name}`; }],
  spawn: ['Существо рядом: spawn squire', (k, n = 1) => { if (!Object.hasOwn(MOBS, k)) throw Error(Object.keys(MOBS).join(', ')); for (let q = 0; q < clamp(+n | 0, 1, 30); q++) spawnMobNear(5, k); return MOBS[k].name; }],
  tech_all: ['Все технологии', () => { for (const k in TECHS) G.tech[k] = 1; return Object.keys(TECHS).length; }], level: ['Уровень: level 10', v => { while (G.p.lv < clamp(+v, 1, 40)) gainXp(1e4); return G.p.lv; }],
  map_all: ['Открыть карту', () => { const L = lvl(); L.exp.fill(1); L.expV++; delete L.mapD; MV.tiles[G.cur].clear(); return tr('открыта'); }], tp_home: ['К дому', () => { const c = G.col[0]; if (!c) throw Error(tr('нет дома')); setLevel(0, c.x + .5, c.y + 1.6); return c.name; }]
};
function devRun(s) {
  const [k, ...a] = String(s).trim().split(/\s+/); if (!k) return ''; if (!Object.hasOwn(DEVC, k)) return tr`Нет команды ${k}`;
  try { const r = DEVC[k][1](...a); if (!G.flags.cheat) { G.flags.cheat = 1; toast(tr('Мир помечен: достижения в нём больше не выдаются'), 'info'); } return `${k}: ${r}`; } catch (e) { return `${k}: ${e.message}`; }
}
function devUI(back) {
  const log = el('div', 'list scroll'), b = el('div', 'wb'), inp = el('input', { type: 'text', placeholder: tr('Команда, например give_item iron 20'), 'aria-label': tr('Команда'), autocomplete: 'off', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); go(inp.value); inp.value = ''; } } }), go = s => { log.prepend(el('div', 'li', devRun(s))); };
  const m = G.met || { play: 0, menu: 0, d1: null, got: {}, used: {}, miss: {} }, all = m.play + m.menu, top = (o, n = 6) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${iname(k)} ${fmt(Math.round(v))}`).join(', ') || tr('нет данных'), idle = Object.fromEntries(Object.entries(m.got).map(([k, v]) => [k, v - (m.used[k] || 0)]).filter(([k, v]) => v > 5 && v > m.got[k] * .8)), dead = Object.keys(G.seen.item).filter(k => ITEMS[k] && !(m.used[k] > 0) && (ITEMS[k].food || ITEMS[k].hp || ITEMS[k].dmg || ITEMS[k].buff)).slice(0, 12);
  b.append(sec(tr('Команды'), el('div', 'row', inp, btn(tr('Выполнить'), () => { go(inp.value); inp.value = ''; }, 'go')), el('div', 'row wrap', ['godmode', 'skip_day 1', 'set_sanity 10', 'trigger_raid', 'tech_all', 'map_all', 'tp_home'].map(c => btn(c, () => go(c), 'mini'))), log, el('p', 'hint', Object.values(DEVC).map(c => c[0]).join('. ') + '.')),
    sec(tr('Измерения этого мира'), el('div', 'facts', [[tr('Первая смерть'), m.d1 == null ? tr('не было') : tr`${fmt(m.d1)} мин`], [tr('Время в окнах'), all > 30 ? Math.round(m.menu / all * 100) + ' %' : tr('мало данных')], [tr('Сыграно'), tr`${Math.round(all / 60)} мин`]].map(([n, v]) => el('div', null, el('span', null, n), el('b', null, v)))), el('p', null, tr('Не хватало: ') + top(m.miss)), el('p', null, tr('Копится без дела: ') + top(idle)), el('p', null, tr('Ни разу не использовано: ') + (dead.map(iname).join(', ') || tr('нет таких'))), el('p', 'hint', tr('Данные лежат в этом мире и никуда не отправляются.'))), back ? el('div', 'row', btn(tr('Назад'), back)) : null);
  showWin(tr('Меню разработчика'), b, { wide: 1, tag: tr('Р-0') }); inp.focus();
}
