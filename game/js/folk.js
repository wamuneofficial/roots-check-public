'use strict';
// ================= ЖИЗНЬ ЖИТЕЛЕЙ: кому какая биография, рассказ по частям, просьбы и последствия =================
const LIFE_REL = [10, 35, 60], LIFE_N = NAMES.map((n, i) => /[^аяоеёиь]$/i.test(n) ? i : -1).filter(i => i >= 0); // рассказы в мужском роде, имена к ним тоже
const lifeCol = n => G.col.find(c => c.workers.some(w => w.npc === n.id)), lifeHas = n => n && n.id !== 9001 && n.role !== 'post' && n.role !== 'caravan';
function lifePick(n, busy) { // реже всего встречавшаяся история, которой нет у соседей
  const cnt = {}, L = G.lv[0], b = n.set >= 0 && L.sets[n.set] ? L.sets[n.set].biome : null; for (const m of Object.values(G.npc)) if (m.life) cnt[m.life] = (cnt[m.life] || 0) + 1;
  let best = null, v = 1e9; LIVES.forEach((s, i) => { if (busy.has(s.id) || s.b && !s.b.includes(b) || s.r && !s.r.includes(n.role)) return; const w = (cnt[s.id] || 0) * 10 - (s.r ? 2 : 0) - (s.b ? 3 : 0) + hash2(n.seed % 9973, i, 131) * 6; if (w < v) { v = w; best = s; } }); return best;
}
function lifeOf(n) { // раздаётся всему поселению сразу и дальше не меняется
  if (!lifeHas(n)) return null; const c = lifeCol(n), mates = c ? c.workers.map(w => G.npc[w.npc]).filter(m => m && m !== n) : [];
  if (n.life && LIFEM[n.life] && (n.lf || !mates.some(m => m.life === n.life))) return LIFEM[n.life];
  const group = c || n.set < 0 ? [n] : Array.from({ length: 20 }, (_, k) => G.npc[n.set * 20 + k]).filter(m => m && lifeHas(m)), busy = new Set([...mates, ...group.filter(m => m !== n || !c)].map(m => m.life).filter(Boolean));
  for (const m of group) if (!m.life || !LIFEM[m.life] || c) { const s = lifePick(m, busy) || LIVES[m.seed % LIVES.length]; m.life = s.id; busy.add(s.id); } return LIFEM[n.life];
}
function lifeTown(n) { if (n.lt != null && G.lv[0].sets[n.lt]) return n.lt; const S = G.lv[0].sets, x = n.set >= 0 ? S[n.set].x : G.p.x, y = n.set >= 0 ? S[n.set].y : G.p.y, l = S.filter(s => s.id !== n.set && s.id !== n.oldSet).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y)).slice(0, 4); return n.lt = l.length ? l[n.seed % l.length].id : 0; }
function lifeText(n, k) { const s = lifeOf(n); if (!s) return ''; let a = n.seed % LIFE_N.length; if (NAMES[LIFE_N[a]] === n.name) a = (a + 1) % LIFE_N.length; return s[LANG === 'ru' ? 'ru' : 'en'][k].replace(/\{a\}/g, NAMES[LIFE_N[a]]).replace(/\{t\}/g, () => sname(lifeTown(n))).replace(/\{y\}/g, 5 + n.seed % 5); }
const lifeRep = (n, v) => { const st = G.st[n.set >= 0 && !lifeCol(n) ? n.set : nearestSet(G.p.x, G.p.y)]; if (!st) return; st.rep = Math.min(100, st.rep + v); toast(tr`${sname(st.id)}: о вас говорят хорошо, репутация +${v}`, 'good'); };
function lifePay(n, e) { // награда или след рассказа: cache, root, town, rep, give, gold, rp, skill, san
  const [k, v = ''] = e.split('='), [id, q = 1] = v.split('*'), p = G.p, L = G.lv[0], near = o => G.marks.push(Object.assign({ lv: 0, c: '#d9a63a' }, o));
  if (k === 'give') { give(id, +q); toast(tr`${n.name} отдаёт: ${iname(id).toLowerCase()} x${+q}`, 'good'); } else if (k === 'gold') { p.gold = r1(p.gold + +v); sfx('coin'); toast(tr`${n.name} отдаёт ${coins(+v)}`, 'good'); }
  else if (k === 'rp') { addRP(+v); toast(tr`Записано со слов: +${v} знаний`, 'good'); } else if (k === 'skill') { xp(id, +q); toast(tr`${n.name} показывает приём. ${SKILLS[id][0]}: опыт`, 'good'); } else if (k === 'san') { p.san = Math.min(100, p.san + +v); toast(tr('На душе стало светлее'), 'good'); } else if (k === 'rep') lifeRep(n, +v);
  else if (k === 'cache') { const s = n.set >= 0 ? L.sets[n.set] : { x: G.cur ? p.x : p.x, y: p.y }; for (let t = 0; t < 300; t++) { const a = hash2(n.seed % 9973, t, 137) * TAU, r = 26 + hash2(n.seed % 9973, t, 139) * 46, x = s.x + Math.cos(a) * r | 0, y = s.y + Math.sin(a) * r | 0; if (!L.in(x, y)) continue; const i = L.i(x, y); if (L.g[i] !== GD.LAND || L.o[i] || L.blk[i] || L.flr[i] || L.sets.some(q => dist(q.x, q.y, x, y) < q.r + 3) || colonyAt(x, y)) continue; L.setO(i, O.cache); near({ x, y, n: tr`Тайник: ${n.name}` }); return toast(tr('Место отмечено на карте'), 'goal'); } lifePay(n, 'gold=20'); }
  else if (k === 'root') { const W = L.w, l = [...(L.rootSpots || []).map(q => q[1] * W + q[0]), ...[...L.mod.o].filter(q => q[1] === O.root).map(q => q[0])].filter(i => L.o[i] === O.root && !G.marks.some(m => m.root && m.x === i % W && m.y === (i / W | 0))).sort((a, b) => dist(a % W, a / W | 0, p.x, p.y) - dist(b % W, b / W | 0, p.x, p.y)); if (!l.length) return lifePay(n, 'rp=12'); near({ x: l[0] % W, y: l[0] / W | 0, n: tr('Корневой узел'), c: '#7fa04e', root: 1 }); toast(tr('Место отмечено на карте'), 'goal'); }
  else if (k === 'town') { const s = L.sets.filter(s => !G.known[s.id] && !(G.st[s.id] && G.st[s.id].visited) && !G.marks.some(m => m.set === s.id)).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0]; if (!s) return lifePay(n, 'gold=15'); near({ x: s.x, y: s.y, n: s.name, c: '#f4f4f0', set: s.id }); toast(tr`Место отмечено на карте: ${s.name}`, 'goal'); }
}
// что просят: n.lq = [предмет, сколько], n.lw = куда передать слова (после передачи -1)
const lifeAsk = n => { const s = n.life && LIFEM[n.life]; if (!s || !n.lq) return null; const [id, q] = s.e.slice(4).split('*'); return { id, q: +q, s }; };
function lifeHear(n, k) {
  const s = lifeOf(n); n.lf = k + 1; n.lfd = day(); n.rel = clamp(n.rel + 2, -100, 100); G.p.san = Math.min(100, G.p.san + 3); gainXp(4 + k * 3); G.stats.lives = (G.stats.lives || 0) + (k === 2 ? 1 : 0); if (s.p !== k + 1) return;
  if (s.e === 'word') { n.lw = lifeTown(n); if (!G.marks.some(m => m.set === n.lw)) { const q = G.lv[0].sets[n.lw]; G.marks.push({ x: q.x, y: q.y, lv: 0, n: q.name, c: '#f4f4f0', set: n.lw }); } toast(tr`Просьба: передать слова в ${sname(n.lw)}`, 'goal'); } else if (s.e.startsWith('ask=')) { n.lq = 1; const a = lifeAsk(n); toast(tr`Просьба: ${iname(a.id).toLowerCase()} x${a.q}`, 'goal'); } else lifePay(n, s.e);
}
const LIFE_TOLD = ['Долго молчит. Потом кивает и просит повторить слово в слово.', 'Так и сказал? Подожди, я присяду.', 'Мы думали, его давно нет. Спасибо, что дошёл.', 'Передам. Нет, сам отвечу. Сегодня же.', 'Хм. Значит, помнит. Садись, рассказывай, как он там.']; XROOTS.push(LIFE_TOLD);
function lifeMenu(n, D) { // строки в разговоре
  const out = [], s = lifeOf(n), p = G.p; if (s && (n.lf || 0) < 3) { const k = n.lf || 0, ok = n.rel >= LIFE_REL[k], same = n.lfd === day(); out.push([k ? tr('Что было дальше?') : tr('Расспросить о жизни'), () => { if (!ok) return D.say(tr('Об этом я говорю не с каждым. Узнаем друг друга получше.')); if (same) return D.say(tr('На сегодня хватит воспоминаний. Приходи завтра.'), 'sleepy'); D.say(lifeText(n, k), k === 1 ? 'sad' : 'calm'); lifeHear(n, k); D.main(); }, '', !ok ? tr`нужно доверие: ${relName(LIFE_REL[k]).toLowerCase()}` : same ? tr('завтра') : tr`часть ${k + 1} из 3`]); }
  const a = lifeAsk(n); if (a) out.push([tr`Отдать: ${iname(a.id).toLowerCase()} x${a.q}`, () => { if (have(a.id) < a.q) return D.say(tr`Нужно ${a.q}, а у тебя ${have(a.id)}. Не к спеху.`); take(a.id, a.q); n.lq = 0; n.lqd = 1; relUp(n, 12); gainXp(12); lifePay(n, a.s.w); G.stats.asks = (G.stats.asks || 0) + 1; D.say(pick(SAY[n.temper].gift), 'happy'); D.main(); }, have(a.id) >= a.q ? 'go' : '', tr`есть ${have(a.id)}`]);
  if (n.set >= 0) for (const m of Object.values(G.npc)) if (m.lw === n.set && m !== n) out.push([tr`Передать слова: ${m.name}`, () => { m.lw = -1; m.rel = clamp(m.rel + 10, -100, 100); relUp(n, 6); gainXp(14); G.stats.asks = (G.stats.asks || 0) + 1; D.say(pick(LIFE_TOLD), 'happy'); lifeRep(n, 5); D.main(); }, 'go']);
  return out;
}
function lifeCard(n, a) { // «Знакомые»: что рассказано и о чём просили
  const s = lifeHas(n) && n.lf ? lifeOf(n) : null; if (!s) return null; const on = a.life === n.id, q = lifeAsk(n), ask = q ? tr`Просит: ${iname(q.id).toLowerCase()} x${q.q}, есть ${have(q.id)}` : n.lw >= 0 && n.lw != null ? tr`Просит передать слова в ${sname(n.lw)}` : null;
  return el('div', 'lifec', el('button', { type: 'button', class: 'lifeb', 'aria-expanded': on, onclick: () => { a.life = on ? null : n.id; refreshUI(); } }, on ? tr('Свернуть рассказ') : tr`Рассказ о себе: ${n.lf} из 3`), on ? Array.from({ length: n.lf }, (_, k) => el('p', null, lifeText(n, k))) : null, ask ? el('small', 'gold', ask) : null);
}
