'use strict';
// ================= КАЗИНО: дом у дороги, 21, рулетка и покер. Карточный стол для своего поселения =================
// Правила игр ниже: чистые функции «состояние + ход -> новое состояние». Про окно, монеты и мир они не знают.
// Окно рисует только то, что отдают bjView и pkView: чужих закрытых карт и колоды там нет, поэтому ходы можно будет слать по сети.

// ---------- колода: карта 0..51, достоинство c % 13 (0 двойка, 12 туз), масть c / 13 | 0 ----------
const cgDeal = (packs, k, r = rnd) => { const s = new Set(), n = packs * 52; while (s.size < k) s.add(r() * n | 0); return [...s].map(v => v % 52); };

// ---------- 21: шесть колод, хозяин берёт до 17, 21 с двух карт платит 3 к 2, удвоить можно две первые карты с суммой 9, 10 или 11 ----------
const bjVal = c => c % 13 === 12 ? 11 : Math.min(10, c % 13 + 2);
function bjSum(cs) { let s = 0, a = 0; for (const c of cs) if (c != null) { const v = bjVal(c); s += v; if (v === 11) a++; } while (s > 21 && a) { s -= 10; a--; } return [s, a > 0]; } // сумма и считается ли туз за 11
const bjCan2 = cs => cs.length === 2 && bjSum(cs)[0] > 8 && bjSum(cs)[0] < 12;
const bjNat = cs => cs.length === 2 && bjSum(cs)[0] === 21, bjEnd = (s, res, k) => Object.assign(s, { ph: 'end', res, pay: s.bet * k });
function bjNew(bet, r) { const q = cgDeal(6, 40, r), s = { ph: 'me', bet, me: [q[0], q[2]], op: [q[1], q[3]], shoe: q.slice(4) }, a = bjNat(s.me), b = bjNat(s.op); return a && b ? bjEnd(s, 'push', 1) : a ? bjEnd(s, 'nat', 2.5) : b ? bjEnd(s, 'opnat', 0) : s; }
function bjAct(s0, a) { // a: hit, stand, dbl
  if (s0.ph !== 'me' || !['hit', 'stand', 'dbl'].includes(a) || a === 'dbl' && !bjCan2(s0.me)) return s0; const s = Object.assign({}, s0, { me: s0.me.slice(), op: s0.op.slice(), shoe: s0.shoe.slice() });
  if (a === 'dbl') { s.bet *= 2; s.dbl = 1; } if (a !== 'stand') s.me.push(s.shoe.shift()); const m = bjSum(s.me)[0]; if (m > 21) return bjEnd(s, 'bust', 0); if (a === 'hit' && m < 21) return s;
  while (bjSum(s.op)[0] < 17) s.op.push(s.shoe.shift()); const d = bjSum(s.op)[0]; return d > 21 ? bjEnd(s, 'opbust', 2) : m > d ? bjEnd(s, 'win', 2) : m === d ? bjEnd(s, 'push', 1) : bjEnd(s, 'lose', 0);
}
const bjView = s => ({ ph: s.ph, bet: s.bet, dbl: s.dbl, me: s.me.slice(), op: s.ph === 'me' ? [s.op[0], null] : s.op.slice(), res: s.res, pay: s.pay });
function bjPlan(v) { // спокойная игра без счёта карт: так подсказывает хозяин
  const [m, soft] = bjSum(v.me), d = bjVal(v.op[0]);
  if (soft) return m > 18 || m === 18 && d < 9 ? 'stand' : 'hit';
  if (bjCan2(v.me) && (m === 11 && d < 11 || m === 10 && d < 10 || m === 9 && d > 2 && d < 7)) return 'dbl'; return m > 16 || m > 12 && d < 7 || m === 12 && d > 3 && d < 7 ? 'stand' : 'hit';
}

// ---------- рулетка: 37 чисел. Ставки: n0..n36, red, blk, odd, even, d1..d3 ----------
const RL_RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]), RL_ORD = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const rlOdds = k => k[0] === 'n' ? 35 : k[0] === 'd' ? 2 : 1, rlSum = b => Object.values(b).reduce((s, v) => s + v, 0), rlSpin = (r = rnd) => r() * 37 | 0;
const rlHit = (k, n) => k[0] === 'n' ? +k.slice(1) === n : n > 0 && (k === 'red' ? RL_RED.has(n) : k === 'blk' ? !RL_RED.has(n) : k === 'odd' ? n % 2 === 1 : k === 'even' ? n % 2 === 0 : k[0] === 'd' && Math.ceil(n / 12) === +k[1]);
const rlBack = (b, n) => Object.keys(b).reduce((s, k) => s + (rlHit(k, n) ? b[k] * (rlOdds(k) + 1) : 0), 0); // сколько вернётся вместе со ставкой
const rlTop = b => { let m = -1e9; for (let n = 0; n < 37; n++) m = Math.max(m, rlBack(b, n)); return m - rlSum(b); }; // самый большой чистый выигрыш из возможных

// ---------- покер: техасский холдем, от 2 до 4 мест, делёж банка при ставке ва-банк ----------
// место: { id, kind: 'me' | 'bot' | 'net', st: фишки }. Откуда берётся ход, решает стол, правилам всё равно.
function pkRank(cs) { // лучшие пять карт из переданных: чем больше число, тем старше
  const n = new Array(13).fill(0), ms = [0, 0, 0, 0], sn = [0, 0, 0, 0]; let all = 0; for (const c of cs) { const v = c % 13, m = c / 13 | 0; n[v]++; ms[m] |= 1 << v; sn[m]++; all |= 1 << v; }
  const run = b => { const q = b << 1 | b >> 12 & 1; for (let h = 13; h > 3; h--) if ((q >> h - 4 & 31) === 31) return h - 1; return -1; }, pack = (k, l) => { let s = k; for (let i = 0; i < 5; i++) s = s * 13 + (l[i] || 0); return s; };
  const f = sn.findIndex(k => k > 4), sf = f < 0 ? -1 : run(ms[f]); if (sf >= 0) return pack(8, [sf]);
  const by = k => { const o = []; for (let v = 12; v >= 0; v--) if (n[v] === k) o.push(v); return o; }, one = by(1), two = by(2), tri = by(3), q4 = by(4), top = (skip, k) => { const o = []; for (let v = 12; v >= 0 && o.length < k; v--) if (n[v] && !skip.includes(v)) o.push(v); return o; };
  if (q4.length) return pack(7, [q4[0], ...top(q4.slice(0, 1), 1)]); if (tri.length && (tri.length > 1 || two.length)) return pack(6, [tri[0], Math.max(tri[1] ?? -1, two[0] ?? -1)]);
  if (f >= 0) { const o = []; for (let v = 12; v >= 0 && o.length < 5; v--) if (ms[f] >> v & 1) o.push(v); return pack(5, o); } const s = run(all); if (s >= 0) return pack(4, [s]);
  if (tri.length) return pack(3, [tri[0], ...top(tri, 2)]); if (two.length > 1) return pack(2, [two[0], two[1], ...top(two.slice(0, 2), 1)]); return two.length ? pack(1, [two[0], ...top(two, 3)]) : pack(0, one.slice(0, 5));
}
const pkKind = r => r / 371293 | 0, pkPot = s => s.seats.reduce((a, q) => a + q.put, 0), pkCan = q => !q.fold && !q.all;
function pkPut(q, n) { const a = Math.min(q.st, n); q.st -= a; q.bet += a; q.put += a; if (!q.st) q.all = 1; }
const pkFrom = (s, i, ok) => { for (let k = 1; k <= s.seats.length; k++) { const j = (i + k) % s.seats.length; if (ok(s.seats[j])) return j; } return -1; };
function pkNew(seats, btn, bb, r, rk = 0) { // btn: место сдающего, bb: большая ставка вслепую, rk: доля заведения
  const n = seats.length, deck = cgDeal(1, n * 2 + 5, r), s = { bb, btn, rk, str: 0, board: [], deck, cur: bb, min: bb, turn: -1, end: 0, rake: 0, seats: seats.map(q => ({ id: q.id, kind: q.kind, st: q.st, put: 0, bet: 0, fold: 0, all: 0, act: 0, win: 0, cards: [] })) };
  for (const q of s.seats) q.cards = [deck.shift(), deck.shift()]; const a = n === 2 ? btn : (btn + 1) % n, b = (a + 1) % n; pkPut(s.seats[a], Math.max(1, bb >> 1)); pkPut(s.seats[b], bb); return pkGo(s, b);
}
function pkGo(s, i) { // кто ходит следующим, не пора ли открыть карту или закончить
  for (; ;) {
    if (s.seats.filter(q => !q.fold).length === 1) return pkFin(s, 1); const can = s.seats.filter(pkCan), j = pkFrom(s, i, q => pkCan(q) && (!q.act || q.bet < s.cur));
    if (j >= 0 && !(can.length === 1 && can[0].bet >= s.cur)) { s.turn = j; return s; } if (s.str === 3) return pkFin(s, 2);
    s.str++; for (let k = s.str === 1 ? 3 : 1; k--;) s.board.push(s.deck.shift()); s.cur = 0; s.min = s.bb; for (const q of s.seats) q.bet = q.act = 0; i = s.btn;
  }
}
const pkLegal = (s, q = s.seats[s.turn]) => { const max = q.bet + q.st; return { need: Math.min(q.st, s.cur - q.bet), min: Math.min(max, s.cur + s.min), max, up: max > s.cur }; };
function pkAct(s0, a) { // a: { a: 'fold' | 'call' | 'raise', to }. call без долга это «чек»
  if (s0.end) return s0; const s = Object.assign({}, s0, { board: s0.board.slice(), deck: s0.deck.slice(), seats: s0.seats.map(q => Object.assign({}, q)) }), i = s.turn, q = s.seats[i], l = pkLegal(s); let k = a.a; if (k === 'raise' && !l.up) k = 'call'; if (k === 'fold' && !l.need) k = 'call';
  if (k === 'fold') q.fold = 1; else if (k === 'raise') { const to = clamp(Math.floor(a.to) || 0, l.min, l.max), inc = to - s.cur; pkPut(q, to - q.bet); if (inc >= s.min) s.min = inc; s.cur = to; for (const o of s.seats) o.act = 0; } else pkPut(q, l.need);
  q.act = 1; s.last = { i, a: k === 'call' && !l.need ? 'check' : k, n: k === 'raise' ? s.cur : l.need }; return pkGo(s, i);
}
function pkFin(s, how) { // банк делится по взносам: кто поставил меньше, спорит только за свою часть
  const L = s.seats, puts = L.map(q => q.put).sort((a, b) => b - a), over = puts[0] - puts[1]; if (over > 0) { const q = L.find(q => q.put === puts[0]); q.st += over; q.put -= over; }
  let cut = s.rake = s.board.length ? Math.min(Math.floor(pkPot(s) * s.rk), s.bb * 3) : 0, was = 0; const live = L.filter(q => !q.fold), rank = how === 2 ? new Map(live.map(q => [q, pkRank(q.cards.concat(s.board))])) : null;
  for (const lv of [...new Set(live.map(q => q.put))].sort((a, b) => a - b)) {
    let part = L.reduce((a, q) => a + Math.min(q.put, lv) - Math.min(q.put, was), 0); was = lv; const c = Math.min(cut, part); cut -= c; part -= c; const in_ = live.filter(q => q.put >= lv), best = rank ? Math.max(...in_.map(q => rank.get(q))) : 0, w = rank ? in_.filter(q => rank.get(q) === best) : in_, f = Math.floor(part / w.length); let rest = part - f * w.length;
    for (let k = 1; k <= L.length; k++) { const q = L[(s.btn + k) % L.length]; if (!w.includes(q)) continue; const v = f + (rest > 0 ? 1 : 0); if (rest > 0) rest--; q.st += v; q.win += v; }
  } if (rank) for (const [q, v] of rank) q.rank = v; s.end = how; s.turn = -1; return s;
}
// что видно с места i: свои карты, а чужие только после вскрытия
const pkView = (s, i) => ({ me: i, bb: s.bb, btn: s.btn, str: s.str, board: s.board.slice(), cur: s.cur, min: s.min, turn: s.turn, end: s.end, rake: s.rake, last: s.last, seats: s.seats.map((q, k) => Object.assign({}, q, { cards: k === i || s.end === 2 && !q.fold ? q.cards.slice() : [null, null] })) });
const PK_STY = { care: { t: .09, bluff: .03, up: .4 }, wild: { t: -.05, bluff: .24, up: .7 }, even: { t: .02, bluff: .09, up: .5 } }; // осторожный, блефующий, ровный
function pkOdds(my, board, n, r, runs = 90) { // доля банка против n случайных рук
  const used = new Uint8Array(52); for (const c of my) used[c] = 1; for (const c of board) used[c] = 1; let sum = 0; const need = 5 - board.length; for (let k = 0; k < runs; k++) { const out = [], get = () => { let c; do c = r() * 52 | 0; while (used[c]); used[c] = 1; out.push(c); return c; }, bd = board.slice(); for (let j = 0; j < need; j++) bd.push(get()); const m = pkRank(my.concat(bd)); let same = 1, lost = 0; for (let j = 0; j < n; j++) { const o = pkRank([get(), get(), ...bd]); if (o > m) lost = 1; else if (o === m) same++; } if (!lost) sum += 1 / same; for (const c of out) used[c] = 0; } return sum / runs;
}
function pkBot(v, sty = 'even', r = rnd) { // решает только по тому, что видно с его места
  const S = PK_STY[sty], q = v.seats[v.me], l = pkLegal(v, q), n = v.seats.filter((o, k) => k !== v.me && !o.fold).length, pot = pkPot(v), fair = 1 / (n + 1), press = l.need / (pot + l.need || 1); let e = pkOdds(q.cards, v.board, n, r); if (l.need > v.bb) e -= .1 * Math.min(1, press * 2); // раз ставят, значит есть с чем
  const to = k => ({ a: 'raise', to: v.cur + Math.max(v.min, Math.round(pot * k)) }), many = v.cur > v.bb * 6;
  if (!l.need) return e > fair * 1.3 + S.t && r() < S.up ? to(.45 + r() * .4) : !many && r() < S.bluff ? to(.5) : { a: 'call' };
  if (e < press + S.t && !(l.need <= v.bb / 2 && e > fair * .7)) return !many && l.need < q.st / 3 && r() < S.bluff * .4 ? to(.6) : { a: 'fold' }; return e > fair * 1.55 + S.t && r() < S.up * (many ? .4 : 1) ? to(.5 + r() * .5) : { a: 'call' };
}
// ---------- КОНЕЦ ПРАВИЛ. Дальше мир ----------

const CAS_OWN = 250, CAS_ID = 9050, CAS_W = 17, CAS_H = 12; // чужое место в L.own: у поселений номера меньше, у игрока 255
bl('cardtable', 'Карточный стол', 2, { plank: 4, cloth: 2 }, { solid: 1, comfort: 3, use: 'casown', d: 'Вечером здесь играют в покер с жителями: на монеты или просто так. Со стулом рядом поднимает настроение и считается столом для трактира.' });
bl('cas_bj', 'Стол для 21', 9, {}, { solid: 1, hp: 9e9, big: 2, use: 'cas21' }); bl('cas_rl', 'Рулетка', 9, {}, { solid: 1, hp: 9e9, big: 2, use: 'casrl' }); bl('cas_pk', 'Покерный стол', 9, {}, { solid: 1, hp: 9e9, big: 2, use: 'caspk' });
bl('cas_bar', 'Стойка казино', 9, {}, { solid: 1, hp: 9e9, use: 'casbar' }); bl('cas_shelf', 'Полка с бутылками', 9, {}, { solid: 1, hp: 9e9 }); bl('cas_lamp', 'Лампа с абажуром', 9, {}, { solid: 1, hp: 9e9, light: 7 }); bl('cas_sign', 'Вывеска казино', 9, {}, { solid: 1, hp: 9e9, light: 6, use: 'cassign' });
ROLE.host = 'Хозяин казино';
{
  const W1 = '#8a6f55', W2 = '#6d5541', W3 = '#b39372', G1 = '#3f6f4d', G2 = '#335c40', G3 = '#a9c79a', Y = '#d9a63a', R = '#a8323c', P = '#f4f1e6', side = (w, h, f) => () => { const [c, x] = mkCanvas(w, h); f((a, X, Y, W = 1, H = 1) => { x.fillStyle = a; x.fillRect(X | 0, Y | 0, W, H); }); return c; };
  const oval = (F, a, cx, cy, rx, ry, y0 = -99, y1 = 99) => { for (let y = -ry; y <= ry; y++) { if (y < y0 || y > y1) continue; const w = Math.round(rx * Math.sqrt(1 - (y / (ry + .5)) ** 2)); F(a, cx - w, cy + y, w * 2, 1); } }, card = (F, x, y, c) => { F(INK, x, y, 5, 6); F(P, x + 1, y + 1, 3, 4); if (c) F(c, x + 2, y + 2, 1, 2); }, chips = (F, x, y, c, n = 2) => { for (let k = 0; k < n; k++) { F(INK, x, y - k * 2, 5, 3); F(c, x + 1, y - k * 2, 3, 1); } };
  const leg = (F, x, y, h) => { F(INK, x, y, 4, h); F(W2, x + 1, y, 2, h - 1); };
  Object.assign(BIGD, {
    cas_bj: side(48, 34, F => { leg(F, 8, 22, 12); leg(F, 36, 22, 12); oval(F, INK, 24, 9, 24, 17, 0); oval(F, W2, 24, 8, 23, 17, 1); F(INK, 0, 7, 48, 2); oval(F, W3, 24, 7, 23, 15, 1); oval(F, G1, 24, 7, 21, 13, 1); oval(F, G2, 24, 7, 21, 13, 10); F(W3, 1, 8, 46, 1); oval(F, G3, 24, 7, 15, 9, 9); card(F, 17, 9, R); card(F, 23, 9); card(F, 21, 14, INK); card(F, 27, 13, R); chips(F, 9, 12, Y); chips(F, 34, 12, R); }),
    cas_rl: side(48, 34, F => { leg(F, 3, 22, 12); leg(F, 41, 22, 12); F(INK, 0, 7, 48, 19); F(W3, 1, 8, 46, 16); F(W2, 1, 22, 46, 3); F(G1, 3, 10, 42, 11); for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) F((x + y) % 2 ? R : INK, 23 + x * 3, 11 + y * 3, 2, 2); F(G3, 22, 20, 22, 1); oval(F, INK, 12, 14, 11, 8); oval(F, W1, 12, 14, 10, 7); for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; F(k % 2 ? R : INK, 12 + Math.cos(a) * 8, 14 + Math.sin(a) * 5.4, 2, 2); } oval(F, W3, 12, 14, 5, 3); F(Y, 11, 11, 2, 5); F(P, 17, 10); chips(F, 38, 17, Y); }),
    cas_pk: side(54, 48, F => { leg(F, 13, 34, 14); leg(F, 37, 34, 14); oval(F, INK, 27, 25, 27, 16); oval(F, W2, 27, 24, 26, 15); oval(F, INK, 27, 21, 27, 15); oval(F, W3, 27, 21, 26, 14); oval(F, G2, 27, 21, 23, 11); oval(F, G1, 27, 20, 22, 9); for (let k = 0; k < 5; k++) card(F, 14 + k * 5, 18, [R, INK, R, INK, 0][k]); chips(F, 25, 14, Y, 3); chips(F, 9, 20, R); chips(F, 40, 21, Y); card(F, 24, 28); card(F, 29, 28); }),
  });
  Object.assign(BD, {
    cardtable: F => { leg(F, 2, 24, 7); leg(F, 10, 24, 7); F(INK, 0, 15, 16, 10); F(W3, 1, 16, 14, 8); F(W2, 1, 23, 14, 1); F(G1, 2, 17, 12, 5); F(G2, 2, 21, 12, 1); card(F, 3, 16, R); card(F, 7, 17); F(Y, 13, 18, 1, 2); },
    cas_bar: F => { F(INK, 0, 14, 16, 17); F(W3, 0, 15, 16, 3); F('#7d2a35', 0, 18, 16, 12); F('#5f1f29', 0, 27, 16, 3); F(Y, 0, 19, 16, 1); F(Y, 7, 20, 1, 10); F(INK, 3, 9, 4, 6); F('#d1a04e', 4, 10, 2, 4); F(P, 4, 10, 2, 1); F(INK, 10, 11, 4, 4); F('#8fb7c9', 11, 12, 2, 2); },
    cas_shelf: F => { F(INK, 0, 3, 16, 28); F(W1, 1, 4, 14, 26); F('#3a2a24', 2, 6, 12, 7); F('#3a2a24', 2, 15, 12, 7); F('#3a2a24', 2, 24, 12, 5); for (const [x, y, c] of [[3, 7, '#7fa04e'], [6, 8, Y], [9, 7, R], [12, 8, '#8fb7c9'], [3, 17, Y], [6, 16, '#8a5a8a'], [10, 17, '#7fa04e']]) { F(c, x, y + 1, 2, 13 - 7 - (y > 14 ? y - 16 : y - 7)); F(P, x, y, 1, 1); } F(W3, 1, 13, 14, 1); F(W3, 1, 22, 14, 1); F(R, 4, 26, 3, 3); F(Y, 9, 26, 3, 3); },
    cas_lamp: F => { F(INK, 7, 12, 2, 18); F(Y, 7, 13, 1, 16); F(INK, 4, 29, 8, 2); F(INK, 2, 4, 12, 10); F('#e2606c', 4, 5, 8, 2); F(R, 3, 7, 10, 5); F('#f3c98a', 3, 12, 10, 1); F('#ffe9a8', 6, 13, 4, 1); },
    cas_sign: F => { F(INK, 6, 16, 4, 15); F(W1, 7, 16, 2, 14); F(INK, 0, 2, 16, 15); F('#2b2f3a', 1, 3, 14, 13); F(Y, 1, 3, 14, 1); F(Y, 1, 15, 14, 1); F(P, 3, 6, 6, 6); F(INK, 4, 7); F(INK, 7, 10); F(INK, 7, 7); F(INK, 4, 10); F(INK, 9, 7, 5, 7); F(R, 10, 8, 3, 5); F(P, 11, 9, 1, 3); for (let k = 0; k < 4; k++) F('#ffe9a8', 2 + k * 4, 2, 1, 1); },
  });
}
const casOn = () => !!(G && G.cas && G.cas.x != null);
// что где стоит внутри: x, y от левого верхнего угла. Гости сидят на G_, хозяин ходит вдоль H_
const CAS_IN = [['cas_shelf', 1, 1], ['cas_shelf', 2, 1], ['cas_lamp', 4, 1], ['cas_lamp', 14, 1], ['cas_shelf', 15, 1], ['cas_bar', 1, 3], ['cas_bar', 2, 3], ['cas_bj', 6, 3], ['cas_rl', 12, 3], ['chair', 5, 4], ['chair', 7, 4], ['chair', 11, 4], ['chair', 13, 4], ['cas_pk', 4, 8], ['chair', 2, 8], ['chair', 4, 6], ['chair', 6, 8], ['chair', 4, 9], ['cas_lamp', 1, 10], ['cas_lamp', 15, 10], ['table', 13, 7], ['chair', 12, 7], ['chair', 14, 7], ['hearth', 15, 5]];
const CAS_G = [[2, 8], [4, 6], [6, 8], [12, 7], [14, 7]], CAS_H_ = [[9, 2], [6, 2], [12, 2], [3, 2]];

function casFree(L, x0, y0) { for (let b = -1; b <= CAS_H + 1; b++) for (let a = -1; a <= CAS_W; a++) { if (!L.in(x0 + a, y0 + b)) return false; const i = L.i(x0 + a, y0 + b), o = L.o[i]; if (L.g[i] !== GD.LAND || L.blk[i] || L.flr[i] || L.own[i] || o && (o === O.cliff || OBJ[o].use)) return false; } return true; }
function casWay(L, x, y, px, py) { // дорожка от двери вниз и вбок до дороги
  const o = []; for (let b = y; b <= py; b++) o.push([x, b]); for (let a = x; a !== px; a += Math.sign(px - x)) o.push([a, py]); o.push([px, py]); return o.every(([a, b]) => { if (!L.in(a, b)) return false; const i = L.i(a, b); return L.g[i] >= GD.LAND && L.g[i] <= GD.BRIDGE && !L.blk[i] && L.o[i] !== O.cliff && !(L.o[i] && OBJ[L.o[i]].use); }) ? o : null;
}
function casSpot() { // место зависит только от зерна мира и от того, что игрок уже построил
  const L = G.lv[0], sd = G.o.seed, p = G.p, want = Math.min(300, L.w * .3), [sx, sy] = L.start, T = roadTree(L.sets.slice().sort((a, b) => dist(a.x, a.y, sx, sy) - dist(b.x, b.y, sx, sy))[0].id), mine = new Set(); for (const [i, w] of L.mod.w) if (w === 255) mine.add((i / L.w >> 3) * 1000 + (i % L.w >> 3));
  const own = [...mine].map(k => [k % 1000 * 8 + 4, (k / 1000 | 0) * 8 + 4]), cand = []; L.roads.forEach((r, k) => { if (T.D[r.a] < 9e8) for (let j = r.p.length * .15 | 0; j < r.p.length * .85; j++) { const [x, y] = r.p[j]; cand.push([Math.abs(dist(x, y, sx, sy) - want) + hash2(k, j, sd % 9973) * 90, x | 0, y | 0]); } }); cand.sort((a, b) => a[0] - b[0]);
  const at = q => Array.isArray(q) ? q : [q.x, q.y], off = (l, r, x, y) => (l || []).every(q => { const [a, b] = at(q); return dist(a, b, x, y) > r; });
  for (const [far, u] of [[30, 1], [24, .8], [18, .6], [12, .4]]) for (const [, x, y] of cand) {
    const near = dist(x, y, p.x, p.y) < 40 || dist(x, y, sx, sy) < 40; if (near || L.sets.some(s => dist(s.x, s.y, x, y) < s.r + far + 4)) continue;
    for (const [dx, dy] of [[-8, -13], [-8, -14], [-8, -15], [3, -12], [-CAS_W - 2, -12], [5, -12], [-CAS_W - 4, -12]]) {
      const x0 = x + dx, y0 = y + dy, cx = x0 + 8, cy = y0 + 6; if (!casFree(L, x0, y0) || L.bi[L.i(cx, cy)] === 6 || !L.sets.every(s => dist(s.x, s.y, cx, cy) > s.r + far)) continue; const w = casWay(L, cx, y0 + CAS_H, x, y); if (!w) continue;
      if (off(L.rootSpots, 30 * u, cx, cy) && off(L.ruins, 30 * u, cx, cy) && off(L.caves, 24 * u, cx, cy) && off(L.caches, 12, cx, cy) && off(G.col.map(c => [c.x, c.y]), 46, cx, cy) && off(own, 24, cx, cy)) return { x: x0, y: y0, w };
    }
  } return null;
}
function casBuild(s) {
  const L = G.lv[0], put = (a, b, id) => { const i = L.i(s.x + a, s.y + b); if (L.o[i]) L.setO(i, 0); L.setB(i, B[id], CAS_OWN); }, flo = (i, id) => { if (L.o[i]) L.setO(i, 0); L.setF(i, B[id], CAS_OWN); };
  for (let b = -1; b <= CAS_H + 1; b++) for (let a = -1; a <= CAS_W; a++) { const i = L.i(s.x + a, s.y + b), o = L.o[i]; if (o && OBJ[o].solid) L.setO(i, 0); }
  for (let b = 0; b < CAS_H; b++) for (let a = 0; a < CAS_W; a++) { const e = !a || !b || a === CAS_W - 1 || b === CAS_H - 1; flo(L.i(s.x + a, s.y + b), a === 8 && b > 4 || b === 5 || b > 5 && b < 10 && a > 1 && a < 7 ? 'carpet' : 'wfloor'); if (e) put(a, b, b === CAS_H - 1 && a === 8 ? 'wdoor' : b === CAS_H - 1 && [3, 5, 11, 13].includes(a) || b === 7 && (!a || a === CAS_W - 1) ? 'window' : 'bwall'); }
  for (const [id, a, b] of CAS_IN) { if (id === 'cas_bj' || id === 'cas_rl') { put(a - 1, b, 'filler'); put(a + 1, b, 'filler'); } if (id === 'cas_pk') for (const [q, w] of [[-1, 0], [1, 0], [-1, -1], [0, -1], [1, -1]]) put(a + q, b + w, 'filler'); put(a, b, id); }
  for (const [x, y] of s.w) { const i = L.i(x, y); if (L.g[i] === GD.LAND) flo(i, 'path'); } put(6, CAS_H, 'cas_sign'); put(10, CAS_H, 'cas_lamp');
}
function casEnsure() { // одно на мир. В старые миры встаёт при первом открытии
  if (!G || casOn() || !G.lv[0].roads || !G.lv[0].roads.length) return; const s = casSpot(); if (!s) return; casBuild(s); G.cas = { x: s.x, y: s.y, bank: CAS_BANK[G.D.id], d: casDay(), dw: 0, n: 0, h: [], f: [] }; later(rint(14, 22), '.casnews'); G.lv[0].chunks.clear();
}
const casNear = (x, y, r) => casOn() && dist(G.cas.x + 8, G.cas.y + 6, x, y) < r, casDoor = () => [G.cas.x + 8.5, G.cas.y + CAS_H + .6];
function casKn(quiet) { const C = G.cas; if (C.kn) return; C.kn = 1; const [x, y] = casDoor(); if (!G.marks.some(m => m.cas)) G.marks.push({ x: x | 0, y: y | 0, lv: 0, n: tr('Казино у дороги'), c: '#d9a63a', cas: 1 }); if (!quiet) toast(tr('На карте отмечено казино у дороги'), 'goal'); }
const casHear = n => { if (n.data && n.data.cas && casOn()) casKn(); };
on('.casnews', () => { // весть едет с почтальонами, а если дома есть ящик, хозяин шлёт приглашение
  if (!casOn() || G.cas.kn) return; const C = G.cas, s = nearestSet(C.x, C.y); addNews('event', s, tr`У дороги открыт дом с красными лампами: 21, рулетка и покер. Играют только на свои. Ближайшее поселение: ${sname(s)}.`, 0, { cas: 1 }); later(24 * 7, '.casnews');
  if (C.ml || day() < 3 || !G.col.some(c => c.cnt && c.cnt.mailbox)) return; C.ml = 1; G.mail.push({ day: day(), kind: 'event', t: tr`Приглашение. Дом у дороги: 21, рулетка, покер по вечерам. Ближайшее поселение: ${sname(s)}. В долг не играем. Червонец.` }); G.newMail = 1; casKn();
});
function casRumor(set) { if (!casOn() || G.cas.kn || !chance(.45)) return null; const s = G.lv[0].sets[set], C = G.cas; if (!s || dist(s.x, s.y, C.x, C.y) > 900) return null; casKn(); return tr`Слышали про дом у дороги? Карты, рулетка, красные лампы. Хозяина зовут Червонец. Отмечу на карте, но много с собой не берите.`; }
function casMap(x, P, u) { // игральная карта на месте булавки
  const m = MV.lv === 0 && G.marks.find(m => m.cas); if (!m) return; const [X, Y] = P(m.x + .5, m.y + .5), f = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(X + a * u, Y - 12 * u + b * u, w * u, h * u); }; f('#0d0d11', -8, -9, 16, 18); f('#f4f1e6', -6, -7, 12, 14); for (const [a, b] of [[-4, -5], [1, -5], [-4, 2], [1, 2], [-1.5, -1.5]]) f('#a8323c', a, b, 3, 3);
}

// ---------- касса, пределы и сутки казино: счёт обнуляется в десять утра ----------
const CAS_BANK = [420, 320, 220, 140], CAS_LIM = [40, 30, 18, 10], casDay = () => Math.floor((G.t - 10) / 24), casAwake = () => { const h = hourOf(); return h >= 10 || h < 5; }, casEve = () => { const h = hourOf(); return h >= 18 || h < 4; };
const casBase = () => clamp(5 + Math.floor((G.p.gold + G.col.reduce((s, c) => s + (c.gold || 0), 0)) * .04), 5, CAS_LIM[G.D.id]), casMax = () => casBase() * 5; // предел ставки растёт с достатком, выигрыш за сутки не больше пяти пределов
const casLim = () => Math.ceil(casBase() * (G.cas.low > casDay() ? .5 : 1)), casLeft = () => Math.floor(Math.max(0, Math.min(G.cas.bank, casMax() - G.cas.dw)));
function casNow() {
  const C = G.cas, d = casDay(); if (C.d === d) return C; const k = Math.min(9, d - C.d); if (C.n) { C.h.push([C.d, r1(C.dw), C.dw >= casMax() * .5 ? 1 : 0]); if (C.h.length > 6) C.h.shift(); } C.bank = Math.min(CAS_BANK[G.D.id], r1(C.bank + k * CAS_BANK[G.D.id] * .2)); C.d = d; C.dw = C.n = C.big = C.rel = 0;
  for (const id of C.f) { const n = G.npc[id]; if (n && n.gold < 30) n.gold = Math.min(30, n.gold + k * [8, 6, 4, 3][G.D.id]); }
  const l = C.h.slice(-5), [x, y] = casDoor(), e = { x, y }; if (C.low && C.low <= d) { C.low = 0; C.h = []; emit('casnorm', e); } else if (!C.low && l.filter(q => q[2]).length > 2) { C.low = d + 5; emit('caslow', e); }
  const q = C.h.slice(-3); if (!C.free && q.length > 2 && q.every(q => q[1] < 0) && d - q[0][0] < 9 && !(C.fd > d - 4)) { C.free = 1; } return C;
}
function casMove(v, house = 1) { const C = G.cas; G.p.gold = r1(G.p.gold - v); C.dw = r1(C.dw - v); if (house) C.bank = r1(C.bank + v); } // v > 0: от игрока в кассу
function casDone() { // конец раунда: счёт, привычка хозяина, слух о выигрыше и сохранение, чтобы перезагрузка не отменяла проигрыш
  const C = G.cas, h = G.npc[CAS_ID]; C.n++; G.stats.cas = (G.stats.cas || 0) + 1; if (h && (C.rel || 0) < 3) { C.rel = (C.rel || 0) + .3; relUp(h, .3); } if (!C.big && C.dw >= Math.max(10, casMax() * .6)) { C.big = 1; const [x, y] = casDoor(); emit('casbig', { x, y, n: Math.round(C.dw), set: nearestSet(x, y) }); } if (UI.box) hudTick(); saveGame();
}
function casWhy() { // почему сейчас не сыграть. null: можно
  const C = casNow(), h = G.npc[CAS_ID]; if (C.ban) return tr('Червонец с вами не играет: сначала рассчитайтесь за кассу.'); if (!h || h.dead || !casAwake()) return tr('Хозяин спит. Столы открыты с десяти утра до пяти ночи.'); if (C.bank < 10) return tr('Касса пуста. Стол откроется завтра в десять.'); if (casLeft() < 2) return tr`Сегодня вы унесли ${coins(C.dw)}. Больше дом за сутки не платит, приходите завтра.`; if (G.p.gold < 1) return tr('У вас нет монет, а в долг здесь не играют.'); return null;
}

// ---------- люди ----------
const casGone = id => { const n = G.npc[id]; return !n || n.dead || n.gone || G.col.some(c => c.workers.some(w => w.npc === id)); };
function casFolk() { // хозяин и четыре завсегдатая. Нанятого или погибшего через день сменяет новое лицо
  const C = G.cas, r = new RNG(G.o.seed + 9050 + (C.fn || 0)); if (!G.npc[CAS_ID]) { const n = makeNpc(CAS_ID, -1, 'host', r, [C.x + 9, C.y + 2]); Object.assign(n, { name: tr('Червонец'), temper: 'strict', trait: Object.keys(TRAITS)[0], cat: { seed: 4711, coat: 3, ears: 0, eyes: 1, acc: 5, wide: 1.06, inv: true }, look: { col: '#1c1b22', hood: 3, pat: 2, face: 2, eye: '#d9a63a', helm: null } }); }
  C.f = C.f.filter(id => !casGone(id)); while (C.f.length < 4) { const k = C.fn = (C.fn || 0) + 1, id = CAS_ID + 1 + (k - 1) % 40; if (C.f.includes(id) || !casGone(id)) { if (k > 400) break; continue; } const n = makeNpc(id, -1, 'folk', r, casDoor()), b = G.lv[0].sets[nearestSet(C.x, C.y)].biome; n.look.col = r.pick(CLOAKC[b]); n.name = r.pick(NAMES); n.sty = ['care', 'wild', 'even'][(k - 1) % 3]; n.gold = r.int(18, 30); C.f.push(id); }
}
function casSync(has) { // кто сейчас в доме: хозяин с десяти, гости вечером и ночью
  if (!casOn()) return; const C = casNow(), p = G.p, [x, y] = casDoor(), d = dist(x, y - 6, p.x, p.y); if (d < 15 && !C.vis) { C.vis = 1; casKn(1); addRP(8, 1); gainXp(12); toast(tr('Найдено казино: дом с красными лампами'), 'goal'); } if (d > 44) return; casFolk();
  const add = (id, at) => { if (!has.has(id) && p.comp !== id && !casGone(id) && !(G.npc[id].hurtUntil > G.t)) { const h = hourOf(), e = h >= 18 && h < 18.4 ? addNpcEnt(G.npc[id], x, y + 1) : addNpcEnt(G.npc[id], C.x + at[0] + .5, C.y + at[1] + .5); e.cas = at; } }; if (casAwake()) add(CAS_ID, CAS_H_[0]); if (casEve()) C.f.forEach((id, k) => add(id, CAS_G[k])); for (const e of G.ents) if (e.t === 'npc' && (e.npc === CAS_ID || C.f.includes(e.npc))) e.cas = e.cas || [9, 5];
}
function casPath(L, x, y, X, Y) { // обход столов по клеткам дома и двора
  const C = G.cas, x0 = C.x - 1, y0 = C.y - 1, W = CAS_W + 2, H = CAS_H + 6, id = (a, b) => (b - y0) * W + a - x0, ok = (a, b) => a >= x0 && b >= y0 && a < x0 + W && b < y0 + H && !L.solid(a, b, 'n'); if (!ok(X, Y) || x < x0 || y < y0 || x >= x0 + W || y >= y0 + H) return null; const from = new Int16Array(W * H).fill(-1), q = [[x, y]]; from[id(x, y)] = id(x, y);
  while (q.length) { const [a, b] = q.shift(); if (a === X && b === Y) { const o = []; let k = id(a, b); while (from[k] !== k) { o.push([x0 + k % W + .5, y0 + (k / W | 0) + .5]); k = from[k]; } return o.reverse(); } for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (ok(a + c, b + d) && from[id(a + c, b + d)] < 0) { from[id(a + c, b + d)] = id(a, b); q.push([a + c, b + d]); } } return null;
}
function casGoal(e, dt) { // куда идёт житель казино: [x, y, скорость] или null
  const C = G.cas, L = lvl(), host = e.npc === CAS_ID, bye = !(host ? casAwake() : casEve()); if (G.cur || !C) return null; let g = e.cas; if (host && !bye) { if ((e.ct = (e.ct || 0) - dt) < 0) { e.ct = rfloat(6, 16); e.cas = pick(CAS_H_); } g = e.cas; } if (bye) g = host ? [1, 2] : [8, CAS_H + 2];
  const X = C.x + g[0], Y = C.y + g[1]; if (dist(e.x, e.y, X + .5, Y + .5) < .35) { if (bye) e.dead = 1; else { e.cp = null; if (dist(e.x, e.y, G.p.x, G.p.y) > 2.4) setDir(e, host ? 0 : g[0] < 4 || g[0] === 12 ? 1 : g[0] === 4 ? 0 : -1, host || g[0] === 4 ? 1 : 0); } return null; }
  const k = X * 9999 + Y; if (e.ck !== k || !e.cp || !e.cp.length) { e.ck = k; e.cp = casPath(L, e.x | 0, e.y | 0, X, Y); if (!e.cp) { e.x = X + .5; e.y = Y + .5; return null; } } while (e.cp.length && dist(e.x, e.y, ...e.cp[0]) < .28) e.cp.shift(); return e.cp.length ? [...e.cp[0], 1.7] : null;
}

// ---------- карты и колесо: масти и достоинства нарисованы точками ----------
const CG_F = { 2: '.###.#...#....#..##..#...#....#####', 3: '####.....#....#.###.....#....#####.', 4: '#...##...##...######....#....#....#', 5: '######....####.....#....##...#.###.', 6: '.###.#....#....####.#...##...#.###.', 7: '#####....#...#...#...#....#....#...', 8: '.###.#...##...#.###.#...##...#.###.', 9: '.###.#...##...#.####....#....#.###.', 0: '.###.#...##...##...##...##...#.###.', 1: '..#...##....#....#....#....#...###.', J: '....#....#....#....##...##...#.###.', Q: '.###.#...##...##...##.#.##..#..##.#', K: '#...##..#.#.#..##...#.#..#..#.#...#', A: '.###.#...##...#######...##...##...#', V: '####.#...##...#####.#...##...#####.', D: '..##..#.#..#.#..#.#..#.#.######...#', T: '#####..#....#....#....#....#....#..' };
const CG_S = [['...#...', '..###..', '.#####.', '#######', '##.#.##', '...#...', '..###..'], ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'], ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'], ['..###..', '..###..', '#######', '#######', '##.#.##', '...#...', '..###..']].map(l => l.join('')); // семь на семь точек: пики, червы, бубны, трефы
const CG_C = ['#1c1b22', '#b02f3a', '#c2621c', '#2a6a4c'], CG_N = ['пики', 'черви', 'бубны', 'трефы'], CG_V = ['валет', 'дама', 'король', 'туз']; XROOTS.push(CG_N, CG_V);
const cgName = c => c == null ? tr('Закрытая карта') : `${c % 13 < 9 ? c % 13 + 2 : CG_V[c % 13 - 9]}, ${CG_N[c / 13 | 0]}`;
const cgDots = (x, s, w, X, Y, c, k = 1) => { x.fillStyle = c; for (let i = 0; i < s.length; i++) if (s[i] === '#') x.fillRect(X + i % w * k, Y + (i / w | 0) * k, k, k); };
function cgCard(c, cls = '') { // 26 на 36 точек, рубашка у закрытой
  const [v, x] = mkCanvas(26, 36), f = (a, X, Y, w, h) => { x.fillStyle = a; x.fillRect(X, Y, w, h); }; f('#1c1b22', 1, 0, 24, 36); f('#1c1b22', 0, 1, 26, 34); v.className = 'pcard ' + cls; v.setAttribute('role', 'img'); v.setAttribute('aria-label', cgName(c));
  if (c == null) { f('#7d2a35', 1, 1, 24, 34); f('#d9a63a', 3, 3, 20, 30); f('#7d2a35', 4, 4, 18, 28); for (let b = 0; b < 7; b++) for (let a = 0; a < 5; a++) if ((a + b) % 2) f('#a8434f', 4 + a * 4, 5 + b * 4, 2, 2); f('#d9a63a', 10, 18, 6, 5); for (const [a, b] of [[8, 14], [11, 12], [14, 12], [17, 14]]) f('#d9a63a', a, b, 2, 3); return v; }
  const r = c % 13, m = c / 13 | 0, C = CG_C[m], k = r === 8 ? '10' : r < 8 ? String(r + 2) : (LANG === 'ru' ? 'VDKT' : 'JQKA')[r - 9]; f('#f6f3e8', 1, 1, 24, 34); f('#d8d2bf', 1, 33, 24, 2); f('#d8d2bf', 23, 2, 2, 32);
  if (k === '10') { cgDots(x, CG_F[1], 5, 1, 3, C); cgDots(x, CG_F[0], 5, 6, 3, C); } else cgDots(x, CG_F[k], 5, 3, 3, C); cgDots(x, CG_S[m], 7, r === 8 ? 13 : 11, 3, C);
  if (r > 8 && r < 12) { // валет, дама и король: коты в шляпе, с бантом и в короне
    f(C, 6, 19, 14, 11); f(C, 6, 16, 4, 3); f(C, 16, 16, 4, 3); f('#f6f3e8', 9, 22, 2, 3); f('#f6f3e8', 15, 22, 2, 3); f('#f6f3e8', 12, 26, 2, 1); const Y = '#d9a63a'; if (r === 11) { f(Y, 8, 15, 10, 3); f(Y, 8, 13, 2, 2); f(Y, 12, 12, 2, 3); f(Y, 16, 13, 2, 2); } if (r === 10) { f(Y, 10, 29, 2, 3); f(Y, 14, 29, 2, 3); f(Y, 12, 30, 2, 1); } if (r === 9) { f(Y, 5, 16, 16, 2); f(Y, 9, 12, 8, 4); }
  } else cgDots(x, CG_S[m], 7, 6, 16, C, 2); return v;
}
const cgCalm = () => REDUCED || SET.gentle, cgRow = (cs, was = 99, cls = '') => el('div', 'hand ' + (cs.length > 5 ? 'many' : ''), cs.map((c, k) => { const v = cgCard(c, cls); if (k >= was && !cgCalm()) { v.classList.add('an'); v.style.animationDelay = (k - was) * .11 + 's'; } return v; }));
if (!SFX.card) SFX.card = () => { noise(.05, 3200, .3, .8); noise(.03, 1500, .2, 1, 'bandpass', .04); }; if (!SFX.chip) SFX.chip = () => { tone(1900, 1700, .03, 'square', .14); tone(2300, 2100, .04, 'square', .12, .045); }; if (!SFX.ball) SFX.ball = () => tone(1500, 1100, .025, 'triangle', .22);
let _rlA = null; function rlWheel(x, rot, ball, br) { // колесо 120 на 120: каждый кадр красится по готовым углам
  const N = 120; if (!_rlA) { _rlA = { a: new Float32Array(N * N), d: new Uint8Array(N * N), im: x.createImageData(N, N) }; for (let y = 0; y < N; y++) for (let k = 0; k < N; k++) { const X = k - 59.5, Y = y - 59.5, r = Math.hypot(X, Y), i = y * N + k; _rlA.a[i] = Math.atan2(Y, X) / TAU + 1; _rlA.d[i] = r > 59.4 ? 0 : r > 57.4 ? 1 : r > 48.6 ? 2 : r > 47.4 ? 3 : r > 33 ? 4 : r > 31.6 ? 3 : r > 30 ? 1 : 5; } }
  const D = _rlA.im.data, H = { ink: [28, 27, 34], w1: [138, 111, 85], w2: [109, 85, 65], w3: [179, 147, 114], y: [217, 166, 58], r: [176, 47, 58], k: [36, 34, 44], g: [47, 111, 78] }; for (let i = 0; i < N * N; i++) { const d = _rlA.d[i]; if (!d) { D[i * 4 + 3] = 0; continue; } const u = ((_rlA.a[i] - rot) % 1 + 1) % 1; let c; if (d === 1) c = H.ink; else if (d === 2) c = H.w1; else if (d === 3) c = H.y; else if (d === 4) { const q = u * 37, k = q | 0, n = RL_ORD[k]; c = q - k < .1 ? H.y : n ? RL_RED.has(n) ? H.r : H.k : H.g; } else { const q = u * 8; c = q % 2 < .22 ? H.y : (q | 0) % 2 ? H.w2 : H.w1; } D[i * 4] = c[0]; D[i * 4 + 1] = c[1]; D[i * 4 + 2] = c[2]; D[i * 4 + 3] = 255; }
  x.putImageData(_rlA.im, 0, 0); const F = (a, X, Y, w, h) => { x.fillStyle = a; x.fillRect(Math.round(X), Math.round(Y), w, h); }; F('#1c1b22', 55, 53, 10, 14); F('#1c1b22', 53, 55, 14, 10); F('#d9a63a', 55, 55, 10, 10); F('#f3dfa6', 56, 56, 4, 4); if (ball != null) { const X = 60 + Math.cos(ball * TAU) * br, Y = 60 + Math.sin(ball * TAU) * br; F('#1c1b22', X - 3, Y - 2, 6, 4); F('#1c1b22', X - 2, Y - 3, 4, 6); F('#ffffff', X - 2, Y - 2, 4, 4); }
}

// ---------- окна ----------
const casInfo = () => { const C = G.cas; return el('p', 'hint', tr`У вас ${coins(G.p.gold)}. Предел ставки ${casLim()}. Сегодня: ${C.dw > 0 ? '+' : ''}${fmt(C.dw)}, дом ещё заплатит не больше ${casLeft()}.`); };
const casKeys = l => { UI.menu = l; UI.menuKeep = 1; }, casBtns = l => { casKeys(l.map(a => [a[0], a[1]])); return el('div', 'row wrap cbtn', l.map(([t, f, c, off], k) => { const b = btn(el('span', null, el('i', 'num', k + 1), t), f, c || ''); if (off) b.disabled = true; return b; })); };
const casBets = (max, cur, f) => { const o = [1, 2, 3, 5, 10, 15, 20, 30, 40].filter(v => v < max); o.push(max); return seg(o.slice(-7).map(v => [v, v]), Math.min(cur, max), f, 'wrap'); };
const BJ_T = { nat: '21 с двух карт. Дом платит 3 к 2.', opnat: 'У хозяина 21 с двух карт.', push: 'Поровну. Ставка вернулась.', bust: 'Перебор.', opbust: 'Перебор у хозяина. Ваша взяла.', win: 'Ваша взяла.', lose: 'У хозяина больше.' }, BJ_A = { hit: 'ещё карта', stand: 'хватит', dbl: 'удвоить' }; XROOTS.push(BJ_T, BJ_A);
function casBj() {
  const no = casWhy(); if (no) return toast(no, 'info'); const C = G.cas, h = G.npc[CAS_ID], p = G.p, b = el('div', 'cas'); let s = null, bet = C.lb || 2, seen = [0, 0], lock = 0, live = 1;
  const top = () => Math.floor(Math.min(casLim(), p.gold, casLeft() / 2)), settle = () => { casMove(-s.pay); if (s.res === 'nat') G.flags.cas21 = 1; casDone(); };
  const deal = () => { if (lock || casWhy() || top() < 1) return draw(); bet = clamp(bet, 1, top()); C.lb = bet; casMove(bet); s = bjNew(bet, rnd); seen = [0, 0]; sfx('card'); if (s.ph === 'end') settle(); else saveGame(); draw(); };
  const act = a => { if (!s || s.ph !== 'me' || lock) return; if (a === 'dbl') { if (!bjCan2(s.me) || p.gold < bet) return; casMove(bet); } s = bjAct(s, a); sfx('card'); if (s.ph === 'end') { settle(); const w = s.pay > s.bet; setTimeout(() => live && sfx(w ? 'coin' : 'click'), cgCalm() ? 0 : 420); } draw(); };
  const side = (c, name, cs, was, hid) => { const [q, soft] = bjSum(cs), row = cgRow(cs, was); if (hid) { const v = row.children[1]; if (v && !cgCalm()) { v.classList.remove('an'); v.classList.add('fl'); v.style.animationDelay = '0s'; } } return el('div', 'cside', el('div', 'cwho', c, el('b', null, name), cs.length ? el('span', 'csum', tr`очки: ${q}${soft && q < 21 && cs.length ? tr(', туз за 11') : ''}`) : null), cs.length ? row : el('div', 'hand')); };
  const draw = () => {
    b.textContent = ''; const v = s && bjView(s), end = !v || v.ph === 'end', hid = v && v.ph === 'end' && seen[2]; b.append(el('div', 'felt', side(catPic(h.cat, end && v && v.pay < v.bet ? 'happy' : 'calm', 48), h.name, v ? v.op : [], seen[0], hid), side(catPic(p.cat, 'calm', 48), p.name, v ? v.me : [], seen[1]), el('p', { class: 'cres', 'aria-live': 'polite' }, !v ? tr('Наберите ближе к 21, чем хозяин, и не больше. Картинки по 10, туз 1 или 11.') : end ? tr`${BJ_T[v.res]} ${v.pay > v.bet ? '+' : ''}${fmt(r1(v.pay - v.bet))}` : tr`Ставка ${v.bet}`)));
    if (v) seen = [v.op.length, v.me.length, v.ph === 'me' ? 1 : 0]; const no = end ? casWhy() : null;
    if (!end) { const dbl = bjCan2(v.me); b.append(casBtns([[tr('Взять карту'), () => act('hit'), 'go'], [tr('Хватит'), () => act('stand')], ...(dbl ? [[tr`Удвоить: ещё ${bet}`, () => act('dbl'), '', p.gold < bet]] : [])]), h.rel >= 10 ? el('p', 'hint', tr`Хозяин подсказывает: ${BJ_A[bjPlan(v)]}.`) : null); }
    else if (no || top() < 1) b.append(el('p', 'hint', no || tr('Монет на ставку не хватает.')), casBtns([[tr('Уйти'), closeWin, 'go']])); else { bet = clamp(bet, 1, top()); b.append(casBets(top(), bet, v => { bet = v; sfx('chip'); draw(); }), casBtns([[tr`Раздать, ставка ${bet}`, deal, 'go']])); }
    b.append(casInfo()); const f = b.querySelector('.btn.go'); if (f) f.focus({ preventScroll: true });
  };
  showWin(tr('Двадцать одно'), b, { pause: 0, cls: 'caswin' }); UI.cleanup = () => { live = 0; UI.menu = null; UI.menuKeep = 0; if (s && s.ph === 'me') { s = bjAct(s, 'stand'); settle(); toast(tr`Вы встали из-за стола: ${BJ_T[s.res]}`, 'info'); } }; draw();
}
const RL_N = { red: 'Красное', blk: 'Чёрное', odd: 'Нечет', even: 'Чёт', d1: '1-12', d2: '13-24', d3: '25-36' }; XROOTS.push(RL_N); let RL_LAST = [];
function casRl() {
  const no = casWhy(); if (no) return toast(no, 'info'); const C = G.cas, p = G.p, b = el('div', 'cas'), [cv, x] = mkCanvas(120, 120), sp = el('div', { class: 'cres', 'aria-live': 'polite' }), grid = el('div', 'rgrid'), out = el('div', 'rout'), foot = el('div', 'cas rfoot'), info = el('div'), hist = el('div', 'rhist'); let bets = {}, last = null, chip = casLeft() < 72 ? 1 : 2, ph = 'bet', res = null, live = 1, rot = .1, raf = 0, skip = 0; cv.className = 'rwheel'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', tr('Колесо рулетки'));
  const color = n => n ? RL_RED.has(n) ? 'r' : 'k' : 'z', fits = q => rlSum(q) <= p.gold && Object.values(q).every(v => v <= casLim()) && rlTop(q) <= casLeft(), why = q => rlSum(q) > p.gold ? tr('Столько монет у вас нет.') : Object.values(q).some(v => v > casLim()) ? tr`Предел на одно поле: ${casLim()}.` : tr`Дом сегодня заплатит не больше ${casLeft()}. На одно число можно до ${Math.floor(casLeft() / 35)}.`;
  const put = k => { if (ph !== 'bet') return; const q = Object.assign({}, bets, { [k]: (bets[k] || 0) + chip }); if (!fits(q)) { say_(why(q)); return sfx('click'); } bets = q; sfx('chip'); draw(); }, say_ = t => { sp.textContent = t; };
  const cell = (k, t, cls) => el('button', { type: 'button', class: 'rn ' + cls, 'data-k': k, 'aria-label': tr`${k[0] === 'n' ? tr`Число ${t}` : t}. На поле ${bets[k] || 0}, платит ${rlOdds(k)} к 1`, onclick: () => put(k) }, t, bets[k] ? el('i', 'chip', bets[k]) : null);
  const spin = () => {
    if (ph !== 'bet' || !rlSum(bets) || casWhy() || !fits(bets)) return; const n = rlSpin(), pay = rlBack(bets, n), sum = rlSum(bets); casMove(sum); saveGame(); ph = 'spin'; last = bets; let paid = 0; const fin = () => { if (paid) return; paid = 1; casMove(-pay); res = { n, d: pay - sum }; RL_LAST.unshift(n); RL_LAST.length = Math.min(8, RL_LAST.length); casDone(); if (rlHit('n' + n, n) && bets['n' + n]) G.flags.casn = 1; if (!live) return toast(tr`Рулетка: ${n}. ${res.d > 0 ? '+' : ''}${fmt(res.d)}`, 'info'); bets = {}; ph = 'bet'; sfx(res.d > 0 ? 'coin' : 'click'); draw(); };
    spin.fin = fin; const k = (RL_ORD.indexOf(n) + .5) / 37, T = 3300, t0 = performance.now(), r0 = rot; let tick = -1; skip = 0; draw(); say_(tr('Ставок больше нет.')); const go = () => { if (!live) return; const u = cgCalm() || skip ? 1 : Math.min(1, (performance.now() - t0) / T), e = 1 - (1 - u) ** 2; rot = r0 + e * 1.35; const v = clamp((u - .55) / .3, 0, 1), hop = u > .6 && u < .92 ? Math.abs(Math.sin(u * 46)) * 4 * (1 - v * .7) : 0, bl = rot + k - (1 - e) * 5.2; rlWheel(x, rot, bl, 53 - v * 11 + hop); const q = Math.floor((bl - rot) * 37 / (u > .6 ? 1 : 3)); if (q !== tick) { tick = q; sfx('ball', .7); } if (u < 1) raf = requestAnimationFrame(go); else fin(); }; go();
  };
  const draw = () => {
    grid.textContent = out.textContent = foot.textContent = hist.textContent = info.textContent = ''; info.append(casInfo()); const f0 = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : 0; grid.append(cell('n0', 0, 'z')); for (let n = 1; n < 37; n++) grid.append(cell('n' + n, n, color(n) + (res && ph === 'bet' && res.n === n ? ' hit' : ''))); for (const k of ['red', 'blk', 'odd', 'even', 'd1', 'd2', 'd3']) out.append(cell(k, RL_N[k], k === 'red' ? 'r' : k === 'blk' ? 'k' : 'o')); for (const n of RL_LAST) hist.append(el('span', 'rn ' + color(n), n));
    const sum = rlSum(bets), no = ph === 'bet' ? casWhy() : null; if (ph === 'bet') say_(no || (sum ? tr`Поставлено ${sum}. Самый большой выигрыш: ${rlTop(bets)}` : res ? tr`Выпало ${res.n}. ${res.d > 0 ? '+' : ''}${fmt(res.d)}` : tr('Выберите фишку и поля. Одно число платит 35 к 1, дюжина 2 к 1, цвет и чёт с нечетом 1 к 1.')));
    if (ph === 'spin') foot.append(casBtns([[tr('Не ждать'), () => { skip = 1; }, 'go']])); else foot.append(casBets(Math.min(casLim(), Math.max(1, Math.floor(p.gold))), chip, v => { chip = v; sfx('chip'); draw(); }), casBtns([[tr('Крутить'), spin, 'go', !sum || no], ...(sum ? [[tr('Снять ставки'), () => { bets = {}; draw(); }]] : last ? [[tr('Как в прошлый раз'), () => { if (!fits(last)) return say_(why(last)); bets = Object.assign({}, last); sfx('chip'); draw(); }]] : [])]));
    const f = f0 && b.querySelector(`[data-k="${f0}"]`) || (ph === 'spin' || sum ? foot.querySelector('.btn.go') : null); if (f) f.focus({ preventScroll: true });
  };
  b.onkeydown = e => { const k = document.activeElement?.dataset?.k, st = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 9, ArrowUp: -9 }[e.key]; if (!k || !st) return; e.preventDefault(); const l = [...b.querySelectorAll('.rgrid .rn, .rout .rn')], i = l.indexOf(document.activeElement), cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length, n = l[clamp(i + (Math.abs(st) === 1 ? st : Math.sign(st) * (i ? cols : 1)), 0, l.length - 1)]; n && n.focus(); };
  b.append(el('div', 'rtop', el('div', 'rleft', cv, hist), el('div', 'felt', sp, grid, out)), foot, info); showWin(tr('Рулетка'), b, { pause: 0, wide: 1, cls: 'caswin' }); UI.cleanup = () => { live = 0; cancelAnimationFrame(raf); UI.menu = null; UI.menuKeep = 0; if (ph === 'spin') spin.fin(); }; rlWheel(x, rot); draw();
}

// ---------- покер за столом: откуда приходит ход, решает вид места ----------
const PK_H = ['старшая карта', 'пара', 'две пары', 'тройка', 'стрит', 'флеш', 'фулл-хаус', 'каре', 'стрит-флеш'], PK_D = { care: 'осторожный: ставит, когда есть с чем', wild: 'блефует и любит поднимать', even: 'ровный: считает шансы' }, PK_ST = ['до карт на столе', 'три карты', 'четвёртая карта', 'последняя карта'], PK_STY_T = { coward: 'care', strict: 'care', grump: 'care', greedy: 'wild', proud: 'wild', merry: 'wild', mad: 'wild' }; XROOTS.push(PK_H, PK_D, PK_ST);
const PK_SRC = { // (видимое с места, место, ответ): 'net' ждёт ход по сети и подключается на этапе 2
  bot: (v, seat, go, wait) => setTimeout(() => go(pkBot(v, seat.sty)), wait), me: () => { }, net: (v, seat, go) => seat.ask && seat.ask(v, go),
};
function pkTable(o) { // o: { title, tag, seats: [{ kind, name, cat, get, add, sty, npc }], bb, cap, rk, free, why, begin, done, info }. Первое место всегда у игрока за этим экраном
  const b = el('div', 'cas'); let s = null, S = [], had = [], btn = rint(0, 3), live = 1, ph = 'wait', was = 0, tick = 0, note = '', fast = 0;
  const sync = () => { s.seats.forEach((q, i) => { const d = q.st - had[i]; if (d) { S[i].add(d); had[i] = q.st; } }); if (s.end && o.rake) o.rake(s.rake); };
  const act = (i, a, n) => { if (n !== tick || !s || s.end || s.turn !== i) return; const me0 = had[0]; s = pkAct(s, a); tick++; sync(); const l = s.last; note = `${S[l.i].name}: ${l.a === 'fold' ? tr('пас') : l.a === 'check' ? tr('чек') : l.a === 'raise' ? tr`поднимает до ${l.n}` : tr`ровняет ${l.n}`}`; if (live) sfx(l.a === 'fold' || l.a === 'check' ? 'click' : 'chip'); if (i === 0 && had[0] < me0 && !s.end && !o.free) saveGame(); next(); };
  const next = () => { if (s.end) return over(); const i = s.turn, n = tick, src = S[i]; if (live) draw(); if (src.kind !== 'me') (PK_SRC[src.kind] || PK_SRC.bot)(pkView(s, i), src, a => act(i, a, n), live ? fast || s.seats[0].fold ? 140 : cgCalm() ? 260 : 620 : 0); };
  const over = () => { ph = 'end'; const me = s.seats[0], w = s.seats.map((q, i) => q.win ? i : -1).filter(i => i >= 0), d = me.st - o.start0; note = w.map(i => tr`${S[i].name} берёт ${s.seats[i].win}${s.end === 2 ? `: ${PK_H[pkKind(s.seats[i].rank)]}` : ''}`).join('. ') + (s.rake ? tr`. Доля дома ${s.rake}` : ''); if (d > 0 && s.end === 1 && s.board.length && pkKind(pkRank(me.cards.concat(s.board))) === 0 && !o.free) G.flags.casbl = 1; o.done(d, s, S); if (live) { sfx(d > 0 ? 'coin' : 'click'); draw(); } };
  const start = () => { if (o.why()) return draw(); const all = o.seats.filter((q, i) => !i || Math.floor(q.get()) >= o.bb); if (all.length < 2 || all[0].get() < o.bb) return draw(); if (o.begin) o.begin(); S = all; fast = 0; note = ''; had = S.map(q => Math.min(o.cap, Math.floor(q.get()))); btn = (btn + 1) % S.length; o.start0 = had[0]; s = pkNew(S.map((q, i) => ({ id: i, kind: q.kind, st: had[i] })), btn, o.bb, rnd, o.rk); tick++; was = 0; ph = 'play'; sfx('card'); sync(); if (!o.free) saveGame(); next(); };
  const seat = (q, i, v, big) => { const e = v && v.seats[i], me = i === 0, win = e && v.end && e.win > 0; return el('div', 'pseat' + (v && v.turn === i ? ' turn' : '') + (e && e.fold ? ' out' : '') + (win ? ' win' : ''), el('div', 'cwho', catPic(q.cat, win ? 'happy' : 'calm', 48), el('div', null, el('b', null, q.name), el('small', null, e ? tr`фишек ${e.st}` : tr`${Math.min(o.cap, Math.floor(q.get()))} на кону`))), e ? cgRow(e.cards, was ? 9 : 0, big ? '' : 'low') : null, el('small', 'pst', !e ? (me ? '' : q.kind === 'bot' && pkMet(q) ? PK_D[q.sty] : '') : e.fold ? tr('пас') : v.end === 2 && e.rank ? PK_H[pkKind(e.rank)] : e.all ? tr('ва-банк') : e.bet ? tr`ставка ${e.bet}` : v.turn === i && !me ? tr('думает') : v.btn === i ? tr('сдаёт') : '')); };
  const draw = () => {
    b.textContent = ''; const v = s && pkView(s, 0), L = s ? S : o.seats, no = ph !== 'play' ? o.why() : null; const op = el('div', 'pseats', L.slice(1).map((q, k) => seat(q, k + 1, v))); op.style.setProperty('--n', Math.max(1, L.length - 1));
    b.append(el('div', 'felt', op, el('div', 'pboard', v && v.board.length ? cgRow(v.board, was < 2 ? 0 : was - 2) : el('div', 'hand'), el('p', { class: 'cres', 'aria-live': 'polite' }, v ? tr`Банк ${pkPot(s)}, ${PK_ST[v.str]}` : tr('Две карты в лапы, пять на стол. Старше лучшая пятёрка.')), el('small', null, note)), seat(L[0], 0, v, 1))); if (v) was = v.board.length + 2;
    if (ph === 'play' && s.turn === 0) { const l = pkLegal(s), pot = pkPot(s), up = [...new Set([l.min, clamp(s.cur + Math.round(pot * .6), l.min, l.max), l.max])], my = v.board.length ? el('p', 'hint', tr`У вас: ${PK_H[pkKind(pkRank(s.seats[0].cards.concat(s.board)))]}`) : null, n = tick; b.append(...[my, casBtns([...(l.need ? [[tr('Пас'), () => act(0, { a: 'fold' }, n)]] : []), [l.need ? tr`Ровнять ${l.need}` : tr('Чек'), () => act(0, { a: 'call' }, n), 'go'], ...(l.up ? up.map(k => [k === l.max ? tr`Ва-банк: ${k}` : tr`Поднять до ${k}`, () => act(0, { a: 'raise', to: k }, n)]) : [])])].filter(Boolean)); }
    else if (ph === 'play') b.append(casBtns([[s.seats[0].fold ? tr('Доиграть быстро') : tr('Не ждать'), () => { fast = 1; const i = s.turn, n = tick; if (S[i] && S[i].kind === 'bot') act(i, pkBot(pkView(s, i), S[i].sty), n); }]]));
    else { const few = !no && (o.seats.filter((q, i) => i && Math.floor(q.get()) >= o.bb).length < 1 ? tr('Соседи проигрались. Новые монеты у них будут завтра.') : o.seats[0].get() < o.bb ? tr`Нужно хотя бы ${coins(o.bb)}.` : null); if (no || few) b.append(el('p', 'hint', no || few), casBtns([[tr('Уйти'), closeWin, 'go']])); else b.append(casBtns([[s ? tr('Следующая раздача') : tr('Сдать карты'), start, 'go'], [tr('Уйти'), closeWin]])); }
    b.append(o.info()); const f = b.querySelector('.btn.go'); if (f) f.focus({ preventScroll: true });
  };
  showWin(o.title, b, { pause: 0, wide: 1, cls: 'caswin', tag: o.tag }); UI.cleanup = () => { live = 0; UI.menu = null; UI.menuKeep = 0; if (ph !== 'play') return; let g = 0; while (!s.end && g++ < 300) { const i = s.turn; s = pkAct(s, i ? pkBot(pkView(s, i), S[i].sty) : { a: 'fold' }); } tick++; sync(); over(); toast(tr('Вы встали из-за стола и сбросили карты'), 'info'); }; draw();
}
const pkMet = q => q.npc != null && G.npc[q.npc] && (G.npc[q.npc].pkh || 0) >= 6, pkSeatOf = (id, sty) => { const n = G.npc[id]; return { kind: 'bot', npc: id, name: n.name, cat: n.cat, sty, get: () => n.gold, add: v => { n.gold = r1(n.gold + v); } }; }, pkHands = S => { for (const q of S) if (q.npc != null && G.npc[q.npc]) { const n = G.npc[q.npc]; n.pkh = (n.pkh || 0) + 1; n.met = 1; if (n.pkh % 3 === 0) relUp(n, .6); } };
function casPk() { // в доме: до трёх гостей, дом берёт двадцатую часть банка
  const no = casWhy(); if (no) return toast(no, 'info'); const C = G.cas, here = C.f.slice(0, 3).filter(id => G.ents.some(e => e.npc === id && !e.dead)); if (!here.length) return toast(tr('За столом пусто. Гости собираются с шести вечера.'), 'info'); const p = G.p; let r0 = 0;
  pkTable({ title: tr('Покер'), tag: tr('Холдем'), bb: 2, rk: .05, cap: clamp(Math.round(casLim() * 1.5), 20, 40), seats: [{ kind: 'me', name: p.name, cat: p.cat, get: () => p.gold, add: v => casMove(-v, 0) }, ...here.map(id => pkSeatOf(id, G.npc[id].sty || 'even'))], rake: v => { C.bank = r1(C.bank + v); }, why: () => casWhy() || (casEve() ? null : tr('Гости расходятся до вечера.')), done: (d, s, S) => { pkHands(S); casDone(); }, info: casInfo });
}
// ---------- свой карточный стол: играют жители, дома доли нет ----------
function casOwn(i) {
  const L = lvl(), c = colonyAt(i % L.w, i / L.w | 0), h = hourOf(), p = G.p; if (!c) return toast(tr('Столу нужен дом: поставьте его в своём поселении.'), 'info'); const l = c.workers.filter(w => !w.trip && G.npc[w.npc] && !(G.npc[w.npc].hurtUntil > G.t)).slice(0, 3), sit = f => {
    const q = l.map(w => { const n = G.npc[w.npc], s = pkSeatOf(w.npc, n.sty || PK_STY_T[n.temper] || 'even'); if (f) { let v = 40; s.get = () => v < 2 ? v = 40 : v; s.add = d => { v += d; }; } return s; }); let v = 40; pkTable({ title: tr('Покер с жителями'), tag: f ? tr('На щепки') : tr('На монеты'), bb: 2, rk: 0, cap: f ? 40 : 20, free: f, why: () => { const h = hourOf(); return h < 18 && h > 1 ? tr('Жители разошлись. За карты садятся с шести вечера до часу ночи.') : null; }, info: () => el('p', 'hint', f ? tr('Щепки ничего не стоят. Вечер за картами поднимает настроение тем, кто за столом.') : tr`У вас ${coins(p.gold)}. Играют на свои, доли дома нет.`), seats: [{ kind: 'me', name: p.name, cat: p.cat, get: () => f ? v < 2 ? v = 40 : v : p.gold, add: d => { if (f) v += d; else p.gold = r1(p.gold + d); } }, ...q], done: (d, s, S) => { pkHands(S); G.stats.cas = (G.stats.cas || 0) + 1; if (c.pkd !== day()) { c.pkd = day(); for (const w of l) w.mood = Math.min(100, w.mood + 4); p.san = Math.min(100, p.san + 4); toast(tr('Вечер за картами: жителям веселее, разум +4'), 'good'); } if (!f) saveGame(); } });
  }; if (!l.length) return toast(tr('Играть не с кем: в поселении нет свободных жителей.'), 'info'); if (h < 18 && h > 1) return toast(tr('Жители заняты. За карты садятся с шести вечера до часу ночи.'), 'info'); actionMenu(tr('Карточный стол'), [[tr('Покер на монеты'), () => sit(0)], [tr('Покер на щепки, без денег'), () => sit(1)], [tr`Кости: ${G.npc[l[0].npc].name}`, () => diceUI(l[0].npc)]]);
}
function casHour() { // раз в час: сутки дома, вечер за своим столом
  if (casOn()) casNow(); if (Math.floor(hourOf()) !== 20) return; for (const c of G.col) if (c.cnt && c.cnt.cardtable && c.cnt.chair && c.workers.length > 1) for (const w of c.workers) { w.mood = Math.min(100, w.mood + 2); const n = G.npc[w.npc]; if (n && n.gold < 20) n.gold = Math.min(20, n.gold + 2); }
}

// ---------- хозяин ----------
const CAS_HI = {
  ban: ['За лапу поймали, было дело. Садитесь, если пришли рассчитаться.', 'Касса помнит. Я тоже.'], free: ['Вам который день не везёт. Ужин за мой счёт, и давайте сегодня без ставок.'], low: ['Предел пока вполовину. Не обижайтесь: касса небольшая, а вы удачливый.'],
  bad: ['Монеты на стол, лапы на виду.', 'Играть можно. Дружить не обязательно.'], meh: ['Добрый вечер. Играем только на своё. Правила простые, касса на виду.', 'Столы открыты. Чай горячий, карты новые.'], good: ['А, это вы. Стул свободен, чай горячий.', 'Садитесь. Сегодня спокойно, это лучший вечер для карт.'], dear: ['Проходите. Ваш стул я никому не отдал.', 'Рад видеть. Начнём с чая или сразу с карт?'],
}, CAS_LIFE = ['Я водил казну большого каравана. Двенадцать лет, и ни одной недостачи. Потом мы заночевали у дороги, и кто-то достал карты.', 'К утру я проиграл чужие деньги. Все. Караван ушёл без меня, а я девять лет возвращал долг, по монете, по две.', 'Последнюю монету я отдал здесь, на этом самом месте. И построил дом, где играют только на своё. Поэтому в долг у меня не дают. Не просите, даже если очень надо.']; XROOTS.push(CAS_HI, CAS_LIFE);
function casTalk(ent) {
  const n = G.npc[CAS_ID], C = casNow(), p = G.p; n.met = 1; const D = dlgWin(n, { ent, role: ROLE.host, acts: () => main() }), hi = C.ban ? 'ban' : C.free ? 'free' : C.low ? 'low' : n.rel < -5 ? 'bad' : n.rel >= 60 ? 'dear' : n.rel >= 20 ? 'good' : 'meh', lifeN = () => n.lf || 0;
  const sit = f => () => { D.end(); f(); }, fine = Math.round(40 + (C.took || 0) * 1.5), main = () => { const k = lifeN(), need = [0, 8, 25][k]; return C.ban ? [[tr`Вернуть и заплатить штраф: ${coins(fine)}`, () => { if (p.gold < fine) return D.say(tr('Здесь не хватает. Возвращайтесь, когда соберёте.')); p.gold = r1(p.gold - fine); C.bank = r1(C.bank + (C.took || 0)); C.ban = C.took = 0; n.rel = Math.max(n.rel, -5); sfx('coin'); D.say(tr('Сошлось. Забыли. Карты там же, где были.')); D.main(); }, 'go'], [tr('Уйти'), D.end]] : [
    [tr('Сыграть в 21'), sit(casBj), 'go'], [tr('Рулетка'), sit(casRl), 'go'], casEve() ? [tr('Покер с гостями'), sit(casPk), 'go'] : null, C.free ? [tr('Принять ужин'), () => { C.free = 0; C.fd = casDay(); C.bank = Math.max(0, r1(C.bank - 20)); give('roast', 1); give('tea', 1); const [x, y] = casDoor(); emit('casfree', { x, y }); sfx('eat'); D.say(casTip() || tr('Ешьте. Монеты вернутся работой, а не картами, поверьте старому казначею.')); D.main(); }, 'go'] : null,
    k < 3 ? [k ? tr('Что было дальше?') : tr('Как вы сюда попали?'), () => { if (n.rel < need) return D.say(tr('Это длинная история. Поиграем ещё, тогда расскажу.')); D.say(CAS_LIFE[k]); n.lf = k + 1; relUp(n, 4); gainXp(5); D.main(); }, '', n.rel < need ? tr`нужно доверие: ${relName(need).toLowerCase()}` : tr`часть ${k + 1} из 3`] : null,
    [tr('Правила и пределы'), () => { D.say(tr`Скажу прямо: дом всегда чуть впереди. В рулетке из каждых ста монет у меня остаётся 2,7. В 21 при спокойной игре около одной. В покере беру двадцатую часть банка. Предел ставки ${casLim()}, больше ${casMax()} за сутки дом не платит. Выиграть можно. Жить на это нельзя.`); D.main(); }], [tr('Уйти'), D.end]]; }; D.say(pick(CAS_HI[hi])); D.main();
}
function casTip() { // ужин с пользой: цены соседнего рынка, где игрок ещё не был
  const u = nearSets(G.cas.x, G.cas.y, 620).filter(s => !G.known[s.id] && !s.visited); if (!u.length) return null; const s = pick(u), q = G.lv[0].sets[s.id]; learnPrices(s.id); if (!G.marks.some(m => m.set === s.id)) G.marks.push({ x: q.x, y: q.y, lv: 0, n: q.name, c: '#f4f4f0', set: s.id }); return tr`Ешьте. И запишите: ${q.name}, цены свежие, гости вчера привезли. Там ваши монеты заработают лучше, чем у меня.`;
}
function casBar(i) { // стойка: ужин за деньги или чужая касса
  const C = casNow(), p = G.p, h = G.npc[CAS_ID], buy = id => { const c = Math.round(ITEMS[id].price * 1.4); return [`${iname(id)}: ${coins(c)}`, () => { if (p.gold < c) return toast(tr('Монет не хватает.'), 'bad'); p.gold = r1(p.gold - c); C.bank = r1(C.bank + c); give(id, 1); sfx('coin'); toast(tr`Куплено: ${iname(id).toLowerCase()}`, 'good'); }]; };
  actionMenu(tr('Стойка'), [...(casAwake() && !C.ban ? ['roast', 'tea', 'ale'].map(buy) : []), [tr('Залезть в кассу (кража)'), () => casSteal(h)], [tr('Отойти'), () => { }]]);
}
function casSteal(h) {
  const C = G.cas, p = G.p; if (C.emp > G.t || C.bank < 5) return toast(tr('Пусто'), 'info'); const [c0, who] = detectChance(), here = G.ents.some(e => e.npc === CAS_ID && !e.dead), seen = chance(Math.max(c0, here ? p.crouch ? .6 : .9 : .35)), g = Math.min(Math.floor(C.bank), rint(10, 30)); C.bank = r1(C.bank - g); p.gold = r1(p.gold + g); C.emp = G.t + 60; C.took = (C.took || 0) + g; G.stats.stolen++; toast(tr`Из кассы взято: ${coins(g)}`, 'info'); xp('stealth', seen ? 6 : 16); if (!seen) return sfx('pick'); C.ban = 1; if (h) h.rel = Math.min(h.rel, -40); if (UI.box) closeWin(); if (!here) toast(tr('На кассе звякнул колокольчик'), 'bad'); crime(nearestSet(C.x, C.y), 1, tr('залез в кассу казино')); const e = G.ents.find(e => e.npc === CAS_ID && !e.dead) || who && G.ents.find(e => e.npc === who.id); if (e) say(e, tr('Держите кассу!'));
}
const casSign = () => { const C = casNow(); openUI('note', { title: tr('Дом у дороги'), tag: tr('Н-21'), text: [tr('21 и рулетка: с десяти утра до пяти ночи. Покер: с шести вечера до четырёх.'), tr`Предел ставки ${casLim()}. Дом платит за сутки не больше ${casMax()}. В долг не играем.`, C.ban ? tr('Ниже приписано ваше имя и слово «должен».') : tr('Хозяин: Червонец.')] }); };
function casUse(D, i) { const f = { cas21: casBj, casrl: casRl, caspk: casPk, casbar: () => casBar(i), cassign: casSign, casown: () => casOwn(i) }[D.use]; if (f) f(); }

// ---------- причины и последствия, летопись, дневник, достижения ----------
CAU_WHY.casino = 'о вашем выигрыше рассказали';
Object.assign(CAUSES, {
  casbig: { t: e => tr`Казино: о вашем выигрыше, ${coins(e.n)}, заговорили на дороге`, h: 'Кто-то мог посчитать ваши монеты. Переждите в поселении или возьмите спутника.' }, casamb: { end: 1, t: e => tr`${cauAt(e)}: на дороге ждали двое. Про выигрыш в казино они уже знали` },
  caslow: { t: () => tr('Казино: хозяин снизил предел ставки вдвое'), h: 'Три крупных выигрыша за несколько дней заметны. Через пять дней предел вернётся.' }, casnorm: { end: 1, t: () => tr('Казино: предел ставки снова прежний') }, casfree: { end: 1, t: () => tr('Казино: три дня без удачи, и хозяин накормил вас ужином') },
});
on('casbig', e => { if (!cvCalm() && chance(.6)) later(rfloat(2, 5), '.casamb', { from: e.id, n: 0 }); });
on('.casamb', o => { // засада: только в пути, не у дома и не у чужих ворот. Через полдня монеты забываются
  const p = G.p, x = p.x, y = p.y, L = G.lv[0], safe = G.cur || p.dead || cvCalm() || UI.box || L.sets.some(s => dist(s.x, s.y, x, y) < s.r + 14) || G.col.some(c => dist(c.x, c.y, x, y) < c.r + 10) || casNear(x, y, 24); if (safe) { if (o.n < 10) later(1.2, '.casamb', { from: o.from, n: o.n + 1 }); return; }
  let k = 0; for (let q = 0; q < 2; q++) { const e = spawnMobNear(11, 'bandit'); if (e) { e.st = 'chase'; e.tm = 60; k++; } } if (!k) return; emit('casamb', { x, y, set: nearestSet(x, y), why: 'casino', from: o.from }); toast(tr('Впереди двое. Они знают, сколько вы выиграли.'), 'bad'); sfx('alarm'); ruleSee('purse');
});
WRULES.purse = ['Звон монет', 'О крупном выигрыше узнают на дороге раньше, чем вы дойдёте до дома.']; CHRRI.purse = 'jewel';
DIA_F.cas = v => tr`Сидел за картами. Раздач и ставок: ${v}. Дом, конечно, впереди.`;
ACHS.push(A_('cas1', 'Дом у дороги', 'Найдите казино и сыграйте десять раз.', 'Экономика', () => casOn() && G.cas.vis && stat('cas') >= 10), A_('cas21', 'Ровно двадцать одно', 'Соберите 21 с двух карт.', 'Экономика', () => !!G.flags.cas21, { cloak: '#7d2a35' }), A_('casbl', 'Каменная морда', 'Выиграйте банк в покере без единой пары, пока все не сбросят карты.', 'Отношения', () => !!G.flags.casbl, { hid: 1 }));
