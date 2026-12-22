'use strict';
module.exports = ({ t, boot, play, assert }) => {
  t('темп: три цели, разделы открываются по делу, у вещи видно откуда и куда, мастерская работа', async b => {
    const p = await boot(b); await play(p); const r = await p.evaluate(() => {
      running = false; const r = {}, L = G.lv[0], q = freeSpot(L, G.p.x + 2, G.p.y), c = foundColony(q % L.w, q / L.w | 0); G.p.x = c.x + 1.5; G.p.y = c.y + 1.5; const g = hudGoals(3); r.tags = g.map(x => x.tag); r.uniq = new Set(g.map(x => x.id)).size === 3; r.two = hudGoals(2).length;
      const tabs = () => [...UI.body.querySelectorAll('.tabs button')].map(b => b.textContent.replace(/\d+$/, '')); openUI('colony', { c }); r.a = tabs(); r.later = !!UI.body.querySelector('.later'); closeWin(); G.tech.t_trade = 1; G.tech.t_guard = 1; openUI('colony', { c }); r.b = tabs(); closeWin(); delete G.tech.t_trade; openUI('colony', { c }); r.c = tabs(); closeWin();
      openUI('journal', { tab: 'goals' }); r.j = tabs(); closeWin(); G.flags.god = 1; r.god = gm() ? TABS && tabOn('j', 'stars') : 1; G.flags.god = 0;
      r.uses = Object.keys(ITEMS).filter(id => { const u = usesOf(id); return !(u.rec.length || u.blk.length || u.tech.length || u.lv.length) && !fromOf(id).length && ['raw', 'mat', 'herb'].includes(ITEMS[id].cat); }); usesUI('iron'); r.ui = UI.body.querySelectorAll('.useli').length; closeWin(); for (const id in ITEMS) { usesUI(id); closeWin(); }
      const R = RECIPES.find(r => r.out === 'sword1'); let n = 0; for (; n < 40 && !mkOn('sword1'); n++) mkTry(R); r.mk = [mkOn('sword1'), n, mkK('sword1'), G.p.dur.sword1 / ITEMS.sword1.dur]; paceT = 0; paceTick(.1); r.gone = mkOn('sword1'); return r;
    });
    assert.deepEqual(r.tags.length, 3); assert.ok(r.uniq && r.two === 2 && r.later, JSON.stringify(r)); assert.ok(!r.a.includes('Лавка') && !r.a.includes('Отряд') && r.a.includes('Обзор') && r.a.includes('Развитие'), r.a.join()); assert.ok(r.b.includes('Лавка') && r.b.includes('Отряд') && r.c.includes('Лавка'), r.b.join()); assert.ok(r.j.includes('Цели') && r.j.includes('Справка') && !r.j.includes('Звёзды'), r.j.join());
    assert.deepEqual(r.uses, []); assert.ok(r.ui > 5 && r.mk[0] && r.mk[1] <= 21 && r.mk[2] === 1.1 && Math.abs(r.mk[3] - 1.5) < .02 && !r.gone, JSON.stringify(r)); return p;
  });
  t('следы на дороге: истории впереди пути, продолжение по метке, без повторов, посев и еда сами', async b => {
    const p = await boot(b); await play(p); const r = await p.evaluate(() => {
      running = false; const r = {}, L = G.lv[0]; let put = 0, bad = 0; const S0 = [G.p.x, G.p.y]; for (let k = 0; k < 9000 && Object.keys(trackNext().seen).length < 12; k++) { const n0 = Object.keys(G.trk ? G.trk.at : {}).length; const a = k / 160; G.p.x = clamp(L.w / 2 + Math.cos(a) * (60 + k % 700 / 7), 12, L.w - 12); G.p.y = clamp(L.h / 2 + Math.sin(a) * (60 + k % 700 / 7), 12, L.h - 12); trackWalk(); const T = trackNext(); if (Object.keys(T.at).length > n0) { put++; const i = +Object.keys(T.at).find(i => !T.d?.[i]); const d = dist(i % L.w, i / L.w | 0, G.p.x, G.p.y); if (L.g[i] !== GD.LAND) bad++; trackUse(i); closeWin(); } }
      const T = trackNext(); r.seen = Object.keys(T.seen).length; r.put = put; r.bad = bad; r.marks = G.marks.filter(m => m.trk).length; const all = new Set(TRACES.map(t => t[1])); r.names = all.size === TRACES.length; r.items = TRACES.flatMap(t => Object.keys(t[3])).filter(k => !ITEMS[k]);
      const chain = TRACES.findIndex(t => t[4] === 2); T.at = {}; const i0 = trackSpot(G.p.x, G.p.y, 5, 30, 0); trackPut(chain, i0); trackUse(i0); r.next = Object.values(T.at).includes(chain + 1); closeWin(); const s = serialize(); deserialize(s); r.save = JSON.stringify(G.trk.at) === JSON.stringify(T.at) && Object.keys(G.trk.at).every(i => G.lv[0].o[i] === O['tr_' + TRACES[G.trk.at[i]][0]]);
      G.p.inv = { s_wheat: 2 }; const f = trackSpot(G.p.x, G.p.y, 3, 30, 0); resow(f, 'wheat'); r.sow = [L === G.lv[0] || lvl().data.get(f)?.crop, have('s_wheat')]; SET.autoEat = true; G.p.inv = { bread: 2, water: 1, meat: 1 }; G.p.food = 10; G.p.water = 10; autoNeeds(); r.eat = [have('bread'), have('water'), have('meat')]; SET.autoEat = false; return r;
    });
    assert.ok(r.seen >= 12 && r.bad === 0 && r.marks > 0 && r.names && r.next && r.save, JSON.stringify(r)); assert.deepEqual(r.items, []); assert.equal(r.sow[1], 1); assert.deepEqual(r.eat, [1, 0, 1]); return p;
  });
};
