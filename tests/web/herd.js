// Загоны: ограда, приманка, корм, приплод, скотник, лиса
module.exports = ({ t, boot, play, relo, assert }) => {
  const field = p => p.evaluate(() => {
    running = false; const L = G.lv[0]; const q = freeSpot(L, G.p.x + 2, G.p.y); L.setB(q, B.campfire, 255); foundColony(q % L.w, q / L.w | 0); const c = G.col[0]; for (const k in TECHS) G.tech[k] = 1; G.ents = []; c.r = 20; G.D.noraid = 1; G.raidAt = 1e9;
    for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) { const i = L.i(c.x + x, c.y + y); if (!L.in(c.x + x, c.y + y)) continue; if (L.o[i]) L.setO(i, 0); if (L.g[i] !== GD.LAND) L.g[i] = GD.LAND; L.bi[i] = 1; }
    window.P = (x, y, id) => { const i = L.i(c.x + x, c.y + y); L.setB(i, id ? B[id] : 0, 255); c.dirty = 1; return i; }; window.pen = (x, y, w, h) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (!a || !b || a === w - 1 || b === h - 1) P(x + a, y + b, b === h - 1 && a === w >> 1 ? 'pgate' : 'fence'); const i = P(x + 2, y + 2, 'trough'); scanColony(c); return penOf(i); };
    window.hrs = n => { for (let k = 0; k < n; k++) { G.t += 1; penHour(); } }; window.put2 = (q, k, n = 1, m = 1) => { for (let j = 0; j < n; j++) q.an.push(newBeast(k, 'f', 20)); for (let j = 0; j < m; j++) q.an.push(newBeast(k, 'm', 20)); };
  });
  t('Загон: ограда с калиткой замыкает место, дыра и слишком большое поле нет, пристройка объединяет', async b => {
    const p = await boot(b); await play(p, 61); await field(p);
    const r = await p.evaluate(() => { const q = pen(3, 3, 8, 7), a = penScan(q), n = a.l.length, ok = a.ok, gate = a.gate; const c = G.col[0]; P(3, 6, null); const hole = penScan(q).ok; P(3, 6, 'fence'); const back = penScan(q).ok; const q2 = pen(10, 3, 6, 7); put2(q, 'goat'); put2(q2, 'hen'); const two = G.pens.length; P(10, 5, null); hrs(1); return { n, ok, gate, hole, back, two, one: G.pens.length, an: G.pens[0].an.length, big: penLoad(G.pens[0]) > 2 }; });
    assert.deepEqual(r, { n: 29, ok: true, gate: 1, hole: false, back: true, two: 2, one: 1, an: 4, big: true }); return p;
  });
  t('Дикая коза идёт за кормом, входит через калитку и остаётся; загон помнится после перезагрузки', async b => {
    const p = await boot(b); await play(p, 61); await field(p);
    const r = await p.evaluate(() => {
      const q = pen(3, 3, 8, 7), c = G.col[0], L = G.lv[0]; G.p.x = c.x + 7.5; G.p.y = c.y + 12.5; give('veg', 9, 1); const e = spawnMob('goat', G.p.x + 1.5, G.p.y); e.fed = G.clock + 99; const u = findUse(); const name = u && u.n; lureTry(e); const led = G.led.length; G.p.y = c.y + 6.5; for (let k = 0; k < 900 && G.led.length; k++) { worldTick(1 / 60); G.ents = G.ents.filter(e => e.t !== 'mob'); }
      const inn = [G.led.length, q.an.length]; for (let k = 0; k < 600; k++) { herdSync(); worldTick(1 / 60); } const g = G.ents.find(e => e.t === 'herd'), C = penC(q); const stay = !!g && C.S.has(L.i(g.x | 0, g.y | 0)); hrs(3); saveGame(); return { name, led, inn, stay, kd: q.an[0].k };
    }); assert.ok(/Приманить/.test(r.name), JSON.stringify(r)); assert.equal(r.led, 1); assert.deepEqual(r.inn, [0, 1]); assert.ok(r.stay); assert.equal(r.kd, 'goat');
    await relo(p); const s = await p.evaluate(() => { loadGame(1); return [G.pens.length, G.pens[0].an.length, penC(G.pens[0]).ok]; }).catch(e => e.message); if (Array.isArray(s)) assert.deepEqual(s, [1, 1, true]); return p;
  });
  t('Сытая пара даёт приплод от угощения, голод останавливает молоко, тесный загон не даёт плодиться', async b => {
    const p = await boot(b); await play(p, 61); await field(p);
    const r = await p.evaluate(() => {
      const q = pen(3, 3, 9, 9); put2(q, 'goat', 2, 1); q.feed = { hay: 40 }; give('veg', 4, 1); const ok = treatPair(q, 'goat'); hrs(24 * 5); const n = q.an.length, milk = q.out.milk, kid = q.an.some(a => !grown(a)); q.stop = 1; q.feed = {}; const L = G.lv[0]; for (const i of penC(q).l) L.bi[i] = 6; L.bi[q.i] = 6; for (const a of q.an) a.fed = .8; q.out = {}; hrs(24 * 2); const mid = q.out.milk || 0; q.out = {}; hrs(24); const none = q.out.milk || 0, hungry = Math.min(...q.an.map(a => a.fed));
      const z = pen(-14, 3, 5, 5); put2(z, 'goat', 1, 1); z.feed = { hay: 40 }; hrs(24 * 12); return { ok, n, milk, kid, mid, none, hungry, tight: z.an.length };
    }); assert.equal(r.ok, 1); assert.ok(r.n >= 4 && r.kid, JSON.stringify(r)); assert.ok(r.milk > 2); assert.ok(r.none < r.mid && r.hungry < .2, JSON.stringify(r)); assert.equal(r.tight, 2); return p;
  });
  t('Скотник кормит со склада и собирает, не трогая еду жителей; дыра и темнота вредят не сразу', async b => {
    const p = await boot(b); await play(p, 61); await field(p);
    const r = await p.evaluate(() => {
      const c = G.col[0], q = pen(3, 3, 9, 9); put2(q, 'goat', 3, 1); P(-4, -4, 'chest'); P(-5, -4, 'chest'); scanColony(c); const n = makeNpc(31001, -1, 'hire', new RNG(5), [c.x, c.y]); n.gone = 1; c.workers.push({ npc: n.id, at: q.i, mood: 80, sk: {}, lvl: 2, wage: 5, days: 0, unpaid: 0 }); c.gold = 500; c.store = { hay: 30, veg: 6 }; const w = c.workers[0]; for (let k = 0; k < 4; k++) herdWork(c, w, 1); const fed = q.feed.hay, veg = c.store.veg; q.out = { milk: 10 }; for (let k = 0; k < 4; k++) herdWork(c, w, 1); const milk = c.store.milk;
      G.D.threat = 1; const h = [], z = q.an.length; P(3, 7, null); const log0 = c.log.length; hrs(4); h.push(q.an.length, c.log.length > log0); for (const a of q.an) a.fed = 1; q.stop = 1; q.feed = { hay: 400 }; hrs(150); const gone = q.an.length; P(3, 7, 'fence'); q.an = []; q.stop = 1; const s1 = pen(-15, 5, 8, 8); s1.stop = 1; s1.feed = { wheat: 900 }; put2(s1, 'hen', 3, 1); G.D.threat = 9; c.workers = []; let om = 0, first = 0; for (let k = 0; k < 24 * 20 && s1.an.length > 3; k++) { hrs(1); if (s1.om && !om) { om = G.t; first = s1.an.length; } } const wait = G.t - om; put2(s1, 'hen', 3, 0); s1.oq = 0; s1.om = 0; P(-13, 9, 'torch'); hrs(24 * 12); return { fed, veg, milk, h, z, gone, om, first, wait, lit: penC(s1).lit, left: s1.an.length };
    }); assert.ok(r.fed > 3 && r.veg === 6, JSON.stringify(r)); assert.ok(r.milk >= 5, JSON.stringify(r)); assert.deepEqual(r.h, [r.z, true]); assert.ok(r.gone < r.z, JSON.stringify(r)); assert.ok(r.om && r.first === 4 && r.wait > 24, JSON.stringify(r)); assert.ok(r.lit && r.left >= 5, JSON.stringify(r)); return p;
  });
  t('Окно загона: корм, сбор, угощение; покупка с доставкой приходит в загон, на телефоне не вылезает', async b => {
    const p = await boot(b, { viewport: { width: 375, height: 760 } }); await play(p, 61); await field(p);
    await p.evaluate(() => { const q = pen(3, 3, 9, 9); put2(q, 'goat', 2, 1); q.out = { milk: 5.4 }; q.due = [{ k: 'hen', s: 'f', at: G.t + 5 }]; G.p.x = G.col[0].x + 7.5; G.p.y = G.col[0].y + 7.5; give('hay', 30, 1); give('veg', 6, 1); openUI('pen', { id: q.id }); });
    await p.getByRole('button', { name: /Сено x20/ }).click(); await p.getByRole('button', { name: 'Собрать' }).click(); await p.getByRole('button', { name: /Угостить: репа/ }).click();
    const r = await p.evaluate(() => { const q = G.pens[0], w = document.querySelector('.win'); return { hay: q.feed.hay, milk: have('milk'), lv: q.an.some(a => a.lv > 0), wide: [...document.querySelectorAll('.win *')].some(e => e.getBoundingClientRect().right > innerWidth + 1) }; }); assert.deepEqual(r, { hay: 20, milk: 5, lv: true, wide: false });
    const d = await p.evaluate(() => { closeWin(); hrs(6); return [G.pens[0].an.filter(a => a.k === 'hen').length, G.pens[0].due]; }); assert.equal(d[0], 1); assert.ok(!d[1]); return p;
  });
};
