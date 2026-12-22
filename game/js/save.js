'use strict';
// ================= СОХРАНЕНИЯ: зерно мира + всё, что изменилось =================
const store_ = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return v === undefined ? null : false; } };
const SKIP = new Set(['D', 'lv', 'ents', 'projs', 'fx', 'use', 'ui', 'talk', 'haz', 'boss', 'raidLive', 'building', 'over', 'shake', 'hitFlash', 'fade', 'aim', 'slot']);
const CSKIP = new Set(['in', 'fields', 'beds', 'sites', 'sta', 'by', 'site', 'wk_', 'rooms', 'roomOf', 'bld', 'hearts', 'upSites', 'roomUp', 'lid']);
const rep = (k, v) => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1000) / 1000 : v;
function serialize() {
  const o = { v: SAVE_V, n: saveNames(), at: Date.now(), g: {} }; for (const k in G) if (!SKIP.has(k)) o.g[k] = G[k];
  if (big2()) { // большой мир: рынки и дороги восстановимы из зерна, пишем только отличия
    o.g.trav = G.trav.map(t => t.rt && t.p ? Object.assign({}, t, { p: 1 }) : t);
    o.g.st = G.st.map(st => { const q = Object.assign({}, st), b = mkSettle(G.lv[0].sets[st.id]), x = Object.keys(st.tgt).filter(g => !(g in b.tgt)); delete q.tgt; delete q.cons; delete q.prod; if (x.length) q.x = x; q.stock = {}; for (const g in st.stock) q.stock[g] = Math.round(st.stock[g] * 10) / 10; q.prosp = r1(st.prosp); q.purse = r1(st.purse); return q; });
  } o.g.col = G.col.map(c => { const q = {}; for (const k in c) if (!CSKIP.has(k)) q[k] = c[k]; return q; }); const fl = m => { const a = []; for (const [k, v] of m) a.push(k, v); return a; };
  o.l = G.lv.map(L => ({ o: fl(L.mod.o), b: fl(L.mod.b), f: fl(L.mod.f), w: fl(L.mod.w), g: L.mod.g.size ? fl(L.mod.g) : undefined, d: [...L.data], r: [...L.reg].map(([i, r]) => [i, r.o, r.d]), e: packBits(L.exp) })); o.loot = G.ents.filter(e => e.t === 'loot').map(e => [e.id, e.n, e.x, e.y]).concat(G.projs.filter(q => q.own === 'p' && q.z != null).map(q => [q.k, 1, q.x, q.y])); o.q = craftQ.map(q => [q.r.id, q.n, q.t]); return JSON.stringify(o, rep);
}
function relang() { // имена в открытом мире на выбранном языке. Вести и письма остаются на языке, на котором написаны
  if (!G) return; for (const n of Object.values(G.npc)) n.name = n.id === 9001 ? tr('Сэр Ус') : n.id === CAS_ID ? tr('Червонец') : trName(n.name); G.D = makeD(G.o); const L = G.lv[0]; for (const s of L.sets) s.name = trPair(s.name, _town); for (const l of L.lands || []) l.n = trPair(l.n, _land);
}
function chooseLang(l) { store_('ks_lang', l); setLang(l); if (DESK && DESK.lang) DESK.lang(LANG).catch(() => { }); if (G) { relang(); buildHud(); } }
function deserialize(s) {
  const d = typeof s === 'string' ? JSON.parse(s) : s, o = d.g && d.g.o; if (!o || !d.l) throw new Error(tr('Это не сохранение')); saveUp(d); _route.clear(); setClock(o); const L0 = genWorld(o), cave = genCave(o, L0.caves.length), vd = genVoid(o), g = d.g; g.D = makeD(o); g.lv = [L0, cave, vd, genUp()]; g.ents = []; g.projs = []; g.fx = []; g.haz = []; const un = (a, f) => { for (let k = 0; k < a.length; k += 2) f(a[k], a[k + 1]); };
  g.lv.forEach((L, k) => { const q = d.l[k]; if (!q) return; un(q.o, (i, v) => { L.o[i] = v; L.mod.o.set(i, v); }); un(q.b, (i, v) => { L.blk[i] = v; L.mod.b.set(i, v); if (v && BLK[v].light) L.lights.add(i); else L.lights.delete(i); }); un(q.f, (i, v) => { L.flr[i] = v; L.mod.f.set(i, v); }); un(q.w, (i, v) => { L.own[i] = v; L.mod.w.set(i, v); }); un(q.g || [], (i, v) => { L.g[i] = v; L.mod.g.set(i, v); }); L.data = new Map(q.d); L.reg = new Map(q.r.map(([i, o, dd]) => [i, { o, d: dd }])); L.exp = unpackBits(q.e, L.ew * L.eh); L.expV = 1; });
  G = g; craftQ.length = 0;
  if (big2()) { G.st = G.st.map(q => { const b = mkSettle(L0.sets[q.id]); for (const x of q.x || []) { b.tgt[x] = 2; b.cons[x] = b.prod[x] = 0; } delete q.x; return Object.assign(b, q); }); for (const t of G.trav) if (t.p === 1) t.p = routeBetween(...t.rt).p; } for (const [r, n, t] of d.q || []) if (RECIPES[r]) craftQ.push({ r: RECIPES[r], n, t }); for (const [id, n, x, y] of d.loot || []) G.ents.push({ t: 'loot', id, n, x, y, vx: 0, vy: 0, age: 1 }); for (const c of G.col) scanColony(c); if (G.p.dead) respawn(); if (G.cur === 2 && !G.flags.won) spawnBoss(); relang(); return G;
}

// ================= ФАЙЛ МИРА: мир, настройки и достижения одним куском =================
const known = t => Object.assign(new Error(t), { known: 1 });
const MAGIC = 'KORNI2:', newWid = () => [...crypto.getRandomValues(new Uint8Array(5))].map(b => b.toString(16).padStart(2, '0')).join('');
const worldMeta = () => ({ fn: G.fn, h: G.p.name, id: G.wid || (G.wid = newWid()), n: G.label || G.p.name, d: day() + 1, diff: G.D.name, dead: G.flags.dead ? 1 : undefined, lv: G.p.lv, t: Date.now(), c: G.p.cat, col: G.col[0] ? `${G.col[0].name}, ${COLONY_LV[G.col[0].lv].name.toLowerCase()}` : tr('без дома') });
function envelope(why) { const m = worldMeta(), data = serialize(); if (why) m.why = why; return { fmt: 'korni-world', v: 2, m, set: exportSet(), ach: Object.assign({}, PROF), sum: strSeed(data), data }; }
async function zip(s) { if (!window.CompressionStream) return 'P' + btoa(unescape(encodeURIComponent(s))); const b = new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return 'Z' + btoa(o); }
async function unzip(s) { s = s.replace(/\s/g, ''); const k = s[0], b = atob(s.slice(1)); if (k === 'P') return decodeURIComponent(escape(b)); const a = Uint8Array.from(b, c => c.charCodeAt(0)); return await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate'))).text(); }
const pack = async e => MAGIC + await zip(JSON.stringify(e));
async function unpack(t) { // понимает и новый файл, и старый код без настроек
  t = String(t).trim(); if (!t.startsWith(MAGIC)) return { v: 1, data: await unzip(t) }; const e = JSON.parse(await unzip(t.slice(MAGIC.length)));
  if (e.fmt !== 'korni-world' || typeof e.data !== 'string') throw known(tr('Это не файл мира')); if (e.v > 2) throw known(tr('Мир сохранён в более новой версии игры')); if (strSeed(e.data) !== e.sum) throw known(tr('Файл повреждён')); return e;
}

// ================= ГДЕ ЛЕЖАТ МИРЫ =================
// Браузер: восемь мест в памяти браузера. Приложение: по файлу на мир в выбранной папке.
const SLOT_N = 8; let DL = [], DINFO = null, _sv = Promise.resolve(), _where = 'main';
const meta = k => { try { return JSON.parse(store_('ks_meta' + k) || 'null'); } catch (e) { return null; } };
const slots = () => Array.from({ length: SLOT_N }, (_, i) => i + 1);
const freeSlot = () => slots().find(k => !store_('ks_meta' + k)) || 0;
const worldList = () => DESK ? DL.filter(w => w.m) : slots().map(k => ({ k, m: meta(k) })).filter(w => w.m).sort((a, b) => b.m.t - a.m.t);
function roomFor() { if (DESK || freeSlot()) return true; toast(tr`Все ${SLOT_N} мест заняты. Удалите мир или сделайте его экспорт.`, 'bad'); slotsUI(); return false; }
function newSlot() { G.wid = newWid(); G.slot = DESK ? 0 : freeSlot(); }
async function refreshWorlds() { const was = JSON.stringify(DL.map(w => [w.f, w.t])); try { await _sv; DINFO = await DESK.info(); DL = (await DESK.list()).sort((a, b) => b.t - a.t); } catch (e) { console.error(e); toast(tr('Папка миров не читается: ') + tr(e.message), 'bad'); } return was !== JSON.stringify(DL.map(w => [w.f, w.t])); }
const fileOf = m => (String(m.fn || m.n || tr('Мир')).normalize('NFC').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 40) || tr('Мир')) + '-' + m.id + '.korni';

function saveGame(loud) {
  if (!G || G.demo || (G.p.dead && !loud)) return Promise.resolve(false); if (DESK) return deskSave(loud);
  const s = G.slot || (G.slot = freeSlot()); let ok = false; if (s) try { const m = worldMeta(); ok = storeBig('ks_save' + s, serialize()) && store_('ks_meta' + s, JSON.stringify(m)); } catch (e) { ok = false; }
  if (loud || !ok) toast(ok ? tr('Сохранено') : tr('Браузер не дал сохранить. Сделайте экспорт мира из меню.'), ok ? 'good' : 'bad'); return Promise.resolve(ok);
}
function deskSave(loud, why) { // снимок мира берём сразу, запись идёт по очереди
  const e = envelope(why), f = fileOf(e.m); DL = [{ f, where: _where, t: e.m.t, m: e.m }, ...DL.filter(w => w.f !== f)]; return _sv = _sv.then(async () => {
    try {
      const r = await DESK.write(f, await pack(e), why ? 1 : 0); if (r.where !== _where) { _where = r.where; for (const w of DL) if (w.f === f) w.where = r.where; toast(r.where === 'main' ? tr('Диск снова на месте, миры перенесены в вашу папку') : tr('Папка миров недоступна. Мир сохранён в запасное место на этом компьютере.'), r.where === 'main' ? 'good' : 'bad'); } else if (loud) toast(r.where === 'main' ? tr('Сохранено') : tr('Сохранено в запасное место: папка миров недоступна'), r.where === 'main' ? 'good' : 'bad'); return true;
    } catch (x) { console.error(x); toast(tr('Не удалось сохранить: ') + tr(x.message), 'bad'); return false; }
  });
}
async function loadWorld(w) {
  if (!DESK) { const s = store_('ks_save' + w.k); if (!s) return toast(tr('Сохранение не найдено'), 'bad'); return startLoaded(() => { deserialize(s); G.slot = w.k; if (saveWas < SAVE_V) copyPut(w.k, Object.assign({}, w.m, { why: 'old' }), s, w.m.t); }); }
  try { await _sv; if (!DL.some(q => q.f === w.f && q.where === w.where)) w = DL.find(q => q.f === w.f) || w; const e = await unpack(await DESK.read(w.f, w.where)); startLoaded(() => { deserialize(e.data); G.wid = w.m.id; }); } catch (x) { console.error(x); toast(tr('Мир не открылся: ') + tr(x.message) + tr('. Попробуйте резервную копию.'), 'bad'); }
}
function dropWorld(w) {
  confirmBox(tr('Удалить мир'), tr`${w.m.n}, день ${w.m.d}. ${DESK ? tr('Файл отправится в корзину компьютера.') : tr('Вернуть его будет нельзя, если нет экспорта.')}`, tr('Удалить'), async () => { if (DESK) { try { await DESK.trash(w.f, w.where); } catch (e) { toast(tr('Не удалось удалить: ') + tr(e.message), 'bad'); } await refreshWorlds(); } else { store_('ks_save' + w.k, null); store_('ks_meta' + w.k, null); copyDrop(w.k); } toTitle(1); if (worldList().length) slotsUI(); }, 1);
}
function slotsUI() {
  const ws = worldList(); showWin(tr('Миры'), el('div', null, el('div', 'list', ws.length ? ws.map(w => el('div', 'li fr', catPic(w.m.c, 'calm', 56), el('div', 'grow', el('b', null, w.m.n), el('small', null, (w.m.h && w.m.h !== w.m.n ? w.m.h + '. ' : '') + tr`${w.m.dead ? tr('Мир закрыт. ') : ''}День ${w.m.d}, ${tr(w.m.diff)}, уровень ${w.m.lv}. ${w.m.col}${w.where === 'reserve' ? tr('. Лежит в запасном месте') : ''}`)), btn(w.m.dead ? tr('Летопись') : tr('Играть'), () => loadWorld(w), w.m.dead ? '' : 'go'), btn(tr('Копии'), () => backupsUI(w)), btn(tr('Удалить'), () => dropWorld(w), 'bad'))) : el('p', 'hint', tr('Миров пока нет.'))), DL.some(w => !w.m) ? el('p', 'hint', tr`Не читаются файлы: ${DL.filter(w => !w.m).map(w => w.f).join(', ')}`) : null), { small: 1 });
}
async function backupsUI(w) {
  let l = []; try { l = await copyList(w); } catch (e) { } showWin(tr('Резервные копии'), el('div', null, el('p', 'hint', tr('Копия откроется отдельным миром, нынешний не пострадает.') + ' ' + tr`Копии снимаются сами: каждые десять минут игры и перед налётом. Хранится последних: ${DESK ? 5 : COPY_N}.`), el('div', 'list', l.length ? l.map(b => el('div', 'li', el('div', 'grow', el('b', null, tr`День ${b.m ? b.m.d : '?'}`), el('small', null, new Date(b.t).toLocaleString(LANG === 'ru' ? 'ru-RU' : 'en-US') + (copyWhy(b.m) ? ', ' + copyWhy(b.m) : ''))), btn(tr('Открыть'), async () => { if (!roomFor()) return; try { const e = await copyRead(w, b.b); startLoaded(() => { deserialize(e); newSlot(); G.label = tr`${G.label || G.p.name} копия`.slice(0, 30); G.fn = undefined; }); } catch (x) { toast(tr('Копия не открылась: ') + tr(x.message), 'bad'); } }, 'go'))) : el('p', 'hint', tr('Копий пока нет: первая появится после десяти минут игры.'))), el('div', 'row', btn(tr('Назад'), slotsUI))), { small: 1 });
}

// ---------- экспорт и импорт ----------
const canDownload = () => !DESK && !window.claude;
async function exportUI() {
  if (!G) return; const e = envelope(), name = fileOf(e.m), code = await pack(e), ta = el('textarea', { readonly: true, rows: 5, 'aria-label': tr('Код мира') }); ta.value = code; const copy = () => { const old = () => { ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) { } toast(ok ? tr('Скопировано') : tr('Выделите текст и скопируйте вручную'), ok ? 'good' : 'info'); }; try { navigator.clipboard.writeText(code).then(() => toast(tr('Скопировано'), 'good'), old); } catch (x) { old(); } };
  showWin(tr('Экспорт мира'), el('div', null, el('p', null, tr('Внутри мир, ваши клавиши, настройки и достижения. На другом компьютере всё откроется так же.')), DESK ? btn(tr('Сохранить в файл'), async () => { try { const r = await DESK.saveAs(name, code); if (r.ok) toast(tr('Файл сохранён'), 'good'); } catch (x) { toast(tr('Файл не записан: ') + tr(x.message), 'bad'); } }, 'go wide') : canDownload() ? btn(tr('Скачать файл'), () => { const u = URL.createObjectURL(new Blob([code], { type: 'application/octet-stream' })), a = el('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }, 'go wide') : null, el('p', 'hint', tr`Или код, ${fmt(Math.round(code.length / 1000))} тыс. знаков:`), ta, el('div', 'row', btn(tr('Скопировать код'), copy, canDownload() || DESK ? '' : 'go'), btn(tr('Закрыть'), closeWin))), { small: 1 });
}
function importUI() {
  const ta = el('textarea', { rows: 5, placeholder: tr('Вставьте код'), 'aria-label': tr('Код мира') }), fi = el('input', { type: 'file', accept: '.korni,.txt', class: 'hidef', 'aria-label': tr('Файл мира'), onchange: async () => { const f = fi.files[0]; if (f) importWorld(await f.text()); } });
  showWin(tr('Импорт мира'), el('div', null, el('p', null, tr('Мир добавится к вашим, старые не изменятся.')), fi, btn(tr('Выбрать файл'), async () => { if (!DESK) return fi.click(); try { const r = await DESK.open(); if (r.text) importWorld(r.text); } catch (x) { toast(tr('Файл не открылся: ') + tr(x.message), 'bad'); } }, 'go wide'), el('p', 'hint', tr('Или код:')), ta, el('div', 'row', btn(tr('Загрузить код'), () => ta.value.trim() ? importWorld(ta.value) : toast(tr('Сначала вставьте код'), 'info')), btn(tr('Отмена'), closeWin))), { small: 1 });
}
async function importWorld(text) {
  if (!roomFor()) return; let e; try { e = await unpack(text); JSON.parse(e.data); } catch (x) { return toast(x.known ? x.message : tr('Файл или код повреждён'), 'bad'); }
  startLoaded(() => { deserialize(e.data); const id = e.m && e.m.id; if (DESK) { G.slot = 0; G.wid = /^[0-9a-f]{10}$/.test(id) && !DL.some(w => w.m && w.m.id === id) ? id : newWid(); } else { G.slot = freeSlot(); G.wid = newWid(); } }, () => { saveGame(); askSettings(e); });
}
function askSettings(e) {
  const na = Object.keys(cleanAch(e.ach)).filter(k => !PROF[k]).length, ds = e.set && !sameSet(e.set); if (!ds && !na) return toast(tr('Мир загружен'), 'good'); const q = cleanSet(e.set), l = ACTS.filter(a => q.keys[a.id] && q.keys[a.id].join() !== binds(a.id).join()).map(a => `${a.n}: ${q.keys[a.id].map(codeName).join(tr(' или ')) || tr('не назначено')}`);
  showWin(tr('Настройки из файла мира'), el('div', null, el('p', null, tr('В файле есть свои настройки. Взять их вместо нынешних?')), l.length ? el('ul', null, l.slice(0, 8).map(t => el('li', null, t)), l.length > 8 ? el('li', null, tr`и ещё ${l.length - 8}`) : null) : null, na ? el('p', 'hint', tr`Новых достижений: ${na}. Они добавятся к вашим.`) : null, el('div', 'row wrap', btn(tr('Взять из файла'), () => { if (e.set) importSet(e.set); mergeAch(e.ach); frameHud(); closeWin(); toast(tr('Настройки из файла применены'), 'good'); }, 'go'), btn(tr('Оставить мои'), closeWin))), { small: 1 });
}
async function diskUI(b, draw) {
  if (G && !G.demo) b.append(sec(tr('Название мира'), el('div', 'row wrap', el('input', { type: 'text', value: G.label || G.p.name, maxlength: 30, 'aria-label': tr('Название мира'), oninput: e => renameWorld(e.target.value) }))));
  const auto = el('div', 'setrow', el('span', 'grow', tr('Автосохранение')), seg([[30, tr('30 с')], [90, tr('1,5 мин')], [180, tr('3 мин')], [300, tr('5 мин')]], SET.autosave, v => { SET.autosave = v; saveSet(); draw(); }));
  const io = el('div', 'row wrap', G && !G.demo ? btn(tr('Экспорт мира'), exportUI, 'go') : null, !G ? btn(tr('Импорт мира'), importUI) : null);
  if (!DESK) return b.append(sec(tr('Миры в браузере'), el('p', null, tr`Занято ${worldList().length} из ${SLOT_N} мест. Если очистить данные браузера, миры пропадут: делайте экспорт.`), el('p', 'hint', tr('Папку или диск для миров можно выбрать в приложении для Mac и Windows.')), auto, io));
  const box = sec(tr('Папка миров'), el('p', 'hint', tr('Проверяю'))); b.append(box); await refreshWorlds(); const i = DINFO; if (!box.isConnected || !i) return; box.textContent = '';
  box.append(el('h3', null, tr('Папка миров')), el('p', 'mono path', i.dir), el('p', i.ok ? 'ok' : 'red', i.ok ? tr`Доступна. Миров: ${DL.filter(w => w.m && w.where === 'main').length}` : tr`Недоступна: ${i.why}. Новые сохранения идут в запасное место, при возвращении диска перенесутся сами.`), el('div', 'row wrap', btn(tr('Выбрать папку или диск'), pickDir, 'go'), btn(tr('Показать в системе'), () => DESK.reveal()), i.isDef ? null : btn(tr('Вернуть обычную папку'), async () => { try { await moved(await DESK.useDefault()); } catch (x) { toast(tr(x.message), 'bad'); } })), auto, io, el('p', 'hint', tr('Для каждого мира хранится до пяти резервных копий, рядом с мирами.')));
  async function pickDir() { try { const r = await DESK.pick(); if (!r.cancel) await moved(r); } catch (x) { toast(tr(x.message), 'bad'); } }
  async function moved(r) {
    await refreshWorlds(); toast(tr('Папка миров выбрана'), 'good'); if (!r.old) return draw();
    confirmBox(tr('Перенести миры'), tr`В прежней папке миров: ${r.old}. Скопировать их в новую? Старые файлы останутся на месте.`, tr('Скопировать'), async () => { try { const q = await DESK.copyOld(); toast(tr`Скопировано миров: ${q.n}`, 'good'); } catch (x) { toast(tr('Не скопировано: ') + tr(x.message), 'bad'); } await refreshWorlds(); settingsUI('disk'); });
  }
}
