'use strict';
// ================= СОХРАННОСТЬ: версии сохранений, сменные копии, выход из застревания =================
// ---------- версии ----------
// SAVE_V: номер вида данных. Меняется то, как мир записан: новый шаг в SAVE_STEPS и SAVE_V + 1. Готовые шаги не правят никогда:
// мир из любой старой версии проходит их по очереди. Шаг n получает разобранное сохранение версии n и делает из него версию n + 1.
const SAVE_V = 2;
// Порядок клеток в версии 1. Номера блоков и предметов земли тогда писались без имён, поэтому списки заморожены здесь
const SAVE_O1 = '- pine oak snowpine dead cactus willow berrybush bush rock pebble v_copper v_iron v_coal v_gold v_quartz v_salt claypit dune herb shroom reeds grass wwheat hive fallen cache root cavein caveout gate crystal cavewall stump exit cliff ', SAVE_T1 = 'tr_bag tr_fire tr_cart tr_grave tr_bottle tr_toy';
const SAVE_B1 = '- fence wwall swall bwall mwall window wdoor idoor wfloor sfloor tile path carpet pallet bed table chair torch lamp hearth chest ware shelf statue crate campfire bench kitchen furnace anvil loom alch draft desk scope lab comp field barn well lumber quarry hunter fisher cellar stall stable mailbox tower hall windmill steam solar drill afarm esmelt akitchen afab turret drone tipi tent hut filler market board vchest grave vwell vfire vmill vtower vlamp barrel vane baro mets lrod barrack dummy sboard parta komdesk medtab bar scare compost post spost stairs hatch ';
const SAVE_STEPS = {
  1: d => { // 1 -> 2: имена вместо голых номеров, полный набор полей у причин, дневника и счётчиков
    const g = d.g, nw = !!g.cau; let far = nw; for (const q of d.l) if (q) for (let k = 1; k < q.b.length; k += 2) if (q.b[k] > 92) far = true;
    d.n = { o: (SAVE_O1 + (nw ? 'sapl heave ashcap ' : '') + SAVE_T1 + (nw ? ' diapage' : '')).split(' '), b: (SAVE_B1 + (far ? 'belt bcross sorter manip asm rig atree ' : '') + 'frame').split(' ') };
    // картина (92) за один день разработки уехала на место ленты. У ленты всегда записан поворот, у картины его не бывает
    if (far) for (const q of d.l) if (q) { const D = new Map(q.d), fr = d.n.b.indexOf('frame'); for (let k = 0; k < q.b.length; k += 2) if (q.b[k + 1] === 92 && (D.get(q.b[k]) || {}).r == null) q.b[k + 1] = fr; }
    const T = g.trk && g.trk.at; if (T && d.l[0]) { const o = d.l[0].o, at = new Set(Object.keys(T).map(Number)); for (let k = 0; k < o.length; k += 2) if (at.has(o[k]) && o[k + 1]) { const t = TRACES[T[o[k]]]; if (t) o[k + 1] = d.n.o.indexOf('tr_' + t[0]); } } // находки у дороги помнят себя сами
    if (!nw) { const f = r => r === 166 ? RECIPES.findIndex(q => q.out === 'tea' && q.id > 165) : r; for (const q of d.q || []) q[0] = f(q[0]); if (g.p.pin != null) g.p.pin = f(g.p.pin); }
    if (g.cau) g.cau = Object.assign({ id: 1, log: [], q: [], cut: {}, mem: [], rd: {}, sap: [] }, g.cau);
    if (g.dia) g.dia = Object.assign({ n: {}, m: {}, log: [], pg: 0 }, g.dia);
    g.stats = Object.assign({ kills: 0, deaths: 0, built: 0, earned: 0, spent: 0, stolen: 0, days: 0 }, g.stats); for (const k of ['news', 'mail', 'con', 'marks', 'bps', 'trav', 'log']) if (!Array.isArray(g[k])) g[k] = [];
  },
};
const recKey = r => strSeed(r.out + r.n + r.st + JSON.stringify(r.in)).toString(36); let saveWas = 0;
const saveNames = () => ({ o: OBJ.map(o => o ? o.id : '-'), b: BLK.map(b => b ? b.id : '-'), r: RECIPES.map(recKey) }); // кладём в каждый мир: порядок таблиц может поменяться
function saveUp(d) { // поднимает сохранение до нынешней версии и возвращает его же
  let v = d.v || 1; saveWas = v; if (v > SAVE_V) throw known(tr('Мир сохранён в более новой версии игры. Обновите игру.')); while (v < SAVE_V) { SAVE_STEPS[v](d); d.v = ++v; } saveMap(d); return d;
}
function saveMap(d) { // номера из файла -> нынешние номера, по именам. Чего больше нет в игре, то исчезает с карты
  const N = d.n; if (!N) return; const map = (a, now) => a && a.length && a.some((n, i) => now[i] !== n) ? a.map(n => n === '-' ? 0 : Math.max(0, now.indexOf(n))) : null, now = saveNames(), mo = map(N.o, now.o), mb = map(N.b, now.b), mr = map(N.r, now.r);
  const pr = (a, m) => { if (a && m) for (let k = 1; k < a.length; k += 2) a[k] = m[a[k]] || 0; }; for (const q of d.l) if (q) { pr(q.o, mo); pr(q.b, mb); pr(q.f, mb); if (mo) for (const r of q.r) r[1] = mo[r[1]] || 0; if (mr) for (const [, x] of q.d) if (x) for (const k of ['rec', 'go']) if (x[k] != null) { const v = N.r[x[k]], j = now.r.indexOf(v); if (j < 0) delete x[k]; else x[k] = j; } }
  if (mr) { const f = r => now.r.indexOf(N.r[r]); if (d.q) d.q = d.q.map(q => [f(q[0]), q[1], q[2]]).filter(q => q[0] >= 0); if (d.g.p.pin != null) { d.g.p.pin = f(d.g.p.pin); if (d.g.p.pin < 0) d.g.p.pin = null; } }
}

// ---------- сменные копии ----------
// Браузер: до COPY_N сжатых копий на мир рядом с сохранениями. Приложение: файлы в папке копий, старые убирает desktop/store.js.
// Копия снимается каждые десять минут игры и примерно за два игровых часа до налёта. Место в памяти браузера важнее копий: не хватает, уходят самые старые.
const COPY_N = 4, COPY_GAP = 600; let copyT = 0, copyNow = Promise.resolve();
function copyKeys(s) { const o = []; try { for (let i = 0; i < localStorage.length; i++) { const m = /^ks_copy(\d+)_(\d{13})$/.exec(localStorage.key(i)); if (m && (!s || +m[1] === s)) o.push({ k: m[0], s: +m[1], t: +m[2] }); } } catch (e) { } return o.sort((a, b) => b.t - a.t); }
const storeBig = (k, v) => store_(k, v) || copyKeys().reverse().some(c => { store_(c.k, null); return store_(k, v); });
const copyDrop = s => copyKeys(s).forEach(c => store_(c.k, null));
async function copyPut(s, m, data, t = Date.now()) {
  for (const c of copyKeys()) if (!store_('ks_meta' + c.s)) store_(c.k, null); const v = JSON.stringify(m) + '\n' + await zip(data); if (!store_('ks_meta' + s)) return false; copyKeys(s).slice(COPY_N - 1).forEach(c => store_(c.k, null)); return storeBig(`ks_copy${s}_${t}`, v);
}
function copyWorld(why) { // why: raid, перед налётом
  if (!G || G.demo || G.p.dead || G.flags.dead) return Promise.resolve(false); copyT = 0; if (DESK) return deskSave(0, why || 'time');
  const s = G.slot; if (!s || !store_('ks_meta' + s)) return saveGame(); const m = worldMeta(), data = serialize(); if (why) m.why = why; return copyNow = copyNow.then(() => copyPut(s, m, data)).catch(() => false);
}
const copyList = async w => DESK ? DESK.backups(w.f) : copyKeys(w.k).map(c => { let m = null; try { m = JSON.parse(store_(c.k).split('\n', 1)[0]); } catch (e) { } return { b: c.k, t: c.t, m }; });
async function copyRead(w, b) { if (DESK) return (await unpack(await DESK.readBackup(w.f, b))).data; const s = store_(b); if (!s) throw new Error(tr('Сохранение не найдено')); return unzip(s.slice(s.indexOf('\n') + 1)); }
const copyWhy = m => m && m.why === 'raid' ? tr('перед налётом') : m && m.why === 'old' ? tr('до обновления игры') : '';
function keepTick(dt) { if ((copyT += dt) > COPY_GAP) { copyT = 0; if (!DESK) copyWorld(); } } // приложение снимает копии по времени само, при записи файла
function keepHour() { const r = G.raid; if (r && !r.kept && G.t >= r.at - 2) { r.kept = 1; copyWorld('raid'); } }

// ---------- выбраться из застревания ----------
const WAY_N = 160, WAY_R = 26;
function wayArea(L, i) { // клетки, куда отсюда можно дойти пешком, не больше WAY_N
  const seen = new Set([i]), q = [i]; for (let k = 0; k < q.length && q.length < WAY_N; k++) { const x = q[k] % L.w, y = q[k] / L.w | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, j = L.i(X, Y); if (L.in(X, Y) && !seen.has(j) && !L.solid(X, Y, 'p')) { seen.add(j); q.push(j); } } } return seen;
}
function freeSpotFar(L, x, y) { // ближайшая открытая клетка: в своей округе, если она просторная, иначе снаружи
  const me = L.in(x, y) && !L.solid(x, y, 'p') ? wayArea(L, L.i(x, y)) : new Set(), here = me.size >= WAY_N, bad = new Set(here ? [] : me); const c = []; for (let b = -WAY_R; b <= WAY_R; b++) for (let a = -WAY_R; a <= WAY_R; a++) if (a || b) c.push([a * a + b * b, x + a, y + b]); c.sort((p, q) => p[0] - q[0]);
  for (const [, X, Y] of c) { if (!L.in(X, Y)) continue; const i = L.i(X, Y); if (bad.has(i) || here && !me.has(i) || L.solid(X, Y, 'p') || L.blk[i] || L.o[i] && OBJ[L.o[i]].solid || L.g[i] < GD.LAND || blocked(L, X + .5, Y + .5, .28, 'p')) continue; if (here) return i; const w = wayArea(L, i); if (w.size >= WAY_N) return i; w.forEach(j => bad.add(j)); } return null;
}
function wayOut() {
  const p = G.p; if (p.dead) return; if (G.raidLive || G.boss && !G.boss.dead || G.ents.some(e => !e.dead && (e.st === 'chase' || e.foe || e.raid) && dist(e.x, e.y, p.x, p.y) < 12)) return toast(tr('Рядом враг. Сначала оторвитесь или победите.'), 'bad');
  const L = lvl(), q = freeSpotFar(L, p.x | 0, p.y | 0); closeWin(); p.climb = p.boat = p.curl = p.fish = null; p.dash = 0; p.crouch = false; let nm = ''; if (q != null) { p.x = q % L.w + .5; p.y = (q / L.w | 0) + .5; } else { const h = homeSpot(); if (G.cur) setLevel(0, h[0], h[1]); p.x = h[0]; p.y = h[1]; nm = h[2]; }
  p.food = Math.max(1, p.food - 8); G.fade = .8; sfx('dash'); toast(nm ? tr`Вы выбрались: ${nm}. Сытость -8` : tr('Вы выбрались на открытое место. Сытость -8'), 'good');
}
