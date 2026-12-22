'use strict';
// ================= НАСТРОЙКИ И КЛАВИШИ =================
// Хранятся локально в игре. При экспорте кладутся в файл мира, при импорте игрок решает, брать ли их.
const DESK = window.desk || null; // мост к приложению для Mac и Windows, в браузере его нет

const ACTS = [
  ['up', 'Вверх', 'Движение', ['KeyW', 'ArrowUp']], ['down', 'Вниз', 'Движение', ['KeyS', 'ArrowDown']],
  ['left', 'Влево', 'Движение', ['KeyA', 'ArrowLeft']], ['right', 'Вправо', 'Движение', ['KeyD', 'ArrowRight']],
  ['run', 'Бежать', 'Движение', ['ShiftLeft', 'ShiftRight']], ['sneak', 'Красться', 'Движение', ['KeyC']],
  ['dodge', 'Уклон', 'Движение', ['KeyX', 'Mouse2']], ['horse', 'Сойти с лошади', 'Движение', ['KeyH']],
  ['use', 'Действие', 'Действия', ['KeyE', 'Enter']], ['atk', 'Удар в сторону курсора', 'Действия', ['Mouse0']],
  ['atka', 'Удар по ближнему врагу', 'Действия', ['Space']], ['throw', 'Бросить склянку или бомбу', 'Действия', ['KeyF']],
  ['stow', 'Сложить добычу на склад', 'Действия', ['KeyV']], ['meow', 'Мяукнуть', 'Действия', ['KeyZ']],
  ['eat', 'Поесть', 'Действия', ['KeyQ']], ['drink', 'Попить', 'Действия', ['KeyR']],
  ['bag', 'Сумка', 'Окна', ['KeyI', 'Tab']], ['map', 'Карта', 'Окна', ['KeyM']], ['colony', 'Поселение', 'Окна', ['KeyP']],
  ['skills', 'Навыки', 'Окна', ['KeyK']], ['journal', 'Журнал', 'Окна', ['KeyJ']], ['diary', 'Дневник', 'Окна', ['KeyB']],
  ['zin', 'Камера ближе', 'Прочее', ['Equal', 'NumpadAdd']], ['zout', 'Камера дальше', 'Прочее', ['Minus', 'NumpadSubtract']],
  ['save', 'Быстрое сохранение', 'Прочее', ['F6']], ['god', 'Окно режима бога', 'Прочее', ['KeyG']], ['sketch', 'Зарисовать место', 'Прочее', ['KeyU']],
].map(a => ({ id: a[0], n: a[1], g: a[2], def: a[3] }));
const ACT = Object.fromEntries(ACTS.map(a => [a.id, a]));

const SET_DEF = { few: false, dimhud: true, dev: false, mute: false, vol: 100, volM: 70, volA: 80, volS: 100, volU: 80, shake: 100, warp: 100, gentle: false, edge: 0, runTog: false, sneakHold: false, autoEat: false, resow: true, autosave: 90, cloak: '', frame: '' };
const SET_OK = { // границы, чтобы чужой файл не сломал игру
  few: v => !!v, dimhud: v => !!v, dev: v => !!v, mute: v => !!v, vol: v => clamp(+v || 0, 0, 100), volM: v => clamp(+v || 0, 0, 100), volA: v => clamp(+v || 0, 0, 100), volS: v => clamp(+v || 0, 0, 100), volU: v => clamp(+v || 0, 0, 100), shake: v => clamp(+v || 0, 0, 100), warp: v => clamp(+v || 0, 0, 100), gentle: v => !!v, edge: v => [0, 1, 2].includes(+v) ? +v : 0,
  runTog: v => !!v, sneakHold: v => !!v, autoEat: v => !!v, resow: v => !!v, autosave: v => [30, 90, 180, 300].includes(+v) ? +v : 90, frame: v => String(v || '').slice(0, 24),
};
const SET = Object.assign({}, SET_DEF, { keys: {} });
const NO_KEY = new Set(['Escape', 'MetaLeft', 'MetaRight', 'OSLeft', 'OSRight', 'AltLeft', 'AltRight', 'ContextMenu', 'PrintScreen', 'Unidentified', '']);
const codeOk = c => typeof c === 'string' && /^(Key[A-Z]|Digit\d|Numpad\w{1,12}|Mouse[0-4]|F([1-9]|1[0-2])|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Control(Left|Right)|Space|Tab|Enter|Backspace|Delete|Insert|Home|End|PageUp|PageDown|CapsLock|Minus|Equal|Bracket(Left|Right)|Semicolon|Quote|Backquote|Backslash|Slash|Comma|Period|Intl\w{1,12})$/.test(c) && !NO_KEY.has(c);
const CODE_N = { Space: 'Пробел', ShiftLeft: 'Shift', ShiftRight: 'Правый Shift', ControlLeft: 'Ctrl', ControlRight: 'Правый Ctrl', ArrowUp: 'Стрелка вверх', ArrowDown: 'Стрелка вниз', ArrowLeft: 'Стрелка влево', ArrowRight: 'Стрелка вправо', Mouse0: 'Левая кнопка мыши', Mouse1: 'Колесо мыши', Mouse2: 'Правая кнопка мыши', Mouse3: 'Мышь 4', Mouse4: 'Мышь 5', Minus: '-', Equal: '=', NumpadAdd: 'Num +', NumpadSubtract: 'Num -', NumpadMultiply: 'Num *', NumpadDivide: 'Num /', NumpadEnter: 'Num Enter', NumpadDecimal: 'Num .', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Backquote: '`', Backslash: '\\', Slash: '/', Comma: ',', Period: '.', CapsLock: 'Caps Lock', PageUp: 'Page Up', PageDown: 'Page Down' };
const codeName = c => CODE_N[c] || (c || '').replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');

const binds = id => SET.keys[id] || ACT[id].def;
let ACT_BY = {}; // клавиша -> действие
function mapKeys() { ACT_BY = {}; for (const a of ACTS) for (const c of binds(a.id)) if (!ACT_BY[c]) ACT_BY[c] = a.id; }
const held = id => binds(id).some(c => K.has(c) && ACT_BY[c] === id);
const keyHint = id => { const b = binds(id).filter(c => ACT_BY[c] === id); return b.length ? codeName(b[0]) : ''; };
const keyList = id => binds(id).filter(c => ACT_BY[c] === id).map(codeName).join(tr(' или ')) || tr('не назначено');

function applySet() { softCss(); MUTE = SET.mute || !SET.vol; if (master) master.gain.value = MUTE ? 0 : .26 * SET.vol / 100; busVol(); mapKeys(); }
function saveSet() { applySet(); if (G && H.kb) hudKeys(); store_('ks_set', JSON.stringify(SET)); }
function cleanSet(o) { // из файла берём только известное и допустимое
  const r = { keys: {} }; if (!o || typeof o !== 'object') return r;
  for (const k in SET_OK) if (k in o) r[k] = SET_OK[k](o[k]);
  if (typeof o.cloak === 'string' && /^(#[0-9a-f]{6})?$/.test(o.cloak)) r.cloak = o.cloak;
  const used = new Set(); if (o.keys && typeof o.keys === 'object') for (const a of ACTS) if (Array.isArray(o.keys[a.id])) r.keys[a.id] = [...new Set(o.keys[a.id].filter(codeOk))].filter(c => !used.has(c) && used.add(c)).slice(0, 2);
  return r;
}
function loadSet() {
  let o = null; try { o = JSON.parse(store_('ks_set') || 'null'); } catch (e) { }
  if (!o) o = { mute: !!store_('ks_mute') }; Object.assign(SET, SET_DEF, cleanSet(o)); applySet();
}
const exportSet = () => Object.assign({}, SET, { keys: Object.fromEntries(ACTS.map(a => [a.id, binds(a.id).slice()])) });
function importSet(o) { const q = cleanSet(o); Object.assign(SET, SET_DEF, q); saveSet(); }
const sameSet = o => { const q = cleanSet(o), m = exportSet(); return Object.keys(SET_OK).every(k => !(k in q) || q[k] === m[k]) && ACTS.every(a => !q.keys[a.id] || q.keys[a.id].join() === m.keys[a.id].join()); };

// назначить клавишу: у другого действия она снимается, двойных назначений не бывает
function bindKey(id, slot, c) {
  let from = null; for (const a of ACTS) { const b = binds(a.id); if (b.includes(c) && !(a.id === id && b[slot] === c)) { SET.keys[a.id] = b.filter(q => q !== c); if (a.id !== id) from = a; } }
  const b = binds(id).slice(); if (slot >= b.length) b.push(c); else b[slot] = c; SET.keys[id] = [...new Set(b)].slice(0, 2); saveSet(); return from;
}

// ---------- ожидание клавиши ----------
let CAP = null;
function capKey(id, slot, done) {
  const box = el('div', { class: 'veil cap' }, el('div', { class: 'win small', role: 'dialog', 'aria-label': tr('Назначение клавиши') }, el('div', 'in', el('div', 'body', el('h3', null, ACT[id].n), el('p', null, tr('Нажмите клавишу или кнопку мыши. Escape отменяет.')), el('p', 'hint cap-e'), btn(tr('Отмена'), () => end())))));
  const say = t => { box.querySelector('.cap-e').textContent = t; };
  const take_ = c => { if (c === 'Escape') return end(); if (!codeOk(c)) return say(tr('Эту клавишу занять нельзя: её использует система.')); if (/^Control/.test(c) && !DESK) return say(tr('Ctrl в браузере занят его командами. В приложении он доступен.')); const f = bindKey(id, slot, c); end(); if (f) toast(tr`${codeName(c)} снята с действия "${f.n}"`, 'info'); };
  const kd = e => { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) take_(e.code); }, md = e => { if (e.target.closest('button')) return; e.preventDefault(); e.stopImmediatePropagation(); take_('Mouse' + e.button); }, no = e => { e.preventDefault(); };
  function end() { removeEventListener('keydown', kd, true); box.removeEventListener('mousedown', md); box.removeEventListener('contextmenu', no); box.remove(); CAP = null; done(); }
  addEventListener('keydown', kd, true); box.addEventListener('mousedown', md); box.addEventListener('contextmenu', no); box.addEventListener('auxclick', no); CAP = { end }; document.body.append(box);
}

// ---------- окно настроек ----------
const langSeg = f => seg([['en', 'English'], ['ru', RUS_]], LANG, l => { chooseLang(l); f(); });
function settingsUI(tab = 'keys', back) {
  const b = el('div', 'wb w-set'); const draw = () => {
    const top = b.parentElement?.scrollTop || 0; b.textContent = ''; const range = (n, k, d) => { const v = el('b', null, SET[k] + '%'); return el('label', 'setrow', el('span', 'grow', n, d ? el('small', null, d) : null), el('input', { type: 'range', min: 0, max: 100, step: 5, value: SET[k], 'aria-label': n, oninput: e => { SET[k] = +e.target.value; if (k === 'vol' && SET.vol) SET.mute = false; v.textContent = SET[k] + '%'; saveSet(); } }), v); }; const two = (n, k, list, d) => el('div', 'setrow', el('span', 'grow', n, d ? el('small', null, d) : null), seg(list, SET[k], v => { SET[k] = v; saveSet(); draw(); }));
    b.append(seg([['keys', tr('Клавиши и мышь')], ['view', tr('Звук и экран')], ['disk', DESK ? tr('Папка миров') : tr('Сохранение')]], tab, k => { tab = k; draw(); }, 'tabs wrap'));
    if (tab === 'keys') {
      b.append(el('p', 'hint', tr('Нажмите на клавишу, чтобы заменить её. У каждого действия до двух клавиш. Escape всегда закрывает окно или открывает меню.'))); let g = '', list = null;
      for (const a of ACTS) { if (a.g !== g) { g = a.g; b.append(sec(g, list = el('div', 'list'))); } const bs = binds(a.id); list.append(el('div', 'li keyrow', el('span', 'grow' + (bs.length ? '' : ' red'), a.n), ...[0, 1].map(s => btn(bs[s] ? codeName(bs[s]) : s && !bs.length ? '' : tr('добавить'), () => capKey(a.id, s, draw), 'key' + (bs[s] ? '' : ' none'), `${a.n}: ${bs[s] ? codeName(bs[s]) : tr('назначить клавишу')}`)).filter((x, s) => s < 1 || bs.length), bs.length ? btn(tr('Очистить'), () => { SET.keys[a.id] = bs.slice(0, -1); saveSet(); draw(); }, 'mini') : null)); }
      b.append(sec(tr('Движение'), two(tr('Бег'), 'runTog', [[false, tr('Держать')], [true, tr('Нажать')]]), two(tr('Красться'), 'sneakHold', [[true, tr('Держать')], [false, tr('Нажать')]])), sec(tr('Рутина'), two(tr('Есть и пить самому, когда мало'), 'autoEat', [[false, tr('Нет')], [true, tr('Да')]]), two(tr('Сеять снова после сбора'), 'resow', [[true, tr('Да')], [false, tr('Нет')]])), el('div', 'row wrap', btn(tr('Вернуть клавиши по умолчанию'), () => { SET.keys = {}; saveSet(); draw(); toast(tr('Клавиши сброшены'), 'good'); })));
    }
    if (tab === 'view') b.append(sec(tr('Язык'), el('div', 'setrow', el('span', 'grow', tr('Язык игры'), el('small', null, tr('Вести и письма, которые уже пришли, останутся на прежнем языке.'))), langSeg(() => { settingsUI('view', back); if (!G) toTitle(1); }))), sec(tr('Звук'), two(tr('Звук'), 'mute', [[false, tr('Включён')], [true, tr('Выключен')]]), range(tr('Общая громкость'), 'vol'), range(tr('Музыка'), 'volM'), range(tr('Окружение'), 'volA', tr('Дождь, ветер, костёр, шаги, голоса безумия.')), range(tr('Звуки дел и боя'), 'volS'), range(tr('Звуки окон'), 'volU')), sec(tr('Экран'), range(tr('Тряска'), 'shake'), two(tr('Частицы'), 'few', [[false, tr('Все')], [true, tr('Меньше')]], tr('Дождь, снег, пыль и искры. Меньше: легче для слабого компьютера.')), two(tr('Шкалы и кнопки'), 'dimhud', [[true, tr('Тускнеют в покое')], [false, tr('Всегда яркие')]], tr('Когда шкалы полны и врагов рядом нет, экран отступает на второй план.')), range(tr('Искажения от слабого разума'), 'warp', tr('Меньше: легче для глаз. Тени и потери остаются.')), two(tr('Щадящий режим искажений'), 'gentle', [[false, tr('Нет')], [true, tr('Да')]], tr('Вместо тряски, волн и вспышек: тёмные края и стук сердца.')), two(tr('Контуры в темноте'), 'edge', [[0, tr('Нет')], [1, tr('Враги')], [2, tr('Враги и вещи')]], tr('Яркая обводка ночью, в пещерах и в Гнили. Враги рыжие, вещи голубые: эти цвета различают и при дальтонизме.'))), sec(tr('Для проверки игры'), two(tr('Меню разработчика'), 'dev', [[false, tr('Скрыто')], [true, tr('Показать в меню')]], tr('Команды и измерения. После первой команды мир не выдаёт достижения.'))), sec(tr('Рамка портрета'), el('div', 'row wrap', frames().map(([k, n, ok]) => btn(ok ? n : tr('Закрыто'), () => { if (!ok) return toast(tr('Рамка открывается достижением'), 'info'); SET.frame = k; saveSet(); frameHud(); draw(); }, SET.frame === k ? 'on' : ok ? '' : 'lock')))));
    if (tab === 'disk') diskUI(b, draw);
    if (back) b.append(el('div', 'row', btn(tr('Назад'), back)));
    if (b.parentElement) b.parentElement.scrollTop = top;
  }; showWin(tr('Настройки'), b, { wide: 1, tag: tr('Н-22'), onclose: () => { if (CAP) CAP.end(); } }); draw();
}
