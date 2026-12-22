'use strict';
// ================= РЕЛЬЕФ: шаг, обзор, бой, хозяйство =================
// Высота L.hg лежит в пределах 0..1, один шаг по шкале равен 400 м.
const hgt = (x, y) => { const L = lvl(); return L.kind === 'surface' && L.in(x | 0, y | 0) ? L.hg[L.i(x | 0, y | 0)] : 0; };
// насколько место выше округи: больше нуля на холме, меньше нуля в низине
function relH(L, x, y, r = 22) { if (L.kind !== 'surface') return 0; const h = L.hg[L.i(clamp(x | 0, 0, L.w - 1), clamp(y | 0, 0, L.h - 1))]; let s = 0; for (let k = 0; k < 12; k++) { const q = k % 2 ? r : r * .55, X = clamp(x + Math.cos(k * TAU / 12) * q | 0, 0, L.w - 1), Y = clamp(y + Math.sin(k * TAU / 12) * q | 0, 0, L.h - 1); s += L.hg[Y * L.w + X]; } return h - s / 12; }
// крутизна по ходу движения: подъём на один шаг
const slopeTo = (x, y, a) => G.cur ? 0 : clamp((hgt(x + Math.cos(a) * 2, y + Math.sin(a) * 2) - hgt(x, y)) / 2, -.03, .03);
const slopeSpeed = s => s > 0 ? clamp(1 - s * 20, .66, 1) : clamp(1 - s * 9, 1, 1.16);
// удар сверху сильнее, снизу слабее
const highGround = (x0, y0, x1, y1) => G.cur ? 0 : clamp((hgt(x0, y0) - hgt(x1, y1)) * 14, -.22, .22);
const viewR = p => { const L = lvl(); return L.kind === 'cave' ? 11 : L.kind !== 'surface' ? 19 : Math.round(clamp(19 + relH(L, p.x, p.y) * 170, 15, 46)); };

// ---------- хозяйство на месте ----------
function siteOf(L, x, y) {
  const h = L.hg[L.i(x, y)], r = relH(L, x, y); let wet = 0; for (let k = 0; k < 16 && !wet; k++) for (const q of [4, 8, 12]) if (L.water(x + Math.cos(k * .3927) * q | 0, y + Math.sin(k * .3927) * q | 0) === 1) { wet = 1; break; }
  return { h, r, wind: clamp(1 + r * 3.4 + (h - .2) * .7, .6, 1.7), soil: clamp(1.12 - (h - .1) * 1 - Math.max(0, r) * 1.4 + (wet ? .1 : 0), .55, 1.25), ore: clamp(1 + (h - .22) * 1.1, .85, 1.5), def: clamp(r * 2.4, -.1, .25), wet };
}
const pctD = v => { const q = Math.round((v - 1) * 100); return q === 0 ? tr('как везде') : (q > 0 ? '+' : '') + q + ' %'; };
const siteText = s => tr`Высота ${Math.round(s.h * 400)} м, ${s.r > .05 ? tr('возвышенность') : s.r < -.04 ? tr('низина') : tr('ровное место')}${s.wet ? tr(', рядом пресная вода') : ''}. Ветряки ${pctD(s.wind)}, урожай ${pctD(s.soil)}, шахты ${pctD(s.ore)}, оборона ${pctD(1 + s.def)}.`;

const siteWind = (L, c, i) => { const m = c.wk_ || (c.wk_ = {}); return m[i] || (m[i] = siteOf(L, i % L.w, i / L.w | 0).wind); };

// ---------- обрывы: залезть, спуститься ----------
function climbPlan(X, Y) { // куда выведет обрыв, если лезть от героя через клетку X, Y
  const p = G.p, L = lvl(), dx = X + .5 - p.x, dy = Y + .5 - p.y, m = Math.hypot(dx, dy) || 1; for (const [ux, uy] of [[dx / m, dy / m], [Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0, Math.abs(dx) > Math.abs(dy) ? 0 : Math.sign(dy)]]) { let n = 0, x = X + .5, y = Y + .5; for (let k = 0; k < 14; k++) { const a = x | 0, b = y | 0; if (!L.in(a, b)) break; const o = L.o[L.i(a, b)]; if (o !== O.cliff) { if (!blocked(L, a + .5, b + .55, .28, 'p') && !L.water(a, b)) return { x: a + .5, y: b + .55, n: Math.max(1, Math.round(n / 2)), up: hgt(a, b) >= hgt(p.x, p.y) }; break; } n++; x += ux * .5; y += uy * .5; } }
  return null;
}
const nearCliff = (L, x, y) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (L.in(x + a | 0, y + b | 0) && L.o[L.i(x + a | 0, y + b | 0)] === O.cliff) return true; return false; };
const wetRock = () => ['rain', 'storm', 'snow', 'blizzard'].includes(G.wx.k);
function climb(q) {
  const p = G.p, c = Math.round((q.up ? 14 + q.n * 7 : 8 + q.n * 4) * (wetRock() ? 1.35 : 1) * (1 - skill('survival') * .025)); if (p.climb || p.dash > 0) return; if (p.horse) return toast(tr('Лошадь по скале не пройдёт. Ищите обход.'), 'bad'); if (load() > 1.1) return toast(tr('С таким грузом на скалу не залезть'), 'bad'); if (p.sta < c) return toast(tr`Не хватает сил: нужно ${c} бодрости`, 'bad');
  p.sta -= c; const T = (q.up ? .42 : .3) + q.n * .2, slip = wetRock() && chance(.16 - skill('survival') * .012); p.climb = { x0: p.x, y0: p.y, x1: q.x, y1: q.y, t: 0, T, slip }; p.ang = Math.atan2(q.y - p.y, q.x - p.x); setDir(p, q.x - p.x, q.y - p.y); sfx('dash'); xp('survival', 3); G.stats.climbs = (G.stats.climbs || 0) + 1;
}
function climbTick(dt) {
  const p = G.p, c = p.climb; c.t += dt; const u = clamp(c.t / c.T, 0, 1), k = smooth(u); if (c.slip && u > .55) { p.x = c.x0; p.y = c.y0; p.climb = null; p.cd = .5; hurt(6 + 4 * G.D.edmg, tr('падение со скалы')); toast(tr('Мокрый камень: лапы соскользнули'), 'bad'); return; }
  p.x = lerp(c.x0, c.x1, k); p.y = lerp(c.y0, c.y1, k); p.wt = (p.wt || 0) + dt * 5; if (chance(dt * 14)) fx({ k: 'p', x: p.x, y: p.y + .2, vx: rfloat(-.8, .8), vy: -.4, g: 6, t: .4, c: '#9b9ba4' }); if (u >= 1) { p.x = c.x1; p.y = c.y1; p.climb = null; explore(lvl(), p.x, p.y, viewR(p)); }
}

// ---------- вершины и края ----------
function reliefTick() { // раз в 0,7 с
  if (G.cur) return; const p = G.p, L = G.lv[0]; if (!L.lands) return; const l = landAt(p.x, p.y), S = G.seen.land || (G.seen.land = {});
  if (L.Q > 1 && l && !S[l.id]) { S[l.id] = 1; const n = Object.keys(S).length; if (n > 1) { addRP(6 + l.tier * 4, 1); gainXp(10 + l.tier * 8); toast(`${l.n}: ${TIER[l.tier]}`, l.tier > 1 ? 'bad' : 'goal'); if (l.tier > 1 && !G.flags['t' + l.tier]) { G.flags['t' + l.tier] = 1; toast(l.tier === 2 ? tr('Зверя и рыцарей здесь больше, зато руды богаче и платят щедрее.') : tr('Самый край мира. Зверя здесь вдвое против дома, руды тоже.'), 'info'); } } }
  for (const q of L.peaks) if (Math.abs(q[0] - p.x) < 3.2 && Math.abs(q[1] - p.y) < 3.2) {
    const P = G.seen.peak || (G.seen.peak = {}), k = q[0] + ':' + q[1]; if (P[k]) return; P[k] = 1; explore(L, p.x, p.y, 78); addRP(8, 1); gainXp(18); xp('survival', 12); const s = L.sets.filter(s => !explored(L, s.x, s.y) && !G.st[s.id].visited && dist(s.x, s.y, p.x, p.y) < 150).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y)).slice(0, 2); for (const t of s) explore(L, t.x, t.y, 10);
    toast(tr`Вершина, ${Math.round(q[2] * 400)} м. ${s.length ? tr('Виден дым: ') + s.map(t => t.name).join(tr(' и ')) + '.' : tr('Округа как на ладони.')}`, 'goal'); return;
  }
}
const landTier = (x, y) => { const l = G.cur === 0 && G.lv[0].Q > 1 ? landAt(x, y) : null; return l ? l.tier : 0; };
