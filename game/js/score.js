'use strict';
// ================= МУЗЫКА СЛОЯМИ: у каждого края свой инструмент и лад, у эпохи свой строй, разум ниже 40 всё расстраивает =================
// нота: полутоны MIDI. s: ступени лада, ch: аккорды по два такта, ld: инструмент края
const SCORE = [
  { r: 50, s: [0, 2, 3, 5, 7, 9, 10], ch: [0, 6, 3, 4], bpm: 70, ld: 'flute' }, // лес: флейта
  { r: 55, s: [0, 2, 4, 5, 7, 9, 10], ch: [0, 6, 3, 0], bpm: 82, ld: 'lute' }, // равнины: лютня
  { r: 52, s: [0, 2, 3, 5, 7, 8, 10], ch: [0, 5, 2, 6], bpm: 60, ld: 'glass' }, // снега: стеклянные колокольчики
  { r: 50, s: [0, 1, 4, 5, 7, 8, 10], ch: [0, 1, 0, 6], bpm: 76, ld: 'reed' }, // пустыня: тростниковая дудка
  { r: 45, s: [0, 2, 3, 6, 7, 8, 11], ch: [0, 5, 0, 4], bpm: 58, ld: 'kalimba' }, // болото: калимба
  { r: 48, s: [0, 2, 4, 6, 7, 9, 11], ch: [0, 1, 4, 0], bpm: 62, ld: 'horn_' }, // горы: рог
  { r: 47, s: [0, 1, 3, 5, 6, 8, 10], ch: [0, 1, 4, 1], bpm: 52, ld: 'saw' } // гниль: пила смычком
], SCAVE = { r: 45, s: [0, 2, 3, 5, 7, 8, 10], ch: [0, 0, 5, 0], bpm: 48, ld: 'glass' };
const SCR = { g: null, t: 0, k: 0, st: null, sT: -9, mot: null, mk: '', det: 0, q: -1 };
const degN = (c, d) => c.r + c.s[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7), hzOf = n => 440 * Math.pow(2, (n - 69) / 12);
function scoreGraph() { // вход -> фильтр безумия -> шина музыки. Рядом тихое эхо
  const f = AC.createBiquadFilter(), i = AC.createGain(), d = AC.createDelay(1), b = AC.createGain(), l = AC.createBiquadFilter(), s = AC.createGain(); f.type = 'lowpass'; f.frequency.value = 9000; f.Q.value = .4; i.gain.value = .55; d.delayTime.value = .36; b.gain.value = .34; l.type = 'lowpass'; l.frequency.value = 2100; s.gain.value = SET.few ? 0 : .3; i.connect(f); f.connect(BUS.mus); if (!SET.few) { i.connect(s).connect(d).connect(l).connect(f); l.connect(b).connect(d); } SCR.g = { ac: AC, i, f };
}
// ---------- инструменты ----------
function voice(T, len, v, a, r) { const g = AC.createGain(); g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(v, T + a); g.gain.setValueAtTime(v, Math.max(T + a, T + len - r)); g.gain.exponentialRampToValueAtTime(.0004, Math.max(T + a, T + len - r) + r); g.connect(SCR.g.i); return g; }
function osc(type, hz, T, end, to, det = 0) { const o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(hz, T); o.detune.value = SCR.det + det; o.connect(to); o.start(T); o.stop(end + .05); return o; }
const lowp = (hz, to, q = .7) => { const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = hz; f.Q.value = q; f.connect(to); return f; };
const vibr = (o, T, end, hz, cents, wait) => { const l = AC.createOscillator(), g = AC.createGain(); l.frequency.value = hz; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(cents, T + wait); l.connect(g).connect(o.detune); l.start(T); l.stop(end + .05); };
const _plk = new Map(); function pluckBuf(n) { // струна по Карплусу и Стронгу: шум, который бегает по кольцу и глохнет
  let b = _plk.get(n); if (b && b.sampleRate === AC.sampleRate) return b; const sr = AC.sampleRate, N = Math.max(2, Math.round(sr / hzOf(n) - .5)), L = sr * 1.7 | 0; b = AC.createBuffer(1, L, sr); const d = b.getChannelData(0), ring = new Float32Array(N); let l = 0, m = 0; for (let i = 0; i < N; i++) { l = l * .55 + (Math.random() * 2 - 1) * .45; ring[i] = l; m += l; } m /= N; for (let i = 0; i < N; i++) ring[i] -= m; let pk = .001; for (let i = 0, j = 0; i < L; i++) { const k = (j + 1) % N, y = ring[j]; d[i] = y; ring[j] = (y + ring[k]) * .4985; j = k; if (Math.abs(y) > pk) pk = Math.abs(y); } for (let i = 0; i < L; i++) d[i] *= Math.min(1, i / 60) * (1 - i / L) / pk; if (_plk.size > 90) _plk.clear(); b._r = hzOf(n) * (N + .5) / sr; _plk.set(n, b); return b;
}
const VOX = {
  lute: (n, T, len, v) => { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = pluckBuf(n); s.playbackRate.value = s.buffer._r || 1; s.detune.value = SCR.det; g.gain.value = v * 1.25; s.connect(g).connect(SCR.g.i); s.start(T); },
  flute: (n, T, len, v) => { const g = voice(T, len, v * .8, .06, .14), o = osc('sine', hzOf(n), T, T + len, g), h = AC.createGain(); h.gain.value = .16; h.connect(g); osc('triangle', hzOf(n) * 2, T, T + len, h); vibr(o, T, T + len, 5.1, 14, .35); breath(T, len, v * .16, hzOf(n) * 2.2); },
  glass: (n, T, len, v) => { for (const [m, a, d] of [[1, 1, 1.9], [2.76, .34, 1.1], [5.4, .13, .5]]) { const g = AC.createGain(); g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(v * a, T + .005); g.gain.exponentialRampToValueAtTime(.0004, T + d); g.connect(SCR.g.i); osc('sine', hzOf(n + 12) * m, T, T + d, g); } },
  reed: (n, T, len, v) => { const g = voice(T, len, v * .8, .05, .1), o = osc('sawtooth', hzOf(n - 1), T, T + len, lowp(1500, g, 2.2)); o.frequency.exponentialRampToValueAtTime(hzOf(n), T + .09); vibr(o, T, T + len, 5.8, 26, .2); },
  kalimba: (n, T, len, v) => { for (const [m, a, d] of [[1, 1, 1.1], [3.01, .25, .22], [6.2, .1, .07]]) { const g = AC.createGain(); g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(v * a * 1.3, T + .004); g.gain.exponentialRampToValueAtTime(.0004, T + d); g.connect(SCR.g.i); osc('sine', hzOf(n) * m, T, T + d, g); } },
  horn_: (n, T, len, v) => { const L = len * 1.25, g = voice(T, L, v * .75, .2, .3), f = lowp(620, g, .8); osc('sawtooth', hzOf(n - 12), T, T + L, f, -5); osc('sawtooth', hzOf(n - 12), T, T + L, f, 6); },
  saw: (n, T, len, v) => { const L = len * 1.4, g = voice(T, L, v * .6, .3, .35), o = osc('sawtooth', hzOf(n), T, T + L, lowp(900, g, 3)); o.frequency.exponentialRampToValueAtTime(hzOf(n - .7), T + L); vibr(o, T, T + L, 3.4, 38, .3); },
  synth: (n, T, len, v) => { const g = AC.createGain(), f = lowp(2600, g, 5); f.frequency.setValueAtTime(2400, T); f.frequency.exponentialRampToValueAtTime(420, T + .22); g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(v, T + .006); g.gain.exponentialRampToValueAtTime(.0004, T + .3); g.connect(SCR.g.i); osc('square', hzOf(n), T, T + .3, f); },
  warm: (n, T, len, v) => { const g = voice(T, len, v, len * .3, len * .35), f = lowp(700, g); osc('triangle', hzOf(n), T, T + len, f, -4); if (!SET.few) osc('triangle', hzOf(n), T, T + len, f, 5); },
  sweep: (n, T, len, v) => { const g = voice(T, len, v * .5, len * .35, len * .35), f = lowp(500, g, 1.6); f.frequency.setValueAtTime(360, T); f.frequency.linearRampToValueAtTime(1150, T + len * .5); f.frequency.linearRampToValueAtTime(380, T + len); osc('sawtooth', hzOf(n), T, T + len, f, -8); if (!SET.few) osc('sawtooth', hzOf(n), T, T + len, f, 9); },
  drum: (n, T, len, v) => { const g = AC.createGain(); g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(v, T + .004); g.gain.exponentialRampToValueAtTime(.0004, T + .34); g.connect(SCR.g.i); const o = osc('sine', hzOf(n), T, T + .34, g); o.frequency.exponentialRampToValueAtTime(hzOf(n) * .52, T + .2); },
  shake: (n, T, len, v) => breath(T, .07, v, 6200, 1.2)
};
function breath(T, len, v, hz, q = 1.4) { if (!_nb) noise(.01, 900, .0002); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = _nb; s.loop = true; f.type = 'bandpass'; f.frequency.value = Math.min(9000, hz); f.Q.value = q; g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(v, T + Math.min(.03, len * .2)); g.gain.exponentialRampToValueAtTime(.0003, T + len); s.connect(f).connect(g).connect(SCR.g.i); s.start(T, Math.random() * .5); s.stop(T + len + .05); }

// ---------- что сейчас играть ----------
function scoreState() { // раз в полсекунды смотрит на мир
  const now = performance.now() / 1000; if (SCR.st && now - SCR.sT < .5) return SCR.st; SCR.sT = now; if (!G) return SCR.st = { b: 0, era: 0, night: 0, title: 1, mad: 0 }; const p = G.p, e = eraLook(), c = colonyAt(p.x, p.y);
  return SCR.st = { b: G.cur === 0 || G.cur === 3 ? curBiome() : 0, era: e === 'term' ? 2 : e === 'iron' ? 1 : 0, night: isNight() ? 1 : 0, cave: G.cur === 1, hush: G.cur === 2, town: G.cur === 0 && (!!c || G.lv[0].sets.some(s => Math.abs(s.x - p.x) < 15 && Math.abs(s.y - p.y) < 15)), war: !!G.raidLive || G.ents.some(e => (e.t === 'mob' && e.st === 'chase' || e.foe) && Math.abs(e.x - p.x) < 13 && Math.abs(e.y - p.y) < 10), mad: clamp((40 - p.san) / 40, 0, 1) * (SET.warp > 0 ? 1 : 0) };
}
const scoreLand = s => s.cave || s.hush ? SCAVE : SCORE[s.b] || SCORE[0], scoreDur = s => 30 / (scoreLand(s).bpm * (s.night && !s.war ? .88 : 1) * (s.war ? 1.3 : 1) * (1 - s.mad * .32)); // восьмая доля в секундах
function scoreMotif(c) { // мелодия: короткая мысль, её повтор и ответ
  const mk = () => { const o = []; let d = [0, 2, 4][Math.random() * 3 | 0], k = Math.random() < .4 ? 1 : 0; while (k < 16) { const l = [1, 2, 2, 3, 4][Math.random() * 5 | 0]; if (o.length && Math.random() < .2) { k += l; continue; } o.push([k, d, Math.min(l, 16 - k)]); k += l; d = clamp(d + [-2, -1, -1, 1, 1, 2, 3][Math.random() * 7 | 0], -2, 8); } return o; }, A = mk(), B = mk(); return [A, A, B, A.map((n, i) => i === A.length - 1 ? [n[0], 0, 4] : n)];
}
const PLK = [[0, 3, 6], [0, 2, 3, 5, 6], [0, 1, 2, 3, 4, 5, 6, 7]], ARP = [0, 2, 4, 7, 4, 2, 4, 9];
function scoreStep(s, k, T) { // одна восьмая: 24 такта по кругу, из них 16 играют все, 8 дышит один фон
  const c = scoreLand(s), bar = k >> 3, q = k & 7, full = bar < 16 || s.war, du = scoreDur(s), ch = c.ch[(bar >> 1) & 3], key = s.b + '|' + !!s.cave; SCR.det = -s.mad * 55 + (s.mad ? Math.sin(T * .8) * 48 * s.mad : 0); if (SCR.mk !== key || k === 0) { SCR.mk = key; SCR.mot = scoreMotif(c); }
  if (s.hush) { if (q === 0 && bar % 4 === 0) for (const d of [0, 1]) VOX.saw(degN(c, d) - 12, T, du * 26, .05); return; } // Пустота: музыки нет, лишь далёкий смычок. Гул и сердце живут отдельно
  if (q === 0 && bar % 2 === 0) { const L = du * 17, pad = s.era === 2 && !s.cave ? 'sweep' : 'warm'; for (const d of s.cave ? [0, 4] : [0, 2, 4]) VOX[pad](degN(c, ch + d) - (s.cave ? 12 : 0), T, L, s.cave ? .1 : .085); if (s.mad > .15) VOX.saw(degN(c, ch) + 1, T + du * 3, du * 9, .07 * s.mad); }
  if (s.cave) { if (full && Math.random() < .09) VOX.glass(degN(c, [0, 2, 4, 6][Math.random() * 4 | 0] + ch), T, 1, .07); return; }
  if (s.war) { if ([0, 3, 6].includes(q)) VOX.drum(q ? 45 : 40, T, 0, q ? .3 : .45); if (q % 2) VOX.shake(0, T, 0, .07); if (q === 0) VOX.horn_(degN(c, ch), T, du * 4, .11); if (q === 4) VOX.lute(degN(c, ch) - 12, T, 1, .2); return; }
  if (full && (q === 0 || bar % 2 && q === 5)) s.era === 2 ? VOX.synth(degN(c, ch) - 24, T, 1, .13) : VOX.lute(degN(c, ch) - 12, T, 1, .2);
  if (full && PLK[s.era].includes(q) && !(s.night && Math.random() < .4) && !(q === 0 && s.era < 2)) s.era === 2 ? VOX.synth(degN(c, ch + ARP[(q + bar) & 7]), T, 1, s.night ? .035 : .05) : VOX.lute(degN(c, ch + ARP[q]), T, 1, (s.night ? .09 : .13) * (.8 + Math.random() * .4));
  if (s.town && !s.night) { if (q === 0 || q === 3 || q === 6 && bar % 2) VOX.drum(q ? 50 : 43, T, 0, q ? .16 : .24); if (s.era > 0 && (q === 2 || q === 6)) VOX.shake(0, T, 0, .07); if (s.era === 1 && full && q % 2 && Math.random() < .5) VOX.lute(degN(c, ch + ARP[(q * 3 + bar) & 7]) + 12, T, 1, .06); }
  if (bar < 16 && (bar >> 2) % (s.night ? 2 : 4) < (s.night ? 1 : 3)) { const st = k & 15, m = SCR.mot[(bar >> 1) & 3]; for (const n of m) if (n[0] === st && !(s.night && Math.random() < .25)) VOX[c.ld](degN(c, ch + n[1]) + (c.ld === 'kalimba' || c.ld === 'horn_' ? 12 : c.r > 53 ? 0 : 12), T + Math.random() * .012, du * n[2] * .95, c.ld === 'lute' ? .2 : .13); }
}
function scoreTick() { // ставит ноты на треть секунды вперёд, поэтому рывок кадра музыку не рвёт
  if (MUTE || !AC || AC.state !== 'running' || !SET.volM) return; if (!SCR.g || SCR.g.ac !== AC) scoreGraph(); const now = AC.currentTime, s = scoreState(); if (SCR.t < now - .05) SCR.t = now + .06; const q = Math.round(s.mad * 8); if (q !== SCR.q) { SCR.q = q; SCR.g.f.frequency.setTargetAtTime(9000 * Math.pow(.085, q / 8), now, .8); }
  for (let n = 0; n < 6 && SCR.t < now + .34; n++) { try { scoreStep(s, SCR.k, SCR.t); } catch (e) { if (!SCR.err) { SCR.err = 1; console.error(e); } } SCR.t += scoreDur(s); SCR.k = (SCR.k + 1) % 192; }
}
// ---------- короткие голоса событий поверх музыки ----------
const cueAt = (list, vox, gap, v) => { if (MUTE || !AC || AC.state !== 'running' || !G || !SET.volM) return; if (!SCR.g || SCR.g.ac !== AC) scoreGraph(); const c = scoreLand(scoreState()), T = AC.currentTime + .05, d = SCR.det; SCR.det = 0; list.forEach((n, k) => VOX[vox](degN(c, n), T + k * gap, gap * (k === list.length - 1 ? 4 : 1.1), v)); SCR.det = d; };
const CUES = { raid: () => { cueAt([0, 4, 0], 'horn_', .5, .3); cueAt([-7, -7, -7, -7], 'drum', .25, .5); }, raidw: () => cueAt([0, 2, 4, 7], 'horn_', .26, .26), raidl: () => cueAt([4, 2, 1, 0], 'saw', .5, .16), un3: () => cueAt([1, 0, 1, 0], 'saw', .34, .14), slain: () => cueAt([0, 4, 7], 'glass', .2, .16) };
for (const k in CUES) on(k, CUES[k]);
