'use strict';
// Причины и последствия: шина, отложенные шаги, три цепочки, предвестники, память мира, старые миры.
module.exports = ({ t, boot, play, assert }) => {
  t('вырубка: лес стихает, звери уходят, приходят вредители, посадка возвращает всё назад', async b => {
    const p = await boot(b); await play(p, 11); const r = await p.evaluate(() => {
      running = false; const r = {}, L = G.lv[0], q = freeSpot(L, G.p.x + 2, G.p.y); foundColony(q % L.w, q / L.w | 0); const c = G.col[0]; G.D.noraid = 1; const ks = () => cauS().log.filter(e => e.k.startsWith('cut')).map(e => e.k), hourly = n => { for (let k = 0; k < n; k++) { G.t++; causesHour(); } };
      for (let k = 0; k < 20; k++) objBroke(OBJ[O.pine], c.x + 6, c.y); r.few = ks(); for (let k = 0; k < 40; k++) objBroke(OBJ[O.pine], c.x + 6, c.y); r.now = ks(); r.f0 = faunaK(c.x + 6, c.y);
      hourly(20); r.later = ks(); r.f1 = faunaK(c.x + 6, c.y); hourly(66); r.pest = ks(); cutDay(); r.p1 = c.pest; r.k1 = pestK(c); r.r = new Set(cauS().log.filter(e => e.k.startsWith('cut')).map(e => e.r)).size;
      give('sapling', 40, 1); let n = 0; for (let y = -9; y < 9 && n < 30; y++) for (let x = 0; x < 14 && n < 30; x++) { const i = L.i(c.x + x, c.y + y); if (!L.blk[i]) { L.g[i] = GD.LAND; L.bi[i] = 0; L.o[i] = 0; } if (!canPlant(i)) { plantAt(i); n++; } } r.n = n; r.bad = canPlant(cauS().sap[0][0]); r.o = L.o.filter(v => v === O.sapl).length; const sp = cauS().sap[0][0]; for (let k = 0; k < 5; k++) { G.t += 24; G.p.x = 5; plantDay(); cutDay(); } r.tree = !!OBJ[L.o[sp]].tree; r.end = ks(); r.f2 = faunaK(c.x + 6, c.y); r.p2 = c.pest; const s = serialize(); deserialize(s); r.save = cauS().log.length > 3; return r;
    });
    assert.deepEqual([r.few, r.now, r.later, r.pest], [[], ['cut1'], ['cut1', 'cut2'], ['cut1', 'cut2', 'cut3']]); assert.equal(r.f0, 1); assert.ok(r.f1 < .5 && r.p1 === 1 && r.k1 < 1 && r.r === 1, JSON.stringify(r)); assert.ok(r.n === 30 && r.o === 30 && r.bad && r.tree && r.save, JSON.stringify(r)); assert.equal(r.end.pop(), 'cut4'); assert.equal(r.f2, 1); assert.equal(r.p2, 0); return p;
  });
  t('грабёж каравана: ворота закрывают не сразу, потом стража, цена и нехватка', async b => {
    const p = await boot(b); await play(p, 12); const r = await p.evaluate(() => {
      running = false; const r = {}; G.D.noraid = 1; G.trav = G.trav.filter(t => t.kind === 'post'); const [a, z] = [G.st[0], G.st[1]], rt = routeBetween(0, 1), t = { kind: 'car', id: 1, npc: 0, from: 0, to: 1, good: 'salt', q: 14, p: rt.p, len: rt.len, d: rt.len / 2 }; const pt = travPos(t); G.p.x = pt[0]; G.p.y = pt[1]; z.tgt.salt = z.tgt.salt || 10; z.stock.salt = 0; const p0 = price(z, 'salt'); z.stock.meat = z.stock.meat || 5; z.tgt.meat = z.tgt.meat || 9;
      carRobbed(t, 14); r.now = [a.ban, a.rep]; const step = n => { for (let k = 0; k < n; k++) { G.t++; causesHour(); } }; step(1); r.h1 = a.ban; step(15); r.h16 = a.ban > 0; r.rep = a.rep < r.now[1]; step(32); r.guard = roadLv(0); step(20); r.dear = price(z, 'salt') / p0; z.stock.salt = 0; step(45); const lg = cauS().log.filter(e => ['robbed', 'known', 'guards', 'dear', 'short'].includes(e.k)); r.ks = lg.map(e => e.k); r.one = new Set(lg.map(e => e.r)).size; r.short = z.ev.some(e => e.k === 'short');
      cauS().log = lg; lg.forEach(e => e.u = e.k === 'robbed' ? 0 : 1); r.hid = causesUI().querySelectorAll('.cau p span').length; hearAll(0); hearAll(1); r.seen = causesUI().querySelectorAll('.cau p span').length; return r;
    });
    assert.ok(!r.now[0] && !r.h1, 'сразу ворота открыты'); assert.ok(r.h16 && r.rep, 'весть дошла'); assert.equal(r.guard, 1); assert.ok(r.dear > 1.2, 'соль дороже ' + r.dear); assert.deepEqual(r.ks.slice().sort(), ['dear', 'guards', 'known', 'robbed', 'short']); assert.equal(r.one, 1); assert.ok(r.short && r.hid === 1 && r.seen === 5, JSON.stringify(r)); return p;
  });
  t('дым машин: копится, портит работу и разум, деревья и остановка чистят воздух', async b => {
    const p = await boot(b); await play(p, 13); const r = await p.evaluate(() => {
      running = false; const r = {}, L = G.lv[0], q = freeSpot(L, G.p.x + 2, G.p.y); foundColony(q % L.w, q / L.w | 0); const c = G.col[0]; c.workers = [];
      const run = (n, burn, green) => { for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) { const i = L.i(c.x + x, c.y + y); if (!L.blk[i]) L.o[i] = green && hash2(x, y, 1) < .3 ? O.pine : 0; } for (let k = 0; k < n; k++) { G.t++; c.burn = burn; smokeHour(c); } return Math.round(c.smog); };
      r.a = run(30, 1, 0); r.s1 = c.smk.s; r.b = run(120, 3, 0); r.s3 = c.smk.s; r.k = smokeK(c); r.green = run(60, 1, 1); G.p.x = c.x; G.p.y = c.y; c.smog = 80; r.san = sanityRate()[1].some(q => q[0] === 'Дым'); r.off = run(140, 0, 0); r.end = c.smk.s; r.ks = cauS().log.filter(e => e.k.startsWith('smoke')).map(e => e.k); r.k0 = smokeK(c); return r;
    });
    assert.ok(r.a > 15 && r.b > 60 && r.s3 === 3 && r.k < .9 && r.green < 30 && r.san && r.off < 3 && r.end === 0 && r.k0 === 1, JSON.stringify(r)); assert.deepEqual([...new Set(r.ks)].sort(), ['smoke0', 'smoke1', 'smoke2', 'smoke3']); return p;
  });
  t('недовольство: ропот, требования, забастовка, надбавка возвращает людей', async b => {
    const p = await boot(b); await play(p, 14); const r = await p.evaluate(() => {
      running = false; const r = {}, L = G.lv[0], q = freeSpot(L, G.p.x + 2, G.p.y); foundColony(q % L.w, q / L.w | 0); const c = G.col[0]; for (let k = 0; k < 3; k++) { const n = makeNpc(30001 + k, -1, 'hire', new RNG(5 + k), [0, 0]); c.workers.push({ npc: n.id, at: null, mood: 20, sk: {}, lvl: 1, wage: 5, days: 3, unpaid: 0, why: ['голодает'] }); }
      const w = c.workers[0], go = n => { for (let k = 0; k < n; k++) { G.t++; unrestHour(c); } }; go(2); r.s1 = c.un.s; r.r0 = rateOf(c, w) > 0; go(22); r.s2 = c.un.s; r.mail = G.mail.some(m => /Требования/.test(m.t)); go(28); r.s3 = c.un.s; r.stop = rateOf(c, w); openUI('colony', { c }); r.btn = !!document.querySelector('.warnb button'); closeWin(); c.gold = 100; unSettle(c); r.back = rateOf(c, w) > 0; r.mood = w.mood > 30; for (const w of c.workers) w.mood = 70; go(1); r.end = c.un.s;
      w.mood = 3; w.why = []; r.p1 = packUp(c, w, G.npc[w.npc]); r.p2 = packUp(c, w, G.npc[w.npc]); const lg = cauS().log.filter(e => e.k.startsWith('un')); r.ks = lg.map(e => e.k); r.why = lg[0].why; return r;
    });
    assert.deepEqual([r.s1, r.s2, r.s3, r.stop, r.end, r.p1, r.p2], [1, 2, 3, 0, 0, false, true]); assert.ok(r.r0 && r.mail && r.btn && r.back && r.mood, JSON.stringify(r)); assert.deepEqual(r.ks, ['un1', 'un2', 'un3', 'un0']); assert.equal(r.why, 'голодает'); return p;
  });
  t('предвестники: разведчики до налёта, дрожь земли до корня, росток можно выкопать', async b => {
    const p = await boot(b); await play(p, 15); const r = await p.evaluate(() => {
      running = false; const r = {}, L = G.lv[0], q = freeSpot(L, G.p.x + 2, G.p.y); foundColony(q % L.w, q / L.w | 0); const c = G.col[0]; c.lv = 1; c.value = 400; G.threat = 40; G.raidAt = G.t + 30; scoutHour(); r.n = G.ents.filter(e => e.scout).length; scoutHour(); r.again = cauS().log.filter(e => e.k === 'scouts').length; const at = G.raidAt; killEnt(G.ents.find(e => e.scout), 1); r.delay = G.raidAt - at; r.weak = scoutK(c); G.p.x = c.x > L.w / 2 ? 5 : L.w - 6; const m0 = cauS().mem.length; raidMark('raid', c, 40); c.cnt.turret = 9; raidAway(c, 1); r.mem = cauS().mem.length - m0; r.fallen = L.o.includes(O.fallen); r.chain = cauS().log.filter(e => ['scouts', 'scoutx', 'raid', 'raidw'].includes(e.k)); r.one = new Set(r.chain.map(e => e.r)).size; r.chain = r.chain.map(e => e.k);
      const x = clamp(c.x + (c.x > L.w / 2 ? -30 : 30), 8, L.w - 9), y = clamp(c.y, 8, L.h - 9), i = L.i(x, y), j = L.i(x, y + 1); for (const k of [i, j]) { L.g[k] = GD.LAND; L.blk[k] = L.flr[k] = 0; } G.p.x = x + 3; G.p.y = y; rootStir(x, y); r.heave = L.o[i] === O.heave; r.mark = G.marks.some(m => m.omen); const go = n => { for (let k = 0; k < n; k++) { G.t++; G.raidAt = G.t + 99; causesHour(); } }; go(10); r.wait = L.o[i] === O.heave; go(30); r.root = L.o[i] === O.root; r.off = !G.marks.some(m => m.omen); breakObj(i); rootStir(x, y + 1); breakObj(j); go(40); r.none = L.o[j] !== O.root; r.ks = cauS().log.filter(e => ['tremor', 'root', 'rootx'].includes(e.k)).map(e => e.k); return r;
    });
    assert.ok(r.n === 2 && r.again === 1 && r.delay === 7 && r.weak < .9, JSON.stringify(r)); assert.deepEqual(r.chain, ['scouts', 'scoutx', 'raid', 'raidw']); assert.ok(r.one === 1 && r.mem === 1 && r.fallen && r.heave && r.mark && r.wait && r.root && r.off && r.none, JSON.stringify(r)); assert.deepEqual(r.ks, ['tremor', 'root', 'rootx', 'tremor', 'rootx']); return p;
  });
  t('метки и правила: огонь жжёт дерево, дождь гасит, соль бережёт еду, пепелище даёт грибы', async b => {
    const p = await boot(b); await play(p, 16); const r = await p.evaluate(() => {
      running = false; const r = {}, L = G.lv[0], q = freeSpot(L, G.p.x + 2, G.p.y); foundColony(q % L.w, q / L.w | 0); const c = G.col[0], has = (k, id, t) => tagsOf(k, id).has(t); r.tags = [has('i', 'plank', 'wood'), has('i', 'iron', 'metal'), has('i', 'meat', 'organic'), has('b', 'steam', 'smoke'), has('b', 'wwall', 'wood'), has('o', 'pine', 'wood'), has('o', 'root', 'spore'), has('m', 'squire', 'spore'), !has('i', 'stone', 'wood')];
      r.bad = []; for (const k in CAU_SHORT) for (const g of [...CAU_SHORT[k].g, ...CAU_SHORT[k].hit]) if (!ITEMS[g]) r.bad.push(g); for (const k in ITEMS) tagsOf('i', k); for (const d of BLK) if (d) tagsOf('b', d.id); for (const d of OBJ) if (d) tagsOf('o', d.id); for (const k in MOBS) tagsOf('m', k); for (const a of CRULES) if (!CTAGS[a[0]] || !CTAGS[a[1]]) r.bad.push(a[2]);
      const i = L.i(c.x + 9, c.y + 9); for (let y = 6; y < 13; y++) for (let x = 6; x < 13; x++) { const j = L.i(c.x + x, c.y + y); L.o[j] = 0; L.blk[j] = 0; L.g[j] = GD.LAND; } L.o[i] = O.pine; G.wx.k = 'rain'; for (let k = 0; k < 30; k++) treeBurn(L, i, 'bomb'); r.wet = L.o[i] === O.pine; G.wx.k = 'clear'; for (let k = 0; k < 40 && L.o[i] === O.pine; k++) treeBurn(L, i, 'bomb'); r.dry = L.o[i] === O.dead; r.ash = cauS().mem.some(m => m.k === 'ash'); for (let k = 0; k < 80; k++) { G.t++; G.raidAt = G.t + 99; causesHour(); } r.cap = L.o.includes(O.ashcap);
      c.store = { meat: 60, salt: 3 }; r.k = [saltK(c), c.store.salt]; c.store.salt = 0; r.k2 = saltK(c); r.k3 = saltK(c); G.p.buffs.wet = 1; r.sh = react(CT('volt'), youWet()); return r;
    });
    assert.deepEqual(r.tags, Array(9).fill(true)); assert.deepEqual(r.bad, []); assert.ok(r.wet && r.dry && r.ash && r.cap, JSON.stringify(r)); assert.deepEqual([r.k, r.k2, r.k3, r.sh], [[.66, 2], 1, 1, '.shock']); return p;
  });
  t('причины видны: раздел в вестях, слух от жителя, старый мир без журнала открывается', async b => {
    const p = await boot(b); await play(p, 17); const r = await p.evaluate(() => {
      running = false; const r = {}; for (let k = 0; k < 60; k++) cutAt(G.p.x, G.p.y, 1, 'you'); openUI('journal', { tab: 'news' }); const c = document.querySelector('.cau'); r.t = c && c.textContent; r.fs = Math.min(...[...document.querySelectorAll('.cau *')].map(e => parseFloat(getComputedStyle(e).fontSize))); closeWin(); openUI('journal', { tab: 'help' }); r.help = document.body.textContent.includes('Соль бережёт еду'); closeWin(); r.rumor = cauRumor(nearestSet(G.p.x, G.p.y)); for (let k = 0; k < 300; k++) emit('cut1', { x: 9, y: 9, n: 1 }); r.max = cauS().log.length;
      const o = JSON.parse(serialize()); delete o.g.cau; for (const q of o.g.col) { delete q.un; delete q.smk; } deserialize(o); for (let k = 0; k < 50; k++) advance(1, 1); r.ok = !!G.cau && G.cau.log.length >= 0; return r;
    });
    assert.match(r.t, /Причина: вы рубили лес/); assert.match(r.t, /Посадите саженцы/); assert.ok(r.fs >= 13 && r.help && /Слыхали/.test(r.rumor) && r.max <= 72 && r.ok, JSON.stringify(r)); return p;
  });
};
