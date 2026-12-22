'use strict';
module.exports = ({ t, boot, play, assert }) => {
  t('удобство: закреплённый рецепт, поиск, склад одной кнопкой', async b => {
    const p = await boot(b); await play(p); const r = await p.evaluate(() => {
      running = false; const r = {}, L = G.lv[0], q = freeSpot(L, G.p.x + 2, G.p.y), c = foundColony(q % L.w, q / L.w | 0); const i = L.i(c.x + 2, c.y); L.o[i] = 0; L.setB(i, B.chest, 255); scanColony(c); G.p.x = c.x + 1.5; G.p.y = c.y + 1.5; G.p.inv = { knife: 1 };
      const R0 = RECIPES.find(r => r.out === 'axe1'); pinSet(R0); hudTick(); r.pin = H.pin.style.display === '' && /0\/3/.test(H.pin.textContent); give('stick', 5, 1); give('stone', 5, 1); give('fiber', 5, 1); hudTick(); r.ok = H.pin.classList.contains('ok');
      r.find = recFind('удоч').some(x => x.out === 'rod') && recFind('верёвка').length > 3 && !recFind('  ').length; openUI('bag', { tab: 'craft' }); const inp = document.querySelector('input.find'); inp.focus(); inp.value = 'топор'; inp.dispatchEvent(new Event('input')); r.rows = document.querySelectorAll('.rec').length; r.foc = document.activeElement === inp; closeWin();
      give('bread', 8, 1); give('spear', 1, 1); stowAll(); r.store = [c.store.stick, c.store.bread, G.p.inv.bread, G.p.inv.spear, G.p.inv.stick || 0]; pinSet(R0); r.off = G.p.pin; return r;
    });
    assert.ok(r.pin && r.ok && r.find && r.rows > 1 && r.foc, JSON.stringify(r)); assert.deepEqual(r.store, [5, 3, 5, 1, 0]); assert.equal(r.off, null);
    await p.evaluate(() => { running = true; }); await p.keyboard.press('KeyZ'); await p.waitForFunction(() => (G.stats.meow || 0) === 1); return p;
  });
  t('кошачье: мяуканье зовёт своих и отвлекает стражу, клубок, зайчик, путник с долгом, зарисовка в рамке', async b => {
    const p = await boot(b); await play(p); const r = await p.evaluate(async () => {
      running = false; const r = {}, L = G.lv[0], q = freeSpot(L, G.p.x + 2, G.p.y), c = foundColony(q % L.w, q / L.w | 0); G.p.x = c.x + 1.5; G.p.y = c.y + 1.5; for (let y = -7; y < 8; y++) for (let x = -7; x < 8; x++) { const i = L.i(c.x + x, c.y + y); L.o[i] = 0; L.g[i] = GD.LAND; }
      ensureNpcs(0); const g = Object.values(G.npc).find(n => n.role === 'guard'); G.ents = []; const e = addNpcEnt(g, G.p.x + 6, G.p.y); G.clock = 1; meow(); const d0 = dist(e.x, e.y, G.p.x, G.p.y); for (let k = 0; k < 60; k++) { G.clock += .05; npcTick(e, .05); } r.guard = dist(e.x, e.y, G.p.x, G.p.y) < d0 - 3; e.tired = 9; e.mw = null; _meow = -1e9; meow(); r.bored = !e.mw;
      const s0 = sanityRate()[0]; curlOpt()[1](); r.curl = sanityRate()[0] > s0; G.p.moving = 1; handyTick(.05); r.un = G.p.curl === 0; G.p.moving = 0;
      G.p.inv = {}; G.p.gold = 0; c.store = {}; c.gold = 0; G.p.home = c.id; G.t = 24 * 3 + 9; for (let k = 0; k < 40 && G.aid?.st !== 2; k++) { G.t += 1; aidHour(); } r.aid = G.aid.st; aidSync(new Set()); const a = G.ents.find(e => e.npc === AIDN); r.ent = !!a; talkTo(AIDN, a); r.menu = UI.menu.length; UI.menu[0][1](); closeWin(); r.food = have('bread'); aidLeave(); r.debt = [G.aid.st, G.aid.kind]; G.t = G.aid.at + 1; for (let k = 0; k < 30 && G.aid.st !== 2; k++) { G.t += 1; aidHour(); } r.back = G.aid.st === 2 && G.aid.kind === 'back';
      give('paper', 2, 1); openUI('sketch', {}); [...UI.body.querySelectorAll('button')].find(b => b.textContent === 'Сохранить в альбом').click(); r.pic = G.pics.length === 1 && G.pics[0].img.length < 9000 && G.pics[0].img.startsWith('data:image/png'); r.len = G.pics[0]?.img.length; closeWin(); const f = L.i(c.x + 3, c.y); L.setB(f, B.frame, 255); scanColony(c); const cz = c.comfort; L.data.set(f, { pic: G.pics[0].id }); scanColony(c); r.cozy = c.comfort > cz; await picImg(G.pics[0]).decode(); r.spr = frameSpr(L.data.get(f)) !== SPR.b.frame[0]; const s = serialize(); deserialize(s); r.save = G.pics.length === 1 && G.aid.kind === 'back'; return r;
    });
    assert.ok(r.guard && r.bored && r.curl && r.un && r.aid === 2 && r.ent && r.menu === 2 && r.food >= 3 && r.back && r.pic && r.cozy && r.spr && r.save, JSON.stringify(r)); assert.deepEqual(r.debt, [3, 'back']); return p;
  });
};
