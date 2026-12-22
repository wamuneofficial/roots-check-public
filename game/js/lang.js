'use strict';
// ================= ЯЗЫК =================
// Исходные тексты в коде русские, они же ключи словаря EN (en.js). По умолчанию игра на английском.
// tr('текст') для строк, tr`текст ${x}` для строк с вставками: ключ 'текст {0}'. Таблицы данных переводит langTables().
let LANG = 'en'; const RUS_ = String.fromCharCode(1056, 1091, 1089, 1089, 1082, 1080, 1081); // название языка пишется одинаково в обоих вариантах
const _tk = new WeakMap(), _tp = new Map();
function tr(s, ...a) {
  if (typeof s === 'string') return LANG === 'ru' ? s : EN[s] ?? s;
  let k = _tk.get(s); if (k == null) { k = s.map((q, i) => (i ? `{${i - 1}}` : '') + q).join(''); _tk.set(s, k); }
  const t = LANG === 'ru' ? k : EN[k] ?? k; let p = _tp.get(t); if (!p) { p = t.split(/\{(\d+)\}/); _tp.set(t, p); }
  let r = p[0]; for (let i = 1; i < p.length; i += 2) r += a[+p[i]] + p[i + 1]; return r;
}
const _RU = /[а-яё]/i, _slots = []; let _seen = null;
const XROOTS = []; // таблицы с текстом из новых файлов: XROOTS.push(ТАБЛИЦА) сразу после её объявления
const LROOTS = () => [...XROOTS, ITEMS, CATS, BIOMES, OBJ, BLK, BCATS, STATIONS, ERAS, TECHS, SKILLS, ATTRS, PERKS, BUFFS, DIFFS, SEASONS, WEATHERS, MOBS, TEMPERS, APPROACH, RELS, TRAITS, JOBN, CULT, STARS, COLONY_LV, WTYPES, MODK, PRESETS, FISH, BAITS, NAMES, TOWN_A, TOWN_B, ROLE, SAY, TALK_LINES, BIOTALK, LORE, FRAME_NOTE, CAT_COATS, CAT_EARS, CAT_EYES, CAT_ACC, HOODS, PATTERNS, FACES, LAND_A, LAND_B, TIER, TOWN_A2, TOWN_B2, EVENTS, GOALS, WINS, SIGNS, WNAME, MOVES, RANKS, POPW, REQN, BLD, ACTS, CODE_N, ACHS, FRAMES, DEVC];
function langTables() { // первая проходка запоминает, где в таблицах лежат тексты, дальше они просто меняются
  if (!_seen) { _seen = new Set(); const w = o => { if (!o || typeof o !== 'object' || _seen.has(o) || o.nodeType) return; _seen.add(o); if (o instanceof Map || o instanceof Set) return [...o.values()].forEach(w); for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'string') { if (_RU.test(v)) _slots.push([o, k, v]); } else w(v); } }; LROOTS().forEach(w); }
  for (const [o, k, v] of _slots) o[k] = tr(v);
}
// имена котов лежат в сохранении: при смене языка переводятся по списку имён
const _back = {}; function backOf(k, lists) { if (_back[k]) return _back[k]; const m = _back[k] = new Map(), S = new Set(lists()); for (const [o, , r] of _slots) if (S.has(o)) { m.set(r, r); m.set(EN[r], r); } return m; }
const trName = n => { const r = backOf('n', () => [NAMES]).get(n); return r ? tr(r) : n; };
const _town = ['t', () => [...Object.values(TOWN_A), ...Object.values(TOWN_A2), TOWN_B, TOWN_B2]], _land = ['l', () => [...Object.values(LAND_A), LAND_B]];
const trPair = (n, q) => { const m = backOf(...q), k = n.lastIndexOf(' '), a = m.get(n.slice(0, k)), b = m.get(n.slice(k + 1)); return a && b ? tr(a) + ' ' + tr(b) : n; };
function setLang(l) {
  LANG = l === 'ru' ? 'ru' : 'en'; langTables(); document.documentElement.lang = LANG; document.title = tr('Корни пустоты');
  if (typeof cv !== 'undefined' && cv) cv.setAttribute('aria-label', tr('Игровое поле'));
}
