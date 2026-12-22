'use strict';
// ================= РЕЖИМ БОГА: полёт сквозь преграды, всё бесплатно, погода и время по желанию =================
// Включается при создании мира или в паузе. Мир помечается: достижения в нём не выдаются.
const gm = () => !!(G && G.flags && G.flags.gm), gmo = k => gm() && G.flags.gm[k];
const GMDEF = { clip: 1, calm: 1, one: 0, sp: 3 };
function landNear(L, x, y) { // ближайшее место, где можно стоять, даже если до берега далеко
  const ok = (X, Y) => L.in(X, Y) && !blocked(L, X + .5, Y + .7, .28, 'p'); for (let r = 0; r < L.w; r += r < 12 ? 1 : 4) { const n = Math.max(1, r * 6 | 0); for (let k = 0; k < n; k++) { const a = k / n * TAU, X = x + Math.cos(a) * r | 0, Y = y + Math.sin(a) * r | 0; if (ok(X, Y)) return [X, Y]; } } return [x, y];
}
function setGod(on) {
  if (!on) { G.flags.gm = 0; const L = lvl(), p = G.p; if (blocked(L, p.x, p.y, .28, 'p')) { const q = landNear(L, p.x | 0, p.y | 0); p.x = q[0] + .5; p.y = q[1] + .7; } toast(tr('Режим бога выключен'), 'info'); return buildHud(); }
  G.flags.gm = Object.assign({}, GMDEF); if (!G.flags.cheat) { G.flags.cheat = 1; toast(tr('Мир помечен: достижения в нём больше не выдаются'), 'info'); } toast(tr`Режим бога включён${keyHint('god') ? '. ' + tr('Окно: клавиша') + ' ' + keyHint('god') : ''}`, 'good'); buildHud();
}
function godTick() { const p = G.p; p.hp = maxHp(); p.food = p.water = p.san = 100; p.sta = maxSta(); for (const k of ['cold', 'heat', 'sick', 'bleed', 'wet']) delete p.buffs[k]; if (p.gold < 99999) p.gold = 99999; }
const godSpeed = run => 4.1 * G.flags.gm.sp * (run ? 2.2 : 1);
function godTo(x, y, l = G.cur) { setLevel(l, x + .5, y + .7); if (!gmo('clip')) { const L = lvl(); if (blocked(L, G.p.x, G.p.y, .28, 'p')) { const q = landNear(L, x, y); G.p.x = q[0] + .5; G.p.y = q[1] + .7; } } cam.x = -9999; sfx('level'); }
WINS.god = {
  t: 'Режим бога', o: { tag: 'Б-0', wide: 1 }, r(body, a) {
    if (!gm()) return body.append(el('p', null, tr('Кот летает сквозь любые преграды, не чувствует голода и ран. Предметы, технологии и стройка бесплатны, погодой и временем распоряжаетесь вы.')), el('p', 'red', tr('Достижения в этом мире больше не выдаются, даже если режим потом выключить.')), btn(tr('Включить'), () => { setGod(1); refreshUI(); }, 'go big'));
    const g = G.flags.gm, p = G.p; a.tab = a.tab || 'cat'; a.n = a.n || 10; body.append(seg([['cat', tr('Кот')], ['items', tr('Предметы')], ['world', tr('Мир')], ['mobs', tr('Существа')]], a.tab, k => { a.tab = k; refreshUI(); }, 'tabs wrap'));
    const two = (n, k, d) => el('div', 'setrow', el('span', 'grow', n, d ? el('small', null, d) : null), seg([[1, tr('Да')], [0, tr('Нет')]], g[k] ? 1 : 0, v => { g[k] = v; if (k === 'clip' && !v) godTo(p.x | 0, p.y | 0); refreshUI(); }));
    if (a.tab === 'cat') { const v = el('b', null, 'x' + g.sp); body.append(two(tr('Проходить сквозь преграды'), 'clip', tr('Стены, скалы, вода и бездна не мешают.')), two(tr('Звери и враги не замечают'), 'calm'), two(tr('Любой удар смертелен'), 'one'), el('label', 'setrow', el('span', 'grow', tr('Скорость полёта'), el('small', null, tr('Бег ускоряет ещё вдвое.'))), el('input', { type: 'range', min: 1, max: 12, step: 1, value: g.sp, 'aria-label': tr('Скорость полёта'), oninput: e => { g.sp = +e.target.value; v.textContent = 'x' + g.sp; } }), v), el('div', 'row wrap', btn(tr('Поднять уровень'), () => { while (p.xp < needXp(p.lv) && p.lv < 40) { gainXp(needXp(p.lv)); break; } refreshUI(); }), btn(tr('Полная починка'), () => { for (const k in p.dur) p.dur[k] = ITEMS[k].dur; toast(tr('Всё как новое'), 'good'); }), btn(tr('Выключить режим'), () => { setGod(0); refreshUI(); }, 'bad'))); }
    if (a.tab === 'items') { const q = (a.q || '').toLowerCase(), cats = Object.keys(CATS), ks = Object.keys(ITEMS).filter(k => (!a.cat || ITEMS[k].cat === a.cat) && (!q || iname(k).toLowerCase().includes(q))), box = el('div', 'grid scroll'), fill = () => { box.textContent = ''; const s = (a.q || '').toLowerCase(); box.append(...Object.keys(ITEMS).filter(k => (!a.cat || ITEMS[k].cat === a.cat) && (!s || iname(k).toLowerCase().includes(s))).map(k => el('button', { type: 'button', class: 'it', title: iname(k), onclick: () => { give(k, ITEMS[k].dur ? 1 : a.n); sfx('pick'); } }, iconEl(k, 36), el('b', null, have(k) || ''), el('small', null, iname(k))))); }; fill();
      body.append(el('div', 'row wrap', el('input', { type: 'text', value: a.q || '', placeholder: tr('Поиск'), 'aria-label': tr('Поиск'), oninput: e => { a.q = e.target.value; fill(); } }), seg([[1, 'x1'], [10, 'x10'], [100, 'x100']], a.n, v => { a.n = v; refreshUI(); }), el('p', 'hint', tr('Нажмите на предмет, и он окажется в сумке.'))), seg([['', tr('Всё')], ...cats.map(k => [k, CATS[k]])], a.cat || '', k => { a.cat = k; refreshUI(); }, 'wrap'), box); }
    if (a.tab === 'world') {
      const hop = h => { let d = h - hourOf(); if (d <= 0) d += 24; G.t += d; rollWeather(); refreshUI(); }; body.append(sec(tr('Время суток'), el('div', 'row wrap', [[6, tr('Рассвет')], [12, tr('Полдень')], [19, tr('Закат')], [0, tr('Полночь')]].map(([h, n]) => btn(n, () => hop(h))), btn(tr('Следующее время года'), () => { G.t += (SEASON_DAYS - day() % SEASON_DAYS) * 24; rollWeather(); refreshUI(); })), el('p', 'hint', `${tr('День ')}${day() + 1}, ${SEASONS[season()].toLowerCase()}, ${Math.floor(hourOf())}:00`)),
        sec(tr('Погода'), seg(Object.keys(WEATHERS).map(k => [k, WEATHERS[k].name]), G.wx.k, k => { G.wx = { k, until: G.t + 12, str: 1 }; refreshUI(); }, 'wrap')), sec(tr('Знания и карта'), el('div', 'row wrap', btn(tr('Открыть все технологии'), () => { for (const k in TECHS) G.tech[k] = 1; toast(tr('Все технологии открыты'), 'good'); }), btn(tr('Открыть карту'), () => { DEVC.map_all[1](); openMap(); })), el('p', 'hint', tr('На карте выберите точку и нажмите «Перенестись».'))),
        sec(tr('Слои мира'), el('div', 'row wrap', G.lv.map((L, k) => btn([tr('Поверхность'), tr('Подземелье'), tr('Глубины')][k] || tr`Слой ${k + 1}`, () => { closeWin(); godTo(k ? G.lv[k].entry?.[0] ?? G.lv[k].w >> 1 : p.x | 0, k ? G.lv[k].entry?.[1] ?? G.lv[k].h >> 1 : p.y | 0, k); }, k === G.cur ? 'on' : '')))));
    }
    if (a.tab === 'mobs') body.append(el('p', 'hint', tr('Существо появится рядом с вами.')), el('div', 'row wrap', Object.keys(MOBS).map(k => btn(MOBS[k].name, () => { spawnMobNear(5, k); sfx('pick'); }))));
  }
};

// ---------- имя мира ----------
const WNAME = [['Тихий', 'Старый', 'Дальний', 'Рыжий', 'Седой', 'Последний', 'Пустой', 'Ветреный', 'Чужой', 'Спящий'], ['берег', 'предел', 'корень', 'костёр', 'край', 'путь', 'холм', 'колокол', 'лес', 'порог']];
const worldName = () => `${pick(WNAME[0])} ${pick(WNAME[1])}`;
function renameWorld(v) { v = String(v || '').trim().slice(0, 30); if (!v) return; if (!G.fn) G.fn = G.label || G.p.name; G.label = v; } // файл остаётся прежним, меняется только подпись
