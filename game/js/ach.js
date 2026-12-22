'use strict';
// ================= ДОСТИЖЕНИЯ =================
// Награда только косметическая: цвет плаща или рамка портрета. На силу кота не влияют.
const A_ = (id, n, d, g, ok, o = {}) => Object.assign({ id, n, d, g, ok }, o);
const nCol = f => G.col.some(f), nNpc = f => Object.values(G.npc).filter(f).length, stat = k => G.stats[k] || 0;
const ACHS = [
  A_('night1', 'Первая ночь', 'Доживите до второго дня.', 'Выживание', () => day() >= 1), A_('year', 'Круглый год', 'Проживите четыре сезона в одном мире.', 'Выживание', () => stat('days') >= 24 || day() >= SEASON_DAYS * 4, { cloak: '#2f6f5e' }),
  A_('winter', 'Перезимовали', 'Встретьте весну после зимы.', 'Выживание', () => G.flags.wint === 2, { frame: 'frost' }), A_('calmc', 'Девять жизней', 'Проживите 20 дней без единой смерти.', 'Выживание', () => day() >= 20 && !stat('deaths')),
  A_('synop', 'Синоптик', 'Запишите в журнал шесть видов погоды.', 'Наука', () => Object.keys(G.wxb?.seen || {}).length >= 6), A_('rod', 'Поймать молнию', 'Громоотвод принял удар.', 'Наука', () => G.flags.rod > 0), A_('oops', 'Бывает', 'Погибните в первый день.', 'Выживание', () => stat('deaths') > 0 && day() < 1, { hid: 1 }), A_('doom', 'Обречённый, но живой', 'Проживите 12 дней на высшей сложности.', 'Выживание', () => G.D.id === 3 && day() >= 12, { cloak: '#5a1020' }),
  A_('mind', 'По ту сторону', 'Уроните разум ниже 5 и вернитесь к 80.', 'Выживание', () => { if (G.p.san < 5 && !G.p.dead) G.flags.low = 1; return G.flags.low && G.p.san > 80; }, { hid: 1, frame: 'eye' }), A_('fat', 'Своя кухня', 'Попробуйте десять разных блюд и продуктов.', 'Выживание', () => Object.keys(G.seen.item).filter(k => ITEMS[k] && ['food', 'dish'].includes(ITEMS[k].cat)).length >= 10),

  A_('home', 'Свой огонь', 'Разведите домашний костёр.', 'Поселение', () => G.col.length > 0), A_('b50', 'Плотник', 'Поставьте 50 блоков.', 'Поселение', () => stat('built') >= 50), A_('b500', 'Зодчий', 'Поставьте 500 блоков.', 'Поселение', () => stat('built') >= 500, { cloak: '#b58b5a' }),
  A_('hire1', 'Хозяин', 'Наймите первого рабочего.', 'Поселение', () => nCol(c => c.workers.length)), A_('hire10', 'Дружная артель', 'Соберите десять рабочих в одном поселении.', 'Поселение', () => nCol(c => c.workers.length >= 10)), A_('happy', 'Здесь хорошо', 'Пять рабочих с настроением выше 80.', 'Поселение', () => nCol(c => c.workers.filter(w => w.mood > 80).length >= 5)),
  A_('vill', 'Деревня', 'Доведите поселение до деревни.', 'Поселение', () => nCol(c => c.lv >= 2)), A_('city', 'Из костра вырос город', 'Доведите поселение до города.', 'Поселение', () => nCol(c => c.lv >= 4), { frame: 'gold' }), A_('two', 'Второй дом', 'Основайте два поселения.', 'Поселение', () => G.col.length >= 2),
  A_('herd', 'Пастух', 'Заведите в загон первое животное.', 'Поселение', () => (G.pens || []).some(q => q.an.length)), A_('herd12', 'Большое стадо', 'Соберите дюжину голов скота, из них хотя бы четыре родились у вас.', 'Поселение', () => (G.pens || []).reduce((n, q) => n + q.an.length, 0) >= 12 && stat('calves') >= 4),
  A_('raid1', 'Стены выдержали', 'Отбейте налёт.', 'Поселение', () => stat('raids') >= 1), A_('raid10', 'Не по зубам', 'Отбейте десять налётов.', 'Поселение', () => stat('raids') >= 10, { frame: 'iron' }),

  A_('e100', 'Первая сотня', 'Заработайте 100 монет.', 'Экономика', () => stat('earned') >= 100), A_('e5k', 'Купец', 'Заработайте 5 000 монет.', 'Экономика', () => stat('earned') >= 5000), A_('e50k', 'Магнат', 'Заработайте 50 000 монет.', 'Экономика', () => stat('earned') >= 50000, { cloak: '#d8c06a' }),
  A_('con5', 'Слово держу', 'Выполните пять контрактов.', 'Экономика', () => stat('contracts') >= 5), A_('car5', 'Торговый путь', 'Верните с прибылью пять караванов.', 'Экономика', () => stat('cars') >= 5), A_('towns', 'Знаком каждому рынку', 'Побывайте в двенадцати поселениях.', 'Экономика', () => G.st.filter(s => s.visited).length >= Math.min(12, G.st.length)), A_('auto', 'Руки больше не нужны', 'Запустите автобур и автоферму.', 'Экономика', () => anyBlk('drill') && anyBlk('afarm')),

  A_('t1', 'Любопытство', 'Изучите первую технологию.', 'Наука', () => Object.keys(G.tech).length >= 1), A_('t15', 'Учёный кот', 'Изучите 15 технологий.', 'Наука', () => Object.keys(G.tech).length >= 15), A_('tall', 'Всё, что можно знать', 'Изучите все технологии.', 'Наука', () => Object.keys(G.tech).length >= Object.keys(TECHS).length, { cloak: '#4b4fa0' }),
  A_('star1', 'Глаза вверх', 'Запишите созвездие.', 'Наука', () => Object.keys(G.stars).length >= 1), A_('star12', 'Звёздный атлас', 'Запишите все созвездия.', 'Наука', () => Object.keys(G.stars).length >= STARS.length, { frame: 'star' }), A_('comp', 'Оно считает', 'Соберите компьютер.', 'Наука', () => anyBlk('comp')),

  A_('bio', 'Семь краёв', 'Побывайте во всех краях на поверхности.', 'Мир', () => BIOMES.filter((b, i) => i < 7 && G.seen.bio[i]).length >= 7), A_('cave', 'Под корнями', 'Спуститесь в глубины.', 'Мир', () => !!G.goals.cave), A_('horse', 'Верхом', 'Приручите лошадь.', 'Мир', () => !!G.p.horse),
  A_('life10', 'Хранитель историй', 'Выслушайте до конца десять чужих жизней.', 'Отношения', () => stat('lives') >= 10), A_('ink10', 'Невидимые чернила', 'Прочтите в дневнике десять строк, которые видно только при слабом разуме.', 'Мир', () => Object.keys(G.dia?.m || {}).length >= 10, { hid: 1 }), A_('margin15', 'На полях', 'Допишите в дневник пятнадцать своих приписок.', 'Мир', () => Object.keys(G.dia?.n || {}).length >= 15), A_('asks10', 'Слово и дело', 'Выполните десять личных просьб.', 'Отношения', () => stat('asks') >= 10),
  A_('fr1', 'Друг', 'Заведите друга.', 'Отношения', () => nNpc(n => n.rel >= 60) >= 1), A_('fr5', 'Свой в мире', 'Заведите пять друзей.', 'Отношения', () => nNpc(n => n.rel >= 60) >= 5), A_('foe', 'Врагов наживать умеем', 'Испортите отношения с пятью жителями.', 'Отношения', () => nNpc(n => n.rel <= -35) >= 5, { hid: 1 }),
  A_('thief', 'Мягкие лапы', 'Украдите десять вещей.', 'Отношения', () => stat('stolen') >= 10, { cloak: '#23262f' }), A_('ban', 'Вам здесь не рады', 'Получите запрет на вход в поселение.', 'Отношения', () => G.st.some(s => s.ban), { hid: 1 }),

  A_('k1', 'Первая победа', 'Победите врага.', 'Бой', () => stat('kills') >= 1), A_('k100', 'Прополка', 'Победите 100 существ.', 'Бой', () => stat('kills') >= 100), A_('capt', 'Старший по званию', 'Победите капитана павшего ордена.', 'Бой', () => G.seen.mob.captain > 0),
  A_('win', 'Тишина', 'Победите Безмолвного.', 'Бой', () => !!G.flags.won, { frame: 'void', hid: 1 }), A_('win3', 'Вопреки всему', 'Победите Безмолвного на высшей сложности.', 'Бой', () => !!G.flags.won && G.D.id === 3, { cloak: '#d8505c', hid: 1 }),
];
const ACHM = Object.fromEntries(ACHS.map(a => [a.id, a]));
const FRAMES = { frost: 'Иней', eye: 'Чужой взгляд', gold: 'Золото', iron: 'Железо', star: 'Звёзды', void: 'Пустота' };
let PROF = {}; // достижения профиля: id -> время получения
function loadAch() { try { const o = JSON.parse(store_('ks_ach') || '{}'); PROF = cleanAch(o); } catch (e) { PROF = {}; } }
const cleanAch = o => { const r = {}; if (o && typeof o === 'object') for (const k in o) if (ACHM[k] && Number.isFinite(+o[k])) r[k] = +o[k]; return r; };
const saveAch = () => store_('ks_ach', JSON.stringify(PROF));
function mergeAch(o) { const q = cleanAch(o); let n = 0; for (const k in q) if (!PROF[k]) { PROF[k] = q[k]; n++; } if (n) saveAch(); return n; }
const frames = () => [['', tr('Без рамки'), 1], ...ACHS.filter(a => a.frame).map(a => [a.frame, FRAMES[a.frame], !!PROF[a.id]])];
const cloaks = () => CLOAKS.concat(ACHS.filter(a => a.cloak && PROF[a.id]).map(a => a.cloak));
function frameHud() { if (H.face) { const ok = frames().some(([k, , o]) => k === SET.frame && o); H.face.dataset.f = ok ? SET.frame : ''; } }
function checkAch() { if (G && G.flags.cheat) return;
  if (!G || G.demo) return; G.ach = G.ach || {}; const s = season(); if (s === 3) G.flags.wint = G.flags.wint || 1; else if (G.flags.wint === 1) G.flags.wint = 2;
  for (const a of ACHS) { if (G.ach[a.id]) continue; let ok = false; try { ok = a.ok(); } catch (e) { } if (!ok) continue; G.ach[a.id] = day() + 1; if (PROF[a.id]) continue; PROF[a.id] = Date.now(); saveAch(); toast(tr`Достижение: ${a.n}${a.cloak ? tr('. Открыт цвет плаща') : a.frame ? tr('. Открыта рамка портрета') : ''}`, 'goal'); sfx('level'); }
}
function achUI(b) {
  const n = Object.keys(PROF).length; b.append(el('p', 'hint', tr`Получено ${n} из ${ACHS.length}. Награды только для вида: цвета плаща и рамки портрета.`), meter(n, ACHS.length)); let g = '', list = null;
  for (const a of ACHS.slice().sort((x, y) => ACHS.findIndex(q => q.g === x.g) - ACHS.findIndex(q => q.g === y.g))) {
    if (a.g !== g) { g = a.g; const l = ACHS.filter(q => q.g === g); b.append(sec(tr`${g}: ${l.filter(q => PROF[q.id]).length} из ${l.length}`, list = el('div', 'list'))); }
    const got = PROF[a.id], hid = a.hid && !got; list.append(el('div', { class: 'li ach' + (got ? ' done' : '') }, a.cloak && got ? el('i', { class: 'sw', style: 'background:' + a.cloak }) : null, el('div', 'grow', el('b', got ? 'gold' : null, hid ? tr('Скрытое достижение') : a.n), el('small', null, hid ? tr('Узнаете, когда случится.') : a.d + (a.cloak ? tr(' Награда: цвет плаща.') : a.frame ? tr(' Награда: рамка портрета.') : ''))), G && G.ach && G.ach[a.id] ? el('small', null, tr('в этом мире: день ') + G.ach[a.id]) : null));
  }
}
