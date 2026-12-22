// Фабрика: ленты, манипуляторы, сортировщики, сборщики
module.exports = ({ t, boot, play, relo, assert }) => {
  // поле для опытов: поселение на ровном месте, склад, ток от вечных панелей
  const field = p => p.evaluate(() => {
    running = false; const L = G.lv[0]; const q = freeSpot(L, G.p.x + 2, G.p.y); L.setB(q, B.campfire, 255); foundColony(q % L.w, q / L.w | 0); const c = G.col[0]; for (const k in TECHS) G.tech[k] = 1; G.ents = []; c.r = 20;
    for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) { const i = L.i(c.x + x, c.y + y); if (!L.in(c.x + x, c.y + y)) continue; if (L.o[i]) L.setO(i, 0); if (L.g[i] !== GD.LAND) L.g[i] = GD.LAND; }
    window.P = (x, y, id, r, d) => { const i = L.i(c.x + x, c.y + y); L.setB(i, B[id], 255); L.data.set(i, Object.assign(r == null ? {} : { r }, d)); return i; }; window.D_ = i => L.data.get(i); window.kw = v => { c.eff = v; };
    window.go = n => { if (c.dirty) scanColony(c); const g = facG(c); for (let k = 0; k < n; k++) facTick(g); }; for (const [k, y] of [['chest', -13], ['ware', -12]]) P(-13, y, k); c.dirty = 1; scanColony(c); c.store = { parts: 20 }; c.eff = 1; G.wx = { k: 'clear', until: 1e9 };
  });
  t('Лента везёт с поворотом в сундук, манипулятор берёт со склада только выбранное и бережёт запас', async b => {
    const p = await boot(b); await play(p, 61); await field(p);
    const r = await p.evaluate(() => {
      const c = G.col[0]; P(-6, 0, 'chest'); const a = P(-5, 0, 'manip', 0, { f: ['iron'], mn: 3 }); for (let x = -4; x < 0; x++) P(x, 0, 'belt', x === -1 ? 1 : 0); for (let y = 1; y < 4; y++) P(-1, y, 'belt', 1); P(-1, 4, 'chest'); c.store.iron = 8; c.store.wood = 5; c.dirty = 1; go(3); const mid = c.store.iron; go(60);
      const end = [c.store.iron, c.store.wood]; let moving = 0; for (const n of facG(c).n.values()) if (n.d.it) moving++; const why = facWhy(c, facNode(c, a))[0]; for (const n of facG(c).n.values()) delete n.d.it; c.store = { parts: 1, iron: 2 }; go(40); return { mid, end, moving, why, low: c.store.iron, y: facNode(c, a).y };
    }); assert.ok(r.mid < 8, JSON.stringify(r)); assert.equal(r.end[1], 5); assert.ok(r.end[0] + r.moving === 8 && r.end[0] >= 3, JSON.stringify(r)); assert.equal(r.low, 2); assert.equal(r.y, 'in'); return p;
  });
  t('Сортировщик пускает выбранное прямо, остальное в стороны, без выбора делит поровну', async b => {
    const p = await boot(b); await play(p, 61); await field(p);
    const r = await p.evaluate(() => {
      const c = G.col[0], b0 = P(-3, 0, 'belt', 0); P(-2, 0, 'belt', 0); const s = P(-1, 0, 'sorter', 0, { f: ['iron'] }); const A = [], out = { ahead: [], left: [], right: [] }; for (let k = 0; k < 6; k++) { A.push(P(k, 0, 'belt', 0)); } for (let k = 1; k < 7; k++) { P(-1, -k, 'belt', 3); P(-1, k, 'belt', 1); } c.dirty = 1; go(1);
      const L = G.lv[0], run = l => { for (const id of l) { while (D_(b0).it) go(1); D_(b0).it = id; go(1); } go(12); const o = { ahead: [], up: [], down: [] }; for (const n of facG(c).n.values()) if (n.d.it) { const x = n.i % L.w - c.x, y = (n.i / L.w | 0) - c.y; o[y < 0 ? 'up' : y > 0 ? 'down' : 'ahead'].push(n.d.it); delete n.d.it; } return o; };
      const f = run(['iron', 'wood', 'stone', 'iron', 'wood', 'stone']); delete D_(s).f; const e = run(['wood', 'wood', 'wood', 'wood', 'wood', 'wood', 'wood', 'wood', 'wood']); return { f, e: [e.ahead.length, e.up.length, e.down.length] };
    }); assert.deepEqual(r.f.ahead, ['iron', 'iron']); assert.equal(r.f.up.length, 2); assert.equal(r.f.down.length, 2); assert.deepEqual(r.e, [3, 3, 3]); return p;
  });
  t('Сборщик делает вещь из привезённого, вышка бурит на ленту, причины остановки названы', async b => {
    const p = await boot(b); await play(p, 61); await field(p);
    const r = await p.evaluate(() => {
      const c = G.col[0]; P(-13, -10, 'anvil'); P(-6, 0, 'chest'); P(-5, 0, 'manip', 0); const m = P(-4, 0, 'asm'); P(-3, 0, 'belt', 0); P(-2, 0, 'chest'); c.dirty = 1; go(2); const w0 = facWhy(c, facNode(c, m))[0]; const rc = RECIPES.find(q => q.out === 'parts'); D_(m).rec = rc.id; go(4); const w1 = facWhy(c, facNode(c, m))[0];
      const n0 = c.store.parts; for (const k in rc.in) c.store[k] = rc.in[k] * 5; go(Math.ceil(rc.t / 3 * 50) * 5 + 60); const made = c.store.parts - n0, left = Object.keys(rc.in).map(k => c.store[k] || 0); c.eff = 0; const w2 = facWhy(c, facNode(c, m))[0]; c.eff = 1;
      const g = P(4, 0, 'rig', null, { ore: 'coal' }); c.dirty = 1; go(60); const w3 = facWhy(c, facNode(c, g))[0]; for (let y = 1; y < 5; y++) P(4, y, 'belt', 1); P(4, 5, 'chest'); c.dirty = 1; c.store = {}; go(500); return { w0, w1, made, n: rc.n * 5, left, w2, w3, coal: c.store.coal, all: Object.values(c.store).reduce((a, b) => a + b, 0) };
    }); assert.match(r.w0, /не выбрано|nothing chosen/); assert.match(r.w1, /сырь|material/i); assert.equal(r.made, r.n, JSON.stringify(r)); assert.ok(r.left.every(q => q === 0), JSON.stringify(r)); assert.match(r.w2, /тока|power/); assert.match(r.w3, /Некуда|Nowhere/); assert.ok(r.coal > r.all * .3, JSON.stringify(r)); return p;
  });
  t('Фабрика вдали от игрока даёт ровно то же, что рядом, и переживает сохранение', async b => {
    const p = await boot(b); await play(p, 61); await field(p);
    const r = await p.evaluate(() => {
      const c = G.col[0], L = G.lv[0]; P(-6, 0, 'chest'); P(-5, 0, 'manip', 0, { f: ['iron_ore', 'coal'] }); for (let x = -4; x < 0; x++) P(x, 0, 'belt', 0); const fu = P(0, 0, 'esmelt'); P(1, 0, 'belt', 0); P(2, 0, 'chest'); const rc = RECIPES.find(q => q.out === 'iron' && q.st === 'furnace'); D_(fu).rec = rc.id; P(4, 0, 'rig'); P(4, 1, 'belt', 1); P(4, 2, 'chest'); for (let k = 0; k < 4; k++) P(-12 + k * 2, 8, 'steam'); c.store = { iron_ore: 100, coal: 100, parts: 3, wood: 60 }; for (const k in rc.in) c.store[k] = 100; c.dirty = 1; scanColony(c); hourTick(0);
      const s = serialize(), sum = () => { const c = G.col[0], o = {}; for (const k in c.store) o[k] = Math.round(c.store[k] * 100) / 100; for (const n of facG(c).n.values()) { for (const [k, q] of Object.entries(n.d.o || {})) o[k] = (o[k] || 0) + q; } for (const k in o) o[k] = Math.round(o[k] * 100) / 100; return o; };
      const go_ = (far) => { deserialize(s); running = false; G.ents = []; G.p.food = G.p.water = 100; const c = G.col[0]; if (far) { G.p.x = c.x > L.w / 2 ? 20 : L.w - 20; } else { G.p.x = c.x + 3; G.p.y = c.y + 5; } const near = facNear(c), h = far ? 1 : .05; Math.random = (() => { let q = 1; return () => (q = q * 16807 % 2147483647) / 2147483647; })(); for (let k = 0; k < Math.round(8 / h); k++) { G.p.food = G.p.water = G.p.san = 100; G.t = Math.round(G.t * 1e6) / 1e6; { const a = Math.floor(G.t); G.t = Math.round((G.t + h) * 1e6) / 1e6; for (let j = a + 1; j <= Math.floor(G.t); j++) { facHour(j); G.wx = { k: 'clear', until: 1e9 }; colonyHour(c); } facNow(); } } return [near, sum(), c.eff]; };
      const A = go_(0), Z = go_(1); const s2 = serialize(); deserialize(s2); const again = [...facG(G.col[0]).n.values()].filter(n => n.d.it).length; return { A, Z, again };
    }); assert.equal(r.A[0], true); assert.equal(r.Z[0], false); assert.deepEqual(r.A[1], r.Z[1], JSON.stringify(r)); assert.ok(r.A[1].iron >= 4, JSON.stringify(r)); assert.ok(r.again >= 1, JSON.stringify(r)); return p;
  });
  t('В редакторе лента поворачивает за мышью, R вращает, чертёж помнит поворот, снос возвращает груз', async b => {
    const p = await boot(b); await play(p, 61); await field(p);
    await p.evaluate(() => { const c = G.col[0], L = G.lv[0]; window.crate_ = P(0, 2, 'crate', null, { inv: { iron: 90, plank: 90, parts: 40, wire: 30 } }); P(5, 5, 'draft'); c.dirty = 1; G.D.labour = 0; openEditor(crate_); ED.sel = B.belt; ED.cat = 5; ED.tool = 'put'; ED.r = 0; });
    const at = async (x, y) => p.evaluate(([x, y]) => { const r = document.querySelector('.edcv').getBoundingClientRect(), s = r.width / 30; return [r.left + (15 + x + .5) * s, r.top + (15 - 2 + y + .5) * s]; }, [x, y]);
    const mv = async (l) => { for (let k = 0; k < l.length; k++) { const q = await at(...l[k]); await p.mouse.move(...q); if (!k) await p.mouse.down(); } await p.mouse.up(); };
    await p.evaluate(() => document.querySelector('.edcv').scrollIntoView({ block: 'center' })); await mv([[-3, 5], [-2, 5], [-1, 5], [-1, 6], [-1, 7]]); await p.evaluate(() => { ED.sel = B.manip; ED.r = 0; }); await p.keyboard.press('KeyR'); await mv([[-1, 8]]);
    const ok_ = () => p.evaluate(() => { [...document.querySelectorAll('.edtools .btn')].find(b => /Готово|Done/.test(b.textContent)).click(); }); await ok_();
    const r = await p.evaluate(() => { const c = G.col[0], L = G.lv[0], q = (x, y) => { const i = L.i(c.x + x, c.y + y); return [L.blk[i] ? BLK[L.blk[i]].id : 0, L.data.get(i)?.r]; }; return [q(-3, 5), q(-2, 5), q(-1, 5), q(-1, 6), q(-1, 7), q(-1, 8)]; });
    assert.deepEqual(r, [['belt', 0], ['belt', 0], ['belt', 1], ['belt', 1], ['belt', 1], ['manip', 1]]);
    await p.evaluate(() => { const L = G.lv[0], c = G.col[0]; L.data.get(L.i(c.x - 1, c.y + 5)).it = 'jewel'; openEditor(crate_); ED.tool = 'copy'; }); await mv([[-3, 5], [-1, 8]]); const bp = await p.evaluate(() => G.bps[0].b.map(q => q.join())); assert.ok(bp.includes('2,0,belt,1') && bp.includes('2,3,manip,1'), bp.join(' '));
    await p.evaluate(() => { ED.tool = 'del'; }); await mv([[-1, 5]]); await ok_(); const inv = await p.evaluate(() => G.lv[0].data.get(crate_).inv); assert.equal(inv.jewel, 1); return p;
  });
};
