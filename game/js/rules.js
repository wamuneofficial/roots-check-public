'use strict';
// ================= СКРЫТЫЕ ПРАВИЛА МИРА: нигде не объясняются, пока кот сам их не заметит. Открытые правила меток: CRULES в causes.js =================
I('glowcap', 'Светящийся гриб', .1, 9, 'throw', 'mushroom', '#6fe0d0', { d: 'Растёт в пещерах и светит сам. Куда упадёт, там и светло.' });
const WRULES = {
  glow: ['Гриб под водой', 'Светящийся гриб в воде показывает дно. Рыба идёт на свет, а на дне бывает чужое добро.'], lure: ['Еда на земле', 'Оставленная еда приманивает зайцев, оленей и кабанов. Сытый зверь не убегает.'],
  meat: ['Мясо для хищника', 'Кусок мяса на земле отвлекает волка от погони. Сытый он не нападает.'], storm: ['Вместе в грозу', 'Погладить зверя в грозу: легче и ему, и коту.'], arc: ['Молния по мокрым', 'Громовой жезл бьёт сразу всех мокрых, кто стоит рядом.'],
}; XROOTS.push(WRULES);
const ruleSeen = () => G.flags.wr || (G.flags.wr = {});
function ruleSee(k) { const f = ruleSeen(); if (f[k]) return; f[k] = day() + 1; addRP(5, 1); gainXp(8); sfx('quill'); toast(tr`Вы заметили правило мира: ${WRULES[k][0].toLowerCase()}`, 'goal'); }
// ---------- гриб светит там, куда упал. В воде видно дно ----------
const glowsHere = () => (G.glow || []).filter(g => g.l === G.cur), glowNear = (x, y, r) => glowsHere().some(g => dist(g.x, g.y, x, y) < r);
function glowLand(x, y) {
  const L = lvl(); if (!L.water(x | 0, y | 0)) { dropLoot(x, y, 'glowcap', 1); const e = G.ents[G.ents.length - 1]; e.vx = e.vy = 0; e.age = -1.5; sfx('leaf'); return; }
  const S = G.glowS || (G.glowS = {}), k = G.cur + ':' + (x / 24 | 0) + ':' + (y / 24 | 0), g = { x: r1(x), y: r1(y), l: G.cur, t: G.t + 16 }; if (!S[k]) { S[k] = 1; if (lucky('glow', .4)) g.f = 1; } G.glow = [...(G.glow || []), g].slice(-10); burst(x, y, '#bfe8ee', 9, 3); sfx('plop'); ruleSee('glow');
}
const glowRod = () => bestTool('rod') ? 6.5 : 2.4;
function glowTake(g) { g.f = 0; const o = {}; lootTable('cache', o); for (const k in o) dropLoot(G.p.x, G.p.y, k, o[k]); sfx('plop'); burst(g.x, g.y, '#bfe8ee', 12, 4); toast(tr('Со дна поднято чужое добро'), 'good'); }
function drawGlows(x, L, ox, oy, t) { // светлое дно, камешки, тени рыб
  for (const e of G.ents) if (e.t === 'loot' && e.id === 'glowcap') GLW.w.push([e.x, e.y - .2, 2.6, GLC.scr, 1]);
  for (const g of glowsHere()) {
    const px = g.x * 16 - ox, py = g.y * 16 - oy; if (px < -80 || py < -80 || px > VW + 80 || py > VH + 80) continue; const R = 3.4, a0 = .5 + (REDUCED ? 0 : Math.sin(t * 1.3 + g.x) * .05), X0 = g.x - R | 0, Y0 = g.y - R | 0; GLW.w.push([g.x, g.y, 4.4, GLC.scr, 1]);
    for (let Y = Y0; Y <= Y0 + 7; Y++) for (let X = X0; X <= X0 + 7; X++) { if (!L.water(X, Y)) continue; for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const d = Math.hypot(X + a / 4 + .12 - g.x, Y + b / 4 + .12 - g.y) / R; if (d > 1 || d > .55 && hash2(X * 4 + a, Y * 4 + b, 91) < (d - .55) * 2) continue; x.globalAlpha = a0 * (1 - d * .62); x.fillStyle = '#a8ecdc'; x.fillRect(X * 16 + a * 4 - ox, Y * 16 + b * 4 - oy, 4, 4); } const h = hash2(X, Y, 92); if (Math.hypot(X + .5 - g.x, Y + .5 - g.y) < R * .8) { x.globalAlpha = .7; x.fillStyle = h < .5 ? '#5f7f86' : '#7d9a5a'; x.fillRect(X * 16 + h * 12 - ox | 0, Y * 16 + hash2(Y, X, 93) * 12 - oy | 0, h < .5 ? 3 : 1, h < .5 ? 2 : 4); } }
    x.globalAlpha = .62; x.fillStyle = '#24434e'; for (let k = 0; k < 3; k++) { const q = t * (.35 + k * .12) + k * 2.1, X = px + Math.cos(q) * (18 + k * 8), Y = py + Math.sin(q) * (10 + k * 5); if (!L.water((X + ox) / 16 | 0, (Y + oy) / 16 | 0)) continue; x.beginPath(); x.ellipse(X, Y, 5, 2, Math.atan2(Math.cos(q) * .6, -Math.sin(q)), 0, TAU); x.fill(); } x.globalAlpha = 1;
    x.fillStyle = '#eafff8'; x.fillRect(px - 2 | 0, py - 2 | 0, 5, 3); x.fillStyle = '#6fe0d0'; x.fillRect(px | 0, py + 1 | 0, 1, 3); if (g.f && (REDUCED || Math.sin(t * 5) > -.2)) { x.fillStyle = '#ffe9a8'; x.fillRect(px + 9 | 0, py + 5 | 0, 1, 5); x.fillRect(px + 7 | 0, py + 7 | 0, 5, 1); }
  }
}
// ---------- еда на земле: приманка ----------
const HUNTM = new Set(['wolf', 'bear', 'scorp', 'snake', 'fox', 'leech', 'arctic', 'heron']), BMEAT = new Set(['meat', 'fish', 'roast', 'ffish', 'salted']), baitMeat = id => BMEAT.has(id) || !!FISH[id]; let _ruT = 0, _bait = [], _baitS = 8, _hs = null;
function lureTick(e, m, dp, dt) { // null: обычное поведение, 1: стоит, [x, y, шаг]: идёт
  if (m.plant || e.raid || e.k === 'bandit' || e.k === 'golem' || e.k === 'bat' || m.ai === 'illusion') return null; const now = G.clock; if (e.flash > 0) { e.fed = 0; e.eat = 0; if (!e.own) return null; }
  if (e.own) { e.st = 'idle'; return dp > 7 && dp < 40 ? [G.p.x, G.p.y, .9] : dp < 2 ? 1 : [null, null]; }
  if (e.eat > 0) { if ((e.eat -= dt) > 0) return 1; const o = e.eo; e.eo = null; if (o && !o.dead) { if (--o.n <= 0) o.dead = 1; e.fed = now + 80; e.st = 'idle'; e.hp = Math.min(e.mhp, e.hp + e.mhp * .3); sfx('eat'); ruleSee(HUNTM.has(e.k) ? 'meat' : 'lure'); } return 1; }
  if (e.fed > now) { e.st = 'idle'; return [null, null]; } if (!_bait.length || e.st === 'flee' || e.st === 'back' || m.ai === 'neutral' && e.st === 'chase') return null;
  const h = HUNTM.has(e.k); if (h ? e.st === 'chase' && dp < 2 : m.ai === 'flee' && dp < (G.p.crouch ? 2.2 : 4.6)) return null; let b = null, d = 14; for (const o of _bait) if (!o.dead && baitMeat(o.id) === h) { const q = dist(o.x, o.y, e.x, e.y); if (q < d) { d = q; b = o; } } if (!b) return null;
  if (d < .6) { e.eat = 2.4; e.eo = b; e.st = 'idle'; return 1; } if (h) e.st = 'idle'; return [b.x, b.y, h ? .9 : .6];
}
function baitCall() { // долго лежащая еда зовёт зверя издалека
  if (G.cur || !_bait.length) return; const L = G.lv[0], o = _bait.find(o => o.age > 9 && !colonyAt(o.x, o.y) && !L.sets.some(s => dist(s.x, s.y, o.x, o.y) < s.r + 8)); if (!o || !chance(.5)) return; const h = baitMeat(o.id), bi = L.bi[L.i(o.x | 0, o.y | 0)]; if (G.ents.filter(e => e.t === 'mob' && HUNTM.has(e.k) === h && dist(e.x, e.y, o.x, o.y) < 22).length > 1) return;
  const l = Object.values(MOBS).filter(m => !m.plant && !m.big && m.b.includes(bi) && HUNTM.has(m.id) === h && ['flee', 'neutral', 'hostile'].includes(m.ai) && !['bandit', 'golem', 'bat', 'horse', 'leech'].includes(m.id)); if (!l.length) return; const k = pick(l).id; for (let q = 0; q < 14; q++) { const a = rnd() * TAU, X = o.x + Math.cos(a) * 13, Y = o.y + Math.sin(a) * 13; if (dist(X, Y, G.p.x, G.p.y) < 13 || !L.in(X | 0, Y | 0) || L.solid(X | 0, Y | 0, 'm') || L.water(X | 0, Y | 0)) continue; spawnMob(k, X, Y); return; }
}
// ---------- погладить зверя, своя лошадь ждёт там, где её оставили ----------
function petBeast(e) {
  if (e.petT > G.t) return toast(tr('Хватит на первый раз'), 'info'); e.petT = G.t + 1; const st = !G.cur && G.wx.k === 'storm', v = st ? 10 : 2, p = G.p; p.san = Math.min(100, p.san + v); e.hp = Math.min(e.mhp, e.hp + e.mhp * .2); if (e.fed) e.fed = G.clock + 80; popText(e.x, e.y - .9, tr`разум +${v}`, '#9fc07a'); sfx('purr'); G.stats.petted = (G.stats.petted || 0) + 1; if (st) ruleSee('storm');
}
function rulesUse(add) { // дополнения к списку действий рядом
  const p = G.p; for (const g of glowsHere()) if (g.f && dist(g.x, g.y, p.x, p.y) < glowRod()) add(p.x + clamp(g.x - p.x, -1, 1), p.y + clamp(g.y - p.y, -1, 1), tr('Поднять находку со дна'), () => glowTake(g), .4);
  for (const e of G.ents) if (e.t === 'mob' && !e.dead && dist(e.x, e.y, p.x, p.y) < 2) { if (e.own) add(e.x, e.y, tr('Ваша лошадь'), () => actionMenu(tr('Ваша лошадь'), [[tr('Сесть верхом'), () => { p.horse = true; p.hs = _hs = null; e.dead = 1; sfx('click'); }], [tr('Погладить'), () => petBeast(e)]]), -.6); else if (e.fed > G.clock) add(e.x, e.y, tr('Погладить'), () => petBeast(e), -.2); }
}
function horseLeave() { const p = G.p; p.horse = false; const q = spawnMob('horse', p.x + 1, p.y); q.own = 1; _hs = q; p.hs = [r1(q.x), r1(q.y)]; toast(tr('Вы спешились'), 'info'); }
function rulesTick(dt) {
  if ((_ruT -= dt) > 0) return; const el_ = .5 - _ruT; _ruT = .5; const p = G.p, L = lvl(); _bait = []; for (const e of G.ents) { if (e.t !== 'loot' || e.dead || !ITEMS[e.id]) continue; if (e.id === 'glowcap') { if (L.water(e.x | 0, e.y | 0)) { e.dead = 1; glowLand(e.x, e.y); } continue; } const d = ITEMS[e.id]; if ((d.food > 0 || e.id === 'hay' || baitMeat(e.id)) && Math.abs(e.vx) < .1 && !L.water(e.x | 0, e.y | 0)) _bait.push(e); }
  if (G.glow && G.glow.length) G.glow = G.glow.filter(g => g.t > G.t); if ((_baitS -= el_) < 0) { _baitS = 5; baitCall(); }
  if (p.hs && !G.cur && !p.horse) { if (_hs && _hs.hp <= 0) { p.hs = _hs = null; toast(tr('Ваша лошадь погибла'), 'bad'); } else if (_hs && !_hs.dead && G.ents.includes(_hs)) p.hs = [r1(_hs.x), r1(_hs.y)]; else if (dist(p.hs[0], p.hs[1], p.x, p.y) < 32) { _hs = spawnMob('horse', ...p.hs); _hs.own = 1; } }
}
// ---------- громовой жезл: по мокрым разряд идёт дальше ----------
const wetAt = e => lvl().water(e.x | 0, e.y | 0) || !G.cur && WETS.has(G.wx.k) && !indoor(G.lv[0], e.x, e.y);
function shockArc(e, dm, it) {
  if (!wetAt(e)) return; let n = 0; for (const o of G.ents) { if (o === e || o.dead || o.t !== 'mob' && !(o.t === 'npc' && o.foe) || o.k === 'shade' || dist(o.x, o.y, e.x, e.y) > 3.4 || !wetAt(o)) continue; fx({ k: 'l', x: e.x, y: e.y - .5, x2: o.x, y2: o.y - .5, c: '#dff0ff', t: .18, T: .18 }); burst(o.x, o.y - .4, '#dff0ff', 5, 3); hitEnt(o, dm * .6, it, Math.atan2(o.y - e.y, o.x - e.x)); if (++n >= 5) break; } if (n) { sfx('zap'); ruleSee('arc'); }
}
SFX.plop = () => { tone(420, 90, .12, 'sine', .6); noise(.12, 900, .3, .8, 'bandpass', .05); }; SFX.zap = () => { noise(.12, 4200, .5, 1.4, 'bandpass'); tone(1800, 240, .12, 'sawtooth', .3); }; SFX.purr = SFX.purr || (() => { for (let k = 0; k < 7; k++) tone(52, 46, .05, 'sawtooth', .28, k * .07); });
