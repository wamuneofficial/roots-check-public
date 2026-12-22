'use strict';
// ================= ПОТРЁПАННЫЙ ДНЕВНИК: книга прежнего хозяина и ваши записи =================
IC.diary = '.ccccccc../ccccccccd./cddddddcwd/cdyyyydcwd/cddddddcwd/ccccccccwd/ccccdcccwd/ccccccccwd/cwwwwwwwwd/.ddddddddd';
I('diary', 'Потрёпанный дневник', .3, 1, 'quest', 'diary', '#7a4a32', { open: 'diary', keep: 1, d: 'Чужой почерк, ваши поля. Не продаётся, не теряется и всегда возвращается в сумку.' });
ob('diapage', 'Тот, кто сидел спиной', { hp: 1, use: 'diapage', skill: 'survival', drop: [] });
const DIA_TABS = [['Начало', '#8a6f55'], ['Угрозы', '#a8323c'], ['Травы', '#5f8a4a'], ['Ремесло', '#4a6f9a'], ['Мои записи', '#c9a45a']]; XROOTS.push(DIA_TABS);
const dia = () => G.dia || (G.dia = { n: {}, m: {}, log: [], pg: 0 }), diaTx = a => a ? a[LANG === 'en' ? 1 : 0] : '', diaMad = () => G.p.san < 30;
// ---------- что новый хозяин понял сам: приписка появляется, когда это случилось ----------
const DIA_DONE = {
  first: () => dia().op, fire: () => G.col.length, water: () => G.seen.item.water, mind: () => dia().lo && G.p.san > 60, choice: () => G.p.cls, plan: () => G.col.some(c => c.rooms && c.rooms.length),
  knights: () => G.seen.mob.squire, raids: () => G.flags.root, theft: () => G.stats.stolen, sky: () => G.stats.bolts, house: () => G.col.some(c => c.up != null), winter: () => G.flags.wint === 2, inside: () => G.stats.kills >= 10,
  heal: () => G.seen.item.p_heal, calmh: () => G.seen.item.p_calm, anti: () => G.seen.item.p_anti, weed: () => G.seen.item.herbicide, food: () => Object.keys(G.seen.fish || {}).length >= 3, herbs: () => DIA_HERBS.every(h => G.seen.item[h]),
  desk: () => Object.keys(G.tech).length, trade: () => G.stats.earned > 0, folk: () => G.col.some(c => c.workers.length), power: () => G.col.some(c => c.kwS > 0), stars: () => Object.keys(G.stars).length, lands: () => BIOMES.every((b, i) => i > 6 || G.seen.bio[i]),
};
const DIA_HERBS = ['h_forest', 'h_plains', 'h_snow', 'h_swamp', 'h_mount', 'h_desert', 'h_blight'], diaDone = () => Object.keys(dia().n).length, DIA_ALL = DIA_PAGES.filter(p => p.n).length;
let _diaT = 0;
function diaTick(dt) {
  if ((_diaT -= dt) > 0) return; _diaT = 1; const fresh = !G.dia, D = dia(); if (!have('diary') && !G.p.dead) { G.p.inv.diary = 1; G.seen.item.diary = 1; } if (fresh) { D.s = diaSnap(); toast(binds('diary')[0] ? tr`В сумке лежит чужой дневник. Открыть: ${codeName(binds('diary')[0])}` : tr('В сумке лежит чужой дневник'), 'info'); } if (diaMad()) D.lo = 1;
  let q = 0; for (const id in DIA_DONE) if (!D.n[id] && DIA_DONE[id]()) { D.n[id] = day() + 1; q++; } if (q && D.op) { sfx('quill'); toast(tr('В дневнике новая приписка'), 'info'); }
  if (G.cur === 2 && !D.torn && !D.put) { const L = lvl(), i = freeSpot(L, L.entry[0] + 2.5, L.entry[1] - 1.5); if (i != null) { L.setO(i, O.diapage); D.put = 1; } }
}
// ---------- запись опыта: что изменилось с прошлого раза ----------
const DIA_F = {
  sets: v => tr`Дошёл до новых мест: ${v.map(i => sname(i)).join(', ')}.`, bio: v => tr`Увидел край: ${v.map(i => BIOMES[i].name.toLowerCase()).join(', ')}.`, tech: v => tr`Разобрался: ${v.map(k => TECHS[k] ? TECHS[k].name.toLowerCase() : k).join(', ')}.`,
  mob: v => tr`Встретил и одолел: ${v.map(k => MOBS[k] ? MOBS[k].name.toLowerCase() : k).join(', ')}.`, col: v => tr`Дом теперь: ${COLONY_LV[v].name.toLowerCase()}.`, wk: v => tr`Котов у огня прибавилось на ${v}.`, deaths: v => v > 1 ? tr`Чуть не остался там. Раз: ${v}.` : tr('Чуть не остался там. Очнулся у огня.'),
  won: () => tr('Глаз закрылся навсегда. Стало слышно ветер.'), raids: v => tr`Отбил налётов: ${v}. Стены целы не все.`, lives: v => tr`Выслушал чужих жизней: ${v}. Своя кажется короче.`, kills: v => tr`Боёв за плечами: ${v}.`, built: v => tr`Поставил блоков: ${v}. Лапы в занозах.`, earned: v => tr`Заработал ${coins(v)}.`, fish: v => tr`Новой рыбы: ${v}. Одна смотрела укоризненно.`,
};
const diaSnap = () => ({ t: G.t, sets: G.st.filter(s => s.visited).map(s => s.id), bio: Object.keys(G.seen.bio).map(Number), tech: Object.keys(G.tech), mob: Object.keys(G.seen.mob), col: Math.max(-1, ...G.col.map(c => c.lv)), wk: G.col.reduce((a, c) => a + c.workers.length, 0), fish: Object.keys(G.seen.fish || {}).length, won: G.flags.won ? 1 : 0, ...Object.fromEntries(['deaths', 'raids', 'lives', 'kills', 'built', 'earned', 'cas'].map(k => [k, G.stats[k] || 0])) });
function diaNews() {
  const a = dia().s || {}, b = diaSnap(), o = []; for (const k in DIA_F) { let v = b[k]; if (Array.isArray(v)) { v = v.filter(x => !(a[k] || []).includes(x)).slice(-4); if (v.length) o.push([k, v]); } else if (k === 'col') { if (v > (a.col ?? -1)) o.push([k, v]); } else { v = Math.round((v - (a[k] || 0)) * 10) / 10; if (v >= (k === 'earned' ? 20 : k === 'built' ? 10 : k === 'kills' ? 3 : k === 'cas' ? 8 : 1)) o.push([k, v]); } } return o.slice(0, 3);
}
function diaWhere() { // у огня, за столом или за машиной
  const p = G.p, L = lvl(); if (nearHeat(L, p.x, p.y)) return 'fire'; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const X = (p.x | 0) + a, Y = (p.y | 0) + b; if (!L.in(X, Y)) continue; const D = BLK[L.blk[L.i(X, Y)]]; if (D && (D.id === 'desk' || D.id === 'comp')) return D.id; } return null;
}
const DIA_W = { fire: 'у огня', desk: 'за столом', comp: 'за машиной' }; XROOTS.push(DIA_W);
function diaWrite() {
  const w = diaWhere(), f = diaNews(), D = dia(); if (!w || !f.length) return false; const s = G.cur ? -1 : nearestSet(G.p.x, G.p.y), c = G.cur ? null : colonyAt(G.p.x, G.p.y); D.log.push({ t: G.t, w, f, c: c ? c.name : 0, s: c ? -1 : s }); if (D.log.length > 90) D.log.splice(1, 1); D.s = diaSnap(); sfx('quill'); G.stats.diary = (G.stats.diary || 0) + 1; return true;
}
// ---------- рисунки чернилами: штрих по яркости пикселей ----------
function diaInk(src, k = 4, w = src.width, h = src.height) {
  const im = src.getContext('2d').getImageData(0, 0, w, h).data, [c, x] = mkCanvas(w * k, h * k), at = (X, Y) => X < 0 || Y < 0 || X >= w || Y >= h || im[(Y * w + X) * 4 + 3] < 60 ? -1 : (im[(Y * w + X) * 4] * 3 + im[(Y * w + X) * 4 + 1] * 6 + im[(Y * w + X) * 4 + 2]) / 10; x.fillStyle = '#3a2a20';
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) { const l = at(X, Y); if (l < 0) continue; const e = at(X - 1, Y) < 0 || at(X + 1, Y) < 0 || at(X, Y - 1) < 0 || at(X, Y + 1) < 0 || l < 46; if (e) { x.globalAlpha = .78 + hash2(X, Y, 5) * .2; x.fillRect(X * k, Y * k, k, k); continue; } const n = l < 85 ? 2 : l < 130 ? 3 : l < 180 ? 5 : 0; x.globalAlpha = .1; x.fillRect(X * k, Y * k, k, k); if (!n) continue; x.globalAlpha = .62; for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) if ((X * k + a + Y * k + b) % (n * 2) < 2) x.fillRect(X * k + a, Y * k + b, 1, 1); }
  return c;
}
const _diaP = new Map(), diaSrc = s => { const [k, id] = s.split(':'); return k === 'i' ? itemIcon(id) : k === 'b' ? SPR.b[id][0] : k === 'm' ? SPR.m[id][0] : SPR.o[id][0]; };
function diaTrim(c) { const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const [o, q] = mkCanvas(Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1)); q.drawImage(c, -x0, -y0); return o; }
function diaPic(s) {
  if (_diaP.has(s)) { const o = _diaP.get(s), c = mkCanvas(o.width, o.height)[0]; c.getContext('2d').drawImage(o, 0, 0); return c; } let o;
  if (s === '*plan') { const [c, x] = mkCanvas(9 * 16, 8 * 16), put = (id, a, b) => { const q = SPR.b[id][0]; x.drawImage(q, a * 16, b * 16 + 16 - q.height); }; for (let b = 1; b < 6; b++) for (let a = 1; a < 8; a++) if (a > 1 && a < 7 && b > 1 && b < 5) put('wfloor', a, b); for (let b = 1; b < 6; b++) for (let a = 1; a < 8; a++) if (a === 1 || a === 7 || b === 1 || b === 5) put(b === 5 && a === 4 ? 'wdoor' : b === 1 && a === 6 ? 'window' : 'wwall', a, b); put('bed', 2, 2); put('chest', 3, 2); put('bench', 6, 2); put('campfire', 4, 7); o = diaInk(c, 3); }
  else if (s === '*knight') o = diaInk(diaTrim(SPR.m.squire[0]), 9); else if (s === '*herbs') o = mkCanvas(1, 1)[0]; else o = diaInk(diaTrim(diaSrc(s)), 5); _diaP.set(s, o); return diaPic(s);
}
function diaHerb(h) { // набросок травы: у каждой своя повадка
  const [c, x] = mkCanvas(72, 84), r = new RNG(strSeed(h)), k = 3, f = (X, Y, w = 1, q = 1, a = .85) => { x.globalAlpha = a; x.fillRect(Math.round(X) * k, Math.round(Y) * k, w * k, q * k); }, line = (x0, y0, x1, y1, a) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let i = 0; i <= n; i++) f(lerp(x0, x1, i / n), lerp(y0, y1, i / n), 1, 1, a); }, ring = (X, Y, R, a) => { for (let q = 0; q < 26; q++) f(X + Math.cos(q / 26 * TAU) * R, Y + Math.sin(q / 26 * TAU) * R, 1, 1, a); }; x.fillStyle = '#3a2a20';
  if (h === 'h_forest') { line(12, 26, 12, 9); for (const [a, b, u, v] of [[12, 18, 5, 11], [12, 16, 19, 10], [12, 9, 12, 5]]) { line(a, b, u, v); for (let q = 0; q < 5; q++) { const t = q / 5 * TAU - 1.57; f(u + Math.cos(t) * 2.2, v + Math.sin(t) * 2.2, 1, 1, .7); } f(u, v); } line(12, 23, 8, 21, .6); line(12, 21, 16, 19, .6); }
  if (h === 'h_plains') { line(12, 26, 12, 3); for (let q = 0; q < 8; q++) for (const s of [-1, 1]) { const y = 5 + q * 2.4, l = 2 + q * .8; line(12, y + 1, 12 + s * l, y - 1.5, .7); f(12 + s * (l - 1), y - 2.6, 1, 1, .5); } }
  if (h === 'h_snow') { line(12, 26, 12, 12); for (let q = 0; q < 6; q++) { const t = q / 6 * TAU + .52; line(12, 9, 12 + Math.cos(t) * 6, 9 + Math.sin(t) * 6); f(12 + Math.cos(t + .4) * 4, 9 + Math.sin(t + .4) * 4, 1, 1, .6); f(12 + Math.cos(t - .4) * 4, 9 + Math.sin(t - .4) * 4, 1, 1, .6); } line(12, 22, 8, 19, .6); line(12, 23, 16, 20, .6); }
  if (h === 'h_swamp') { line(12, 26, 11, 13); ring(11, 9, 5, .8); ring(11, 9, 2.6, .5); f(10, 8, 2, 2, .95); line(17, 26, 19, 10, .7); line(6, 26, 4, 14, .7); line(3, 26, 21, 26, .35); line(5, 27, 18, 27, .25); }
  if (h === 'h_mount') { line(12, 26, 12, 4); for (let q = 0; q < 4; q++) for (const s of [-1, 1]) { const y = 22 - q * 5, l = 7 - q; line(12, y, 12 + s * l, y - 3, .85); line(12, y, 12 + s * l * .7, y + .6, .6); line(12 + s * l, y - 3, 12 + s * l * .7, y + .6, .6); } f(11, 2, 3, 2, .7); }
  if (h === 'h_desert') { line(12, 26, 12, 15); for (let q = -3; q <= 3; q++) line(12, 15, 12 + q * 2.6, 5 + Math.abs(q) * 1.7 - (q % 2 ? 2 : 0), q % 2 ? .55 : .85); line(7, 12, 17, 12, .35); line(12, 22, 7, 18, .7); line(12, 23, 17, 20, .7); }
  if (h === 'h_blight') { let X = 12, Y = 26; for (let q = 0; q < 24; q++) { const nx = 12 + Math.sin(q * .32) * 5; line(X, Y, nx, Y - 1); X = nx; Y -= 1; if (q % 3 === 1) { const s = q % 2 ? 1 : -1; line(X, Y, X + s * r.float(3, 5), Y - 2, .8); f(X + s * 5, Y - 3, 1, 1, .6); } } f(X - 1, Y - 1, 3, 3, .95); }
  return c;
}
// ---------- бумага: волокна, копоть, травяной сок, след кружки ----------
const _diaB = new Map();
function diaPaper(seed, right) {
  const k = seed + (right ? 'r' : 'l'); if (_diaB.has(k)) return _diaB.get(k); const W = 132, H = 150, r = new RNG(seed * 97 + 11), [c, x] = mkCanvas(W, H), im = x.createImageData(W, H), d = im.data, st = []; const n = r.int(1, 3); for (let q = 0; q < n; q++) st.push([r.float(8, W - 8), r.chance(.6) ? r.float(H * .72, H) : r.float(0, 14), r.float(6, 17), r.pick([[96, 118, 62], [58, 48, 42], [140, 96, 52], [58, 48, 42]]), r.chance(.3)]);
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const i = (y * W + X) * 4, sp = right ? X : W - 1 - X, ed = Math.min(right ? W - 1 - X : X, y, H - 1 - y); let v = 1 - hash2(X, y, seed) * .045 - hash2(X >> 3, y >> 1, seed + 1) * .035; if (sp < 12) v -= (12 - sp) * .017; if (ed < 7) v -= (7 - ed) * .018 * (.6 + hash2(X >> 2, y >> 2, seed + 2)); let R = 221 * v, g = 204 * v, b = 168 * v; for (const [sx, sy, sr, sc, ring] of st) { const q = Math.hypot(X - sx, y - sy) / sr + (hash2(X >> 1, y >> 1, seed + 3) - .5) * .3, a = ring ? (q > .82 && q < 1 ? .2 : 0) : q < 1 ? .12 + (q > .8 ? .1 : 0) : 0; if (a) { R += (sc[0] - R) * a; g += (sc[1] - g) * a; b += (sc[2] - b) * a; } } d[i] = R; d[i + 1] = g; d[i + 2] = b; d[i + 3] = ed < 2 && hash2(X >> 1, y >> 1, seed + 4) < .28 - ed * .12 ? 0 : 255; }
  x.putImageData(im, 0, 0); const u = `url(${c.toDataURL()})`; _diaB.set(k, u); return u;
}
const diaRich = s => s.split(/(\{[rgb]:[^}]*\})/).map(q => q[0] === '{' ? el('b', 'k' + q[1], q.slice(3, -1)) : q);
// ---------- страницы: чужие по закладкам, потом свои по дням ----------
function diaMine() {
  const D = dia(), o = D.log.map(l => ({ d: l.t, log: l })); for (const k in (G.trk || {}).seen || {}) { const t = TRACES[k]; if (t) o.push({ d: G.trk.seen[k][0] * 24 + 12, tr: t }); } for (const q of G.pics || []) o.push({ d: q.day * 24 + 13, pic: q }); return o.sort((a, b) => a.d - b.d);
}
const diaList = () => [...DIA_PAGES, { tab: 4, me: 1 }, ...diaMine().map(q => Object.assign({ tab: 4 }, q))];
function diaLeaf(p, k, right) {
  const D = dia(), mad = diaMad(), b = el('div', { class: `pg ${right ? 'pr' : 'pl'}${mad ? ' mad' : ''}`, style: `background-image:${diaPaper(k + 1, right)}` }), add = (...e) => b.append(...e.filter(Boolean)); if (!p) { add(el('p', 'dhint', tr('Дальше пусто. Эти листы ждут вас.'))); add(el('i', 'pn', k + 1)); return b; }
  if (p.id) {
    const T = p.id === 'torn' && D.torn ? DIA_TORN : p, big = p.s[0] === '*'; add(el('h3', null, diaTx(T.t))); if (p.s === '*herbs') add(el('div', 'dherbs', DIA_HERBS.map(h => el('div', null, diaHerb(h), el('span', null, iname(h)))))); else add(Object.assign(diaPic(p.s), { className: big ? 'dbig' : 'dpic' })); add(el('p', 'dtx', diaRich(diaTx(T.x))));
    if (T.n && (T === DIA_TORN || D.n[p.id])) add(el('p', 'dme', diaTx(T.n), el('small', null, tr`день ${T === DIA_TORN ? D.torn : D.n[p.id]}`))); if (mad && T.m) { D.m[p.id] = 1; add(el('p', 'dmad', diaTx(T.m))); }
  } else if (p.me) {
    const w = diaWhere(), f = diaNews(); add(el('h3', null, tr('Мои записи')), el('p', 'dtx', tr`Приписок на полях ${diaDone()} из ${DIA_ALL}.`, ' ', Object.keys(D.m).length ? tr`Проступило чужих строк: ${Object.keys(D.m).length} из ${DIA_PAGES.length}.` : ''), el('div', 'dwr', btn(tr('Записать опыт'), () => { if (diaWrite()) { UI.args.pg = 1e9; UI.args.dir = 1; refreshUI(); } }, w && f.length ? 'dbtn' : 'dbtn off'), el('p', 'dhint', !w ? tr('Пишут у огня, за исследовательским столом или за компьютером.') : !f.length ? tr('Пока нечего записать: проживите что-нибудь новое.') : tr`Есть о чём написать: ${DIA_W[w]}.`))); const h = b.querySelector('.dbtn'); if (!(w && f.length)) h.disabled = true;
  } else if (p.log) { const l = p.log; add(el('h3', null, tr`День ${Math.floor(l.t / 24) + 1}`), el('p', 'dwhere', [DIA_W[l.w], l.c || (l.s >= 0 ? sname(l.s) : '')].filter(Boolean).join(', ')), ...l.f.map(([q, v]) => DIA_F[q] ? el('p', 'dme2', DIA_F[q](v)) : null)); }
  else if (p.tr) add(el('h3', null, p.tr[1]), Object.assign(diaPic('o:tr_' + p.tr[0]), { className: 'dpic' }), el('p', 'dme2', p.tr[2]), el('p', 'dwhere', tr`день ${Math.floor(p.d / 24) + 1}`)); else if (p.pic) add(el('h3', null, p.pic.n), el('img', { src: p.pic.img, class: 'dimg', alt: p.pic.n }), el('p', 'dwhere', tr`день ${p.pic.day + 1}`));
  add(el('i', 'pn', k + 1)); return b;
}
function diaFlip(d) { if (UI.name !== 'diary') return; const a = UI.args, n = a.pg + d * a.step; if (n < 0 || n >= a.len) return; a.pg = n; a.dir = d; sfx('paper'); refreshUI(); }
WINS.diary = {
  t: 'Дневник', o: { tag: 'Д-01', cls: 'dwin' }, r(body, a) {
    const D = dia(); D.op = D.op || day() + 1; if (!D.n.first) D.n.first = D.op; const l = diaList(), st = innerWidth < 760 ? 1 : 2; a.step = st; a.len = l.length + (l.length % 2); if (a.pg == null) { a.pg = D.pg || 0; sfx('paper'); } a.pg = Math.min(a.pg, a.len - 1); a.pg -= a.pg % st; D.pg = a.pg; const cur = (l[a.pg] || { tab: 4 }).tab;
    const tabs = el('div', 'dtabs', DIA_TABS.map(([n, c], k) => el('button', { type: 'button', class: k === cur ? 'on' : '', style: `--c:${c}`, onclick: () => { const q = l.findIndex(p => p.tab === k); if (k === cur && a.pg === q - q % st) return; a.dir = q > a.pg ? 1 : -1; a.pg = q; sfx('paper'); refreshUI(); } }, n)), el('button', { type: 'button', style: '--c:#8d8d98', onclick: () => openUI('journal', { tab: 'beasts' }) }, tr('Летопись')));
    const bk = el('div', 'dbook' + (a.dir ? a.dir > 0 ? ' fwd' : ' bwd' : '') + (st === 1 ? ' one' : '')); a.dir = 0; if (st === 1) bk.append(diaLeaf(l[a.pg], a.pg, a.pg % 2)); else bk.append(diaLeaf(l[a.pg], a.pg, 0), diaLeaf(l[a.pg + 1], a.pg + 1, 1));
    const nav = (d, n) => el('button', { type: 'button', class: 'dnav ' + (d > 0 ? 'nx' : 'pv'), 'aria-label': n, disabled: d > 0 ? a.pg + st >= a.len : a.pg <= 0, onclick: () => diaFlip(d) }, el('i')); bk.append(nav(-1, tr('Предыдущая страница')), nav(1, tr('Следующая страница'))); body.append(tabs, bk);
  }
};
const diaOpen = () => { if (!have('diary')) diaTick(9); openUI('diary'); };
addEventListener('keydown', e => { if (UI.name !== 'diary' || e.metaKey || e.altKey || e.ctrlKey) return; const d = e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'PageDown' ? 1 : e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'PageUp' ? -1 : 0; if (d) { e.preventDefault(); e.stopImmediatePropagation(); diaFlip(d); } }, true);
// ---------- вырванный лист: у входа в Пустоту ----------
function diaTorn(i) { const D = dia(), L = lvl(); L.setO(i, 0); D.torn = day() + 1; addRP(12, 1); gainXp(40); sfx('paper'); const k = DIA_PAGES.findIndex(p => p.id === 'torn'); D.pg = k; toast(tr('Лист встал на место. Опоры поддаются легче.'), 'goal'); openUI('diary', { pg: k }); }
function diaSpr() { const [c, x] = mkCanvas(16, 20), f = (a, X, Y, w = 1, h = 1) => { x.fillStyle = a; x.fillRect(X, Y, w, h); }, K = '#15151c'; f(K, 4, 5, 8, 13); f(K, 3, 10, 10, 8); f('#4a4452', 5, 6, 6, 11); f('#4a4452', 4, 11, 8, 6); f('#5d5668', 5, 6, 2, 9); f(K, 5, 3, 2, 3); f(K, 9, 3, 2, 3); f('#5d5668', 5, 4, 1, 2); f('#5d5668', 10, 4, 1, 2); f('#37323f', 7, 9, 3, 7); f('#eceae0', 12, 15, 4, 4); f('#8d8d98', 13, 16, 2, 1); f('#a8323c', 13, 17, 2, 1); return c; }
SFX.paper = () => { noise(.09, 1500, .2, .7); noise(.16, 3600, .22, .6, 'bandpass', .05); noise(.07, 5200, .12, .8, 'bandpass', .17); }; SFX.quill = () => { for (let k = 0; k < 6; k++) noise(rfloat(.03, .07), rfloat(3800, 5400), .1, 3, 'bandpass', k * .085 + rnd() * .02); };
