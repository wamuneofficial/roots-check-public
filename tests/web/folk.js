'use strict';
// Биографии жителей: количество, раздача без повторов, части по доверию, просьбы, сохранение
module.exports = ({ t, boot, play, assert }) => {
  t('биографии: больше 110, пары на двух языках, последствия настоящие', async b => {
    const p = await boot(b); await play(p); const r = await p.evaluate(() => {
      running = false; const bad = [], ks = ['cache', 'root', 'town', 'rep', 'give', 'gold', 'rp', 'skill', 'san']; const chk = (s, e) => { const [k, v = ''] = e.split('='), [id, q] = v.split('*'); if (!ks.includes(k)) bad.push(s.id + ' ' + e); if (k === 'give' && !ITEMS[id] || k === 'skill' && !SKILLS[id]) bad.push(s.id + ' ' + e); if (['gold', 'rp', 'san', 'rep'].includes(k) && !(+v > 0)) bad.push(s.id + ' ' + e); void q; };
      for (const s of LIVES) { if (s.n !== 7 || s.ru.some(x => !x) || s.en.some(x => !x || /[а-яё]/i.test(x)) || s.ru.some((x, i) => ['{a}', '{t}', '{y}'].some(m => x.includes(m) && false) || x.length > 240)) bad.push(s.id); if (!s.e) continue; if (![1, 2, 3].includes(s.p)) bad.push(s.id); if (s.e === 'word') continue; if (s.e.startsWith('ask=')) { const [id, q] = s.e.slice(4).split('*'); if (!ITEMS[id] || !(+q > 0) || !s.w) bad.push(s.id + ' ' + s.e); else chk(s, s.w); } else chk(s, s.e); }
      return { n: LIVES.length, uniq: new Set(LIVES.map(s => s.id)).size, txt: new Set(LIVES.flatMap(s => s.ru)).size, bad, names: LIFE_N.length };
    });
    assert.deepEqual(r.bad, []); assert.ok(r.n >= 110 && r.uniq === r.n && r.txt >= r.n * 3 - 2 && r.names > 30, JSON.stringify(r)); return p;
  });
  t('биографии: в поселении без повторов, рассказ по доверию и дням, просьба и весть, сохранение и язык', async b => {
    const p = await boot(b); await play(p); const r = await p.evaluate(() => {
      running = false; const r = {}, S = G.lv[0].sets, all = {}; r.dup = 0; r.miss = 0; for (const s of S) { if (typeof ensureNpcs === 'function') ensureNpcs(s.id); const seen = new Set(); for (let k = 0; k < 20; k++) { const n = G.npc[s.id * 20 + k]; if (!n || !lifeHas(n)) continue; const l = lifeOf(n); if (!l) { r.miss++; continue; } if (seen.has(l.id)) r.dup++; seen.add(l.id); all[l.id] = (all[l.id] || 0) + 1; for (let q = 0; q < 3; q++) if (/[{}]|undefined/.test(lifeText(n, q))) r.miss++; } }
      r.kinds = Object.keys(all).length; r.even = Math.max(...Object.values(all));
      const n = Object.values(G.npc).find(n => n.role === 'folk'), menu = () => lifeMenu(n, D), D = { say: s => { r.said = s; }, main: () => { } }; n.life = 'foundling'; n.rel = 0; menu()[0][1](); r.shy = n.lf || 0; n.rel = 40; menu()[0][1](); r.one = n.lf; menu()[0][1](); r.wait = n.lf; G.t += 24; menu()[0][1](); r.two = n.lf; r.ask = lifeAsk(n) && lifeAsk(n).id; give('honey', 2, 1); const h = have('clothes'); menu().find(m => /Отдать/.test(m[0]))[1](); r.paid = have('clothes') - h === 1 && !lifeAsk(n);
      n.rel = 70; G.t += 24; menu()[0][1](); r.three = n.lf; r.end = lifeMenu(n, D).filter(m => /жизни|дальше/.test(m[0])).length;
      const w = Object.values(G.npc).filter(q => q.role === 'hire' && q !== n)[0]; w.life = 'bell'; w.rel = 90; for (let k = 0; k < 3; k++) { G.t += 24; lifeMenu(w, D)[0][1](); } r.to = w.lw; const m = Object.values(G.npc).find(q => q.set === w.lw), rep = G.st[w.lw].rep; lifeMenu(m, D).find(q => /Передать слова/.test(q[0]))[1](); r.word = w.lw === -1 && G.st[m.set].rep > rep;
      for (const id of ['falsemap', 'wellsong', 'beacon', 'crydknight', 'cryknight', 'taxbook']) if (LIFEM[id]) { const a = G.marks.length; lifePay(w, LIFEM[id].e); if (['falsemap'].includes(id)) r.cache = G.marks.length === a + 1 && G.lv[0].o[G.lv[0].i(G.marks[a].x, G.marks[a].y)] === O.cache; }
      const ru = lifeText(n, 0), id = n.id, life = Object.values(G.npc).map(q => q.life || '').join(); const s = serialize(); deserialize(s); r.save = G.npc[id].lf === 3 && Object.values(G.npc).map(q => q.life || '').join() === life; chooseLang('en'); r.en = !/[а-яё]/i.test(lifeText(G.npc[id], 0)); chooseLang('ru'); r.ru = lifeText(G.npc[id], 0) === ru; G.npc[id].met = 1;
      openUI('journal', { tab: 'friends' }); document.querySelector('.lifeb').click(); r.card = document.querySelectorAll('.lifec p').length; return r;
    });
    assert.equal(r.dup + r.miss, 0, JSON.stringify(r)); assert.ok(r.kinds >= 80 && r.even <= 4, JSON.stringify(r)); delete r.said; delete r.to; delete r.kinds; delete r.even;
    assert.deepEqual(r, { dup: 0, miss: 0, shy: 0, one: 1, wait: 1, two: 2, ask: 'honey', paid: true, three: 3, end: 0, word: true, cache: true, save: true, en: true, ru: true, card: 3 }); return p;
  });
};
