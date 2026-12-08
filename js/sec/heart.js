// Раздел «Сердце и ЭКГ»: сердечный цикл (диаграмма Виггерса), ЭКГ, потенциалы сердца.
// Все тексты, нормы и параметры моделей — в js/data/heart.js (проверить преподавателю).
import { addStrings, t, tr, onLang, lang, shuffle, esc } from '../i18n.js';
import { subTabs, h, scoreText } from '../ui.js';
import * as D from '../data/heart.js';

addStrings(D.UI.ru, D.UI.en);
addStrings({ hr_vT: 'ТК', hr_vP: 'ЛК', hr_vA: 'АК', hr_vM: 'МК', hr_PTs: 'Лёг. ствол', hr_VC: 'Полые вены', hr_PV: 'Лёг. вены' },
  { hr_vT: 'T', hr_vP: 'P', hr_vA: 'A', hr_vM: 'M', hr_PTs: 'Pulm. tr.', hr_VC: 'Venae cavae', hr_PV: 'Pulm. veins' });

/* ============================ Общие помощники ============================ */
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => (1 - Math.cos(Math.PI * clamp(u, 0, 1))) / 2;
const deg = Math.PI / 180;
const rnd = (a, b) => a + Math.random() * (b - a);
const cssv = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const fmt = (x, d = 2) => { const s = Number(x).toFixed(d); return lang === 'en' ? s : s.replace('.', ','); };
const SVGNS = 'http://www.w3.org/2000/svg';
function sv(tag, attrs = {}, parent) {
  const e = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.append(e);
  return e;
}
/** Подогнать canvas под размер на экране (с учётом devicePixelRatio). null, если canvas скрыт. */
function fit(cv) {
  const r = cv.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: r.width, h: r.height };
}
/** Плавная кривая через точки (Катмулл — Ром), открытая цепочка. */
function crPath(pts) {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}
let audioCtx = null;
function thump(freq, dur, gain) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const a = audioCtx, now = a.currentTime;
    const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
    o.type = 'triangle'; o.frequency.setValueAtTime(freq, now); o.frequency.exponentialRampToValueAtTime(freq * 0.6, now + dur);
    f.type = 'lowpass'; f.frequency.value = 260;
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(gain, now + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(f).connect(g).connect(a.destination); o.start(now); o.stop(now + dur + 0.02);
  } catch { /* звук необязателен */ }
}

/* ---------- Вопросы с вариантами (общий виджет) ---------- */
function makeQuiz(el, list) {
  const st = { order: shuffle([...list.keys()]), i: 0, ok: 0, done: 0, chosen: null, perm: null };
  function newPerm() { st.perm = shuffle([...list[st.order[st.i]].opts.keys()]); st.chosen = null; }
  newPerm();
  function render() {
    if (st.i >= st.order.length) {
      el.innerHTML = `<div class="q-score">${scoreText(st.ok, st.done)}</div><p class="muted">${t('hr_qDone')}</p><button class="primary">${t('again')}</button>`;
      el.querySelector('button').onclick = () => { st.order = shuffle([...list.keys()]); st.i = 0; st.ok = 0; st.done = 0; newPerm(); render(); };
      return;
    }
    const q = list[st.order[st.i]];
    el.innerHTML = `<div class="q-score">${scoreText(st.ok, st.done)}</div><p class="hr-q">${tr(q, 'q')}</p><div class="opts"></div><div class="hr-qres"></div>`;
    const box = el.querySelector('.opts');
    st.perm.forEach((k) => {
      const b = document.createElement('button'); b.innerHTML = tr(q.opts[k]); b.dataset.k = k;
      if (st.chosen !== null) { b.disabled = true; if (k === q.a) b.classList.add('right'); else if (k === st.chosen) b.classList.add('wrong'); }
      b.onclick = () => answer(k);
      box.append(b);
    });
    if (st.chosen !== null) {
      const ok = st.chosen === q.a;
      const r = el.querySelector('.hr-qres');
      r.innerHTML = `<div class="result ${ok ? 'ok' : 'bad'}"><h3>${ok ? t('right') : t('wrong')}</h3><p>${tr(q, 'why')}</p><button class="primary">${t('hr_qNext')}</button></div>`;
      r.querySelector('button').onclick = () => { st.i++; if (st.i < st.order.length) newPerm(); render(); };
    }
  }
  function answer(k) { if (st.chosen !== null) return; st.chosen = k; st.done++; if (k === list[st.order[st.i]].a) st.ok++; render(); }
  onLang(render); render();
  return { st, render, answer, correct: () => list[st.order[st.i]]?.a };
}

/* ============================ Генератор ЭКГ ============================ */
// Каждая волна — «диполь» (3D-вектор: x — влево, y — вниз, z — вперёд) с гауссовым профилем во времени.
// Напряжение в отведении = проекция вектора на ось отведения. Поэтому II = I + III выполняется автоматически.
const LEADS_LIMB = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF'];
const LEADS_CHEST = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
function leadVec(name) {
  const E = D.ECG;
  if (name in E.limb) { const a = E.limb[name] * deg, g = name.startsWith('aV') ? Math.sqrt(3) / 2 : 1; return [g * Math.cos(a), g * Math.sin(a), 0]; }
  const a = E.chest[name] * deg; return [E.chestGain * Math.cos(a), 0, E.chestGain * Math.sin(a)];
}
const vF = (ang, amp, z = 0) => [amp * Math.cos(ang * deg), amp * Math.sin(ang * deg), z];
const qtOf = (rr) => D.QT_MODEL.qtK * Math.pow(rr, D.QT_MODEL.qtExp);
/** Комплексы одного сокращения. b: { pOn?, pAng?, pAmp?, tQ?, axis?, rAmp?, qt?, wide?, wAng? } */
function beatComps(b, out = []) {
  const E = D.ECG.beat;
  if (b.pOn != null) {
    const amp = b.pAmp ?? E.pAmp, ang = b.pAng ?? E.pAxis, c = b.pOn + E.pDur / 2;
    out.push({ t: c, s1: 0.019, s2: 0.019, v: vF(ang, amp, 0.03) });
  }
  if (b.tQ != null) {
    const ax = b.axis ?? E.axis, A = b.rAmp ?? E.rAmp, q = b.tQ, qt = b.qt ?? 0.38;
    if (!b.wide) {
      out.push({ t: q + 0.012, s1: 0.0065, s2: 0.0065, v: [-0.14, -0.04, 0.22] });                 // перегородка
      out.push({ t: q + 0.034, s1: 0.0105, s2: 0.009, v: vF(ax - 20, 0.8 * A, 0.15) });             // основная масса
      out.push({ t: q + 0.047, s1: 0.009, s2: 0.0105, v: vF(ax + 20, 0.6 * A, -0.75) });            // задне-базальные отделы
      out.push({ t: q + 0.068, s1: 0.0085, s2: 0.008, v: [-0.16, -0.2, -0.3] });                    // основание
      out.push({ t: q + qt - 0.085, s1: 0.05, s2: 0.035, v: vF(0.5 * ax + 25, b.tAmp ?? E.tAmp, 0.18) }); // T
    } else { // широкий комплекс из желудочкового очага
      const w = b.wAng ?? -100;
      out.push({ t: q + 0.045, s1: 0.022, s2: 0.02, v: vF(w, 1.15, 0.55) });
      out.push({ t: q + 0.105, s1: 0.02, s2: 0.022, v: vF(w + 40, 0.55, 0.25) });
      out.push({ t: q + Math.max(qt, 0.42) - 0.1, s1: 0.06, s2: 0.045, v: vF(w + 180, 0.5, -0.2) });
    }
  }
  return out;
}
function makeStrip(beats, fib = null) {
  const comps = []; beats.forEach((b) => beatComps(b, comps));
  comps.sort((a, b) => a.t - b.t);
  return { beats, comps, fib, rTimes: beats.filter((b) => b.tQ != null).map((b) => b.tQ + (b.wide ? 0.045 : 0.04)) };
}
function ecgVal(strip, L, tt) {
  let v = 0;
  const cs = strip.comps;
  // двоичный поиск ближайших компонентов (окно ±0,3 с)
  let lo = 0, hi = cs.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (cs[m].t < tt - 0.3) lo = m + 1; else hi = m; }
  for (let i = lo; i < cs.length && cs[i].t < tt + 0.3; i++) {
    const c = cs[i], d = tt - c.t, s = d < 0 ? c.s1 : c.s2;
    if (d * d > 20 * s * s) continue;
    v += (c.v[0] * L[0] + c.v[1] * L[1] + c.v[2] * L[2]) * Math.exp(-0.5 * (d / s) ** 2);
  }
  if (strip.fib) {
    const f = strip.fib, p = 0.35 * L[0] + 0.6 * L[1] + 0.25 * L[2];
    let s = 0; for (const k of f.waves) s += k.a * Math.sin(2 * Math.PI * k.f * tt + k.ph);
    v += p * f.amp * s * (0.75 + 0.25 * Math.sin(2 * Math.PI * 0.37 * tt));
  }
  return v;
}
// Генераторы учебных ритмов. Возвращают ленту длительностью dur (с) с запасом по краям.
function sinusBeats({ hr, dur, pq = 0.16, jitter = 0.012, rrFn = null, start = -1.3 }) {
  const out = []; let tq = start + rnd(0, 0.3); let prev = 60 / hr;
  while (tq < dur + 1) {
    out.push({ tQ: tq, pOn: tq - pq, qt: qtOf(prev) });
    const rr = rrFn ? rrFn(tq) : (60 / hr) * (1 + jitter * (Math.random() * 2 - 1));
    prev = rr; tq += rr;
  }
  return out;
}
function genRhythm(id, dur = 10) {
  const R = D.RHYTHMS.find((r) => r.id === id), g = R.gen;
  const hr = g.hr ? Math.round(rnd(g.hr[0], g.hr[1])) : 0;
  let beats = [], fib = null;
  if (id === 'nsr' || id === 'sbrad') beats = sinusBeats({ hr, dur, pq: id === 'sbrad' ? 0.17 : 0.16 });
  else if (id === 'stach') beats = sinusBeats({ hr, dur, pq: 0.13 });
  else if (id === 'sarr') {
    const rr0 = 60 / hr, ph = rnd(0, 6.28);
    beats = sinusBeats({ hr, dur, jitter: 0, rrFn: (tq) => rr0 * (1 + g.depth * Math.sin(2 * Math.PI * tq / g.resp + ph)) });
  } else if (id === 'av1') beats = sinusBeats({ hr, dur, pq: rnd(g.pq[0], g.pq[1]) });
  else if (id === 'pvc') {
    const s = sinusBeats({ hr, dur }); const rr = 60 / hr;
    const ks = new Set(); let k = 2 + Math.floor(rnd(0, 3)); while (k < s.length - 1) { if (s[k].tQ > 0.3 && s[k].tQ < dur - 0.6) ks.add(k); k += 4 + Math.floor(rnd(0, 3)); }
    const wAng = Math.random() < 0.5 ? -100 : 115;
    s.forEach((b, i) => {
      if (ks.has(i)) {
        beats.push({ pOn: b.pOn });                                       // синусовый P «спрятан», не проводится
        beats.push({ tQ: s[i - 1].tQ + g.coupling * rr, wide: true, wAng, qt: 0.42 });
      } else beats.push(b);
    });
  } else if (id === 'pac') {
    const rr = 60 / hr, pq = 0.16; let tq = -1.2 + rnd(0, 0.3), n = 0, prev = rr; const next = 2 + Math.floor(rnd(0, 2));
    let nextPac = next;
    while (tq < dur + 1) {
      if (n === nextPac && tq > 0.5 && tq < dur - 1) {
        const last = beats[beats.length - 1];
        const pOn = last.pOn + g.coupling * rr;                            // преждевременный P′
        beats.push({ pOn, pAng: 15, pAmp: 0.12, tQ: pOn + 0.15, qt: qtOf(g.coupling * rr) });
        tq = pOn + rr + pq;                                                // синусовый узел «перезапущен»
        nextPac = n + 4 + Math.floor(rnd(0, 2));
      } else {
        beats.push({ tQ: tq, pOn: tq - pq, qt: qtOf(prev) }); prev = rr; tq += rr * (1 + 0.01 * (Math.random() * 2 - 1));
      }
      n++;
    }
  } else if (id === 'av2') {
    const pp = 60 / hr; const pat = Math.random() < 0.6 ? [0.18, 0.27, 0.32, null] : [0.18, 0.3, null];
    let p = -1.6 + rnd(0, 0.3), i = Math.floor(rnd(0, pat.length)), lastQ = -3;
    while (p < dur + 1) {
      const pq = pat[i % pat.length];
      if (pq == null) beats.push({ pOn: p });
      else { const tq = p + pq; beats.push({ pOn: p, tQ: tq, qt: qtOf(tq - lastQ > 2 ? pp : tq - lastQ) }); lastQ = tq; }
      p += pp; i++;
    }
  } else if (id === 'av3') {
    const ar = Math.round(rnd(g.atr[0], g.atr[1])), vr = Math.round(rnd(g.ven[0], g.ven[1]));
    const pp = 60 / ar, rr = 60 / vr, wide = vr < 40;
    for (let p = -1.5 + rnd(0, pp); p < dur + 1; p += pp) beats.push({ pOn: p });
    for (let q = -1.5 + rnd(0, rr); q < dur + 1; q += rr) beats.push({ tQ: q, qt: qtOf(rr), wide, wAng: 75 });
    beats.sort((a, b) => (a.pOn ?? a.tQ) - (b.pOn ?? b.tQ));
    return { strip: makeStrip(beats), hr: vr, atrialRate: ar };
  } else if (id === 'af') {
    let q = -1.3 + rnd(0, 0.4), prev = 0.8;
    while (q < dur + 1) { beats.push({ tQ: q, qt: qtOf(prev) }); prev = rnd(g.rr[0], g.rr[1]) * 0.6 + rnd(g.rr[0], g.rr[1]) * 0.4; q += prev; }
    fib = { amp: 0.06, waves: [0, 1, 2, 3].map(() => ({ f: rnd(5.8, 9.5), a: rnd(0.5, 1), ph: rnd(0, 6.28) })) };
  }
  return { strip: makeStrip(beats, fib), hr };
}

/* ---------- Миллиметровка ---------- */
const PAPER = { bg: '#FFF7F5', minor: '#F5D2D0', major: '#E39A98', ink: '#1B2430' };
function drawPaper(ctx, x0, y0, w, hgt, pxmm) {
  ctx.fillStyle = PAPER.bg; ctx.fillRect(x0, y0, w, hgt);
  ctx.lineWidth = 1;
  if (pxmm >= 2.4) {
    ctx.strokeStyle = PAPER.minor; ctx.beginPath();
    for (let x = 0; x <= w; x += pxmm) { const X = Math.round(x0 + x) + 0.5; ctx.moveTo(X, y0); ctx.lineTo(X, y0 + hgt); }
    for (let y = 0; y <= hgt; y += pxmm) { const Y = Math.round(y0 + y) + 0.5; ctx.moveTo(x0, Y); ctx.lineTo(x0 + w, Y); }
    ctx.stroke();
  }
  ctx.strokeStyle = PAPER.major; ctx.beginPath();
  for (let x = 0; x <= w + 0.1; x += 5 * pxmm) { const X = Math.round(x0 + x) + 0.5; ctx.moveTo(X, y0); ctx.lineTo(X, y0 + hgt); }
  for (let y = 0; y <= hgt + 0.1; y += 5 * pxmm) { const Y = Math.round(y0 + y) + 0.5; ctx.moveTo(x0, Y); ctx.lineTo(x0 + w, Y); }
  ctx.stroke();
}
/** Кривая отведения: t0 — время у левого края, pps — пикселей в секунду, base — изолиния, pmv — пикселей на мВ. */
function drawLead(ctx, strip, L, t0, x0, x1, base, pps, pmv, color = PAPER.ink, lw = 1.5) {
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.beginPath();
  for (let x = x0; x <= x1; x += 0.5) {
    const y = base - ecgVal(strip, L, t0 + (x - x0) / pps) * pmv;
    if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}
function drawCal(ctx, x, base, pxmm) { // калибровочный импульс 1 мВ = 10 мм
  ctx.strokeStyle = PAPER.ink; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.moveTo(x, base); ctx.lineTo(x + pxmm, base); ctx.lineTo(x + pxmm, base - 10 * pxmm); ctx.lineTo(x + 4 * pxmm, base - 10 * pxmm); ctx.lineTo(x + 4 * pxmm, base); ctx.lineTo(x + 5 * pxmm, base); ctx.stroke();
}

/* ============================ 1. Сердечный цикл ============================ */
const PH_IDS = D.PHASES.map((p) => p.id);
// кумулятивная доля выброса за период изгнания: поток ~ u^0.6 (1−u)^1.2 (пик в начале)
const EJ = (() => { const n = 200, c = [0]; let s = 0; for (let i = 1; i <= n; i++) { const u = (i - 0.5) / n; s += u ** 0.6 * (1 - u) ** 1.2; c.push(s); } return c.map((x) => x / s); })();
const ejCum = (u) => { const x = clamp(u, 0, 1) * 200, i = Math.floor(x); return i >= 200 ? 1 : lerp(EJ[i], EJ[i + 1], x - i); };

function cycleModel(hr) {
  const C = D.CYCLE, P = C.ph, V = C.vol, pr = C.pr;
  const RR = 60 / hr;
  const sys = clamp(C.sys0 - C.sysSlope * (hr - C.hrBase), 0.18, 0.45);
  const dia = RR - sys, k = sys / C.sys0, f = Math.sqrt(dia / C.dia0), fc = clamp(f, 0.45, 1.2);
  const d = { async: P.async * k, ivc: P.ivc * k, rej: P.rej * k };
  d.sej = sys - d.async - d.ivc - d.rej;
  d.proto = P.proto * fc; d.ivr = P.ivr * fc;
  const win = dia - d.proto - d.ivr;
  d.asys = Math.min(P.asys * clamp(f, 0.5, 1.1), 0.5 * win);
  const passive = win - d.asys;
  d.rfill = Math.min(P.rfill * fc, passive); d.sfill = passive - d.rfill;
  const b = [0]; for (const id of PH_IDS) b.push(b[b.length - 1] + d[id]);
  const tau = V.tauRapid * fc, tauA = V.tauAtrial * Math.min(f, 1);
  const Vp = (tp) => V.passive * (1 - Math.exp(-tp / tau)) + V.passiveSlow * (1 - Math.exp(-tp / V.tauSlow));
  const Ap = (ta) => V.atrialKick * (1 - Math.exp(-ta / tauA));
  const esv = V.esv, edv = esv + Vp(passive) + Ap(d.asys), svol = edv - esv;
  const aoDia = pr.aoDia + pr.aoDiaSlope * (hr - C.hrBase), aoSys = aoDia + svol / pr.compliance;
  const m = { hr, RR, sys, dia, d, b, Vp, Ap, esv, edv, sv: svol, ef: svol / edv, co: (svol * hr) / 1000, aoDia, aoSys, passive,
    ev: { avClose: b[1], aoOpen: b[2], aoClose: b[5], avOpen: b[6] } };
  m.pk = aoSys + 3;
  m.lvEs = aoDia + (m.pk - aoDia) * 0.5; m.aoEs = m.lvEs + 3; m.aoCl = m.aoEs - 6;
  // ЭКГ (II отведение) для трёх соседних циклов
  const pq = D.CYCLE.ecg.pq - 0.0004 * (hr - C.hrBase), tq = D.CYCLE.ecg.qrsOnset, qt = b[5] + 0.005 - tq;
  const beats = [-1, 0, 1].map((n) => ({ tQ: tq + n * RR, pOn: tq - pq + n * RR, qt }));
  m.ecg = makeStrip(beats);
  return m;
}
const LII = leadVec('II');
/** Значения всех кривых в момент tau (с от начала систолы желудочков). */
function cycleAt(m, tau) {
  const b = m.b, pr = D.CYCLE.pr;
  let i = 0; while (i < 8 && tau >= b[i + 1]) i++;
  const u = clamp((tau - b[i]) / (b[i + 1] - b[i] || 1), 0, 1);
  const ue = clamp((tau - b[2]) / (b[4] - b[2]), 0, 1);
  let lv, la, vol, ao = null;
  const lvEd = 6 + 4 * Math.sin(Math.PI * 0.8), laEd = 6.5 + 4.5 * Math.sin(Math.PI * 0.8);
  const hump = (x) => (x < 0.35 ? Math.sin((Math.PI / 2) * x / 0.35) : 1 - 0.5 * ((x - 0.35) / 0.65) ** 1.6);
  const g = (x) => (x < 0.55 ? 4 * Math.sin(Math.PI * x / 0.55) : -3 * Math.sin((Math.PI / 2) * (x - 0.55) / 0.45));
  switch (PH_IDS[i]) {
    case 'async': lv = lerp(lvEd, 9.5, ease(u)); la = lerp(laEd, 7, ease(u)); vol = m.edv; break;
    case 'ivc': lv = 9.5 + (m.aoDia - 9.5) * u ** 1.5; la = 7 + 1.5 * Math.sin(Math.PI * u); vol = m.edv; break;
    case 'rej': case 'sej':
      lv = m.aoDia + (m.pk - m.aoDia) * hump(ue); ao = lv - g(ue);
      la = ue < 0.3 ? 7 - 4 * Math.sin((Math.PI / 2) * ue / 0.3) : 3 + 6 * (ue - 0.3) / 0.7;
      vol = m.edv - m.sv * ejCum(ue); break;
    case 'proto': lv = m.lvEs - 14 * u ** 1.5; ao = m.aoEs - 6 * u; la = 9 + u; vol = m.esv; break;
    case 'ivr': { const l0 = m.lvEs - 14, l1 = pr.laV, e = Math.exp(-3);
      lv = l1 + (l0 - l1) * (Math.exp(-3 * u) - e) / (1 - e); la = 10 + (pr.laV - 10) * u; vol = m.esv; break; }
    case 'rfill': { const e = Math.exp(-4);
      lv = u < 0.4 ? pr.laV + (3 - pr.laV) * Math.sin((Math.PI / 2) * u / 0.4) : 3 + Math.sin((Math.PI / 2) * (u - 0.4) / 0.6);
      la = 5 + (pr.laV - 5) * (Math.exp(-4 * u) - e) / (1 - e); vol = m.esv + m.Vp(tau - b[6]); break; }
    case 'sfill': lv = 4 + 2 * u; la = 5 + 1.5 * u; vol = m.esv + m.Vp(tau - b[6]); break;
    default: lv = 6 + 4 * Math.sin(Math.PI * u * 0.8); la = 6.5 + 4.5 * Math.sin(Math.PI * u * 0.8);
      vol = m.esv + m.Vp(m.passive) + m.Ap(tau - b[8]);
  }
  if (ao === null) { // диастолический спад давления в аорте + инцизура и дикротическая волна
    const dd = tau >= b[5] ? tau - b[5] : tau + m.RR - b[5], DD = m.RR - b[5] + b[2], tw = 1.2;
    const e = Math.exp(-DD / tw);
    ao = m.aoDia + (m.aoCl - m.aoDia) * (Math.exp(-dd / tw) - e) / (1 - e);
    if (dd < 0.02) ao -= 6 * Math.sin(Math.PI * dd / 0.02);
    else if (dd < 0.08) ao += 3 * Math.sin(Math.PI * (dd - 0.02) / 0.06);
  }
  return { i, u, lv, la, ao, vol, ecg: ecgVal(m.ecg, LII, tau) };
}
/** ФКГ: тоны как пачки колебаний (I, II крупные; III, IV малые). */
function pcgAt(m, tau) {
  let v = 0;
  const burst = (t0, dur, amp, f1, f2) => {
    const u = (tau - t0) / dur; if (u <= 0 || u >= 1) return 0;
    const env = Math.sin(Math.PI * u) ** 1.3 * (1 - 0.35 * u);
    return amp * env * (0.65 * Math.sin(2 * Math.PI * f1 * tau) + 0.35 * Math.sin(2 * Math.PI * f2 * tau + 1.3));
  };
  const e = m.ev, b = m.b;
  v += burst(e.avClose - 0.012, 0.11, 1, 46, 71);
  v += burst(e.aoClose - 0.004, 0.07, 0.8, 74, 112);
  v += burst(b[7] - 0.03, 0.05, 0.16, 28, 36);
  v += burst(b[8] + 0.25 * m.d.asys, 0.04, 0.13, 24, 31);
  return v;
}

function initCycle(pane, hooks) {
  pane.innerHTML = `
  <div class="layout-2 hr-cycle">
    <section class="bench hr-bench">
      <div class="hr-cyc-top">
        <div class="hr-heartbox">
          <svg class="hr-heart" viewBox="0 0 310 350" role="img"></svg>
          <div class="hr-phase-now"><span class="hr-dot"></span><b class="hr-ph-name"></b><div class="hr-ph-grp"></div><div class="hr-ph-valves"></div></div>
        </div>
        <div class="hr-monbox"><canvas class="hr-mon" tabindex="0"></canvas></div>
      </div>
      <div class="hr-ctrls">
        <button class="hr-dk hr-play"></button>
        <button class="hr-dk hr-stepb"></button>
        <span class="hr-dklabel"></span>
        <span class="hr-speeds" role="group"></span>
        <span class="hr-model-note"></span>
      </div>
    </section>
    <aside class="panel">
      <div class="h hr-l-hr"></div>
      <div class="hr-slider-row"><input type="range" class="hr-hr" min="${D.CYCLE.hrMin}" max="${D.CYCLE.hrMax}" step="1" value="${D.CYCLE.hrBase}"><span class="num hr-hrv"></span></div>
      <p class="muted hr-hrnote"></p>
      <div class="hr-stats"></div>
      <div class="hr-toggles">
        <label class="hr-chk"><input type="checkbox" class="hr-evts" checked> <span class="hr-l-ev"></span></label>
        <label class="hr-chk"><input type="checkbox" class="hr-low"> <span class="hr-l-low"></span></label>
        <label class="hr-chk"><input type="checkbox" class="hr-snd"> <span class="hr-l-snd"></span></label>
      </div>
      <details class="method"><summary class="hr-l-norms"></summary><table class="hr-norms"></table></details>
      <div class="h hr-l-tasks" style="margin-top:18px"></div>
      <div class="chips hr-taskmode" role="radiogroup">
        <label><input type="radio" name="hr-tm" value="click" checked><span class="hr-l-click"></span></label>
        <label><input type="radio" name="hr-tm" value="quiz"><span class="hr-l-quiz"></span></label>
      </div>
      <div class="hr-clickbox"></div>
      <div class="hr-quizbox" hidden></div>
    </aside>
  </div>`;
  const $ = (s) => pane.querySelector(s);
  const svg = $('.hr-heart'), cv = $('.hr-mon');
  const heart = buildHeart(svg);
  const st = {
    m: cycleModel(D.CYCLE.hrBase), pending: null, simT: 0, cycStart: 0, running: true, speed: 1,
    showEv: true, low: false, sound: false, N: 0, W: 2.0, col: 0, nextColT: 0, buf: null, lastTau: 0,
    task: null, taskList: shuffle([...D.CLICK_TASKS.keys()]), taskI: 0, answer: null, okN: 0, doneN: 0,
  };
  const speeds = [[1, '×1'], [0.25, '×¼'], [0.1, '×⅒']];
  const spBox = $('.hr-speeds');
  speeds.forEach(([v, l]) => { const b = document.createElement('button'); b.className = 'hr-dk hr-sp'; b.textContent = l; b.dataset.v = v; b.onclick = () => { st.speed = v; markSpeed(); }; spBox.append(b); });
  function markSpeed() { spBox.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === st.speed))); }
  markSpeed();

  // ---------- буфер развёртки (как у прикроватного монитора) ----------
  function ensureBuf(n) {
    if (st.buf && st.N === n) return;
    st.N = n; st.W = n < 420 ? 1.4 : 2.0; st.buf = { lv: new Float32Array(n), ao: new Float32Array(n), la: new Float32Array(n), vol: new Float32Array(n), ecg: new Float32Array(n),
      pmin: new Float32Array(n), pmax: new Float32Array(n), ph: new Int8Array(n), tau: new Float32Array(n), m: new Array(n) };
    backfill();
  }
  function writeCol(c, tau, m) {
    const B = st.buf, v = cycleAt(m, tau);
    B.lv[c] = v.lv; B.ao[c] = v.ao; B.la[c] = v.la; B.vol[c] = v.vol; B.ecg[c] = v.ecg; B.ph[c] = v.i; B.tau[c] = tau; B.m[c] = m;
    const dt = st.W / st.N; let mn = 0, mx = 0;
    for (let k = 0; k < 6; k++) { const p = pcgAt(m, tau - dt / 2 + (k / 5) * dt); mn = Math.min(mn, p); mx = Math.max(mx, p); }
    B.pmin[c] = mn; B.pmax[c] = mx;
  }
  const colTime = (c, sweep) => sweep * st.W + ((c + 0.5) / st.N) * st.W;
  function syncCycle(tt) {
    while (tt - st.cycStart >= st.m.RR) { st.cycStart += st.m.RR; if (st.pending) { st.m = st.pending; st.pending = null; } }
  }
  function backfill() {
    if (!st.N) return;
    const curCol = Math.floor(((st.simT % st.W) / st.W) * st.N);
    for (let c = 0; c < st.N; c++) {
      const back = ((curCol - c + st.N) % st.N) * (st.W / st.N);
      const tt = st.simT - back; let tau = (tt - st.cycStart) % st.m.RR; if (tau < 0) tau += st.m.RR;
      writeCol(c, tau, st.m);
    }
    st.col = (curCol + 1) % st.N;
    const sweep = Math.floor(st.simT / st.W);
    st.nextColT = colTime(st.col, st.col === 0 ? sweep + 1 : sweep);
  }
  function advance(dt) {
    const T = st.simT + dt;
    let guard = 0;
    while (st.nextColT <= T && guard++ < 5000) {
      syncCycle(st.nextColT);
      writeCol(st.col, st.nextColT - st.cycStart, st.m);
      st.col = (st.col + 1) % st.N;
      st.nextColT += st.W / st.N;
    }
    const prevTau = st.simT - st.cycStart;
    st.simT = T; syncCycle(T);
    const tau = st.simT - st.cycStart;
    if (st.sound && st.speed === 1 && st.running) {
      const e = st.m.ev; const crossed = (x) => (tau >= prevTau ? prevTau < x && tau >= x : prevTau < x || tau >= x);
      if (crossed(e.avClose)) thump(48, 0.13, 0.5);
      if (crossed(e.aoClose)) thump(75, 0.08, 0.35);
    }
  }
  function curTau() { return st.simT - st.cycStart; }

  // ---------- рисование монитора ----------
  const LM = 44; // левое поле под шкалы
  function layout(w, hh) {
    const top = 4, band = 18, gap = 8, avail = hh - top - band - gap * 4 - 4;
    const pH = avail * 0.42, vH = avail * 0.18, eH = avail * 0.22, fH = avail * 0.18;
    let y = top; const L = { band: [y, band] }; y += band + gap;
    L.p = [y, pH]; y += pH + gap; L.v = [y, vH]; y += vH + gap; L.e = [y, eH]; y += eH + gap; L.f = [y, fH];
    L.x0 = LM; L.x1 = w - 8; return L;
  }
  function drawMon() {
    const F = fit(cv); if (!F) return;
    const { ctx, w, h: hh } = F;
    const N = Math.max(60, Math.floor(w - LM - 8));
    ensureBuf(N);
    const L = layout(w, hh), B = st.buf, cw = (L.x1 - L.x0) / N;
    const col = { red: cssv('--tr-red'), amber: cssv('--tr-amber'), blue: cssv('--tr-blue'), violet: cssv('--tr-violet'), ecg: cssv('--tr-ecg'), grid: cssv('--tr-grid'), grid2: cssv('--tr-grid-2'), soft: cssv('--bench-soft'), ink: cssv('--bench-ink') };
    ctx.fillStyle = cssv('--bench-2') || '#15212F'; ctx.fillRect(0, 0, w, hh);
    const cur = (st.col - 1 + N) % N, gapC = Math.max(3, Math.round(10 / cw));
    const inGap = (c) => { const k = (c - cur + N) % N; return k > 0 && k <= gapC; };
    const X = (c) => L.x0 + (c + 0.5) * cw;
    // сетка по времени: 0,2 с
    ctx.strokeStyle = col.grid; ctx.lineWidth = 1; ctx.beginPath();
    for (let s = 0; s <= st.W + 1e-6; s += 0.2) { const x = Math.round(L.x0 + (s / st.W) * (L.x1 - L.x0)) + 0.5; ctx.moveTo(x, L.p[0]); ctx.lineTo(x, L.f[0] + L.f[1]); }
    ctx.stroke();
    // полоса фаз
    const hideLabels = st.task && !st.answer;
    if (!hideLabels) {
      let runStart = 0;
      for (let c = 0; c <= N; c++) {
        if (c < N && !inGap(c)) { ctx.fillStyle = D.PHASES[B.ph[c]].color; ctx.globalAlpha = 0.85; ctx.fillRect(L.x0 + c * cw, L.band[0], cw + 0.6, L.band[1]); ctx.globalAlpha = 1; }
        if (c === N || B.ph[c] !== B.ph[runStart] || inGap(c)) {
          const wRun = (c - runStart) * cw;
          if (wRun > 13 && !inGap(runStart)) { ctx.fillStyle = '#0C1520'; ctx.font = '600 11px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(D.PHASES[B.ph[runStart]].n), L.x0 + (runStart + (c - runStart) / 2) * cw, L.band[0] + L.band[1] / 2 + 0.5); }
          runStart = c;
        }
      }
    } else { ctx.fillStyle = col.grid2; ctx.fillRect(L.x0, L.band[0], L.x1 - L.x0, L.band[1]); }
    // подсветка правильного ответа в задании
    if (st.task && st.answer) {
      ctx.fillStyle = 'rgba(124,199,154,0.22)';
      for (let c = 0; c < N; c++) if (!inGap(c) && taskHit(B.m[c], B.tau[c], true)) ctx.fillRect(L.x0 + c * cw, L.p[0], cw + 0.6, L.f[0] + L.f[1] - L.p[0]);
    }
    // оси и подписи
    const pMax = st.low ? 25 : 140;
    const yP = (p) => L.p[0] + L.p[1] - (clamp(p, -2, pMax * 1.04) / pMax) * L.p[1];
    const yV = (v) => L.v[0] + L.v[1] - ((v - 40) / 110) * L.v[1];
    const yE = (v) => L.e[0] + L.e[1] * 0.68 - v * L.e[1] * 0.45;
    const fScale = (L.f[1] / 2) * 0.92, yF = (v) => L.f[0] + L.f[1] / 2 - v * fScale;
    ctx.font = '11px Consolas, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = col.soft; ctx.strokeStyle = col.grid2;
    const ticks = st.low ? [0, 5, 10, 15, 20, 25] : [0, 40, 80, 120];
    ctx.beginPath();
    for (const p of ticks) { const y = Math.round(yP(p)) + 0.5; ctx.moveTo(L.x0, y); ctx.lineTo(L.x1, y); ctx.fillText(String(p), L.x0 - 5, y); }
    for (const v of [50, 100, 140]) { const y = Math.round(yV(v)) + 0.5; ctx.moveTo(L.x0, y); ctx.lineTo(L.x1, y); ctx.fillText(String(v), L.x0 - 5, y); }
    ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = '600 11.5px "Segoe UI", sans-serif';
    const lab = (txt, x, y, c) => { ctx.fillStyle = c; ctx.fillText(txt, x, y); return x + ctx.measureText(txt).width + 10; };
    let lx = lab(t('hr_press'), L.x0 + 4, L.p[0] + 2, col.soft);
    lx = lab('— ' + t('hr_ao'), lx, L.p[0] + 2, col.red); lx = lab('— ' + t('hr_lv'), lx, L.p[0] + 2, col.amber); lab('— ' + t('hr_la'), lx, L.p[0] + 2, col.blue);
    lab(t('hr_volLV'), L.x0 + 4, L.v[0] + 1, col.violet);
    lab(t('hr_ecgII'), L.x0 + 4, L.e[0] + 1, col.ecg);
    lab(t('hr_pcg'), L.x0 + 4, L.f[0] + 1, col.ink);
    // кривые
    const trace = (arr, yf, color, lw = 2) => {
      ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.beginPath(); let pen = false;
      for (let c = 0; c < N; c++) {
        if (inGap(c) || c === (cur + 1) % N) { pen = false; continue; }
        const x = X(c), y = yf(arr[c]);
        if (!pen || c === 0) { ctx.moveTo(x, y); pen = true; } else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };
    ctx.save(); ctx.beginPath(); ctx.rect(L.x0, L.p[0], L.x1 - L.x0, L.p[1]); ctx.clip();
    trace(B.la, yP, col.blue); trace(B.lv, yP, col.amber); trace(B.ao, yP, col.red);
    ctx.restore();
    trace(B.vol, yV, col.violet); trace(B.ecg, yE, col.ecg, 1.8);
    ctx.strokeStyle = col.ink; ctx.lineWidth = 1; ctx.beginPath();
    for (let c = 0; c < N; c++) { if (inGap(c)) continue; const x = X(c); ctx.moveTo(x, yF(B.pmax[c]) - 0.5); ctx.lineTo(x, yF(B.pmin[c]) + 0.5); }
    ctx.stroke();
    // события клапанов
    if (st.showEv && !hideLabels) {
      ctx.setLineDash([3, 4]); ctx.lineWidth = 1; ctx.font = '10.5px "Segoe UI", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      const keys = ['avClose', 'aoOpen', 'aoClose', 'avOpen'];
      let lastLabelX = -99, lastLow = false;
      for (let c = 1; c < N; c++) {
        if (inGap(c) || inGap(c - 1) || c - 1 === cur) continue;
        const a = B.tau[c - 1], bb = B.tau[c], m = B.m[c];
        for (const k of keys) {
          const ev = m.ev[k]; const hit = bb >= a ? a < ev && bb >= ev : a < ev || bb >= ev;
          if (!hit) continue;
          const x = X(c);
          ctx.strokeStyle = 'rgba(228,236,245,0.45)'; ctx.beginPath(); ctx.moveTo(x, L.p[0] + 14); ctx.lineTo(x, L.f[0] + L.f[1]); ctx.stroke();
          { const low = x - lastLabelX < 14 && !lastLow; lastLow = low;
            ctx.fillStyle = col.ink; ctx.save(); ctx.translate(x + 3, L.p[0] + 16 + (low ? 58 : 0)); ctx.rotate(Math.PI / 2); ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
            ctx.fillText(tr(D.EVENTS[k]), 0, 0); ctx.restore(); lastLabelX = x; }
        }
      }
      ctx.setLineDash([]);
      // подписи тонов
      ctx.fillStyle = col.soft; ctx.textBaseline = 'top'; ctx.textAlign = 'center'; ctx.font = '600 10.5px Consolas, monospace';
      for (let c = 1; c < N; c++) {
        if (inGap(c) || c - 1 === cur) continue;
        const a = B.tau[c - 1], bb = B.tau[c], m = B.m[c];
        const s1 = m.ev.avClose + 0.03, s2 = m.ev.aoClose + 0.02;
        for (const [ev, txt] of [[s1, 'I'], [s2, 'II']]) { const hit = bb >= a ? a < ev && bb >= ev : a < ev || bb >= ev; if (hit) ctx.fillText(txt, X(c), L.f[0] + L.f[1] - 12); }
      }
    }
    // курсор
    const xc = X(cur);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xc, L.band[0]); ctx.lineTo(xc, L.f[0] + L.f[1]); ctx.stroke();
    // отметка ответа
    if (st.task && st.answer) {
      const x = X(st.answer.col);
      ctx.strokeStyle = st.answer.ok ? '#7CC79A' : '#FF8A8A'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, L.p[0]); ctx.lineTo(x, L.f[0] + L.f[1]); ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(x, L.p[0] + 6, 5, 0, 7); ctx.fill();
    }
    // шкала времени
    ctx.fillStyle = col.soft; ctx.font = '10px Consolas, monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    const x02 = L.x1 - (0.2 / st.W) * (L.x1 - L.x0);
    ctx.strokeStyle = col.soft; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x02, hh - 3); ctx.lineTo(L.x1, hh - 3); ctx.stroke();
    ctx.textAlign = 'right'; ctx.fillText(`0${lang === 'en' ? '.' : ','}2 ${t('hr_s')}`, x02 - 4, hh);
    st.layout = L; st.cw = cw;
  }

  // ---------- состояние фазы и сердце ----------
  const phName = $('.hr-ph-name'), phGrp = $('.hr-ph-grp'), phVal = $('.hr-ph-valves'), phDot = $('.hr-dot');
  function drawHeartNow() {
    const tau = curTau(), v = cycleAt(st.m, tau), m = st.m, b = m.b;
    const P = D.PHASES[v.i];
    // клапаны: доля открытия
    const ramp = (x0, x1) => clamp((tau - x0) / (x1 - x0), 0, 1);
    let av = 0; if (tau >= b[6]) av = ramp(b[6], b[6] + 0.025); else if (tau < b[1]) av = 1 - ramp(0, b[1]);
    const sl = tau >= b[2] && tau < b[5] ? Math.min(ramp(b[2], b[2] + 0.02), 1 - ramp(b[5] - 0.015, b[5])) : 0;
    const cf = clamp((v.vol - D.CYCLE.vol.esv) / 70, -0.2, 1.2);
    // наполнение предсердий: растёт в систолу желудочков, падает при наполнении и систоле предсердий
    let af;
    if (tau < b[6]) af = 0.25 + 0.75 * (tau / b[6]);
    else if (tau < b[8]) af = 1 - 0.4 * (1 - Math.exp(-(tau - b[6]) / 0.06));
    else af = 0.6 * (1 - Math.sin((Math.PI / 2) * clamp((tau - b[8]) / m.d.asys, 0, 1))) + 0.25 * clamp((tau - b[8]) / m.d.asys, 0, 1);
    const ejFlow = v.i === 2 ? 1 : v.i === 3 ? 0.55 : 0, fillFlow = v.i === 6 ? 1 : v.i === 7 ? 0.35 : v.i === 8 ? 0.8 : 0;
    heart.update({ cf, af, av, sl, ejFlow: ejFlow * sl, fillFlow: fillFlow * av });
    if (!(st.task && !st.answer)) {
      phDot.style.background = P.color; phName.textContent = `${P.n}. ${tr(P)}`; phGrp.textContent = tr(D.PHASE_GROUPS[P.grp]);
      phVal.innerHTML = `${t('hr_valvesAV')}: <b>${av > 0.5 ? t('hr_open') : t('hr_closed')}</b> · ${t('hr_valvesSL')}: <b>${sl > 0.5 ? t('hr_open') : t('hr_closed')}</b>`;
    } else { phDot.style.background = '#2A3D54'; phName.textContent = '?'; phGrp.textContent = ''; phVal.textContent = ''; }
  }

  // ---------- панель: ЧСС и показатели ----------
  const hrIn = $('.hr-hr');
  function stats() {
    const m = st.pending || st.m;
    $('.hr-hrv').textContent = `${m.hr} ${t('hr_perMin')}`;
    const row = (k, v, u = '') => `<div><span>${k}</span><b class="num">${v}</b>${u ? ` <small>${u}</small>` : ''}</div>`;
    $('.hr-stats').innerHTML =
      row(t('hr_cycleLen'), fmt(m.RR, 2), t('hr_s')) + row(t('hr_sys'), fmt(m.sys, 2), t('hr_s')) + row(t('hr_dia'), fmt(m.dia, 2), t('hr_s')) +
      row(t('hr_edv'), Math.round(m.edv), t('hr_ml')) + row(t('hr_esv'), Math.round(m.esv), t('hr_ml')) + row(t('hr_sv'), Math.round(m.sv), t('hr_ml')) +
      row(t('hr_ef'), Math.round(m.ef * 100), '%') + row(t('hr_co'), fmt(m.co, 1), t('hr_lmin')) + row(t('hr_aoP'), `${Math.round(m.aoSys)}/${Math.round(m.aoDia)}`, t('hr_mmhg'));
    // полоса «систола / диастола»
    $('.hr-stats').insertAdjacentHTML('beforeend', `<div class="hr-sdbar" title="${t('hr_sys')} / ${t('hr_dia')}">${D.PHASES.map((p) => `<i style="flex:${m.d[p.id].toFixed(4)};background:${p.color}"></i>`).join('')}</div>`);
  }
  function setHr(v) {
    const m = cycleModel(+v);
    if (!st.running || st.task) { const fr = curTau() / st.m.RR; st.m = m; st.pending = null; st.cycStart = st.simT - clamp(fr, 0, 0.999) * m.RR; backfill(); }
    else st.pending = m;
    stats();
  }
  hrIn.addEventListener('input', () => setHr(hrIn.value));
  $('.hr-evts').addEventListener('change', (e) => { st.showEv = e.target.checked; });
  $('.hr-low').addEventListener('change', (e) => { st.low = e.target.checked; });
  $('.hr-snd').addEventListener('change', (e) => { st.sound = e.target.checked; if (st.sound) thump(48, 0.1, 0.3); });

  // ---------- управление ----------
  const playB = $('.hr-play'), stepB = $('.hr-stepb');
  function setRunning(r) { st.running = r; playB.textContent = r ? '❚❚ ' + t('hr_play') : '▶ ' + t('hr_resume'); }
  playB.onclick = () => { if (st.task) return; setRunning(!st.running); };
  stepB.onclick = () => { // до начала следующей фазы
    if (st.task) return;
    setRunning(false);
    const tau = curTau(), b = st.m.b; let i = 0; while (i < 9 && b[i] <= tau + 1e-4) i++;
    advance(b[i] - tau + 0.0005);
  };

  // ---------- задание «щёлкни по графику» ----------
  const clickBox = $('.hr-clickbox');
  const TOL = 0.025;
  function phaseOfTau(m, tau) { let i = 0; while (i < 8 && tau >= m.b[i + 1]) i++; return i; }
  function taskHit(m, tau, forShade = false) {
    const T = st.task; if (!T || !m) return false;
    if (T.type === 'event') { const e = m.ev[T.ev]; let d = Math.abs(tau - e); d = Math.min(d, m.RR - d); return d <= (forShade ? 0.006 : TOL); }
    return T.ph.includes(PH_IDS[phaseOfTau(m, tau)]);
  }
  function renderClick() {
    if (!st.task) {
      clickBox.innerHTML = `<p class="muted">${tr(D.CLICK_TASKS[st.taskList[st.taskI % st.taskList.length]])}</p><button class="primary hr-go">${t('hr_startTask')}</button>`;
      clickBox.querySelector('.hr-go').onclick = startTask; return;
    }
    const T = st.task;
    let html = `<div class="q-score">${scoreText(st.okN, st.doneN)}</div><p class="hr-q">${tr(T)}</p>`;
    if (!st.answer) html += `<p class="muted">${t('hr_clickHint')}</p>`;
    else {
      const a = st.answer, P = D.PHASES[a.ph];
      html += `<div class="result ${a.ok ? 'ok' : 'bad'}"><h3>${a.ok ? t('right') : t('wrong')}</h3><p>${t('hr_youClicked', { ph: tr(P), t: fmt(a.tau, 3) })}</p>`;
      if (T.type === 'event') html += `<p class="muted">${t('hr_tolerance', { ms: Math.round(TOL * 1000), d: Math.round(a.err * 1000) })}</p>`;
      html += `<p>${tr(T, 'why')}</p></div>`;
      html += `<div class="row" style="margin-top:10px"><button class="primary hr-next">${t('hr_nextTask')}</button></div>`;
    }
    html += `<div class="row" style="margin-top:8px"><button class="ghost-btn hr-quit">${t('hr_stopTask')}</button></div>`;
    clickBox.innerHTML = html;
    clickBox.querySelector('.hr-next')?.addEventListener('click', nextTask);
    clickBox.querySelector('.hr-quit').onclick = quitTask;
  }
  function startTask() {
    st.task = D.CLICK_TASKS[st.taskList[st.taskI % st.taskList.length]]; st.answer = null;
    setRunning(false); backfill(); renderClick();
  }
  function nextTask() { st.taskI++; st.task = null; startTask(); }
  function quitTask() { st.task = null; st.answer = null; st.taskI++; setRunning(true); renderClick(); }
  function clickAt(col) {
    if (!st.task || st.answer) return;
    const B = st.buf, m = B.m[col], tau = B.tau[col]; if (!m) return;
    const ok = taskHit(m, tau);
    let err = 0; if (st.task.type === 'event') { const e = m.ev[st.task.ev]; err = Math.abs(tau - e); err = Math.min(err, m.RR - err); }
    st.answer = { col, tau, ok, ph: phaseOfTau(m, tau), err }; st.doneN++; if (ok) st.okN++;
    renderClick();
  }
  cv.addEventListener('click', (e) => {
    if (!st.task || !st.layout) return;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left;
    const c = Math.floor((x - st.layout.x0) / st.cw); if (c < 0 || c >= st.N) return;
    clickAt(c);
  });

  // ---------- вкладки заданий ----------
  const quiz = makeQuiz($('.hr-quizbox'), D.CYCLE_QUIZ);
  pane.querySelectorAll('input[name="hr-tm"]').forEach((r) => r.addEventListener('change', () => {
    const q = r.value === 'quiz' && r.checked; if (!r.checked) return;
    $('.hr-quizbox').hidden = !q; clickBox.hidden = q;
    if (q && st.task) quitTask();
  }));

  // ---------- тексты ----------
  function relabel() {
    svg.setAttribute('aria-label', t('hr_heartAria')); cv.setAttribute('aria-label', t('hr_monAria'));
    $('.hr-l-hr').textContent = `${t('hr_hr')}`;
    $('.hr-hrnote').textContent = t('hr_hrNote');
    $('.hr-l-ev').textContent = t('hr_events'); $('.hr-l-low').textContent = t('hr_scaleLow'); $('.hr-l-snd').textContent = t('hr_sound');
    $('.hr-l-norms').textContent = t('hr_norms'); $('.hr-l-tasks').textContent = t('hr_tasks');
    $('.hr-l-click').textContent = t('hr_clickTask'); $('.hr-l-quiz').textContent = t('hr_quiz');
    $('.hr-dklabel').textContent = t('hr_speed');
    stepB.textContent = t('hr_step');
    $('.hr-model-note').textContent = t('hr_model');
    $('.hr-norms').innerHTML = D.CYCLE_NORMS.map((n) => `<tr><td>${tr(n)}</td><td class="num">${tr(n, 'v')}</td></tr>`).join('');
    setRunning(st.running); stats(); renderClick(); heart.relabel();
  }
  onLang(relabel); relabel();

  // ---------- цикл анимации ----------
  let last = 0;
  function frame(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    if (st.N && st.running) advance(dt * st.speed);
    drawMon(); drawHeartNow();
  }
  hooks.cycle = {
    st, model: () => st.m, setHr: (v) => { hrIn.value = v; setHr(v); }, cycleAt, cycleModel,
    startTask, clickAt, quiz,
    /** найти столбец развёртки, где задача решается верно (для автотеста) */
    findCol(ok = true) { for (let c = 0; c < st.N; c++) { if (!st.buf.m[c]) continue; if (taskHit(st.buf.m[c], st.buf.tau[c]) === ok) return c; } return -1; },
  };
  return { frame, reset() { last = 0; } };
}

/** Схема сердца (фронтальный разрез, условно): возвращает { update(state), relabel() } */
function buildHeart(svg) {
  const g = sv('g', {}, svg);
  const BLUE = '#4E63C8', RED = '#D23F4B', MUSC = '#A8434F', MUSC_D = '#5E1F28', VALVE = '#F6EBD2';
  // сосуды
  sv('path', { d: 'M114,152 L114,22 Q114,10 126,10 L134,10 Q146,10 146,22 L146,152 Z', fill: BLUE, stroke: '#2B3A7A', 'stroke-width': 2 }, g);
  sv('path', { d: 'M154,152 L154,16 Q154,4 166,4 L174,4 Q186,4 186,16 L186,152 Z', fill: RED, stroke: '#7A1F28', 'stroke-width': 2 }, g);
  sv('path', { d: 'M24,0 L24,64 L46,64 L46,0 Z', fill: BLUE, stroke: '#2B3A7A', 'stroke-width': 2 }, g); // верхняя полая вена
  sv('path', { d: 'M310,80 L272,80 L272,100 L310,100 Z', fill: RED, stroke: '#7A1F28', 'stroke-width': 2 }, g);   // лёгочные вены
  const tPT = sv('text', { x: 0, y: 0, transform: 'translate(134,100) rotate(-90)', class: 'hr-svl hr-svl-v', 'text-anchor': 'middle' }, g);
  const tAo = sv('text', { x: 0, y: 0, transform: 'translate(174,96) rotate(-90)', class: 'hr-svl hr-svl-v', 'text-anchor': 'middle' }, g);
  // предсердия
  const raG = sv('g', {}, g), laG = sv('g', {}, g);
  const ra = sv('path', { d: 'M20,150 C12,110 20,56 64,50 C108,56 114,110 108,150 Z', fill: BLUE, stroke: MUSC, 'stroke-width': 5 }, raG);
  const la = sv('path', { d: 'M192,150 C186,110 192,56 236,50 C280,56 288,110 280,150 Z', fill: RED, stroke: MUSC, 'stroke-width': 5 }, laG);
  // желудочки
  const outerR = [[14, 150], [10, 200], [36, 262], [100, 316], [186, 340], [250, 305], [292, 232], [294, 150]];
  const lvR = [[272, 150], [280, 195], [270, 248], [242, 292], [202, 318], [174, 296], [162, 244], [157, 192], [154, 150]];
  const rvR = [[146, 150], [150, 196], [154, 246], [160, 290], [132, 298], [80, 276], [36, 236], [24, 192], [22, 150]];
  const outer = sv('path', { fill: MUSC, stroke: MUSC_D, 'stroke-width': 2 }, g);
  const lv = sv('path', { fill: RED }, g), rv = sv('path', { fill: BLUE }, g);
  // клапаны
  const leaf = () => sv('line', { stroke: VALVE, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  const valves = {
    T: { h: [[30, 150], [106, 150]], len: 36, dir: 1, el: [leaf(), leaf()] },
    M: { h: [[196, 150], [270, 150]], len: 36, dir: 1, el: [leaf(), leaf()] },
    P: { h: [[116, 150], [144, 150]], len: 14, dir: -1, el: [leaf(), leaf()] },
    A: { h: [[156, 150], [184, 150]], len: 14, dir: -1, el: [leaf(), leaf()] },
  };
  // стрелки тока крови
  const arrow = (x, y, up) => sv('path', { d: `M${x},${y} l0,${up ? -20 : 20} m-6,${up ? 7 : -7} l6,${up ? -7 : 7} l6,${up ? 7 : -7}`, stroke: '#fff', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, g);
  const arr = { ao: arrow(170, 80, true), pt: arrow(130, 80, true), mi: arrow(233, 170, false), tr: arrow(68, 170, false) };
  // подписи
  const L = (x, y, cls = 'hr-svl') => sv('text', { x, y, class: cls, 'text-anchor': 'middle' }, g);
  const tRA = L(64, 112, 'hr-svl hr-svl-b'), tLA = L(236, 112, 'hr-svl hr-svl-b'), tRV = L(90, 240, 'hr-svl hr-svl-b'), tLV = L(218, 250, 'hr-svl hr-svl-b');
  const tvT = L(68, 146), tvM = L(233, 146), tvP = L(130, 165), tvA = L(170, 165);
  const tVC = sv('text', { x: 50, y: 14, class: 'hr-svl', 'text-anchor': 'start' }, g), tPV = sv('text', { x: 306, y: 74, class: 'hr-svl', 'text-anchor': 'end' }, g);
  function shrink(pts, c, sBase, sWall) {
    return pts.map(([x, y]) => (y <= 150 ? [c[0] + (x - c[0]) * sBase, y] : [c[0] + (x - c[0]) * sWall, c[1] + (y - c[1]) * sWall]));
  }
  function update(s) {
    const cf = s.cf;
    const lvp = shrink(lvR, [214, 215], 0.94 + 0.06 * cf, 0.7 + 0.3 * cf), rvp = shrink(rvR, [95, 215], 0.95 + 0.05 * cf, 0.78 + 0.22 * cf);
    lv.setAttribute('d', crPath(lvp) + ' Z'); rv.setAttribute('d', crPath(rvp) + ' Z');
    const op = shrink(outerR, [154, 230], 0.98 + 0.02 * cf, 0.93 + 0.07 * cf);
    outer.setAttribute('d', crPath(op) + ' Z');
    const sa = 0.84 + 0.16 * clamp(s.af, 0, 1.1);
    raG.setAttribute('transform', `translate(64,150) scale(${sa}) translate(-64,-150)`);
    laG.setAttribute('transform', `translate(236,150) scale(${sa}) translate(-236,-150)`);
    for (const [k, v] of Object.entries(valves)) {
      const o = k === 'T' || k === 'M' ? s.av : s.sl, ang = o * (k === 'T' || k === 'M' ? 72 : 78) * deg;
      v.h.forEach(([hx, hy], j) => {
        const base = j === 0 ? 0 : Math.PI; // левая створка смотрит вправо, правая — влево
        const a = j === 0 ? base + v.dir * ang : base - v.dir * ang;
        const el = v.el[j];
        el.setAttribute('x1', hx); el.setAttribute('y1', hy);
        el.setAttribute('x2', (hx + Math.cos(a) * v.len).toFixed(1)); el.setAttribute('y2', (hy + Math.sin(a) * v.len).toFixed(1));
      });
    }
    arr.ao.setAttribute('opacity', s.ejFlow.toFixed(2)); arr.pt.setAttribute('opacity', s.ejFlow.toFixed(2));
    arr.mi.setAttribute('opacity', s.fillFlow.toFixed(2)); arr.tr.setAttribute('opacity', s.fillFlow.toFixed(2));
  }
  function relabel() {
    tRA.textContent = t('hr_RA'); tLA.textContent = t('hr_LA'); tRV.textContent = t('hr_RV'); tLV.textContent = t('hr_LV');
    tAo.textContent = t('hr_Ao'); tPT.textContent = t('hr_PTs');
    tvT.textContent = t('hr_vT'); tvM.textContent = t('hr_vM'); tvP.textContent = t('hr_vP'); tvA.textContent = t('hr_vA');
    tVC.textContent = t('hr_VC'); tPV.textContent = t('hr_PV');
  }
  update({ cf: 1, af: 0.5, av: 1, sl: 0, ejFlow: 0, fillFlow: 0 });
  return { update, relabel };
}

/* ============================ 2. ЭКГ ============================ */
/** Лента на миллиметровке с циркулем. Сама выбирает число строк, чтобы клетки были видны и на телефоне. */
function stripView(host, { onMeasure } = {}) {
  const wrap = h('<div class="hr-stripwrap"><canvas class="hr-strip" tabindex="0"></canvas></div>');
  host.append(wrap);
  const cv = wrap.querySelector('canvas');
  const s = { strip: null, dur: 6, marks: [], g: null, lead: 'II' };
  function geom(w) {
    const pad = 8; let rows = 4;
    for (let r = 1; r <= 4; r++) { if ((w - pad * 2) / ((s.dur / r) * 25) >= 5) { rows = r; break; } }
    const rowDur = s.dur / rows, pxmm = (w - pad * 2) / (rowDur * 25);
    return { pad, rows, rowDur, pxmm, pps: 25 * pxmm, rowH: Math.round(28 * pxmm) };
  }
  function draw() {
    const r = cv.getBoundingClientRect(); if (r.width < 4 || !s.strip) return;
    const g = geom(r.width), H = g.rows * g.rowH;
    if (Math.abs(r.height - H) > 1) cv.style.height = H + 'px';
    const F = fit(cv); if (!F) return;
    const { ctx, w } = F; s.g = g;
    const L = leadVec(s.lead);
    ctx.fillStyle = PAPER.bg; ctx.fillRect(0, 0, w, H);
    for (let row = 0; row < g.rows; row++) {
      const y0 = row * g.rowH, base = y0 + g.rowH * 0.58, t0 = row * g.rowDur;
      drawPaper(ctx, g.pad, y0, w - 2 * g.pad, g.rowH, g.pxmm);
      ctx.save(); ctx.beginPath(); ctx.rect(g.pad, y0, w - 2 * g.pad, g.rowH); ctx.clip();
      drawLead(ctx, s.strip, L, t0, g.pad, w - g.pad, base, g.pps, 10 * g.pxmm);
      // метки циркуля
      const inRow = s.marks.filter((m) => m >= t0 && m < t0 + g.rowDur);
      ctx.strokeStyle = '#1F6FD1'; ctx.lineWidth = 2;
      for (const m of inRow) { const x = g.pad + (m - t0) * g.pps; ctx.beginPath(); ctx.moveTo(x, y0 + 2); ctx.lineTo(x, y0 + g.rowH - 2); ctx.stroke(); }
      if (inRow.length === 2) {
        const [a, b] = inRow.map((m) => g.pad + (m - t0) * g.pps).sort((p, q) => p - q), y = y0 + 14;
        ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.stroke();
        const mm = Math.abs(s.marks[1] - s.marks[0]) * 25;
        ctx.font = '600 12px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        const txt = `${fmt(mm, 1)} ${t('hr_mm')}`; const tw = ctx.measureText(txt).width + 8;
        ctx.fillStyle = 'rgba(255,247,245,0.92)'; ctx.fillRect((a + b) / 2 - tw / 2, y - 16, tw, 15);
        ctx.fillStyle = '#1F6FD1'; ctx.fillText(txt, (a + b) / 2, y - 2);
      }
      ctx.restore();
      ctx.fillStyle = PAPER.ink; ctx.font = '600 13px "Segoe UI", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(s.lead, g.pad + 4, y0 + 3);
    }
  }
  cv.addEventListener('click', (e) => {
    if (!s.g) return;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, g = s.g;
    const row = clamp(Math.floor(y / g.rowH), 0, g.rows - 1); const tt = row * g.rowDur + (x - g.pad) / g.pps;
    if (tt < 0 || tt > s.dur) return;
    setMark(tt);
  });
  function setMark(tt) {
    if (s.marks.length >= 2) s.marks = [];
    s.marks.push(tt); draw();
    onMeasure?.(s.marks.length === 2 ? Math.abs(s.marks[1] - s.marks[0]) : null);
  }
  return {
    s, draw, setMark, el: wrap,
    set(strip, dur) { s.strip = strip; s.dur = dur; s.marks = []; onMeasure?.(null); draw(); },
    clear() { s.marks = []; onMeasure?.(null); draw(); },
  };
}

function initEcg(pane, hooks) {
  pane.innerHTML = `
  <div class="layout-2 hr-ecg">
    <section class="bench light hr-ebench">
      <div class="chips hr-emode" role="radiogroup">
        ${['atlas', 'rate', 'axis', 'rhythm'].map((m, i) => `<label><input type="radio" name="hr-em" value="${m}" ${i ? '' : 'checked'}><span data-k="hr_m_${m}"></span></label>`).join('')}
      </div>
      <div class="hr-ev" data-m="atlas"><canvas class="hr-atlas"></canvas></div>
      <div class="hr-ev" data-m="rate" hidden></div>
      <div class="hr-ev" data-m="axis" hidden><div class="hr-axisgrid"><svg class="hr-hex" viewBox="0 0 300 300"></svg><div class="hr-axleads"><canvas class="hr-axcv"></canvas></div></div></div>
      <div class="hr-ev" data-m="rhythm" hidden></div>
      <p class="muted hr-paper-note"></p>
    </section>
    <aside class="panel">
      <div class="hr-ep" data-m="atlas"></div>
      <div class="hr-ep" data-m="rate" hidden></div>
      <div class="hr-ep" data-m="axis" hidden></div>
      <div class="hr-ep" data-m="rhythm" hidden></div>
    </aside>
  </div>`;
  const $ = (s) => pane.querySelector(s);
  const st = { mode: 'atlas' };
  const views = {};
  pane.querySelectorAll('input[name="hr-em"]').forEach((r) => r.addEventListener('change', () => { if (r.checked) setMode(r.value); }));
  function setMode(m) {
    st.mode = m;
    pane.querySelectorAll('.hr-ev, .hr-ep').forEach((e) => { e.hidden = e.dataset.m !== m; });
    pane.querySelector(`input[name="hr-em"][value="${m}"]`).checked = true;
    requestAnimationFrame(() => views[m]?.draw());
  }

  /* ---------- Атлас ---------- */
  {
    const cv = $('.hr-atlas'), panel = $('.hr-ep[data-m="atlas"]');
    const tqs = [0.32, 1.12, 1.92, 2.72, 3.52, 4.32], qt = qtOf(0.8);
    const strip = makeStrip(tqs.map((q) => ({ tQ: q, pOn: q - 0.16, qt })));
    // положение элементов (модельные моменты) для первого комплекса
    const q = tqs[0], pOn = q - 0.16, tPk = q + qt - 0.085;
    const R = { P: [pOn, pOn + 0.1], PQ: [pOn, q], Q: [q, q + 0.02], R: [q + 0.02, q + 0.056], S: [q + 0.056, q + 0.085], QRS: [q, q + 0.085],
      ST: [q + 0.085, tPk - 0.11], T: [tPk - 0.11, q + qt], QT: [q, q + qt], RR: [q + 0.04, tqs[1] + 0.04] };
    let sel = 'P';
    function draw() {
      const F = fit(cv); if (!F) return;
      const { ctx, w, h: hh } = F;
      const pxmm = clamp(hh / 30, 5, 12), pps = 25 * pxmm, t0 = q - 0.5;
      drawPaper(ctx, 0, 0, w, hh, pxmm);
      const base = hh * 0.6, pmv = 10 * pxmm, L = leadVec('II'), X = (tt) => (tt - t0) * pps;
      const [a, b] = R[sel];
      ctx.fillStyle = 'rgba(40,92,142,0.16)'; ctx.fillRect(X(a), 0, X(b) - X(a), hh);
      drawLead(ctx, strip, L, t0, 0, w, base, pps, pmv, PAPER.ink, 2.2);
      // подписи зубцов
      ctx.font = 'italic 600 17px "Palatino Linotype", serif'; ctx.fillStyle = '#285C8E'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      const v = (tt) => ecgVal(strip, L, tt);
      const peak = (t1, t2, sign) => { let bt = t1, bv = -1e9; for (let tt = t1; tt <= t2; tt += 0.001) { const x = sign * v(tt); if (x > bv) { bv = x; bt = tt; } } return bt; };
      const tP = peak(pOn, pOn + 0.1, 1), tR = peak(q, q + 0.07, 1), tQ = peak(q, tR, -1), tS = peak(tR, q + 0.09, -1), tT = peak(q + 0.15, q + qt, 1);
      const lab = (txt, tt, up = true) => { const y = base - v(tt) * pmv; ctx.fillText(txt, X(tt), up ? y - 6 : y + 22); };
      lab('P', tP); lab('R', tR); lab('Q', tQ, false); lab('S', tS, false); lab('T', tT);
      // скобка выбранного интервала
      const yb = hh - 22;
      ctx.strokeStyle = '#285C8E'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(X(a), yb - 6); ctx.lineTo(X(a), yb + 6); ctx.moveTo(X(b), yb - 6); ctx.lineTo(X(b), yb + 6); ctx.moveTo(X(a), yb); ctx.lineTo(X(b), yb); ctx.stroke();
      ctx.font = '600 12.5px Consolas, monospace'; ctx.textBaseline = 'bottom'; ctx.fillStyle = '#285C8E';
      const txt = `${tr(D.ATLAS.find((x) => x.id === sel))}: ${fmt(b - a, 2)} ${t('hr_s')}`;
      const xm = clamp((X(a) + X(b)) / 2, ctx.measureText(txt).width / 2 + 4, w - ctx.measureText(txt).width / 2 - 4);
      ctx.fillStyle = 'rgba(255,247,245,0.9)'; const tw = ctx.measureText(txt).width; ctx.fillRect(xm - tw / 2 - 4, yb - 22, tw + 8, 17);
      ctx.fillStyle = '#285C8E'; ctx.fillText(txt, xm, yb - 7);
      ctx.fillStyle = PAPER.ink; ctx.font = '600 13px "Segoe UI", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('II', 6, 6); ctx.font = '11px Consolas, monospace'; ctx.fillText('1 ' + t('hr_mv'), 1.5 * pxmm, base - 10 * pxmm - 16);
      drawCal(ctx, 1.5 * pxmm, base, pxmm);
    }
    function renderPanel() {
      const it = D.ATLAS.find((x) => x.id === sel);
      panel.innerHTML = `<p class="muted">${t('hr_atlasHint')}</p><div class="hr-atl-btns">${D.ATLAS.map((x) => `<button class="ghost-btn" data-id="${x.id}" aria-pressed="${x.id === sel}">${tr(x)}</button>`).join('')}</div>
        <div class="card hr-atl-card"><h3>${tr(it)}</h3><p><b>${t('hr_norm')}:</b> <span class="num">${tr(it, 'norm')}</span></p><p>${tr(it, 'd')}</p></div>`;
      panel.querySelectorAll('button[data-id]').forEach((b) => { b.onclick = () => { sel = b.dataset.id; renderPanel(); draw(); }; });
    }
    views.atlas = { draw, renderPanel, select(id) { sel = id; renderPanel(); draw(); } };
  }

  /* ---------- ЧСС по RR ---------- */
  {
    const panel = $('.hr-ep[data-m="rate"]'), host = $('.hr-ev[data-m="rate"]');
    const S = { hr: 0, rr: 0, measured: null, res: null, ok: 0, done: 0, user: '' };
    const sv_ = stripView(host, { onMeasure: (d) => { S.measured = d; renderPanel(); } });
    function newStrip() {
      const hrs = [45, 50, 55, 60, 65, 70, 75, 80, 88, 94, 100, 107, 115, 125, 136, 150];
      S.hr = hrs[Math.floor(Math.random() * hrs.length)] + Math.round(rnd(-2, 2));
      const beats = sinusBeats({ hr: S.hr, dur: 6, jitter: 0.004, pq: S.hr > 100 ? 0.13 : 0.16 });
      const strip = makeStrip(beats);
      const rs = strip.rTimes; let sum = 0; for (let i = 1; i < rs.length; i++) sum += rs[i] - rs[i - 1];
      S.rr = sum / (rs.length - 1); S.res = null; S.user = '';
      sv_.set(strip, 6); renderPanel();
    }
    function check(v) {
      const u = parseFloat(String(v).replace(',', '.'));
      if (!isFinite(u)) return;
      const tru = 60 / S.rr, ok = Math.abs(u - tru) / tru <= 0.05;
      S.res = { ok, u, tru }; S.user = String(v); S.done++; if (ok) S.ok++; renderPanel();
    }
    function renderPanel() {
      let html = `<div class="q-score">${scoreText(S.ok, S.done)}</div><p>${t('hr_rateTask')}</p>`;
      html += `<p class="hr-meas num">${S.measured != null ? t('hr_measured', { mm: fmt(S.measured * 25, 1), s: fmt(S.measured, 2) }) : '—'}</p>`;
      html += `<div class="row"><label class="hr-inp"><span>${t('hr_enterHr')}</span><input type="number" inputmode="decimal" min="20" max="250" class="hr-hrin" value="${esc(S.user)}"></label><button class="primary hr-chk">${t('check')}</button></div>`;
      if (S.res) {
        const rr = fmt(S.rr, 2), hrv = Math.round(S.res.tru);
        html += `<div class="result ${S.res.ok ? 'ok' : 'bad'}"><h3>${S.res.ok ? t('right') : t('wrong')}</h3><p>${S.res.ok ? t('hr_rateOk', { hr: hrv, rr }) : t('hr_rateBad', { hr: hrv, rr })}</p></div>`;
      }
      html += `<div class="row" style="margin-top:12px"><button class="ghost-btn hr-clr">${t('hr_caliperClear')}</button><button class="ghost-btn hr-new">${t('hr_newStrip')}</button></div>`;
      html += `<details class="method"><summary>${t('hr_norm')}</summary><p class="muted">${t('hr_rateFormula')}</p><p class="muted">${tr(D.ATLAS.find((x) => x.id === 'RR'), 'd')}</p></details>`;
      panel.innerHTML = html;
      const inp = panel.querySelector('.hr-hrin');
      panel.querySelector('.hr-chk').onclick = () => check(inp.value);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(inp.value); });
      panel.querySelector('.hr-clr').onclick = () => sv_.clear();
      panel.querySelector('.hr-new').onclick = newStrip;
    }
    newStrip();
    views.rate = { draw: sv_.draw, renderPanel, S, sv: sv_, check, newStrip };
  }

  /* ---------- Электрическая ось ---------- */
  {
    const svgEl = $('.hr-hex'), cv = $('.hr-axcv'), panel = $('.hr-ep[data-m="axis"]');
    const A = { mode: 'explore', angle: 60, user: 60, truth: 60, chest: false, res: null, ok: 0, done: 0 };
    let strip = null, stripAngle = null;
    const stripFor = (ang) => makeStrip([0.3, 1.1].map((q) => ({ tQ: q, pOn: q - 0.16, qt: 0.35, axis: ang })));
    // шестиосевая система Бейли
    const C = 150, Rr = 112;
    sv('circle', { cx: C, cy: C, r: Rr, fill: '#fff', stroke: '#C9D3DF', 'stroke-width': 1.5 }, svgEl);
    for (const [name, ang] of Object.entries(D.ECG.limb)) {
      const a = ang * deg, x = Math.cos(a), y = Math.sin(a);
      sv('line', { x1: C - x * Rr, y1: C - y * Rr, x2: C, y2: C, stroke: '#C9D3DF', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, svgEl);
      sv('line', { x1: C, y1: C, x2: C + x * Rr, y2: C + y * Rr, stroke: '#7F8B99', 'stroke-width': 2 }, svgEl);
      const tx = sv('text', { x: C + x * (Rr + 20), y: C + y * (Rr + 20) + 5, 'text-anchor': 'middle', class: 'hr-hexl' }, svgEl); tx.textContent = name;
      const td = sv('text', { x: C + x * (Rr - 16), y: C + y * (Rr - 16) + 4, 'text-anchor': 'middle', class: 'hr-hexd' }, svgEl); td.textContent = (ang > 0 ? '+' : '') + ang + '°';
    }
    for (const ang of [180, -90, -120, 150]) { // остальные подписи градусов
      const a = ang * deg; const td = sv('text', { x: C + Math.cos(a) * (Rr - 16), y: C + Math.sin(a) * (Rr - 16) + 4, 'text-anchor': 'middle', class: 'hr-hexd' }, svgEl); td.textContent = (ang > 0 ? '±' : '') + ang + '°';
    }
    const truthV = sv('line', { x1: C, y1: C, stroke: '#2E7D4F', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0 }, svgEl);
    const vec = sv('line', { x1: C, y1: C, stroke: '#C0303F', 'stroke-width': 5, 'stroke-linecap': 'round' }, svgEl);
    const head = sv('circle', { r: 11, fill: '#C0303F', class: 'hr-hexhead' }, svgEl);
    sv('circle', { cx: C, cy: C, r: 4, fill: '#1B2430' }, svgEl);
    function setVec(el, ang, len = Rr - 30) { el.setAttribute('x2', C + Math.cos(ang * deg) * len); el.setAttribute('y2', C + Math.sin(ang * deg) * len); }
    function classOf(a) { const x = Math.round(a); return D.AXIS_CLASSES.find((c) => x >= c.from && x <= c.to) ?? D.AXIS_CLASSES[0]; }
    let dragging = false;
    const angFromEvt = (e) => { const r = svgEl.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 300 - C, y = (e.clientY - r.top) / r.height * 300 - C; return Math.round(Math.atan2(y, x) / deg); };
    svgEl.addEventListener('pointerdown', (e) => { dragging = true; svgEl.setPointerCapture(e.pointerId); setAngle(angFromEvt(e)); });
    svgEl.addEventListener('pointermove', (e) => { if (dragging) setAngle(angFromEvt(e)); });
    svgEl.addEventListener('pointerup', () => { dragging = false; });
    function setAngle(a) {
      if (A.res && A.mode === 'task') return;
      A.user = a; if (A.mode === 'explore') A.angle = a;
      setVec(vec, a); head.setAttribute('cx', C + Math.cos(a * deg) * (Rr - 30)); head.setAttribute('cy', C + Math.sin(a * deg) * (Rr - 30));
      const sl = panel.querySelector('.hr-axsl'); if (sl && +sl.value !== a) sl.value = a;
      const ro = panel.querySelector('.hr-axro'); if (ro) ro.innerHTML = readout();
      draw();
    }
    const readout = () => `${t('hr_axisAngle')} = <b class="num">${A.user > 0 ? '+' : ''}${A.user}°</b>${A.mode === 'explore' ? ` — ${tr(classOf(A.user))}` : ''}`;
    function netQrs(ang, lead) { const s = stripFor(ang), L = leadVec(lead); let sum = 0, mx = 0; for (let tt = 0.3; tt < 0.39; tt += 0.002) { const v = ecgVal(s, L, tt); sum += v; mx = Math.max(mx, Math.abs(v)); } return { sum, ratio: Math.abs(sum) / (mx * 45 || 1) }; }
    function draw() {
      const ang = A.mode === 'explore' ? A.angle : A.truth;
      if (stripAngle !== ang) { strip = stripFor(ang); stripAngle = ang; }
      const r = cv.getBoundingClientRect(); if (r.width < 4) return;
      const leads = A.chest ? [...LEADS_LIMB, ...LEADS_CHEST] : LEADS_LIMB;
      const cols = 3, rows = leads.length / cols, pxmm = (r.width - 2) / (cols * 40), cellH = 27 * pxmm, H = Math.round(rows * cellH);
      if (Math.abs(r.height - H) > 1) cv.style.height = H + 'px';
      const F = fit(cv); if (!F) return;
      const { ctx, w } = F, cellW = (w - 2) / cols;
      ctx.fillStyle = PAPER.bg; ctx.fillRect(0, 0, w, H);
      leads.forEach((ld, i) => {
        const cx = 1 + (i % cols) * cellW, cy = Math.floor(i / cols) * cellH;
        drawPaper(ctx, cx, cy, cellW, cellH, pxmm);
        ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, cellW, cellH); ctx.clip();
        drawLead(ctx, strip, leadVec(ld), 0.02, cx, cx + cellW, cy + cellH * 0.58, 25 * pxmm, 10 * pxmm, PAPER.ink, 1.6);
        ctx.restore();
        ctx.strokeStyle = '#B9C3CF'; ctx.lineWidth = 1; ctx.strokeRect(cx + 0.5, cy + 0.5, cellW - 1, cellH - 1);
        ctx.fillStyle = PAPER.ink; ctx.font = '600 13px "Segoe UI", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(ld, cx + 5, cy + 4);
      });
    }
    function renderPanel() {
      let html = `<div class="chips hr-axmode" role="radiogroup"><label><input type="radio" name="hr-axm" value="explore" ${A.mode === 'explore' ? 'checked' : ''}><span>${t('hr_axisExplore')}</span></label><label><input type="radio" name="hr-axm" value="task" ${A.mode === 'task' ? 'checked' : ''}><span>${t('hr_axisTask')}</span></label></div>`;
      html += `<p class="muted">${A.mode === 'explore' ? t('hr_axisHintExplore') : t('hr_axisHintTask')}</p>`;
      html += `<input type="range" class="hr-axsl wide" min="-180" max="180" step="1" value="${A.user}" aria-label="${t('hr_axisAngle')}"><p class="hr-axro">${readout()}</p>`;
      html += `<label class="hr-chk"><input type="checkbox" class="hr-axchest" ${A.chest ? 'checked' : ''}> ${t('hr_chest')}</label>`;
      if (A.mode === 'task') {
        html += `<div class="q-score">${scoreText(A.ok, A.done)}</div><div class="row"><button class="primary hr-axchk" ${A.res ? 'disabled' : ''}>${t('hr_axisCheck')}</button><button class="ghost-btn hr-axnew">${t('hr_axisNew')}</button></div>`;
        if (A.res) {
          const c = tr(classOf(A.truth));
          const ni = netQrs(A.truth, 'I'), nf = netQrs(A.truth, 'aVF');
          const word = (n) => (n.ratio < 0.12 ? t('hr_eq') : n.sum > 0 ? t('hr_pos') : t('hr_neg'));
          const iso = LEADS_LIMB.map((l) => [l, netQrs(A.truth, l).ratio]).sort((a, b) => a[1] - b[1])[0][0];
          html += `<div class="result ${A.res.ok ? 'ok' : 'bad'}"><h3>${A.res.ok ? t('right') : t('wrong')}</h3><p>${t(A.res.ok ? 'hr_axisOk' : 'hr_axisBad', { a: (A.truth > 0 ? '+' : '') + A.truth, cls: c, u: (A.user > 0 ? '+' : '') + A.user, tol: D.AXIS_TOL })}</p><p>${t('hr_axisWhy', { i: word(ni), f: word(nf), iso })}</p></div>`;
        }
      }
      html += `<details class="method"><summary>${t('hr_norm')}</summary><ul class="hr-axcls">${D.AXIS_CLASSES.slice(1).map((c) => `<li><span class="num">${c.from > 0 ? '+' : ''}${c.from}…${c.to > 0 ? '+' : ''}${c.to}°</span> — ${tr(c)}</li>`).join('')}</ul></details>`;
      panel.innerHTML = html;
      panel.querySelectorAll('input[name="hr-axm"]').forEach((r) => r.addEventListener('change', () => { if (r.checked) setMode2(r.value); }));
      panel.querySelector('.hr-axsl').addEventListener('input', (e) => setAngle(+e.target.value));
      panel.querySelector('.hr-axchest').addEventListener('change', (e) => { A.chest = e.target.checked; draw(); });
      panel.querySelector('.hr-axchk')?.addEventListener('click', check);
      panel.querySelector('.hr-axnew')?.addEventListener('click', newTask);
      truthV.setAttribute('opacity', A.mode === 'task' && A.res ? 1 : 0); setVec(truthV, A.truth, Rr - 8);
    }
    function setMode2(m) { A.mode = m; A.res = null; if (m === 'task') newTask(); else { A.user = A.angle; renderPanel(); setAngle(A.angle); } }
    function newTask() {
      const pool = D.AXIS_TASK_ANGLES; A.truth = pool[Math.floor(Math.random() * pool.length)] + Math.round(rnd(-4, 4));
      A.res = null; A.user = 0; renderPanel(); setAngle(0);
    }
    function check() {
      if (A.res) return;
      let d = Math.abs(A.user - A.truth) % 360; d = Math.min(d, 360 - d);
      A.res = { ok: d <= D.AXIS_TOL, d }; A.done++; if (A.res.ok) A.ok++; renderPanel(); draw();
    }
    setAngle(60); renderPanel();
    views.axis = { draw, renderPanel, A, setAngle, check, newTask, setMode: setMode2, netQrs };
  }

  /* ---------- Определи ритм ---------- */
  {
    const panel = $('.hr-ep[data-m="rhythm"]'), host = $('.hr-ev[data-m="rhythm"]');
    const Rh = { id: null, order: shuffle(D.RHYTHMS.map((r) => r.id)), i: 0, chosen: null, res: null, ok: 0, done: 0, measured: null, gen: null };
    const sv_ = stripView(host, { onMeasure: (d) => { Rh.measured = d; const m = panel.querySelector('.hr-meas'); if (m) m.textContent = measTxt(); } });
    const measTxt = () => (Rh.measured != null ? `${t('hr_measured', { mm: fmt(Rh.measured * 25, 1), s: fmt(Rh.measured, 2) })} → ${Math.round(60 / Rh.measured)} ${t('hr_bpm')}` : '—');
    function newStrip() {
      if (Rh.i >= Rh.order.length) { Rh.order = shuffle(D.RHYTHMS.map((r) => r.id)); Rh.i = 0; }
      Rh.id = Rh.order[Rh.i++]; Rh.gen = genRhythm(Rh.id, 10); Rh.chosen = null; Rh.res = null;
      sv_.set(Rh.gen.strip, 10); renderPanel();
    }
    function answer(id) {
      if (Rh.res) return;
      Rh.chosen = id; Rh.res = { ok: id === Rh.id }; Rh.done++; if (Rh.res.ok) Rh.ok++; renderPanel();
    }
    function renderPanel() {
      const R = D.RHYTHMS.find((r) => r.id === Rh.id);
      let html = `<div class="q-score">${scoreText(Rh.ok, Rh.done)}</div><p>${t('hr_rhythmTask')}</p><p class="hr-meas num">${measTxt()}</p><div class="opts hr-rhopts">`;
      for (const r of D.RHYTHMS) {
        const cls = Rh.res ? (r.id === Rh.id ? 'right' : r.id === Rh.chosen ? 'wrong' : '') : '';
        html += `<button data-id="${r.id}" class="${cls}" ${Rh.res ? 'disabled' : ''}>${tr(r)}</button>`;
      }
      html += '</div>';
      if (Rh.res) {
        html += `<div class="result ${Rh.res.ok ? 'ok' : 'bad'}"><h3>${Rh.res.ok ? t('hr_rhythmOk') + ': ' + tr(R) : t('hr_rhythmBad', { name: tr(R) })}</h3><b>${t('hr_signs')}:</b><ul>${(lang === 'en' ? R.signsEn : R.signs).map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
      }
      html += `<div class="row" style="margin-top:12px"><button class="primary hr-rnext">${t('hr_nextStrip')}</button><button class="ghost-btn hr-clr">${t('hr_caliperClear')}</button></div>`;
      panel.innerHTML = html;
      panel.querySelectorAll('.hr-rhopts button').forEach((b) => { b.onclick = () => answer(b.dataset.id); });
      panel.querySelector('.hr-rnext').onclick = newStrip;
      panel.querySelector('.hr-clr').onclick = () => sv_.clear();
    }
    newStrip();
    views.rhythm = { draw: sv_.draw, renderPanel, Rh, answer, newStrip, sv: sv_ };
  }

  function relabel() {
    pane.querySelectorAll('.hr-emode [data-k]').forEach((e) => { e.textContent = t(e.dataset.k); });
    $('.hr-paper-note').textContent = `${t('hr_paper')}. ${t('hr_eduModel')}`;
    for (const v of Object.values(views)) v.renderPanel();
    views[st.mode].draw();
  }
  onLang(relabel); relabel();
  let lastW = 0;
  hooks.ecg = { st, views, setMode, genRhythm, makeStrip, ecgVal, leadVec };
  return {
    frame() { // перерисовка только при изменении размера
      const w = pane.getBoundingClientRect().width;
      if (w !== lastW) { lastW = w; views[st.mode].draw(); }
    },
    reset() { lastW = 0; },
  };
}

/* ============================ 3. Потенциалы сердца ============================ */
// Рабочий кардиомиоцит: ПД собирается из шаблона (фазы 0–4); стимулы проверяются на рефрактерность.
const MY = D.AP.myo;
function myoV(ap, tt) { // tt — мс от начала ответа
  const up = ap.up, p1 = up + 10, pE = p1 + 188 * ap.s, rE = pE + 110 * ap.s;
  if (tt < 0) return ap.v0;
  if (tt < up) return ap.v0 + (ap.peak - ap.v0) * (tt / up);
  if (tt < p1) return ap.peak + (ap.ph1 - ap.peak) * (1 - Math.exp(-(tt - up) / 3)) / (1 - Math.exp(-10 / 3));
  if (tt < pE) return ap.ph1 + (ap.pend - ap.ph1) * ((tt - p1) / (pE - p1)) ** 1.6;
  if (tt < rE) return MY.rest + (ap.pend - MY.rest) * (1 + Math.cos(Math.PI * (tt - pE) / (rE - pE))) / 2;
  return MY.rest;
}
const myoEnd = (ap) => ap.t + ap.up + 10 + 298 * ap.s;
function myoPhase(ap, tt) { const p1 = ap.up + 10, pE = p1 + 188 * ap.s, rE = pE + 110 * ap.s; return tt < ap.up ? 0 : tt < p1 ? 1 : tt < pE ? 2 : tt < rE ? 3 : 4; }
const FN = (() => { const g = (x) => x ** 1.5 * (1 - x) ** 2.5; return g(0.375); })();
function myoForce(ap, tt) { const x = (tt - 20) / (360 * ap.s); return x <= 0 || x >= 1 ? 0 : ap.amp * (x ** 1.5 * (1 - x) ** 2.5) / FN; }
function myoCurrents(ap, tt) {
  if (!ap || tt < 0) return { na: 0, ca: 0, k: 0.25 };
  const ph = myoPhase(ap, tt), p1 = ap.up + 10, pE = p1 + 188 * ap.s, rE = pE + 110 * ap.s;
  const na = tt < ap.up + 6 ? ap.A * Math.exp(-Math.max(0, tt - ap.up) / 1.6) : 0;
  let ca = 0, k = 0;
  if (ph === 1) { ca = 0.6 * (tt - ap.up) / 10; k = 0.7 * Math.exp(-(tt - ap.up) / 6); }
  else if (ph === 2) { const u = (tt - p1) / (pE - p1); ca = 0.75 - 0.4 * u; k = 0.2 + 0.3 * u; }
  else if (ph === 3) { const u = (tt - pE) / (rE - pE); ca = 0.35 * (1 - u) ** 2; k = 0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.15)); }
  else if (ph === 4) k = 0.25;
  return { na: clamp(na, 0, 1), ca: clamp(ca * ap.A, 0, 1), k: clamp(k, 0, 1) };
}
/** Последовательность стимулов → ответы. stims: [{t, s}] (мс, кратность порога) */
function buildMyo(stims) {
  const aps = [], res = [];
  for (const st of stims) {
    const prev = aps[aps.length - 1];
    let avail = 1, status = 'ok', need = 1;
    if (prev) {
      const tt = st.t - prev.t, V = myoV(prev, tt), ph = myoPhase(prev, tt);
      if (ph < 3 || (ph === 3 && V > MY.arpV)) { avail = 0; status = 'arp'; }
      else if (ph === 3 && V > MY.rrpV) { avail = (MY.arpV - V) / (MY.arpV - MY.rrpV); need = 1 + (MY.maxThr - 1) * (1 - avail) ** 1.5; status = st.s >= need ? 'rrp' : 'weak'; }
    }
    res.push({ t: st.t, s: st.s, status, need });
    if (status === 'arp' || status === 'weak') continue;
    const A = 0.45 + 0.55 * avail, v0 = prev ? myoV(prev, st.t - prev.t) : MY.rest;
    const DI = prev ? Math.max(0, st.t - myoEnd(prev)) : 1e4;
    aps.push({ t: st.t + 1, v0, A, peak: MY.peak * A - 15 * (1 - A), ph1: MY.ph1 - 12 * (1 - A), pend: MY.plateauEnd - 12 * (1 - A),
      up: 2 + 8 * (1 - A), s: (0.6 + 0.4 * A) * (1 - 0.2 * Math.exp(-DI / 80)), amp: prev ? A ** 1.5 * (1 - 0.55 * Math.exp(-DI / 150)) : 1 });
  }
  return { aps, res };
}
function apAt(aps, tm) { let a = null; for (const x of aps) if (x.t <= tm) a = x; return a; }
// базовые рефрактерные периоды (мс от начала ПД)
const REFR = (() => {
  const ap = { t: 0, v0: MY.rest, A: 1, peak: MY.peak, ph1: MY.ph1, pend: MY.plateauEnd, up: 2, s: 1, amp: 1 };
  let arp = 0, rrp = 0;
  for (let tt = 15; tt < 400; tt += 0.5) { const v = myoV(ap, tt); if (!arp && v <= MY.arpV) arp = tt; if (!rrp && v <= MY.rrpV) { rrp = tt; break; } }
  return { arp, rrp };
})();
// Клетка синусного узла
function saParams(k) {
  const S = D.AP.sa;
  const mdp = S.mdp - S.vagMdp * Math.max(0, -k), slope = S.slope * Math.exp(S.symK * k), thr = S.thr;
  const up = S.up * 1000 * (1 - 0.15 * k), rep = S.rep * 1000 * (1 - 0.1 * k);
  const t4 = ((thr - mdp) / slope) * 1000, cyc = t4 + up + rep;
  return { mdp, thr, slope, up, rep, t4, cyc, hr: 60000 / cyc, peak: S.peak };
}
function saAt(p, tm) { // мс от начала фазы 4 первого цикла
  const c = ((tm % p.cyc) + p.cyc) % p.cyc;
  if (c < p.t4) { const u = c / p.t4; return { v: p.mdp + (p.thr - p.mdp) * (0.8 * u + 0.2 * u ** 3), ph: 4, u }; }
  if (c < p.t4 + p.up) { const u = (c - p.t4) / p.up; return { v: p.thr + (p.peak - p.thr) * (1 - Math.cos(Math.PI * u)) / 2, ph: 0, u }; }
  const u = (c - p.t4 - p.up) / p.rep; return { v: p.mdp + (p.peak - p.mdp) * (1 + Math.cos(Math.PI * u)) / 2, ph: 3, u };
}
function saCurrents(p, k, tm) {
  const { ph, u } = saAt(p, tm);
  let f = 0, ca = 0, kk = 0;
  if (ph === 4) { f = clamp((1 - 0.65 * u) * (0.8 + 0.35 * k), 0, 1); ca = u > 0.6 ? 0.45 * (u - 0.6) / 0.4 : 0; kk = 0.5 * Math.exp(-u * 5) + 0.3 * Math.max(0, -k); }
  else if (ph === 0) { ca = 0.5 + 0.5 * Math.sin(Math.PI / 2 * u); kk = 0.15 * u; }
  else { ca = 0.8 * (1 - u) ** 2; kk = Math.sin(Math.PI * Math.min(1, u * 1.1)); }
  return { na: f, ca: clamp(ca, 0, 1), k: clamp(kk, 0, 1) };
}

function initAp(pane, hooks) {
  pane.innerHTML = `
  <div class="layout-2 hr-ap">
    <section class="bench hr-apbench">
      <div class="chips hr-apmode hr-dkchips" role="radiogroup">
        ${['ap', 'cond', 'stan'].map((m, i) => `<label><input type="radio" name="hr-apm" value="${m}" ${i ? '' : 'checked'}><span data-k="hr_m_${m}"></span></label>`).join('')}
      </div>
      <div class="hr-av" data-m="ap">
        <canvas class="hr-apcv"></canvas>
        <canvas class="hr-chcv"></canvas>
        <div class="hr-ctrls"><button class="hr-dk hr-applay"></button><span class="hr-dklabel"></span><span class="hr-speeds hr-apsp"></span><span class="hr-model-note"></span></div>
      </div>
      <div class="hr-av" data-m="cond" hidden>
        <div class="hr-condgrid"><svg class="hr-cond" viewBox="0 0 320 330"></svg><div class="hr-condside"><div class="hr-rates"></div><canvas class="hr-condecg"></canvas></div></div>
      </div>
      <div class="hr-av" data-m="stan" hidden>
        <div class="hr-condgrid"><svg class="hr-frog" viewBox="0 0 320 330"></svg><div class="hr-condside"><div class="h hr-l-frog"></div><div class="hr-frates"></div></div></div>
      </div>
    </section>
    <aside class="panel">
      <div class="hr-app" data-m="ap"></div>
      <div class="hr-app" data-m="cond" hidden></div>
      <div class="hr-app" data-m="stan" hidden></div>
      <div class="h hr-l-q" style="margin-top:18px"></div>
      <div class="hr-apquiz"></div>
    </aside>
  </div>`;
  const $ = (s) => pane.querySelector(s);
  const S = { mode: 'ap', cell: 'myo', sub: 'single', k: 0, coupling: 250, strength: 1, freq: 3, stims: null, sim: null, log: [],
    tm: 0, running: true, speed: 0.25, W: 900 };
  pane.querySelectorAll('input[name="hr-apm"]').forEach((r) => r.addEventListener('change', () => { if (r.checked) setMode(r.value); }));
  function setMode(m) {
    S.mode = m; pane.querySelectorAll('.hr-av, .hr-app').forEach((e) => { e.hidden = e.dataset.m !== m; });
    pane.querySelector(`input[name="hr-apm"][value="${m}"]`).checked = true;
  }
  const quiz = makeQuiz($('.hr-apquiz'), D.AP_QUIZ);

  /* ---------- ПД: модель ---------- */
  function rebuild() {
    if (S.cell === 'myo') {
      S.W = S.sub === 'train' ? 2000 : 900;
      const stims = [{ t: 50, s: 1 }];
      if (S.sub === 'single' && S.coupling != null) stims.push({ t: 50 + S.coupling, s: S.strength });
      if (S.sub === 'train') { stims.length = 0; for (let x = 50; x < S.W - 20; x += 1000 / S.freq) stims.push({ t: x, s: 1 }); }
      S.sim = buildMyo(stims); S.stims = stims;
    } else { S.W = 3000; S.sa = saParams(S.k); }
    if (S.tm > S.W) S.tm = 0;
  }
  function lastResult() { const r = S.sim?.res; return r && S.sub === 'single' ? r[1] : null; }
  const apCv = $('.hr-apcv'), chCv = $('.hr-chcv');
  function drawAp() {
    const F = fit(apCv); if (!F) return;
    const { ctx, w, h: hh } = F;
    const col = { red: cssv('--tr-red'), amber: cssv('--tr-amber'), blue: cssv('--tr-blue'), violet: cssv('--tr-violet'), ecg: cssv('--tr-ecg'), grid: cssv('--tr-grid'), grid2: cssv('--tr-grid-2'), soft: cssv('--bench-soft'), ink: cssv('--bench-ink') };
    ctx.fillStyle = cssv('--bench-2'); ctx.fillRect(0, 0, w, hh);
    const x0 = 46, x1 = w - 10, myo = S.cell === 'myo';
    const apH = hh * (myo ? 0.56 : 0.66), fTop = apH + 22, fH = myo ? hh * 0.12 : 0, cTop = fTop + fH + (myo ? 16 : 0), cH = hh - cTop - 18;
    const X = (tm) => x0 + (tm / S.W) * (x1 - x0), Y = (v) => 12 + (40 - v) / 140 * (apH - 12);
    ctx.strokeStyle = col.grid; ctx.lineWidth = 1; ctx.beginPath();
    const stepT = S.W > 1500 ? 200 : 100;
    for (let tm = 0; tm <= S.W; tm += stepT) { const x = Math.round(X(tm)) + 0.5; ctx.moveTo(x, 8); ctx.lineTo(x, hh - 16); }
    ctx.stroke();
    ctx.font = '10.5px Consolas, monospace'; ctx.fillStyle = col.soft; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let tm = 0; tm <= S.W; tm += stepT * (w < 500 ? 2 : 1)) ctx.fillText(String(tm), X(tm), hh - 14);
    ctx.textAlign = 'right'; ctx.fillText(t('hr_ms'), x0 - 6, hh - 14);
    ctx.textBaseline = 'middle'; ctx.strokeStyle = col.grid2; ctx.beginPath();
    for (const v of [40, 0, -40, -80]) { const y = Math.round(Y(v)) + 0.5; ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.fillText(String(v), x0 - 6, y); }
    ctx.stroke();
    ctx.save(); ctx.translate(12, Y(-30)); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText(t('hr_mv'), 0, 0); ctx.restore();
    if (myo) {
      const a0 = S.sim.aps[0];
      const xa = X(a0.t), xr = X(a0.t + REFR.arp), xrr = X(a0.t + REFR.rrp);
      ctx.fillStyle = 'rgba(255,90,106,0.16)'; ctx.fillRect(xa, 8, xr - xa, apH - 8);
      ctx.fillStyle = 'rgba(255,194,74,0.25)'; ctx.fillRect(xr, 8, xrr - xr, apH - 8);
      ctx.font = '600 11px "Segoe UI", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillStyle = col.red; ctx.fillText(`${t('hr_arp')} ≈ ${Math.round(REFR.arp)} ${t('hr_ms')}`, (xa + xr) / 2, Y(-62));
      ctx.fillStyle = col.amber; ctx.textAlign = 'left'; ctx.fillText(`${t('hr_rrp')} ≈ ${Math.round(REFR.rrp - REFR.arp)} ${t('hr_ms')}`, xrr + 4, Y(-62));
      ctx.strokeStyle = col.ecg; ctx.lineWidth = 2.2; ctx.beginPath();
      for (let x = x0; x <= x1; x += 1) { const tm = (x - x0) / (x1 - x0) * S.W, ap = apAt(S.sim.aps, tm); const v = ap ? myoV(ap, tm - ap.t) : MY.rest; if (x === x0) ctx.moveTo(x, Y(v)); else ctx.lineTo(x, Y(v)); }
      ctx.stroke();
      ctx.fillStyle = col.ink; ctx.font = '600 12px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const lbl = (n, tm, dx, dv) => { ctx.fillText(n, X(tm) + dx, Y(myoV(a0, tm - a0.t)) + dv); };
      ctx.fillText('0', X(a0.t) - 9, Y(-30)); lbl('1', a0.t + 6, 8, -10); lbl('2', a0.t + 110, 0, -12); lbl('3', a0.t + 245, -10, 0);
      ctx.fillText('4', X(a0.t / 2), Y(-90) - 11);
      for (const r of S.sim.res) {
        const x = X(r.t), ok = r.status === 'ok' || r.status === 'rrp';
        ctx.fillStyle = ok ? col.ink : col.red; ctx.beginPath(); ctx.moveTo(x, apH - 2); ctx.lineTo(x - 5, apH + 9); ctx.lineTo(x + 5, apH + 9); ctx.fill();
      }
      ctx.fillStyle = col.soft; ctx.font = '600 11px "Segoe UI", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(t('hr_contr'), x0 + 4, fTop - 2);
      ctx.strokeStyle = col.violet; ctx.lineWidth = 2; ctx.beginPath();
      for (let x = x0; x <= x1; x += 1) { const tm = (x - x0) / (x1 - x0) * S.W; let f = 0; for (const ap of S.sim.aps) f += myoForce(ap, tm - ap.t); const y = fTop + fH - f * fH * 0.8; if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke();
    } else {
      const p = S.sa;
      ctx.setLineDash([5, 5]); ctx.lineWidth = 1.2;
      ctx.strokeStyle = col.amber; ctx.beginPath(); ctx.moveTo(x0, Y(p.thr)); ctx.lineTo(x1, Y(p.thr)); ctx.stroke();
      ctx.strokeStyle = col.blue; ctx.beginPath(); ctx.moveTo(x0, Y(p.mdp)); ctx.lineTo(x1, Y(p.mdp)); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '600 11px "Segoe UI", sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
      ctx.fillStyle = col.amber; ctx.fillText(`${t('hr_thr')} ${Math.round(p.thr)}`, x1 - 4, Y(p.thr) - 2);
      ctx.fillStyle = col.blue; ctx.textBaseline = 'top'; ctx.fillText(`${t('hr_mdp')} ${Math.round(p.mdp)}`, x1 - 4, Y(p.mdp) + 3);
      ctx.strokeStyle = col.ecg; ctx.lineWidth = 2.2; ctx.beginPath();
      for (let x = x0; x <= x1; x += 1) { const tm = (x - x0) / (x1 - x0) * S.W, v = saAt(p, tm).v; if (x === x0) ctx.moveTo(x, Y(v)); else ctx.lineTo(x, Y(v)); }
      ctx.stroke();
      ctx.fillStyle = col.ink; ctx.font = '600 12px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('4', X(p.t4 * 0.5), Y(saAt(p, p.t4 * 0.5).v) - 13);
      ctx.fillText('0', X(p.t4 + p.up * 0.5) - 10, Y(saAt(p, p.t4 + p.up * 0.5).v));
      ctx.fillText('3', X(p.t4 + p.up + p.rep * 0.45) + 10, Y(saAt(p, p.t4 + p.up + p.rep * 0.45).v) - 4);
      ctx.font = '600 13px "Segoe UI", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = col.ink;
      ctx.fillText(t('hr_saRate', { hr: Math.round(p.hr) }), x0 + 6, 10);
    }
    const rows = S.cell === 'myo' ? [['na', 'Na⁺ ↓', col.amber], ['ca', 'Ca²⁺ ↓', col.ecg], ['k', 'K⁺ ↑', col.violet]] : [['na', 'I f ↓', col.blue], ['ca', 'Ca²⁺ ↓', col.ecg], ['k', 'K⁺ ↑', col.violet]];
    const rh = cH / 3;
    ctx.font = '600 11px "Segoe UI", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillStyle = col.soft;
    ctx.fillText(`${t('hr_currents')} (↓ ${t('hr_inward')}, ↑ ${t('hr_outward')})`, x0 + 4, cTop - 1);
    const curAt = (tm) => (S.cell === 'myo' ? myoCurrents(apAt(S.sim.aps, tm), tm - (apAt(S.sim.aps, tm)?.t ?? 0)) : saCurrents(S.sa, S.k, tm));
    const samples = []; for (let x = x0; x <= x1; x += 2) samples.push([x, curAt((x - x0) / (x1 - x0) * S.W)]);
    rows.forEach(([key, name, c], i) => {
      const yb = cTop + rh * (i + 1) - 3;
      ctx.fillStyle = c; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(x0, yb);
      for (const [x, v] of samples) ctx.lineTo(x, yb - v[key] * (rh - 6)); ctx.lineTo(x1, yb); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.beginPath(); samples.forEach(([x, v], j) => { const y = yb - v[key] * (rh - 6); if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke();
      ctx.fillStyle = c; ctx.font = '600 11px Consolas, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(name, x0 - 4, yb - rh / 2 + 3);
    });
    const xc = X(S.tm); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xc, 8); ctx.lineTo(xc, hh - 16); ctx.stroke();
    S.geo = { x0, x1, apH };
  }
  apCv.addEventListener('click', (e) => {
    if (S.cell !== 'myo' || S.sub !== 'single' || !S.geo) return;
    const r = apCv.getBoundingClientRect(), x = e.clientX - r.left;
    const tm = (x - S.geo.x0) / (S.geo.x1 - S.geo.x0) * S.W; if (tm < 60 || tm > S.W - 10) return;
    applyStim(Math.round(tm - 50));
  });
  function applyStim(coupling, strength = S.strength) {
    S.coupling = clamp(coupling, 10, S.W - 70); S.strength = strength; rebuild();
    const r = lastResult();
    if (r) S.log.unshift({ c: S.coupling, s: S.strength, status: r.status, need: r.need });
    S.log = S.log.slice(0, 6); renderPanel(); drawAp();
    return r;
  }
  /* ---------- ионные каналы (анимация) ---------- */
  const parts = [];
  function drawChannels(dt) {
    const F = fit(chCv); if (!F) return;
    const { ctx, w, h: hh } = F;
    const cur = S.cell === 'myo' ? myoCurrents(apAt(S.sim.aps, S.tm), S.tm - (apAt(S.sim.aps, S.tm)?.t ?? 0)) : saCurrents(S.sa, S.k, S.tm);
    const en = lang === 'en';
    const ch = S.cell === 'myo'
      ? [{ key: 'na', name: 'Na⁺', sub: en ? 'fast Na channel' : 'быстрый Na-канал', c: cssv('--tr-amber'), dir: 1 }, { key: 'ca', name: 'Ca²⁺', sub: en ? 'L-type' : 'L-тип', c: cssv('--tr-ecg'), dir: 1 }, { key: 'k', name: 'K⁺', sub: en ? 'K channels' : 'K-каналы', c: cssv('--tr-violet'), dir: -1 }]
      : [{ key: 'na', name: 'I f', sub: en ? 'HCN: Na⁺ in' : 'HCN: Na⁺ внутрь', c: cssv('--tr-blue'), dir: 1 }, { key: 'ca', name: 'Ca²⁺', sub: en ? 'T- and L-type' : 'T- и L-тип', c: cssv('--tr-ecg'), dir: 1 }, { key: 'k', name: 'K⁺', sub: en ? 'K channels' : 'K-каналы', c: cssv('--tr-violet'), dir: -1 }];
    ctx.fillStyle = '#16283A'; ctx.fillRect(0, 0, w, hh * 0.42);
    ctx.fillStyle = '#1C1A2C'; ctx.fillRect(0, hh * 0.58, w, hh * 0.42);
    const my = hh * 0.5, mh = hh * 0.16;
    ctx.fillStyle = '#C9A86A'; ctx.fillRect(0, my - mh / 2, w, mh);
    ctx.fillStyle = '#E6CD95';
    for (let x = 4; x < w; x += 8) { ctx.beginPath(); ctx.arc(x, my - mh / 2 + 3, 3, 0, 7); ctx.arc(x, my + mh / 2 - 3, 3, 0, 7); ctx.fill(); }
    ctx.font = '11px "Segoe UI", sans-serif'; ctx.fillStyle = cssv('--bench-soft'); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(en ? 'outside the cell' : 'внеклеточная среда', 8, 4);
    ctx.textBaseline = 'bottom'; ctx.fillText(en ? 'cytoplasm' : 'цитоплазма', 8, hh - 3);
    ch.forEach((c, i) => {
      const cx = w * (i + 1) / (ch.length + 1), open = cur[c.key];
      // неподвижные ионы (где их концентрация выше)
      const outside = c.dir > 0;
      ctx.fillStyle = c.c; ctx.globalAlpha = 0.45;
      for (let j = 0; j < 6; j++) { const px = cx - 40 + ((j * 37 + i * 13) % 80), py = outside ? 20 + ((j * 19) % Math.max(8, hh * 0.42 - 30)) : hh * 0.58 + 10 + ((j * 23) % Math.max(8, hh * 0.42 - 30)); ctx.beginPath(); ctx.arc(px, py, 3, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#5B6B86';
      const gw = 9 + 9 * open;
      ctx.beginPath(); ctx.rect(cx - gw - 14, my - mh / 2 - 6, 14, mh + 12); ctx.fill();
      ctx.beginPath(); ctx.rect(cx + gw, my - mh / 2 - 6, 14, mh + 12); ctx.fill();
      ctx.strokeStyle = c.c; ctx.lineWidth = 3; ctx.globalAlpha = 1 - open * 0.85; ctx.beginPath(); ctx.moveTo(cx - gw, my); ctx.lineTo(cx + gw, my); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = c.c; ctx.font = '600 13px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(c.name, cx, my + mh / 2 + 8);
      ctx.font = '11px "Segoe UI", sans-serif'; ctx.fillStyle = cssv('--bench-soft'); ctx.fillText(c.sub, cx, my + mh / 2 + 24);
      if (S.running && Math.random() < open * dt * 60 * 0.9) parts.push({ x: cx + rnd(-gw * 0.6, gw * 0.6), y: c.dir > 0 ? my - mh / 2 - 26 : my + mh / 2 + 26, vy: c.dir * rnd(55, 85), c: c.c, life: 1 });
    });
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.y += p.vy * dt; p.life -= dt * 0.9;
      if (p.life <= 0 || p.y < 0 || p.y > hh) { parts.splice(i, 1); continue; }
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 3.6, 0, 7); ctx.fill();
    }
    if (parts.length > 300) parts.splice(0, parts.length - 300);
  }
  /* ---------- панель ПД ---------- */
  const apPanel = $('.hr-app[data-m="ap"]');
  function curPhaseN() {
    if (S.cell === 'myo') { const ap = apAt(S.sim.aps, S.tm); return ap ? String(myoPhase(ap, S.tm - ap.t)) : '4'; }
    return String(saAt(S.sa, S.tm).ph);
  }
  const logText = (l) => t({ arp: 'hr_resNo', weak: 'hr_resWeak', rrp: 'hr_resRRP', ok: 'hr_resOk' }[l.status], { t: l.c, s: fmt(l.s, 1), need: fmt(l.need, 1) });
  function renderPanel() {
    const myo = S.cell === 'myo';
    let html = `<div class="chips" role="radiogroup"><label><input type="radio" name="hr-cell" value="myo" ${myo ? 'checked' : ''}><span>${t('hr_myo')}</span></label><label><input type="radio" name="hr-cell" value="sa" ${myo ? '' : 'checked'}><span>${t('hr_sa')}</span></label></div>`;
    if (myo) {
      html += `<div class="chips" role="radiogroup"><label><input type="radio" name="hr-sub" value="single" ${S.sub === 'single' ? 'checked' : ''}><span>${t('hr_single')}</span></label><label><input type="radio" name="hr-sub" value="train" ${S.sub === 'train' ? 'checked' : ''}><span>${t('hr_train')}</span></label></div>`;
      if (S.sub === 'single') {
        html += `<p class="muted">${t('hr_extraHint')}</p>
          <label class="hr-lbl">${t('hr_coupling')}: <b class="num hr-cpv">${S.coupling} ${t('hr_ms')}</b></label><input type="range" class="wide hr-cp" min="100" max="800" step="5" value="${S.coupling}">
          <label class="hr-lbl">${t('hr_strength')}: <b class="num hr-stv">${fmt(S.strength, 1)}${t('hr_xThr')}</b></label><input type="range" class="wide hr-stren" min="1" max="5" step="0.5" value="${S.strength}">
          <button class="primary hr-apply" style="margin-top:8px">${t('hr_apply')}</button>
          <ul class="hr-log">${S.log.map((l) => `<li class="hr-log-${l.status}">${logText(l)}</li>`).join('')}</ul>`;
      } else {
        const nResp = S.sim.res.filter((r) => r.status === 'ok' || r.status === 'rrp').length;
        html += `<label class="hr-lbl">${t('hr_freq')}: <b class="num hr-fqv">${fmt(S.freq, 1)} ${t('hr_hz')}</b></label><input type="range" class="wide hr-fq" min="1" max="10" step="0.5" value="${S.freq}">
          <p class="hr-trainres">${t('hr_trainRes', { n: S.sim.res.length, r: nResp })}</p>`;
      }
    } else {
      const p = S.sa;
      html += `<label class="hr-lbl">${t('hr_auto')}</label><input type="range" class="wide hr-k" min="-1" max="1" step="0.05" value="${S.k}">
        <div class="hr-kscale"><span>${t('hr_vagus')}</span><span>${t('hr_neutral')}</span><span>${t('hr_symp')}</span></div>
        <div class="hr-stats"><div><span>${t('hr_hr')}</span><b class="num">${Math.round(p.hr)}</b> <small>${t('hr_bpm')}</small></div><div><span>${t('hr_mdp')}</span><b class="num">${Math.round(p.mdp)}</b> <small>${t('hr_mv')}</small></div>
        <div><span>${t('hr_slope')}</span><b class="num">${Math.round(p.slope)}</b> <small>${t('hr_mv')}/${t('hr_s')}</small></div><div><span>${t('hr_thr')}</span><b class="num">${p.thr}</b> <small>${t('hr_mv')}</small></div></div>`;
    }
    const phs = D.AP_PHASES[S.cell], now = curPhaseN();
    html += `<table class="hr-phtab">${phs.map((p) => `<tr data-n="${p.n}" class="${p.n === now ? 'on' : ''}"><td class="num">${p.n}</td><td><b>${tr(p)}</b><br><span class="muted">${tr(p, 'cur')}</span></td></tr>`).join('')}</table>`;
    html += `<details class="method"><summary>${t('hr_norms')}</summary><table class="hr-norms">${D.AP.norms.map((n) => `<tr><td>${tr(n)}</td><td class="num">${tr(n, 'v')}</td></tr>`).join('')}</table></details>`;
    apPanel.innerHTML = html; lastPh = now;
    apPanel.querySelectorAll('input[name="hr-cell"]').forEach((r) => r.addEventListener('change', () => { if (r.checked) { S.cell = r.value; S.tm = 0; parts.length = 0; rebuild(); renderPanel(); } }));
    apPanel.querySelectorAll('input[name="hr-sub"]').forEach((r) => r.addEventListener('change', () => { if (r.checked) { S.sub = r.value; S.tm = 0; rebuild(); renderPanel(); } }));
    const cp = apPanel.querySelector('.hr-cp');
    if (cp) {
      cp.addEventListener('input', () => { apPanel.querySelector('.hr-cpv').textContent = `${cp.value} ${t('hr_ms')}`; });
      const stn = apPanel.querySelector('.hr-stren'); stn.addEventListener('input', () => { apPanel.querySelector('.hr-stv').textContent = `${fmt(+stn.value, 1)}${t('hr_xThr')}`; });
      apPanel.querySelector('.hr-apply').onclick = () => applyStim(+cp.value, +stn.value);
    }
    const fq = apPanel.querySelector('.hr-fq');
    if (fq) fq.addEventListener('input', () => {
      S.freq = +fq.value; rebuild(); apPanel.querySelector('.hr-fqv').textContent = `${fmt(S.freq, 1)} ${t('hr_hz')}`;
      const n = S.sim.res.filter((r) => r.status === 'ok' || r.status === 'rrp').length; apPanel.querySelector('.hr-trainres').textContent = t('hr_trainRes', { n: S.sim.res.length, r: n });
    });
    const kk = apPanel.querySelector('.hr-k');
    if (kk) kk.addEventListener('input', () => { S.k = +kk.value; rebuild(); const b = apPanel.querySelectorAll('.hr-stats b'); b[0].textContent = Math.round(S.sa.hr); b[1].textContent = Math.round(S.sa.mdp); b[2].textContent = Math.round(S.sa.slope); });
  }
  let lastPh = '';
  function markPhase() { const n = curPhaseN(); if (n === lastPh) return; lastPh = n; apPanel.querySelectorAll('.hr-phtab tr').forEach((r) => r.classList.toggle('on', r.dataset.n === n)); }
  const apPlay = $('.hr-applay'), spBox = $('.hr-apsp');
  [[1, '×1'], [0.25, '×¼'], [0.1, '×⅒']].forEach(([v, l]) => { const b = document.createElement('button'); b.className = 'hr-dk'; b.textContent = l; b.dataset.v = v; b.onclick = () => { S.speed = v; markSp(); }; spBox.append(b); });
  function markSp() { spBox.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === S.speed))); }
  markSp();
  apPlay.onclick = () => { S.running = !S.running; apPlay.textContent = S.running ? '❚❚ ' + t('hr_play') : '▶ ' + t('hr_resume'); };

  /* ---------- Проводящая система ---------- */
  const C = { saOff: false, block: false, sel: null, t: 0, nextA: 0.2, nextV: 1, aEv: [], vEv: [], beats: [], strip: null, slow: 0.4 };
  const cs = $('.hr-cond');
  const MU = '#7E3A46';
  const atria = sv('path', { d: 'M40,150 C30,100 40,40 100,36 C130,34 150,50 160,60 C170,50 190,34 220,36 C280,40 292,100 282,150 Z', fill: '#3A2530', stroke: MU, 'stroke-width': 3 }, cs);
  const vent = sv('path', { d: 'M40,152 L282,152 C292,210 270,270 200,312 C180,322 160,326 150,322 C90,300 40,250 40,152 Z', fill: '#3A2530', stroke: MU, 'stroke-width': 3 }, cs);
  sv('line', { x1: 160, y1: 62, x2: 160, y2: 150, stroke: MU, 'stroke-width': 3 }, cs);
  sv('path', { d: 'M160,152 C162,200 158,260 152,318', stroke: MU, 'stroke-width': 3, fill: 'none' }, cs);
  const pathEl = (d, w = 4) => sv('path', { d, fill: 'none', stroke: '#F3C27A', 'stroke-width': w, 'stroke-linecap': 'round', opacity: 0.45 }, cs);
  const els = {
    tracts: [pathEl('M78,58 C70,100 110,140 150,150'), pathEl('M78,58 C110,80 130,120 150,150'), pathEl('M78,58 C130,60 150,110 150,150'), pathEl('M78,58 C130,40 190,50 230,70')],
    his: [pathEl('M150,150 L156,188', 6)],
    bb: [pathEl('M156,188 C150,230 130,260 104,282', 4.5), pathEl('M156,188 C166,230 190,262 214,284', 4.5)],
    pur: [pathEl('M104,282 C70,260 50,220 46,170', 2.5), pathEl('M104,282 C120,300 140,312 150,318', 2.5), pathEl('M214,284 C250,262 272,220 276,170', 2.5), pathEl('M214,284 C200,300 175,314 155,318', 2.5), pathEl('M90,270 C80,240 92,220 110,214', 2), pathEl('M228,272 C240,244 230,222 212,214', 2)],
  };
  const nodeSA = sv('circle', { cx: 78, cy: 58, r: 10, fill: '#F3C27A', class: 'hr-node', 'data-id': 'sa' }, cs);
  const nodeAV = sv('circle', { cx: 150, cy: 150, r: 9, fill: '#F3C27A', class: 'hr-node', 'data-id': 'av' }, cs);
  const hitHis = sv('path', { d: 'M150,150 L156,188 C150,230 130,260 104,282 M156,188 C166,230 190,262 214,284', stroke: 'transparent', 'stroke-width': 18, fill: 'none', class: 'hr-node', 'data-id': 'his' }, cs);
  const hitPur = sv('path', { d: 'M104,282 C70,260 50,220 46,170 M214,284 C250,262 272,220 276,170', stroke: 'transparent', 'stroke-width': 18, fill: 'none', class: 'hr-node', 'data-id': 'pur' }, cs);
  const cut = sv('path', { d: 'M138,172 L174,166', stroke: '#FF5A6A', 'stroke-width': 4, opacity: 0 }, cs);
  const saX = sv('path', { d: 'M66,46 L90,70 M90,46 L66,70', stroke: '#FF5A6A', 'stroke-width': 3.5, opacity: 0 }, cs);
  const lbl = (x, y, a = 'middle') => sv('text', { x, y, 'text-anchor': a, class: 'hr-svl' }, cs);
  const lSA = lbl(78, 28), lAV = lbl(136, 140, 'end'), lHis = lbl(172, 196, 'start'), lPur = lbl(30, 302, 'start');
  [nodeSA, nodeAV, hitHis, hitPur].forEach((n) => n.addEventListener('click', () => { C.sel = n.dataset.id; renderCond(); }));
  const condPanel = $('.hr-app[data-m="cond"]'), rates = $('.hr-rates'), cEcg = $('.hr-condecg');
  function condRates() {
    const P = D.PACERS, en = lang === 'en';
    const atr = C.saOff ? P.av : P.sa;
    const ven = C.block ? P.ven : C.saOff ? P.av : P.sa;
    const pacer = C.block ? (en ? 'atria — ' : 'предсердия — ') + tr(D.CONDUCTION[C.saOff ? 1 : 0]) + (en ? '; ventricles — Purkinje fibres' : '; желудочки — волокна Пуркинье') : tr(D.CONDUCTION[C.saOff ? 1 : 0]);
    return { atr, ven, pacer };
  }
  function renderCond() {
    const r = condRates();
    rates.innerHTML = `<div class="hr-rate"><span>${t('hr_atria')}</span><b class="num">${r.atr}</b> <small>${t('hr_bpm')}</small></div><div class="hr-rate"><span>${t('hr_vent')}</span><b class="num">${r.ven}</b> <small>${t('hr_bpm')}</small></div><p class="hr-pacer">${t('hr_pacer')}: ${r.pacer}</p>`;
    const it = D.CONDUCTION.find((x) => x.id === C.sel);
    condPanel.innerHTML = `<p class="muted">${t('hr_condHint')}</p>
      <label class="hr-chk"><input type="checkbox" class="hr-saoff" ${C.saOff ? 'checked' : ''}> ${t('hr_saOff')}</label>
      <label class="hr-chk"><input type="checkbox" class="hr-blk" ${C.block ? 'checked' : ''}> ${t('hr_avBlock')}</label>
      <table class="hr-norms hr-gradient">${D.CONDUCTION.map((x) => `<tr class="${x.id === C.sel ? 'on' : ''}" data-id="${x.id}"><td>${tr(x)}</td><td class="num">${x.rate} ${t('hr_bpm')}</td></tr>`).join('')}</table>
      ${it ? `<div class="card hr-atl-card"><h3>${tr(it)}</h3><p><b class="num">${it.rate} ${t('hr_bpm')}</b></p><p>${tr(it, 'd')}</p></div>` : ''}`;
    condPanel.querySelector('.hr-saoff').addEventListener('change', (e) => { C.saOff = e.target.checked; resetCond(); renderCond(); });
    condPanel.querySelector('.hr-blk').addEventListener('change', (e) => { C.block = e.target.checked; resetCond(); renderCond(); });
    condPanel.querySelectorAll('tr[data-id]').forEach((row) => row.addEventListener('click', () => { C.sel = row.dataset.id; renderCond(); }));
    saX.setAttribute('opacity', C.saOff ? 1 : 0); cut.setAttribute('opacity', C.block ? 1 : 0);
    lSA.textContent = lang === 'en' ? 'SA node' : 'СА-узел'; lAV.textContent = lang === 'en' ? 'AV node' : 'АВ-узел';
    lHis.textContent = lang === 'en' ? 'His' : 'п. Гиса'; lPur.textContent = lang === 'en' ? 'Purkinje' : 'Пуркинье';
  }
  function resetCond() { C.aEv = []; C.vEv = []; C.beats = []; C.strip = null; C.nextA = C.t + 0.2; C.nextV = C.t + 0.3; }
  function stepCond(dt) {
    C.t += dt;
    const P = D.PACERS, r = condRates();
    let changed = false;
    while (C.nextA <= C.t) {
      const ta = C.nextA, retro = C.saOff;
      C.aEv.push({ t: ta, retro });
      C.beats.push({ pOn: retro ? ta + 0.02 : ta, pAng: retro ? -90 : 60, pAmp: retro ? 0.12 : 0.18 });
      if (!C.block) {
        const tv = retro ? ta - 0.01 : ta + 0.15;
        C.vEv.push({ t: tv, idio: false });
        C.beats.push({ tQ: tv, qt: qtOf(60 / r.ven) });
      }
      C.nextA += 60 / r.atr; changed = true;
    }
    if (C.block) while (C.nextV <= C.t) {
      C.vEv.push({ t: C.nextV, idio: true }); C.beats.push({ tQ: C.nextV, wide: true, wAng: 75, qt: qtOf(60 / P.ven) });
      C.nextV += 60 / P.ven; changed = true;
    }
    if (changed || !C.strip) {
      const keep = C.t - 8; C.aEv = C.aEv.filter((e) => e.t > keep); C.vEv = C.vEv.filter((e) => e.t > keep);
      C.beats = C.beats.filter((b) => (b.tQ ?? b.pOn) > keep);
      C.strip = makeStrip(C.beats.slice());
    }
  }
  function drawCond() {
    const glow = (el, on) => { el.setAttribute('opacity', (0.35 + 0.65 * on).toFixed(2)); };
    const win = (ev, a, b) => { let best = 0; for (const e of ev) { const d = C.t - e.t; if (d >= a && d <= b) best = Math.max(best, Math.sin(Math.PI * (d - a) / (b - a))); } return best; };
    const aN = C.aEv.filter((e) => !e.retro), aR = C.aEv.filter((e) => e.retro), vC = C.vEv.filter((e) => !e.idio), vI = C.vEv.filter((e) => e.idio);
    const saG = C.saOff ? 0 : win(aN, -0.01, 0.06);
    nodeSA.setAttribute('opacity', (0.4 + 0.6 * saG).toFixed(2)); nodeSA.setAttribute('r', (9 + 4 * saG).toFixed(1));
    const trG = Math.max(win(aN, 0, 0.07), win(aR, 0, 0.07));
    els.tracts.forEach((e) => glow(e, trG));
    const avG = Math.max(win(aN, 0.04, 0.15), win(aR, -0.03, 0.05));
    nodeAV.setAttribute('opacity', (0.4 + 0.6 * avG).toFixed(2)); nodeAV.setAttribute('r', (8 + 4 * avG).toFixed(1));
    els.his.forEach((e) => glow(e, win(vC, -0.02, 0.03)));
    els.bb.forEach((e) => glow(e, win(vC, 0.0, 0.05)));
    els.pur.forEach((e) => glow(e, Math.max(win(vC, 0.03, 0.08), win(vI, -0.01, 0.06))));
    const atrA = Math.max(win(aN, 0.01, 0.11), win(aR, 0.0, 0.12)), venA = Math.max(win(vC, 0.04, 0.16), win(vI, 0.0, 0.2));
    atria.setAttribute('fill', `rgb(${(58 + 150 * atrA) | 0},${(37 + 40 * atrA) | 0},${(48 + 30 * atrA) | 0})`);
    vent.setAttribute('fill', `rgb(${(58 + 150 * venA) | 0},${(37 + 40 * venA) | 0},${(48 + 30 * venA) | 0})`);
    const F = fit(cEcg); if (!F || !C.strip) return;
    const { ctx, w, h: hh } = F;
    ctx.fillStyle = cssv('--bench-2'); ctx.fillRect(0, 0, w, hh);
    const Wt = 5, pps = w / Wt;
    ctx.strokeStyle = cssv('--tr-grid'); ctx.lineWidth = 1; ctx.beginPath();
    for (let s = Math.ceil((C.t - Wt) * 5) / 5; s <= C.t; s += 0.2) { const x = Math.round((s - (C.t - Wt)) * pps) + 0.5; ctx.moveTo(x, 0); ctx.lineTo(x, hh); } ctx.stroke();
    drawLead(ctx, C.strip, LII, C.t - Wt, 0, w, hh * 0.62, pps, hh * 0.3, cssv('--tr-ecg'), 1.8);
    ctx.fillStyle = cssv('--bench-soft'); ctx.font = '600 11px "Segoe UI", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(t('hr_ecgII'), 6, 4);
  }

  /* ---------- Опыт Станниуса ---------- */
  const fs = $('.hr-frog');
  const FR = { ligs: new Set(), t: 0 };
  const fpart = (d, fill) => sv('path', { d, fill, stroke: '#5E1F28', 'stroke-width': 2.5 }, fs);
  sv('path', { d: 'M200,180 C240,170 262,140 262,110', stroke: '#C47A86', 'stroke-width': 12, fill: 'none', 'stroke-linecap': 'round', opacity: 0.6 }, fs); // луковица аорты
  const pSinus = fpart('M110,70 C110,40 210,40 210,70 C210,96 110,96 110,70 Z', '#7B5AA6');
  const pAtria = fpart('M90,140 C80,100 120,88 160,96 C200,88 240,100 230,140 C226,160 94,160 90,140 Z', '#B85A68');
  const pVent = fpart('M96,162 C96,160 224,160 224,162 C226,200 214,228 196,250 L124,250 C106,228 94,200 96,162 Z', '#A8434F');
  const pApex = fpart('M124,252 L196,252 C186,275 172,298 160,310 C148,298 134,275 124,252 Z', '#A8434F');
  const lig = (y1, x1, x2) => sv('path', { d: `M${x1},${y1} C${(x1 + x2) / 2},${y1 + 6} ${(x1 + x2) / 2},${y1 + 6} ${x2},${y1}`, stroke: '#F6EBD2', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', opacity: 0 }, fs);
  const L1 = lig(92, 98, 222), L2 = lig(157, 82, 238), L3 = lig(250, 108, 212);
  const fl = (x, y) => sv('text', { x, y, 'text-anchor': 'middle', class: 'hr-svl hr-svl-b' }, fs);
  const tS = fl(160, 74), tA = fl(160, 132), tV = fl(160, 210), tAp = fl(160, 284);
  const stPanel = $('.hr-app[data-m="stan"]'), frates = $('.hr-frates');
  function frogRates() {
    const R = D.STANNIUS.rate, l = FR.ligs;
    const sinus = R.sinus, atria = l.has(1) ? 0 : sinus, ventr = l.has(1) ? (l.has(2) ? R.av : 0) : sinus, apex = l.has(3) ? 0 : ventr;
    return { sinus, atria, ventr, apex };
  }
  function renderStan() {
    const r = frogRates();
    const row = (k, v) => `<div class="hr-rate"><span>${t(k)}</span>${v ? `<b class="num">${v}</b> <small>${t('hr_bpm')}</small>` : `<b class="hr-stop">${t('hr_stop')}</b>`}</div>`;
    frates.innerHTML = row('hr_sinusV', r.sinus) + row('hr_atr', r.atria) + row('hr_ventr', r.ventr) + row('hr_apex', r.apex);
    $('.hr-l-frog').textContent = t('hr_frog');
    let html = `<p class="muted">${t('hr_stHint')}</p><div class="hr-ligs">`;
    for (const L of D.STANNIUS.ligs) {
      const on = FR.ligs.has(L.id), dis = on || (L.id === 2 && !FR.ligs.has(1));
      html += `<button class="ghost-btn wide hr-lig" data-id="${L.id}" ${dis ? 'disabled' : ''} aria-pressed="${on}">${tr(L)}</button>`;
      if (on) html += `<p class="hr-ligres">${tr(L, 'res')}</p>`;
    }
    html += `</div><button class="ghost-btn hr-streset">${t('hr_stReset')}</button>`;
    stPanel.innerHTML = html;
    stPanel.querySelectorAll('.hr-lig').forEach((b) => { b.onclick = () => applyLig(+b.dataset.id); });
    stPanel.querySelector('.hr-streset').onclick = () => { FR.ligs.clear(); renderStan(); };
    L1.setAttribute('opacity', FR.ligs.has(1) ? 1 : 0); L2.setAttribute('opacity', FR.ligs.has(2) ? 1 : 0); L3.setAttribute('opacity', FR.ligs.has(3) ? 1 : 0);
    tS.textContent = t('hr_sinusV'); tA.textContent = t('hr_atr'); tV.textContent = t('hr_ventr'); tAp.textContent = t('hr_apex');
  }
  function applyLig(id) { if (id === 2 && !FR.ligs.has(1)) return false; FR.ligs.add(id); renderStan(); return true; }
  function drawFrog(dt) {
    FR.t += dt;
    const r = frogRates();
    const pulse = (rate, delay) => { if (!rate) return 0; const p = 60 / rate, x = (((FR.t - delay) % p) + p) % p; return x < 0.4 ? Math.sin(Math.PI * x / 0.4) : 0; };
    const ventDelay = r.ventr === D.STANNIUS.rate.sinus ? 0.5 : 0;
    [[pSinus, r.sinus], [pAtria, r.atria], [pVent, r.ventr], [pApex, r.apex]].forEach(([el, v]) => el.setAttribute('opacity', v ? 1 : 0.45));
    const sc = (el, cx, cy, k) => el.setAttribute('transform', `translate(${cx},${cy}) scale(${(1 - 0.07 * k).toFixed(3)}) translate(${-cx},${-cy})`);
    sc(pSinus, 160, 68, pulse(r.sinus, 0)); sc(pAtria, 160, 128, pulse(r.atria, 0.22));
    sc(pVent, 160, 205, pulse(r.ventr, ventDelay)); sc(pApex, 160, 270, pulse(r.apex, ventDelay));
  }

  /* ---------- тексты и цикл ---------- */
  function relabel() {
    pane.querySelectorAll('.hr-apmode [data-k]').forEach((e) => { e.textContent = t(e.dataset.k); });
    $('.hr-l-q').textContent = t('hr_quiz');
    pane.querySelector('.hr-av[data-m="ap"] .hr-dklabel').textContent = t('hr_speed');
    pane.querySelector('.hr-av[data-m="ap"] .hr-model-note').textContent = t('hr_model');
    apPlay.textContent = S.running ? '❚❚ ' + t('hr_play') : '▶ ' + t('hr_resume');
    renderPanel(); renderCond(); renderStan();
  }
  rebuild(); onLang(relabel); relabel();
  let last = 0;
  hooks.ap = { S, C, FR, quiz, rebuild, applyStim, buildMyo, myoV, REFR, saParams, setMode, applyLig, frogRates, condRates,
    setCell(c) { S.cell = c; rebuild(); renderPanel(); }, setK(k) { S.k = k; rebuild(); renderPanel(); }, setSub(s) { S.sub = s; rebuild(); renderPanel(); },
    setFreq(f) { S.freq = f; rebuild(); renderPanel(); }, setCond(sa, bl) { C.saOff = sa; C.block = bl; resetCond(); renderCond(); } };
  return {
    frame(now) {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      if (S.mode === 'ap') {
        if (S.running) { S.tm += dt * 1000 * S.speed; if (S.tm > S.W) S.tm = 0; }
        drawAp(); drawChannels(dt); markPhase();
      } else if (S.mode === 'cond') { stepCond(dt * C.slow); drawCond(); }
      else drawFrog(dt);
    },
    reset() { last = 0; },
  };
}

/* ============================ Раздел ============================ */
const hooks = {};
window.__heart = hooks;
let tabsRef = null, startRef = null;
export default {
  id: 'heart',
  init(root) {
    root.classList.add('hr-root');
    const panes = {}, ctl = {};
    const inits = { cycle: initCycle, ecg: initEcg, ap: initAp };
    let active = null, raf = 0, errShown = false;
    function loop(now) {
      raf = 0;
      if (root.hidden || document.hidden || !active) return;
      try { ctl[active]?.frame(now); } catch (e) { if (!errShown) { errShown = true; console.error(e); } }
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf && !root.hidden && active) { ctl[active]?.reset(); raf = requestAnimationFrame(loop); } }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
    const tabs = subTabs(root, 'heart', [{ id: 'cycle', key: 'hr_t_cycle' }, { id: 'ecg', key: 'hr_t_ecg' }, { id: 'ap', key: 'hr_t_ap' }], (id) => {
      for (const [k, p] of Object.entries(panes)) p.hidden = k !== id;
      if (!panes[id]) {
        const p = document.createElement('div'); p.className = 'hr-pane'; root.append(p); panes[id] = p;
        ctl[id] = inits[id](p, hooks);
      }
      active = id; ctl[id].reset(); start();
    });
    tabsRef = tabs; startRef = start; hooks.tabs = tabs;
  },
  show(sub) { tabsRef?.select(sub); startRef?.(); },
};
