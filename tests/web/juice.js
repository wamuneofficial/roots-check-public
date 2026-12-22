// Сок: удар по латам, пипетка и стена поверх стены, копии мира, миграции, выход из застревания, музыка, кости, итоги сезона
const fs = require('fs'), path = require('path');
module.exports = ({ t, boot, play, assert }) => {
  t('Выход из застревания: из замурованной клетки на волю, рядом с врагом нельзя, стоит сытости', async b => {
    const p = await boot(b); await play(p, 61);
    const r = await p.evaluate(() => {
      running = false; G.ents = []; const L = G.lv[0], c = freeSpotFar(L, G.p.x | 0, G.p.y | 0), x = c % L.w, y = c / L.w | 0; G.p.x = x + .5; G.p.y = y + .5; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const i = L.i(x + a, y + b); if (L.o[i]) L.setO(i, 0); if (Math.max(Math.abs(a), Math.abs(b)) === 2) L.setB(i, B.swall, 255); }
      const s0 = wayArea(L, L.i(x, y)).size; G.p.food = 50; const m = spawnMob('squire', x + 4, y); m.st = 'chase'; wayOut(); const no = G.p.x === x + .5; m.dead = 1; openPause(); [...document.querySelectorAll('.win .btn')].find(b => b.textContent === tr('Выбраться из застревания')).click();
      const X = G.p.x | 0, Y = G.p.y | 0; return { s0, no, food: G.p.food, far: Math.max(Math.abs(X - x), Math.abs(Y - y)), n: wayArea(L, L.i(X, Y)).size, open: !!UI.box };
    }); assert.equal(r.s0, 9); assert.ok(r.no); assert.equal(r.food, 42); assert.ok(r.far >= 3 && r.far < 12, JSON.stringify(r)); assert.ok(r.n >= 160); assert.equal(r.open, false); return p;
  });
  t('Копии мира: четыре последних на мир, перед налётом своя, открывается отдельным миром', async b => {
    const p = await boot(b); await play(p, 61);
    const r = await p.evaluate(async () => {
      running = false; await saveGame(); const s = G.slot, n0 = copyKeys(s).length; for (let k = 0; k < 6; k++) { G.t += 1; await copyWorld(); await new Promise(r => setTimeout(r, 3)); } const n = copyKeys(s).length; G.raid = { col: -1, at: G.t + 1.5, pow: 3 }; keepHour(); keepHour(); await copyNow; const l = await copyList({ k: s }); const t0 = G.t;
      const back = JSON.parse(await copyRead({ k: s }, l[0].b)); const sz = [store_('ks_save' + s).length, store_(l[0].b).length]; G.raid = null; keepTick(599); const c1 = copyKeys(s)[0].k; keepTick(5); await copyNow; await new Promise(r => setTimeout(r, 5)); const c2 = copyKeys(s)[0].k;
      return { n0, n, why: l.map(q => copyWhy(q.m)), len: l.length, same: Math.abs(back.g.t - t0) < .01, sz, by: c1 !== c2, day: l[0].m.d };
    }); assert.equal(r.n0, 0); assert.equal(r.n, 4); assert.equal(r.len, 4); assert.deepEqual(r.why, ['перед налётом', '', '', '']); assert.ok(r.same); assert.ok(r.by); assert.ok(r.sz[1] < r.sz[0] * .6, JSON.stringify(r.sz));
    await p.evaluate(() => { toTitle(); slotsUI(); }); await p.click('text=Копии'); await p.waitForSelector('.win .li'); assert.equal(await p.locator('.win .li').count(), 4); await p.locator('.win .li .btn').first().click(); await p.waitForFunction(() => G && running);
    const q = await p.evaluate(async () => { const s = G.slot, l = G.label; await saveGame(); return [s, l, worldList().length, copyKeys(1).length]; }); assert.equal(q[0], 2); assert.ok(/копия/.test(q[1])); assert.equal(q[2], 2); assert.equal(q[3], 4);
    const z = await p.evaluate(() => { copyDrop(1); const big = 'x'.repeat(400000); let k = 0; store_('ks_meta1', '{}'); while (store_(`ks_copy1_${1000000000000 + k}`, big) && k < 40) k++; const full = !store_('ks_probe', big), n = copyKeys(1).length; return [full, storeBig('ks_probe', big), n - copyKeys(1).length]; }); assert.ok(z[0] && z[1] && z[2] >= 1, JSON.stringify(z)); return p;
  });
  t('Старые миры открываются без потерь: файл первой версии, сдвинутые номера, мир из будущего', async b => {
    const p = await boot(b), text = fs.readFileSync(path.join(__dirname, '..', 'world.korni'), 'utf8');
    const r = await p.evaluate(async text => {
      const e = await unpack(text), d = JSON.parse(e.data), g0 = JSON.parse(e.data), names = (l, k, N) => { const o = {}; for (const q of l) if (q) for (let i = 1; i < q[k].length; i += 2) { const n = N[q[k][i]]; o[n] = (o[n] || 0) + 1; } return o; };
      const O1 = (SAVE_O1 + SAVE_T1).split(' '), B1 = (SAVE_B1 + 'frame').split(' '), was = { o: names(g0.l, 'o', O1), b: names(g0.l, 'b', B1) }; deserialize(e.data); const back = JSON.parse(serialize()); const now = { o: names(back.l, 'o', back.n.o), b: names(back.l, 'b', back.n.b) };
      return { v: g0.v || 1, v2: back.v, was, now, gold: [g0.g.p.gold, back.g.p.gold], inv: [g0.g.p.inv, back.g.p.inv], npc: [Object.keys(g0.g.npc).length, Object.keys(back.g.npc).length], col: [g0.g.col.length, back.g.col.length], mus: saveWas };
    }, text); assert.equal(r.v, 1); assert.equal(r.v2, 2); assert.deepEqual(r.now, r.was); assert.equal(r.gold[0], r.gold[1]); assert.deepEqual(r.inv[0], r.inv[1]); assert.equal(r.npc[0], r.npc[1]); assert.equal(r.col[0], r.col[1]);
    await play(p, 61); const q = await p.evaluate(() => {
      running = false; const L = G.lv[0], at = (k, a) => L.i((G.p.x | 0) + 3 + k, (G.p.y | 0) + a); const f = at(0, 2), s = at(1, 2), tr_ = at(2, 2), bl = at(3, 2); for (const i of [f, s, tr_, bl]) { L.setO(i, 0); L.setB(i, 0); } G.trk = { at: { [tr_]: 0 }, seen: {}, w: 9 }; G.p.pin = 5; const mk = () => JSON.parse(serialize());
      // мир до фабрики и причин: картина 92, находка 36
      const a = mk(); a.v = 1; delete a.n; delete a.g.cau; a.l[0].b.push(f, 92); a.l[0].f.push(s, 9); a.l[0].o.push(tr_, 36); a.l[0].d.push([f, { pic: 3 }]); a.q = [[166, 1, 0]]; deserialize(JSON.stringify(a)); const one = [BLK[G.lv[0].blk[f]].id, BLK[G.lv[0].flr[s]].id, OBJ[G.lv[0].o[tr_]].id, craftQ[0].r.out];
      // мир из дней разработки: лента 92 с поворотом рядом с картиной, записанной тем же номером
      const c = JSON.parse(JSON.stringify(a)); c.v = 1; delete c.n; c.g = mk().g; c.g.cau = { id: 4, log: [], q: [] }; c.q = []; c.l[0].b = [f, 92, bl, 92]; c.l[0].d = [[f, { pic: 3 }], [bl, { r: 1 }]]; c.l[0].o = [tr_, 36]; deserialize(JSON.stringify(c)); const two = [BLK[G.lv[0].blk[f]].id, BLK[G.lv[0].blk[bl]].id, OBJ[G.lv[0].o[tr_]].id, JSON.stringify(G.cau.sap)];
      // нынешняя версия, но порядок таблиц другой: переставляем имена
      const z = mk(); const sw = (l, i, j) => { const q = l[i]; l[i] = l[j]; l[j] = q; }; sw(z.n.b, 2, 3); z.l[0].b.push(s, 2); z.n.r = z.n.r.slice(); sw(z.n.r, 5, 6); z.q = [[6, 2, 0]]; z.l[0].d.push([s, { rec: 6 }]); z.n.b.push('ghost'); z.l[0].b.push(at(4, 2), z.n.b.length - 1); deserialize(JSON.stringify(z)); const three = [BLK[G.lv[0].blk[s]].id, craftQ[0].r.id, G.lv[0].data.get(s).rec, G.lv[0].blk[at(4, 2)], G.p.pin];
      let bad = ''; try { const n = mk(); n.v = 99; deserialize(JSON.stringify(n)); } catch (e) { bad = e.message; } return { one, two, three, bad };
    }); assert.deepEqual(q.one, ['frame', 'wfloor', 'tr_bag', 'tea']); assert.deepEqual(q.two, ['frame', 'belt', 'tr_bag', '[]']); assert.deepEqual(q.three, ['swall', 5, 5, 0, 6]); assert.ok(/более новой/.test(q.bad)); return p;
  });
  t('Удар по латам: кадр замирает, летят искры, по мягкому врагу нет; тряска выключена, замирания нет', async b => {
    const p = await boot(b); await play(p, 61);
    const r = await p.evaluate(() => {
      running = false; G.ents = []; const it = ITEMS.knife || ITEMS[Object.keys(ITEMS).find(k => ITEMS[k].cat === 'weapon')], go = k => { hitT = hitCd = 0; G.fx = []; G.shake = 0; const e = spawnMob(k, G.p.x + 1, G.p.y); e.hp = 1e4; hitEnt(e, 10, it, 0); const o = [hitT > 0, G.fx.filter(f => f.k === 'p').length, G.shake > 0]; e.dead = 1; return o; };
      SET.shake = 100; const a = go('captain'), h = go('squire'), s = go('toad'); hitT = .05; let n = 0; while (hitStop(1 / 60) && n < 20) n++; hitCd = 0; SET.shake = 0; const off = go('captain'); SET.shake = 100; return { a, h, s, n, off };
    }); assert.ok(r.a[0] && r.a[2] && r.a[1] > 12, JSON.stringify(r)); assert.ok(r.h[0]); assert.equal(r.s[0], false); assert.ok(r.a[1] > r.s[1]); assert.ok(r.n >= 2 && r.n <= 4); assert.equal(r.off[0], false); assert.ok(r.off[1] > 12); return p;
  });
  t('Редактор: пипетка берёт блок с поворотом, каменная стена встаёт поверх деревянной, старая держит до конца стройки', async b => {
    const p = await boot(b); await play(p, 61);
    const r0 = await p.evaluate(() => {
      const L = G.lv[0], q = freeSpot(L, G.p.x + 2, G.p.y); L.setB(q, B.campfire, 255); foundColony(q % L.w, q / L.w | 0); const c = G.col[0]; for (const k in TECHS) G.tech[k] = 1; c.r = 15; for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const i = L.i(c.x + x, c.y + y); if (L.o[i]) L.setO(i, 0); if (L.g[i] !== GD.LAND) L.g[i] = GD.LAND; }
      G.D.labour = 1; for (let y = 3; y <= 6; y++) for (let x = -2; x <= 2; x++) { const i = L.i(c.x + x, c.y + y); if (y === 3 || y === 6 || Math.abs(x) === 2) L.setB(i, y === 6 && !x ? B.wdoor : B.wwall, 255); } const bi = L.i(c.x + 4, c.y + 3); L.setB(bi, B.belt, 255); L.data.set(bi, { r: 2 }); const box = L.i(c.x + 4, c.y); L.setB(box, B.crate, 255); L.data.set(box, { inv: { stone: 30 } }); scanColony(c); window.inn0 = c.in.size; openEditor(box); return { x: c.x, y: c.y, bx: c.x + 4, by: c.y, inn: c.in.size };
    }); await p.waitForSelector('.edcv'); const cell = async (x, y) => { const q = await p.evaluate(([a, b]) => { const r = document.querySelector('.edcv').getBoundingClientRect(); return [r.left + (a + .5) * r.width / 30, r.top + (b + .5) * r.height / 30]; }, [x - r0.bx + 15, y - r0.by + 15]); await p.mouse.move(...q); return q; };
    await cell(r0.x + 4, r0.y + 3); await p.keyboard.press('KeyQ'); assert.deepEqual(await p.evaluate(() => [BLK[ED.sel].id, ED.r, ED.tool]), ['belt', 2, 'put']);
    await cell(r0.x - 2, r0.y + 3); await p.mouse.click(...await cell(r0.x - 2, r0.y + 3), { button: 'middle' }); assert.equal(await p.evaluate(() => BLK[ED.sel].id), 'wwall'); await p.evaluate(() => { ED.sel = B.swall; }); await p.mouse.click(...await cell(r0.x - 2, r0.y + 4)); await p.mouse.click(...await cell(r0.x - 2, r0.y + 5)); await p.locator('.edtools .btn.go').click();
    const r = await p.evaluate(() => { const c = G.col[0], L = G.lv[0], i = L.i(c.x - 2, c.y + 4), d = L.data.get(i), o = { id: BLK[L.blk[i]].id, was: d.was, lab: d.lab > 0, solid: L.solid(c.x - 2, c.y + 4, 'p'), inn: c.in.size, sites: c.sites.length, inv: L.data.get(L.i(c.x + 4, c.y)).inv }; siteDone(c, i); scanColony(c); o.end = [L.data.has(i), c.in.size, c.sites.length]; return o; });
    assert.equal(r.id, 'swall'); assert.equal(r.was, 1); assert.ok(r.lab && r.solid); assert.equal(r.inn, r0.inn); assert.ok(r0.inn >= 6); assert.equal(r.sites, 2); assert.ok(r.inv.wood >= 1 && r.inv.stone < 30, JSON.stringify(r.inv)); assert.deepEqual(r.end, [false, r0.inn, 1]); return p;
  });
  t('Музыка у костра: ноты с клавиатуры, мелодия, предел за день, окна клавишами не открываются', async b => {
    const p = await boot(b); await play(p, 61);
    await p.evaluate(() => { const L = G.lv[0], q = freeSpot(L, G.p.x + 1, G.p.y); L.setB(q, B.campfire, 255); foundColony(q % L.w, q / L.w | 0); G.ents = []; G.p.san = 40; ensureNpcs(0); const n = Object.values(G.npc).find(n => n.set >= 0 && n.role !== 'post'); n.rel = 20; addNpcEnt(n, G.p.x + 2, G.p.y + 1); window.N_ = n; tuneUI(); }); assert.equal(await p.locator('.tkey').count(), 0);
    await p.evaluate(() => { give('reedp', 1, 1); give('lute', 1, 1); tuneUI(); }); assert.equal(await p.locator('.tkey').count(), 13); await p.click('text=Угли'); const seq = await p.evaluate(() => TUNES.ember[1].map(i => TUNE_K[0][i])); for (const k of seq) await p.keyboard.press(k); await p.keyboard.press('KeyJ'); await p.keyboard.press('KeyK');
    const r = await p.evaluate(() => { const o = { n: G.p.mus.n, s: G.p.mus.s.ember, san: G.p.san, rel: N_.rel, open: !!document.querySelector('.tune') }; for (let k = 0; k < 300; k++) dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' })); o.cap = G.p.san; closeWin(); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' })); o.after = G.p.mus.n; return o; });
    assert.equal(r.n, 11); assert.equal(r.s, 1); assert.ok(Math.abs(r.san - 44) < .1); assert.ok(r.rel > 20); assert.ok(r.open); assert.ok(Math.abs(r.cap - 51) < .1, 'разум ' + r.cap); assert.equal(r.after, 311); return p;
  });
  t('Кости: старшинство, ставка, дневной предел, игра честная', async b => {
    const p = await boot(b); await play(p, 61);
    const r = await p.evaluate(async () => {
      const rk = ['666', '111', '654', '321', '661', '221', '211', '641'].map(s => diceRank([...s].map(Number))), sorted = rk.every((v, i) => !i || rk[i - 1] > v); const half = () => { const a = [dieV(), dieV(), dieV()], k = diceKeep(a); return a.map((v, i) => k[i] ? v : dieV()); }; let w = 0; const N = 60000; for (let k = 0; k < N; k++) { const a = diceRank(half()), z = diceRank(half()); w += a > z ? 1 : a < z ? -1 : 0; }
      ensureNpcs(0); const n = Object.values(G.npc).find(n => n.set >= 0 && n.role !== 'post'); n.rel = 20; G.p.gold = 100; G.p.dice = null; let games = 0; diceUI(n.id); const wait = f => new Promise(r => { const go = () => f() ? r() : setTimeout(go, 20); go(); }), B_ = t => [...document.querySelectorAll('.win .btn')].find(b => b.textContent.startsWith(t)); const log = [];
      while (B_('Ставка 5') && games < 9) { const g0 = G.p.gold; B_('Ставка 5').click(); await wait(() => B_('Перебросить') || B_('Оставить как')); (B_('Перебросить') || B_('Оставить как')).click(); await wait(() => document.querySelector('.dres')); log.push(Math.round(G.p.gold - g0)); games++; }
      const lim = games, txt = document.querySelector('.win').textContent.includes('на сегодня хватит'); closeWin(); G.p.dice = null; const g1 = G.p.gold; diceUI(n.id); B_('Ставка 3').click(); await wait(() => B_('Перебросить') || B_('Оставить как')); closeWin(); const left = Math.round(g1 - G.p.gold); const k0 = Object.keys(G.marks).length; const tip = diceTip(); return { sorted, ev: w / N, log, lim, txt, left, tip, mark: G.marks.length - k0, rel: n.rel > 20 };
    }); assert.ok(r.sorted); assert.ok(Math.abs(r.ev) < .02, 'перевес ' + r.ev); assert.equal(r.lim, 5); assert.ok(r.txt); assert.ok(r.log.every(v => [5, 0, -5].includes(v)), JSON.stringify(r.log)); assert.equal(r.left, 3); assert.ok(r.tip); assert.equal(r.mark, 1); assert.ok(r.rel); return p;
  });
  t('Итоги сезона: считаются за сезон, показываются в покое один раз, лежат в журнале', async b => {
    const p = await boot(b); await play(p, 61);
    const r = await p.evaluate(async () => {
      running = false; G.ents = []; juiceHour(); G.ssn = null; G.t = 24 * 1 + 1; juiceHour(); G.stats.earned += 320; G.stats.raids = (G.stats.raids || 0) + 2; emit('rootx', { x: 5, y: 5, n: 0 }); G.t = 24 * SEASON_DAYS + 1; juiceHour(); juiceHour(); const S = G.ssn, a = [S.h.length, S.show, S.h[0].earned, S.h[0].raids, S.h[0].c.root]; G.p.moving = true; juiceTick(3); const no = !UI.box; G.p.moving = false; juiceTick(1); juiceTick(1); await new Promise(r => setTimeout(r, 200)); const c = document.querySelector('.ssnc'), al = c && c.getAttribute('aria-label'); closeWin(); juiceTick(5); const once = !UI.box; G.t += 24 * SEASON_DAYS; juiceHour(); const l = ssnLines(G.ssn.h[1]).find(q => q[1] === tr('заработано монет')); openUI('journal', { tab: 'news' }); return { a, no, al, once, l, list: document.querySelector('.win').textContent.includes(ssnName(0)), img: (S.h[0].img || '').length, js: JSON.stringify(S.h[0]).includes('_m') };
    }); assert.deepEqual(r.a, [1, 1, 320, 2, 1]); assert.ok(r.no && r.once); assert.ok(/год 1/.test(r.al) && /320/.test(r.al), r.al); assert.equal(r.l[2], '-320'); assert.ok(r.list); assert.ok(r.img > 200 && r.img < 40000, 'картинка ' + r.img); assert.equal(r.js, false); return p;
  });
};
