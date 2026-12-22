'use strict';
// Настроение кадра: тёплый огонь, свечение, безумие только по краям, спокойный экран, рамки по эпохам
module.exports = ({ t, boot, play, assert }) => {
  t('картинка: огонь тёплый на синей ночи, окна и глаза светятся, для слабых ПК тяжёлое молчит', async b => {
    const p = await boot(b); await play(p); const r = await p.evaluate(() => {
      running = false; G.fade = 0; const o = {}, q = G.p, L = lvl(), X = q.x | 0, Y = q.y | 0, px = (wx, wy, n = 5) => { const d = cx2.getImageData(Math.round(wx * 16 - cam.x) - n, Math.round(wy * 16 - cam.y) - n, n * 2, n * 2).data, s = [0, 0, 0]; for (let k = 0; k < d.length; k += 4) for (let i = 0; i < 3; i++) s[i] += d[k + i] / (d.length / 4); return s; }; q.x = X + .5; q.y = Y + .5;
      for (let y = -9; y <= 9; y++) for (let x = -13; x <= 13; x++) { const i = L.i(X + x, Y + y); if (L.o[i]) L.setO(i, 0); setG(L, i, GD.LAND); } G.ents = []; G.wx = { k: 'clear', until: 1e9 }; WV.k = 'clear'; L.setB(L.i(X + 3, Y), B.campfire, 255); G.t = 47; cam.x = -9e9; const run = n => { for (let k = 0; k < n; k++) { G.clock += .05; drawFrame(.05); } }; run(3); const n = px(X + 4.6, Y + 1.8), f = px(X - 10, Y - 6);
      o.warm = n[0] - n[2]; o.cold = f[2] - f[0]; o.eyes = !!glowMask(SPR.m.squire[0], 'eye', EYC); o.win = !!glowMask(SPR.b.hut[0], 'win', WINC); SET.few = true; run(2); o.few = px(X + 4.6, Y + 1.8).map(Math.round); SET.few = false; return o;
    });
    assert.ok(r.warm > 40, 'тепло ' + r.warm); assert.ok(r.cold > 20, 'синева ' + r.cold); assert.ok(r.eyes && r.win); assert.ok(r.few[0] > r.few[2] + 25, r.few.join()); assert.deepEqual(p.errs, []); return p;
  });
  t('картинка: безумие не трогает центр, на дне мир серый, а костёр и корни цветные', async b => {
    const p = await boot(b); await play(p); const r = await p.evaluate(() => {
      running = false; G.fade = 0; const o = {}, q = G.p, L = lvl(), X = q.x | 0, Y = q.y | 0; for (let y = -9; y <= 9; y++) for (let x = -13; x <= 13; x++) { const i = L.i(X + x, Y + y); if (L.o[i]) L.setO(i, 0); setG(L, i, GD.LAND); } G.ents = []; G.wx = { k: 'clear', until: 1e9 }; WV.k = 'clear'; G.t = 36; q.x = X + .5; q.y = Y + .5; L.setB(L.i(X + 3, Y), B.campfire, 255); L.setO(L.i(X - 3, Y), O.root); cam.x = -9e9;
      const grab = san => { q.san = san; G.fx = []; G.clock = 77; drawFrame(0); return cx2.getImageData(0, 0, VW, VH).data; }, diff = (a, b, x0, y0, w, h) => { let n = 0; for (let y = y0 | 0; y < (y0 + h | 0); y++) for (let x = x0 | 0; x < (x0 + w | 0); x++) { const k = (y * VW + x) * 4; if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 40) n++; } return n / (w * h); }, sat = (a, x0, y0, w, h) => { let m = 0; for (let y = y0 | 0; y < (y0 + h | 0); y++) for (let x = x0 | 0; x < (x0 + w | 0); x++) { const k = (y * VW + x) * 4; m = Math.max(m, Math.max(a[k], a[k + 1], a[k + 2]) - Math.min(a[k], a[k + 1], a[k + 2])); } return m; };
      grab(100); const A = grab(100), M = grab(20), Z = grab(1), cx = VW / 2, cy = VH / 2; o.mid = diff(A, M, cx - 40, cy - 30, 80, 60); o.edge = diff(A, M, 0, 0, 60, 60); o.hero = [sat(A, HX - 6, HY - 16, 12, 18), sat(Z, HX - 4, HY - 6, 8, 8)]; o.fire = sat(Z, HX + 40, HY - 14, 16, 18); o.root = sat(Z, HX - 58, HY - 24, 22, 26); SET.warp = 0; o.off = diff(A, grab(1), 0, 0, VW, VH); SET.warp = 100; return o;
    });
    assert.ok(r.mid < .02, 'центр ' + r.mid); assert.ok(r.edge > .1, 'край ' + r.edge); assert.ok(r.hero[0] > 60 && r.hero[1] < 25, r.hero.join()); assert.ok(r.fire > 90, 'огонь ' + r.fire); assert.ok(r.root > 25, 'корень ' + r.root); assert.ok(r.off < .01, 'без искажений ' + r.off); assert.deepEqual(p.errs, []); return p;
  });
  t('картинка: экран тускнеет в покое и загорается в бою, рамка окна меняется с эпохой', async b => {
    const p = await boot(b); await play(p); const r = await p.evaluate(() => {
      running = false; G.clock = G.clock || 0; G.hitFlash = 0; const o = {}, q = G.p, calm = () => document.body.classList.contains('calmhud'), run = n => { for (let k = 0; k < n; k++) { G.clock += .5; hudTick(); } }; G.ents = []; q.hp = maxHp(); q.food = q.water = q.san = 90; run(3); o.early = calm(); run(8); o.calm = calm(); q.food = 30; run(1); o.low = calm(); q.food = 90; run(9); const e = spawnMob('wolf', q.x + 3, q.y) || G.ents[G.ents.length - 1]; e.st = 'chase'; run(1); o.foe = calm(); G.ents = []; SET.dimhud = false; run(12); o.off = calm(); SET.dimhud = true;
      o.era = []; for (const m of [-1, 1, 4]) { G.tech = {}; for (const k in TECHS) if (TECHS[k].era <= m) G.tech[k] = 1; run(1); openUI('journal'); const w = document.querySelector('.win'); o.era.push(document.body.dataset.era, getComputedStyle(w, '::after').content !== 'none'); closeWin(); } return o;
    });
    assert.deepEqual([r.early, r.calm, r.low, r.foe, r.off], [false, true, false, false, false]); assert.deepEqual(r.era, ['paper', true, 'iron', true, 'term', true]); await p.evaluate(() => settingsUI('view')); await p.click('text=Всегда яркие'); assert.equal(await p.evaluate(() => SET.dimhud), false); return p;
  });
  t('картинка: буря в полдень не красит кадр закатом, три огня рядом не ядовитее одного', async b => {
    const p = await boot(b); await play(p); const r = await p.evaluate(() => {
      running = false; const o = {}, L = lvl(), q = G.p, tone = (t, k) => { G.t = t; G.wx = { k, until: 1e9, str: .9, b: 0 }; WV.k = k; WV.a = 1; TONE[0] = 0; drawFrame(.016); return TONE[2] / TONE[0]; }; G.ents = []; o.noon = tone(36, 'clear'); o.storm = tone(36, 'storm'); o.dusk = tone(43, 'clear'); o.min = 1; for (let h = 0; h < 24; h++) o.min = Math.min(o.min, tone(24 + h, 'clear'));
      const lit = n => { const [c, x] = mkCanvas(VW, VH); x.fillStyle = '#fff'; x.fillRect(0, 0, VW, VH); GLW.w.length = 0; for (let k = 0; k < n; k++) GLW.w.push([q.x, q.y, 5, GLC.fire]); glowUnion(x, q.x * 16 - VW / 2, q.y * 16 - VH / 2, 1); GLW.w.length = 0; return x.getImageData(VW / 2, VH / 2, 1, 1).data[2]; }; o.one = lit(1); o.three = lit(3); return o;
    });
    assert.ok(r.storm >= r.noon - .01, 'буря ' + JSON.stringify(r)); assert.ok(r.min < r.noon - .05, 'закат есть ' + JSON.stringify(r)); assert.ok(r.one < 215 && Math.abs(r.one - r.three) < 3, 'огни ' + JSON.stringify(r)); assert.deepEqual(p.errs, []); return p;
  });
};
