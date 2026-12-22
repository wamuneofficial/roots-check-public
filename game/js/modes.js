'use strict';
// ================= ТИПЫ МИРА, РЕЖИМЫ И ПОЛЗУНКИ, ОДНА ЖИЗНЬ =================
const WTYPES = {
  land: ['Материк', 'Одна большая земля, море по краям. Задуманный вид.'],
  isle: ['Большой остров', 'Суши меньше, море ближе, поселения теснее.'],
  arch: ['Архипелаг', 'Сотни островов. Короткие проливы закрыты мостами, дальше нужна лодка.'],
  lake: ['Озёрный край', 'Повсюду озёра, реки и топи. Вода и рыба рядом, сухой земли под поля мало.'],
  mount: ['Горный край', 'Хребты и обрывы почти везде. Руды много, еды мало, дороги длиннее.'],
  dry: ['Засуха', 'Пустыни и степи, вода редкость. Кто держит колодец, держит округу.']
};
// ползунки: название, наименьшее, наибольшее в процентах, слова для крайних значений
const MODK = { need: ['Голод и жажда', 0, 200, 'выключены'], san: ['Потеря разума', 0, 200, 'выключена'], raid: ['Налёты', 0, 200, 'выключены'], foe: ['Сила врагов', 50, 200], price: ['Жадность рынков', 50, 200] };
const PRESETS = [
  { n: 'Мирный строитель', d: 'Без налётов, голод и разум почти не мешают. Остаются стройка, торговля и наука.', diff: 0, mods: { need: .5, san: .5, raid: 0, foe: .6 }, res: 1.45, hard: 0 },
  { n: 'Как задумано', d: 'Поселенец без поправок.', diff: 1, mods: {}, res: 1, hard: 0 },
  { n: 'Кошмар Пустоты', d: 'Обречённый, злые корни, скудные залежи и одна жизнь.', diff: 3, mods: { raid: 1.5, price: 1.6 }, res: .65, hard: 1 },
  { n: 'Режим бога', d: 'Летать сквозь преграды, брать любые вещи, смотреть мир. Без достижений.', diff: 0, mods: { raid: 0 }, res: 1.45, hard: 0, god: 1 }
];
// сложность мира: основа из списка и поправки, записанные в самом мире
function makeD(o) {
  const D = Object.assign({}, DIFFS[o.diff]), m = o.mods || {}; if (m.need != null) D.need *= m.need; if (m.san != null) D.san *= m.san; if (m.foe != null) { D.ehp *= m.foe; D.edmg *= m.foe; } if (m.price != null) { D.spread = clamp(D.spread + (m.price - 1) * .22, .03, .6); D.purse /= Math.sqrt(m.price); }
  D.loot = m.loot || null; if (m.raid === 0) { D.noraid = 1; D.threat *= .3; } else if (m.raid) { D.raid /= m.raid; D.threat *= m.raid; } if (o.hard) { D.hard = 1; D.name += tr(', одна жизнь'); } return D;
}
function lootWord(k, d) { const q = Math.max(1, d), h = [0, 4, 2, 1][q], w = q === 1 ? tr('Надетое останется на вас.') : tr('При вас останутся только нож и кофта.'); if (k === 'keep' || !k && !d) return tr('Сумка, снаряжение и монеты всегда при вас.'); if (k === 'lose') return tr('Сумка и часть монет исчезают без следа.') + ' ' + w; return tr`Сумка и часть монет ждут на месте гибели, дней: ${h}. Место отмечено на карте.` + ' ' + w; }
function modesUI(b, draw) {
  const m = WC.mods || (WC.mods = {}), same = p => WC.diff === p.diff && WC.res === p.res && !!WC.hard === !!p.hard && !!WC.god === !!p.god && Object.keys(MODK).every(k => (m[k] ?? 1) === (p.mods[k] ?? 1));
  b.append(sec(tr('Готовые режимы'), el('div', 'cards diffs three', PRESETS.map(p => el('button', { type: 'button', class: 'card' + (same(p) ? ' on' : '') + (p.hard ? ' doom' : ''), onclick: () => { WC.diff = p.diff; WC.res = p.res; WC.hard = p.hard; WC.god = p.god ? 1 : 0; WC.mods = Object.assign({}, p.mods); draw(); } }, el('h3', null, p.n), el('p', null, p.d))))));
  const word = (k, v) => v === 0 ? MODK[k][3] : v + ' %'; return () => b.append(sec(tr('Поправки к сложности'), el('div', 'mods', Object.entries(MODK).map(([k, [n, lo, hi]]) => { const v0 = Math.round((m[k] ?? 1) * 100), t = el('b', null, word(k, v0)); return el('label', 'setrow', el('span', 'grow', n), el('input', { type: 'range', min: lo, max: hi, step: 10, value: v0, 'aria-label': n, oninput: e => { const v = +e.target.value; if (v === 100) delete m[k]; else m[k] = v / 100; t.textContent = word(k, v); }, onchange: draw }), t); })), el('div', 'row wrap', btn(tr('Вернуть 100 %'), () => { WC.mods = m.loot ? { loot: m.loot } : {}; draw(); })), el('p', 'hint', tr('Запишутся в мир и сохранятся при экспорте.'))),
    WC.hard ? null : sec(tr('Вещи после смерти'), el('div', 'row wrap', seg([['', tr('Как в сложности')], ['keep', tr('Остаются при мне')], ['grave', tr('Лежат на месте гибели')], ['lose', tr('Пропадают')]], m.loot || '', v => { if (v) m.loot = v; else delete m.loot; draw(); }, 'wrap')), el('p', 'hint', lootWord(m.loot, WC.diff))),
    sec(tr('Одна жизнь'), el('div', 'row wrap', seg([[0, tr('Нет')], [1, tr('Да, хардкор')]], WC.hard ? 1 : 0, v => { WC.hard = v; draw(); })), el('p', 'hint', WC.hard ? tr('После смерти мир закрывается навсегда. Останется только его летопись.') : tr('После смерти вы очнётесь у домашнего костра.'))));
}
// конец единственной жизни: мир закрыт, летопись остаётся
function closeWorld(cause) { G.flags.dead = { why: cause, d: day() + 1, y: Date.now() }; }
function chronicle(back) {
  const p = G.p, s = G.stats, f = G.flags.dead, L = G.lv[0], c = G.col[0]; const li = [[tr('прожито дней'), f.d], [tr('уровень'), p.lv], [tr('убито врагов'), s.kills], [tr('построено блоков'), s.built], [tr('заработано монет'), Math.round(s.earned)], [tr('налётов отбито'), s.raids || 0], [tr('найдено поселений'), G.st.filter(q => q.visited).length], [tr('краёв пройдено'), L.Q > 1 ? Object.keys(G.seen.land || {}).length + tr(' из ') + L.lands.length : 1], [tr('вершин взято'), Object.keys(G.seen.peak || {}).length], [tr('технологий'), Object.keys(G.tech).length]];
  showWin(tr('Летопись закрытого мира'), el('div', 'deathw', catPic(p.cat, 'sleepy', 160), el('div', null, el('p', 'mono', `${p.name}. ${G.D.name}.`), el('p', 'mono', tr`Причина гибели: ${f.why}. День ${f.d}.`), c ? el('p', 'mono', tr`Осталось после него: ${c.name}, ${COLONY_LV[c.lv].name.toLowerCase()}, жителей ${c.workers.length}.`) : el('p', 'mono', tr('Дома построить не успел.')), el('div', 'hudnums', li.map(([n, v]) => el('div', null, el('b', null, v), ' ' + n))), el('div', 'list', G.log.slice(0, 6).map(n => el('div', 'li news', el('small', null, tr('День ') + (n.d + 1)), el('span', null, n.t)))), btn(tr('К списку миров'), () => { UI.opt.onclose = null; closeWin(); toTitle(); }, 'go big'))), { modal: 1, cls: 'report', tag: tr('Л-1'), onclose: () => setTimeout(() => G && G.flags.dead && toTitle(), 0) });
}
