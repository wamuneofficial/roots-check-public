'use strict';
// ================= ЩАДЯЩИЙ РЕЖИМ И КОНТУРЫ: вместо тряски, волн и вспышек гладкая тень по краям и звук. Яркая обводка врагов и вещей в темноте =================
SFX.heart = () => { tone(64, 40, .13, 'sine', .9); tone(56, 36, .15, 'sine', .6, .2); };
const SOFTC = {}; function softRing(c, q, r) { // тень или цвет по краям, перерисовывается только при смене ступени
  const k = [VW, VH, q, r].join(), o = SOFTC[c]; if (o && o.k === k) return o.s; const [s, x] = mkCanvas(VW, VH); x.scale(VW / 2, VH / 2); x.translate(1, 1); const g = x.createRadialGradient(0, 0, r, 0, 0, 1.42); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(.55, `rgba(${c},${q * .5})`); g.addColorStop(1, `rgba(${c},${q})`); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); SOFTC[c] = { k, s }; return s;
}
let _hrtT = 0; function softMind(x, t, dt) { // слабый разум: края темнеют, сердце стучит чаще. Ничего не движется
  const s = clamp((58 - G.p.san) / 58, 0, 1), k = Math.max(s * SET.warp / 100, G.p.buffs.tipsy ? .2 : 0); document.body.classList.remove('mad1', 'mad2'); if (k > .04) x.drawImage(softRing('14,10,24', Math.round((.35 + k * .6) * 20) / 20, Math.round((.95 - k * .55) * 20) / 20), 0, 0);
  if (s > .2 && !G.p.dead && (_hrtT -= dt) <= 0) { _hrtT = lerp(2.6, .95, s); sfx('heart'); }
}
function softHit(x) { x.globalAlpha = clamp(G.hitFlash * 5, 0, .85); x.drawImage(softRing('168,50,60', .8, .55), 0, 0); x.globalAlpha = 1; } // вместо красной вспышки: красные края
const softCss = () => document.body.classList.toggle('calmw', !!SET.gentle || REDUCED);
// ---------- контуры: враги рыжие, вещи голубые. Эту пару различают при любом виде дальтонизма ----------
const EDGEC = { foe: '#ff7a45', thing: '#7fd8ff', soul: '#efe9d2' }, EDGEN = new Set(['grass', 'reeds', 'pebble', 'dune', 'claypit', 'wwheat']);
function edgeRim(s, c) { // обводка вокруг спрайта, сам спрайт вырезан
  const m = s._ed || (s._ed = {}); if (m[c]) return m[c]; const w = white(s), [r, q] = mkCanvas(s.width + 2, s.height + 2); for (const [a, b] of [[0, 1], [2, 1], [1, 0], [1, 2]]) q.drawImage(w, a, b); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, r.width, r.height); q.globalCompositeOperation = 'destination-out'; q.drawImage(w, 1, 1); return m[c] = r;
}
const edgeThing = D => D.use || D.loot || D.vein || D.hand && !EDGEN.has(D.id), edgeBlk = D => D.use || D.station || D.store || D.bed || D.door || D.job || D.fac || D.id === 'crate';
const edgeFoe = e => e.t === 'npc' ? !!e.foe : MOBS[e.k].ai === 'hostile' || MOBS[e.k].ai === 'illusion' || e.st === 'chase' || e.wind > 0;
function edgeDraw(x, l, ox, oy, d, t) {
  const k = G.cur === 0 && curBiome() === BIO.blight ? Math.max(d, .7) : d, all = SET.edge > 1; if (!SET.edge || k < .3 || G.cur === 2) return; const a0 = clamp((k - .2) * 2, 0, .95), put = (s, c, X, Y, W, H, wx, wy) => { const a = a0 * clamp((12 - dist(wx, wy, G.p.x, G.p.y)) / 3, 0, 1); if (a <= .02) return; const kx = W / s.width, ky = H / s.height; x.globalAlpha = a; x.drawImage(edgeRim(s, c), X - kx, Y - ky, W + kx * 2, H + ky * 2); };
  for (const q of l) {
    if (q.k === 3) { const e = q.e; if (e.t === 'loot') { if (all && e.st == null) { const s = itemIcon(e.id === '@gold' ? 'gold$' : e.id); put(s, EDGEC.thing, Math.round(e.x * 16 - ox - 7), Math.round(e.y * 16 - oy - 7 - Math.abs(Math.sin(t * 3 + e.x)) * 2), s.width, s.height, e.x, e.y); } continue; } const v = VIS.get(e), f = (e.t === 'mob' || e.t === 'npc') && edgeFoe(e); if (v && v.o && (f || all)) put(v.s, f ? EDGEC.foe : EDGEC.soul, ...v.o, e.x, e.y); }
    else if (all && (q.k === 1 && q.D && edgeThing(q.D) || q.k === 2 && q.lab == null && edgeBlk(q.D))) put(q.s, EDGEC.thing, q.x, q.Y, q.s.width, q.s.height, (q.x + ox + q.s.width / 2) / 16, (q.Y + oy + q.s.height) / 16 - .5);
    else if (q.k === 1 && q.D && q.D.enemy) put(q.s, EDGEC.foe, q.x, q.Y, q.s.width, q.s.height, (q.x + ox + 8) / 16, (q.Y + oy + q.s.height) / 16 - .5);
  } x.globalAlpha = 1;
}
