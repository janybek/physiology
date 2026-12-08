// Раздел «Дыхание»: спирометрия, механика дыхания, газообмен и транспорт газов, регуляция дыхания.
// Всё содержание (нормы, параметры моделей, тексты, задачи) — в js/data/resp.js.
import { t, tr, addStrings, onLang, lang, esc, shuffle } from '../i18n.js';
import { subTabs, h, scoreText } from '../ui.js';
import * as D from '../data/resp.js';

addStrings(D.RU, D.EN);

// ---------------------------------------------------------------- общие помощники
const cssv = (n, d) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d;
let COL = null;
function cols() {
  if (!COL) COL = { g: cssv('--tr-ecg', '#4FE08A'), red: cssv('--tr-red', '#FF5A6A'), amber: cssv('--tr-amber', '#FFC24A'), blue: cssv('--tr-blue', '#6FB7FF'),
    violet: cssv('--tr-violet', '#C49BFF'), grid: cssv('--tr-grid', '#1E2E40'), grid2: cssv('--tr-grid-2', '#2A3D54'), ink: cssv('--bench-ink', '#E4ECF5'), soft: cssv('--bench-soft', '#93A7BE') };
  return COL;
}
/** Подогнать canvas под размер на экране (с учётом devicePixelRatio). null — если canvas скрыт (размер 0). */
function fit(cv) {
  const r = cv.getBoundingClientRect();
  if (r.width < 20 || r.height < 20) return null;
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(r.width * dpr), hh = Math.round(r.height * dpr);
  if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, r.width, r.height);
  return { ctx, w: r.width, h: r.height };
}
const fmt = (x, d = 0) => { if (!Number.isFinite(x)) return '—'; let s = Number(x).toFixed(d); if (lang === 'ru') s = s.replace('.', ','); return s.replace(/^-/, '−'); };
const num = (v) => { const s = String(v ?? '').trim().replace(',', '.').replace('−', '-'); return s === '' ? NaN : Number(s); };
const L2 = (pair) => (lang === 'en' ? pair[1] : pair[0]);
const ab = (k) => L2(D.ABBR[k]);
function ageStr(n) {
  if (lang !== 'ru') return String(n);
  const a = n % 10, b = n % 100;
  return `${n} ${a === 1 && b !== 11 ? 'год' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'года' : 'лет'}`;
}
const FONT = '"Segoe UI", system-ui, sans-serif', MONO = 'Consolas, "Cascadia Mono", monospace';

/** Сегментированный выбор (кнопки с aria-pressed). */
function seg(items, onPick, cls = '') {
  const el = h(`<div class="rs-seg ${cls}" role="group"></div>`);
  for (const it of items) {
    const b = h(`<button type="button" data-id="${it.id}" data-i18n="${it.key}">${t(it.key)}</button>`);
    b.addEventListener('click', () => { set(it.id); onPick(it.id); });
    el.append(b);
  }
  function set(id) { el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id))); }
  return { el, set };
}

/** Сетка графика. A = {x,y,w,h}; xr, yr — диапазоны; xs, ys — [мелкий, крупный] шаг. Возвращает преобразования X(), Y(). */
function grid(ctx, A, xr, yr, xs, ys, o = {}) {
  const C = cols();
  const X = (v) => A.x + (v - xr[0]) / (xr[1] - xr[0]) * A.w;
  const Y = (v) => A.y + A.h - (v - yr[0]) / (yr[1] - yr[0]) * A.h;
  ctx.save();
  ctx.lineWidth = 1;
  const lines = (r, step, fn) => { const k0 = Math.ceil(r[0] / step - 1e-6), k1 = Math.floor(r[1] / step + 1e-6); for (let k = k0; k <= k1; k++) fn(k * step, k); };
  const minorOk = (r, s, len) => len / ((r[1] - r[0]) / s) >= 3.5;
  if (minorOk(xr, xs[0], A.w)) { ctx.strokeStyle = C.grid; lines(xr, xs[0], (v) => { const x = Math.round(X(v)) + 0.5; ctx.beginPath(); ctx.moveTo(x, A.y); ctx.lineTo(x, A.y + A.h); ctx.stroke(); }); }
  if (minorOk(yr, ys[0], A.h)) { ctx.strokeStyle = C.grid; lines(yr, ys[0], (v) => { const y = Math.round(Y(v)) + 0.5; ctx.beginPath(); ctx.moveTo(A.x, y); ctx.lineTo(A.x + A.w, y); ctx.stroke(); }); }
  ctx.strokeStyle = C.grid2;
  lines(xr, xs[1], (v) => { const x = Math.round(X(v)) + 0.5; ctx.beginPath(); ctx.moveTo(x, A.y); ctx.lineTo(x, A.y + A.h); ctx.stroke(); });
  lines(yr, ys[1], (v) => { const y = Math.round(Y(v)) + 0.5; ctx.beginPath(); ctx.moveTo(A.x, y); ctx.lineTo(A.x + A.w, y); ctx.stroke(); });
  ctx.fillStyle = C.soft; ctx.font = `11px ${MONO}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  const xl = o.xLabel ?? ((v) => fmt(v, o.xd ?? 0));
  const xEvery = o.xEvery ?? 1;
  lines(xr, xs[1], (v, k) => { if (k % xEvery === 0) ctx.fillText(xl(v), X(v), A.y + A.h + 4); });
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  const yEvery = o.yEvery ?? 1;
  lines(yr, ys[1], (v, k) => { if (k % yEvery === 0) ctx.fillText(fmt(v, o.yd ?? 0), A.x - 5, Y(v)); });
  ctx.strokeStyle = C.grid2; ctx.strokeRect(A.x + 0.5, A.y + 0.5, A.w, A.h);
  ctx.font = `12px ${FONT}`; ctx.fillStyle = C.soft;
  if (o.xTitle) { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(o.xTitle, A.x + A.w, A.y + A.h + 30); }
  if (o.yTitle) { ctx.save(); ctx.translate(12, A.y + A.h / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.yTitle, 0, 0); ctx.restore(); }
  ctx.restore();
  return { X, Y };
}

/** Тест с вариантами ответа. list — массив {q, qEn, o:[[ru,en]], a, e, eEn}. */
function makeQuiz(box, list) {
  let order = shuffle([...list.keys()]), i = 0, ok = 0, done = 0, picked = null, optOrder = null;
  function render() {
    if (i >= order.length) {
      box.innerHTML = `<div class="q-score">${scoreText(ok, done)}</div><p>${t('rs_quizDone')}</p><button class="primary" type="button">${t('again')}</button>`;
      box.querySelector('button').onclick = () => { order = shuffle([...list.keys()]); i = 0; ok = 0; done = 0; picked = null; optOrder = null; render(); };
      return;
    }
    const q = list[order[i]];
    if (!optOrder) optOrder = shuffle([...q.o.keys()]);
    box.innerHTML = `<div class="q-score">${scoreText(ok, done)}</div><p class="rs-q">${esc(tr(q, 'q'))}</p><div class="opts"></div><div class="rs-qres"></div>`;
    const opts = box.querySelector('.opts');
    for (const k of optOrder) {
      const b = h(`<button type="button">${esc(L2(q.o[k]))}</button>`);
      b.dataset.k = k;
      if (picked !== null) { b.disabled = true; if (k === q.a) b.classList.add('right'); else if (k === picked) b.classList.add('wrong'); }
      b.onclick = () => { picked = k; done++; if (k === q.a) ok++; render(); };
      opts.append(b);
    }
    if (picked !== null) {
      const good = picked === q.a;
      const res = h(`<div class="result ${good ? 'ok' : 'bad'}"><h3>${t(good ? 'right' : 'wrong')}</h3><p>${esc(tr(q, 'e'))}</p><button class="primary" type="button">${t('rs_quizNext')}</button></div>`);
      res.querySelector('button').onclick = () => { i++; picked = null; optOrder = null; render(); };
      box.querySelector('.rs-qres').append(res);
    }
  }
  render();
  onLang(render);
  return { render };
}

/** Строка разбора: ✓/✗, ответ студента, значение модели, допуск. */
function line(ok, name, u, v, tol, hint) {
  return `<li class="${ok ? 'rs-ok' : 'rs-bad'}">${ok ? '✓' : '✗'} ${t('rs_line', { n: name, u, v, tol })}${!ok && hint ? `<br><span class="muted">${t(hint)}</span>` : ''}</li>`;
}
// Плавная форма «ступеньки»
const smooth01 = (x) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, x)))) / 2;

// ================================================================ 1. СПИРОМЕТРИЯ
function buildSpiro(el) {
  const S = { subj: null, rec: null, mode: 'live', V: 0, ph: 0, tNow: 0, pressed: false, live: 'quiet', script: null,
    buf: new Float32Array(24 * 50), bufN: 0, acc: 0, cur: [], forced: [], ex: 0, rvAns: null, checked: false, fcChecked: false };
  el.innerHTML = `<div class="layout-2 rs-spiro">
    <section class="bench">
      <div class="rs-top"></div>
      <p class="task rs-task"></p>
      <div class="stage rs-stage"><canvas aria-label="spirogram"></canvas></div>
      <div class="rs-ctrl rs-live-ctrl row">
        <button type="button" class="rs-hold"><span data-i18n="rs_inhale">${t('rs_inhale')}</span> <small data-i18n="rs_inhaleKey">${t('rs_inhaleKey')}</small></button>
        <button type="button" class="rs-btn" data-act="maxIn" data-i18n="rs_maxIn">${t('rs_maxIn')}</button>
        <button type="button" class="rs-btn" data-act="maxOut" data-i18n="rs_maxOut">${t('rs_maxOut')}</button>
        <button type="button" class="rs-btn" data-act="quiet" data-i18n="rs_quiet">${t('rs_quiet')}</button>
        <span class="rs-readout"></span>
      </div>
      <div class="rs-ctrl rs-cur-ctrl row" hidden>
        <span class="rs-curinfo num"></span>
        <button type="button" class="rs-btn rs-clear" data-i18n="rs_clearCur">${t('rs_clearCur')}</button>
      </div>
      <div class="rs-ctrl rs-fc-ctrl row" hidden></div>
      <p class="rs-note" data-i18n="rs_model">${t('rs_model')}</p>
    </section>
    <aside class="panel">
      <div class="card rs-subj"></div>
      <div class="rs-pan rs-pan-live"><h2 class="h" data-i18n="rs_volTitle">${t('rs_volTitle')}</h2><div data-i18n-html="rs_volHtml">${t('rs_volHtml')}</div></div>
      <div class="rs-pan rs-pan-rec" hidden></div>
      <div class="rs-pan rs-pan-fc" hidden></div>
    </aside></div>`;
  const $ = (s) => el.querySelector(s);
  const cv = $('canvas');
  const modeSeg = seg([{ id: 'live', key: 'rs_mLive' }, { id: 'rec', key: 'rs_mRec' }, { id: 'fc', key: 'rs_mForced' }], (id) => setMode(id));
  $('.rs-top').append(modeSeg.el);

  // --- испытуемый
  function newSubject(force) {
    S.subj = D.makeSubject(Math.random, force); S.rec = D.spiroRecord(S.subj);
    S.V = 0; S.ph = 0; S.bufN = 0; S.cur = []; S.script = null; S.live = 'quiet';
    const obs = Math.random() < 0.5;
    S.forced = [D.forcedCurve(S.subj.VC, obs), D.forcedCurve(S.subj.VC, !obs)]; S.ex = 0;
    S.checked = false; S.fcChecked = false; S.rvAns = null;
    buildRecPanel(); buildFcPanel(); renderSubj(); renderFcCtrl();
  }
  function renderSubj() {
    const s = S.subj;
    $('.rs-subj').innerHTML = `<div class="rs-subj-row"><div><div class="h">${t('rs_subject')}</div>
      <b>${t(s.sex === 'm' ? 'rs_male' : 'rs_female')}</b>, ${t('rs_ageH', { a: ageStr(s.age), h: `<span class="num">${s.height}</span>` })}</div>
      <button type="button" class="ghost-btn rs-new">${t('rs_newSubj')}</button></div>`;
    $('.rs-new').onclick = () => newSubject();
  }
  // Шкала: «0» ниже уровня максимального выдоха (как у спирографа — начало отсчёта произвольное)
  const off = () => Math.ceil((S.subj.ERV + 300) / 500) * 500;
  const yTop = () => Math.ceil((off() + S.subj.IC + 300) / 500) * 500;

  function setMode(m) {
    S.mode = m; modeSeg.set(m);
    $('.rs-task').innerHTML = t(m === 'live' ? 'rs_liveTask' : m === 'rec' ? 'rs_recTask' : 'rs_fcTask');
    $('.rs-live-ctrl').hidden = m !== 'live'; $('.rs-cur-ctrl').hidden = m === 'live'; $('.rs-fc-ctrl').hidden = m !== 'fc';
    $('.rs-pan-live').hidden = m !== 'live'; $('.rs-pan-rec').hidden = m !== 'rec'; $('.rs-pan-fc').hidden = m !== 'fc';
    S.cur = []; curInfo();
  }

  // --- живая лента: управление
  const hold = $('.rs-hold');
  const press = (v) => { S.pressed = v; hold.classList.toggle('on', v); if (v) { S.script = null; S.live = 'manual'; } };
  hold.addEventListener('pointerdown', (e) => { e.preventDefault(); try { hold.setPointerCapture(e.pointerId); } catch { /* */ } press(true); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) hold.addEventListener(ev, () => press(false));
  hold.addEventListener('contextmenu', (e) => e.preventDefault());
  hold.addEventListener('keydown', (e) => { if (e.key === 'Enter') press(true); });
  hold.addEventListener('keyup', (e) => { if (e.key === 'Enter') press(false); });
  el.querySelectorAll('.rs-live-ctrl [data-act]').forEach((b) => b.addEventListener('click', () => {
    const a = b.dataset.act;
    if (a === 'quiet') { S.script = null; S.live = 'quiet'; S.ph = 0; }
    else S.script = { kind: a, st: a === 'maxIn' ? 'in' : 'out', tt: 0 };
  }));
  const spaceOk = () => cur === 'spiro' && S.mode === 'live' && !rootEl.hidden;
  addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || !spaceOk()) return;
    const tg = e.target; if (tg && /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)) return;
    e.preventDefault(); if (!e.repeat) press(true);
  });
  addEventListener('keyup', (e) => { if (e.code === 'Space' && S.pressed) { e.preventDefault(); press(false); } });

  function tickLive(dt) {
    const s = S.subj; const T = 60 / s.RR;
    S.tNow += dt;
    let V = S.V;
    const k = (target, rate) => { V += (target - V) * Math.min(1, rate * dt); };
    if (S.script) {
      const sc = S.script; sc.tt += dt;
      if (sc.st === 'in') { k(s.IC, 2.4); if (V > s.IC - 15) { sc.st = 'top'; sc.tt = 0; } }
      else if (sc.st === 'top') { V = s.IC; if (sc.tt > 0.6) sc.st = 'back'; }
      else if (sc.st === 'out') { k(-s.ERV, 2.0); if (V < -s.ERV + 15) { sc.st = 'bot'; sc.tt = 0; } }
      else if (sc.st === 'bot') { V = -s.ERV; if (sc.tt > 0.6) sc.st = 'back'; }
      else if (sc.st === 'back') { k(0, 1.9); if (Math.abs(V) < 12) { S.script = null; S.live = 'quiet'; S.ph = 0; } }
    } else if (S.pressed) k(s.IC, 1.6);
    else if (S.live === 'manual') k(0, 2.2);
    else { S.ph += dt / T; k(s.VT * D.quietShape(S.ph), 10); }
    V = Math.max(-s.ERV, Math.min(s.IC, V));
    S.dir = Math.abs(V - S.V) / dt < 20 ? 0 : Math.sign(V - S.V);
    S.V = V;
    S.acc += dt;
    while (S.acc >= 0.02) { S.acc -= 0.02; S.buf.copyWithin(0, 1); S.buf[S.buf.length - 1] = V; S.bufN = Math.min(S.buf.length, S.bufN + 1); }
  }
  let roTick = 0;
  function draw() {
    if (!S.subj) return;
    const F = fit(cv); if (!F) return;
    const { ctx, w, h: H } = F; const C = cols();
    const A = { x: 54, y: 12, w: w - 66, h: H - 50 };
    if (S.mode === 'live' || S.mode === 'rec') {
      const o = off(), top = yTop();
      const xr = S.mode === 'live' ? [S.tNow - (w < 600 ? 12 : 20), S.tNow] : [0, 60];
      const { X, Y } = grid(ctx, A, xr, [0, top], [1, 5], [100, 500], { xTitle: t('rs_axisT'), yTitle: t('rs_axisV'), yEvery: A.h < 260 ? 2 : 1 });
      ctx.save(); ctx.beginPath(); ctx.rect(A.x, A.y, A.w, A.h); ctx.clip();
      ctx.strokeStyle = C.g; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.beginPath();
      if (S.mode === 'live') {
        const n = S.bufN, L = S.buf.length;
        for (let i = 0; i < n; i++) { const tt = S.tNow - (n - 1 - i) * 0.02; const v = S.buf[L - n + i]; const x = X(tt), y = Y(v + o); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.stroke();
        ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(X(S.tNow), Y(S.V + o), 4, 0, 7); ctx.fill();
      } else {
        const r = S.rec; for (let i = 0; i < r.v.length; i++) { const x = X(i * r.dt), y = Y(r.v[i] + o); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.stroke();
        drawCursors(ctx, A, Y);
      }
      ctx.restore();
      ctx.fillStyle = C.soft; ctx.font = `12px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(t('rs_inhUp'), A.x + 6, A.y + 4);
      if (S.mode === 'live') {
        const ph = S.dir > 0 ? 'rs_phaseIn' : S.dir < 0 ? 'rs_phaseOut' : 'rs_phaseHold';
        if ((roTick = (roTick + 1) % 6) === 0) $('.rs-readout').innerHTML = `${t('rs_now')}: <b class="num">${fmt(S.V + o, 0)}</b> ${t('rs_mlU')} · ${t(ph)}`;
      }
    } else {
      const f = S.forced[S.ex]; const top = Math.ceil((S.subj.VC + 300) / 500) * 500;
      const { X, Y } = grid(ctx, A, [0, 6], [0, top], [0.2, 1], [100, 500], { xTitle: t('rs_axisT'), yTitle: t('rs_axisVexp'), yEvery: A.h < 260 ? 2 : 1 });
      ctx.save(); ctx.beginPath(); ctx.rect(A.x, A.y, A.w, A.h); ctx.clip();
      ctx.strokeStyle = C.amber; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(X(1), A.y); ctx.lineTo(X(1), A.y + A.h); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.amber; ctx.font = `12px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(t('rs_oneSec'), X(1) + 4, A.y + 4);
      ctx.strokeStyle = C.g; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i <= 600; i++) { const tt = i / 100; const x = X(tt), y = Y(f.V(tt)); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
      drawCursors(ctx, A, Y);
      ctx.restore();
    }
  }
  // --- курсоры
  function drawCursors(ctx, A, Y) {
    const C = cols();
    S.cur.forEach((v, i) => {
      const y = Math.round(Y(v)) + 0.5; ctx.strokeStyle = i ? C.violet : C.amber; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(A.x, y); ctx.lineTo(A.x + A.w, y); ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle; ctx.font = `bold 12px ${MONO}`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
      ctx.fillText(`${i ? 'B' : 'A'} ${fmt(v)}`, A.x + A.w - 4, y - 2);
    });
  }
  function curInfo() {
    const c = S.cur; const box = $('.rs-curinfo');
    if (!c.length) { box.textContent = t('rs_cursorHelp'); box.classList.remove('num'); return; }
    box.classList.add('num');
    box.innerHTML = `A = ${fmt(c[0])} ${t('rs_mlU')}` + (c.length > 1 ? ` · B = ${fmt(c[1])} · ${t('rs_delta')} = <b>${fmt(c[1] - c[0])}</b> ${t('rs_mlU')}` : '');
  }
  cv.addEventListener('pointerdown', (e) => {
    if (S.mode === 'live') return;
    const r = cv.getBoundingClientRect(); const H = r.height; const A = { y: 12, h: H - 50 };
    const top = S.mode === 'rec' ? yTop() : Math.ceil((S.subj.VC + 300) / 500) * 500;
    const y = e.clientY - r.top; if (y < A.y || y > A.y + A.h) return;
    const v = Math.round(((A.y + A.h - y) / A.h * top) / 10) * 10;
    if (S.cur.length >= 2) S.cur = [];
    S.cur.push(v); curInfo();
  });
  $('.rs-clear').onclick = () => { S.cur = []; curInfo(); };

  // --- панель «запись»: измерения и расчёты
  const FIELDS = [['VT', 'rs_fVT', 'rs_measure'], ['IRV', 'rs_fIRV'], ['ERV', 'rs_fERV'], ['VC', 'rs_fVC'], ['RR', 'rs_fRR'],
    ['MV', 'rs_fMV', 'rs_calc'], ['DVC', 'rs_fDVC'], ['PCT', 'rs_fPct']];
  function buildRecPanel() {
    const p = $('.rs-pan-rec');
    let html = '';
    for (const [k, key, hd] of FIELDS) {
      if (hd) html += `${hd !== 'rs_measure' ? '</div>' : ''}<h3 class="h">${t(hd)}</h3>${hd === 'rs_calc' ? `<p class="muted rs-formula">${t('rs_dvcFormula')}</p>` : ''}<div class="rs-form">`;
      html += `<label class="rs-f"><span>${t(key)}</span><input type="text" inputmode="decimal" autocomplete="off" data-k="${k}"></label>`;
    }
    html += `</div><p class="muted">${t('rs_rrHint')}</p><h3 class="h">${t('rs_conclude')}</h3>
      <fieldset class="chips stack rs-conc"><label><input type="radio" name="rs-conc" value="norm"> ${t('rs_concNorm')}</label><label><input type="radio" name="rs-conc" value="low"> ${t('rs_concLow')}</label></fieldset>
      <button type="button" class="primary rs-check">${t('check')}</button><div class="rs-recres"></div>
      <h3 class="h rs-rvh">${t('rs_rvQ')}</h3><div class="opts rs-rv"></div><div class="rs-rvres"></div>`;
    const keep = {}; p.querySelectorAll('input[data-k]').forEach((i) => { keep[i.dataset.k] = i.value; });
    const conc = p.querySelector('input[name="rs-conc"]:checked')?.value;
    p.innerHTML = html;
    p.querySelectorAll('input[data-k]').forEach((i) => { i.value = keep[i.dataset.k] ?? ''; });
    if (conc) p.querySelector(`input[name="rs-conc"][value="${conc}"]`).checked = true;
    p.querySelector('.rs-check').onclick = () => { S.checked = true; checkRec(); };
    if (S.checked) checkRec();
    renderRv();
  }
  function checkRec() {
    const p = $('.rs-pan-rec'); const s = S.subj; const T = D.TOL;
    const val = (k) => num(p.querySelector(`input[data-k="${k}"]`).value);
    const items = []; let allOk = true, any = false;
    const add = (k, key, exp, tol, hint, alt) => {
      const u = val(k); if (!Number.isFinite(u)) return; any = true;
      const ok = Math.abs(u - exp) <= tol || (alt != null && Math.abs(u - alt) <= Math.max(1, Math.abs(alt) * 0.02));
      if (!ok) allOk = false;
      items.push(line(ok, t(key), fmt(u, k === 'PCT' ? 1 : 0), fmt(exp, k === 'PCT' ? 1 : 0), k === 'PCT' ? `${T.pct} %` : k === 'MV' ? `${T.mvPct} %` : k === 'DVC' ? `${T.dvcPct} %` : fmt(tol), hint));
    };
    add('VT', 'rs_fVT', s.VT, T.vol, 'rs_hintVT');
    add('IRV', 'rs_fIRV', s.IRV, T.vol, 'rs_hintIRV');
    add('ERV', 'rs_fERV', s.ERV, T.vol, 'rs_hintERV');
    add('VC', 'rs_fVC', s.VC, T.vc, 'rs_hintVC');
    add('RR', 'rs_fRR', s.RR, T.rr, 'rs_rrHint');
    const uVT = val('VT'), uRR = val('RR'), uVC = val('VC'), uD = val('DVC');
    add('MV', 'rs_fMV', s.MV, s.MV * T.mvPct / 100, 'rs_hintMV', Number.isFinite(uVT * uRR) ? uVT * uRR : null);
    add('DVC', 'rs_fDVC', s.dueVC, s.dueVC * T.dvcPct / 100, null);
    add('PCT', 'rs_fPct', s.pct, T.pct, 'rs_hintPct', Number.isFinite(uVC / uD) ? uVC / uD * 100 : null);
    const conc = p.querySelector('input[name="rs-conc"]:checked')?.value;
    const expConc = s.pct >= D.NORMS.vcPctMin ? 'norm' : 'low';
    if (conc) { any = true; const ok = conc === expConc; if (!ok) allOk = false; items.push(`<li class="${ok ? 'rs-ok' : 'rs-bad'}">${ok ? '✓' : '✗'} ${t('rs_conclude')}: ${t(expConc === 'norm' ? 'rs_concNorm' : 'rs_concLow')} (${fmt(s.pct, 1)} %)</li>`); }
    p.querySelectorAll('.rs-conc label').forEach((l) => { l.classList.remove('right', 'wrong'); const v = l.querySelector('input').value; if (conc && v === expConc) l.classList.add('right'); else if (conc && v === conc) l.classList.add('wrong'); });
    p.querySelector('.rs-recres').innerHTML = any ? `<div class="result ${allOk ? 'ok' : 'bad'}"><h3>${t(allOk ? 'rs_resOk' : 'rs_resBad')}</h3><ul>${items.join('')}</ul></div>` : `<p class="muted">${t('rs_fillAll')}</p>`;
  }
  function renderRv() {
    const p = $('.rs-pan-rec'); const box = p.querySelector('.rs-rv'); box.innerHTML = '';
    const opts = [['rs_rvA1', false], ['rs_rvA2', true], ['rs_rvA3', false]];
    opts.forEach(([key, good], i) => {
      const b = h(`<button type="button">${t(key)}</button>`);
      if (S.rvAns !== null) { b.disabled = true; if (good) b.classList.add('right'); else if (S.rvAns === i) b.classList.add('wrong'); }
      b.onclick = () => { S.rvAns = i; renderRv(); };
      box.append(b);
    });
    const res = p.querySelector('.rs-rvres');
    if (S.rvAns === null) { res.innerHTML = ''; return; }
    const s = S.subj; const good = S.rvAns === 1;
    res.innerHTML = `<div class="result ${good ? 'ok' : 'bad'}"><h3>${t(good ? 'right' : 'wrong')}</h3><p>${t('rs_rvExpl', { rv: fmt(s.RV), frc: fmt(s.FRC), tlc: fmt(s.TLC) })}</p>
      <div class="h">${t('rs_barTitle')}</div>${volBars(s)}</div>`;
  }
  // Столбик объёмов (SVG)
  function volBars(s) {
    const H = 240, y0 = 250, k = H / s.TLC, x = 20, w = 64;
    const segs = [['RV', s.RV, '#B9C3CF'], ['ERV', s.ERV, '#7FB3E0'], ['VT', s.VT, '#4FB37F'], ['IRV', s.IRV, '#E0A93B']];
    let y = y0, out = '';
    for (const [key, v, c] of segs) {
      const hh = v * k; y -= hh;
      out += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${key === 'RV' ? 'url(#rsHatch)' : c}" stroke="#1B2430" stroke-width="1"/>`;
      out += `<text x="${x + w + 6}" y="${y + hh / 2 + 4}" class="rs-bt">${ab(key)} <tspan class="num">${fmt(v)}</tspan></text>`;
    }
    const br = (y1, y2, xx, key, v) => `<path d="M${xx} ${y1 + 2}h5V${y2 - 2}h-5" fill="none" stroke="#56606E"/><text x="${xx + 9}" y="${(y1 + y2) / 2 + 4}" class="rs-bt"><tspan font-weight="700">${ab(key)}</tspan> <tspan class="num">${fmt(v)}</tspan></text>`;
    const yRV = y0 - s.RV * k, yFRC = y0 - s.FRC * k, yTV = yFRC - s.VT * k, yT = y0 - s.TLC * k;
    out += br(yT, yRV, 190, 'VC', s.VC) + br(yFRC, y0, 190, 'FRC', s.FRC) + br(yT, yFRC, 280, 'IC', s.IC) + br(yT, y0, 370, 'TLC', s.TLC);
    return `<svg class="rs-bars" viewBox="0 0 470 ${y0 + 6}" role="img"><defs><pattern id="rsHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#DDE3EA"/><line x1="0" y1="0" x2="0" y2="6" stroke="#8F9BAA" stroke-width="2"/></pattern></defs>${out}</svg>`;
  }

  // --- форсированный выдох
  function renderFcCtrl() {
    const c = $('.rs-fc-ctrl');
    c.innerHTML = '';
    const sg = seg([{ id: '0', key: 'rs_fcNorm' }, { id: '1', key: 'rs_fcObs' }], (id) => { S.ex = +id; S.cur = []; curInfo(); S.fcChecked = false; buildFcPanel(); });
    sg.set(String(S.ex)); c.append(sg.el);
    const nb = h(`<button type="button" class="rs-btn">${t('rs_fcNew')}</button>`);
    nb.onclick = () => { const obs = Math.random() < 0.5; S.forced = [D.forcedCurve(S.subj.VC, obs), D.forcedCurve(S.subj.VC, !obs)]; S.ex = 0; S.fcChecked = false; S.cur = []; curInfo(); renderFcCtrl(); buildFcPanel(); };
    c.append(nb);
  }
  function buildFcPanel() {
    const p = $('.rs-pan-fc'); const keep = {}; p.querySelectorAll('input[data-k]').forEach((i) => { keep[i.dataset.k] = i.value; });
    const conc = p.querySelector('input[name="rs-fcc"]:checked')?.value;
    p.innerHTML = `<h3 class="h">${t(S.ex ? 'rs_fcObs' : 'rs_fcNorm')}</h3><p>${t('rs_fcVC', { vc: fmt(S.subj.VC) })}</p>
      <div class="rs-form"><label class="rs-f"><span>${t('rs_fFEV1')}</span><input type="text" inputmode="decimal" data-k="FEV1"></label>
      <label class="rs-f"><span>${t('rs_fTiff')}</span><input type="text" inputmode="decimal" data-k="TIFF"></label></div>
      <h3 class="h">${t('rs_conclude')}</h3>
      <fieldset class="chips stack rs-fcc">${['c1', 'c2', 'c3'].map((c) => `<label><input type="radio" name="rs-fcc" value="${c}"> ${t('rs_fcC' + c[1])}</label>`).join('')}</fieldset>
      <button type="button" class="primary rs-fcheck">${t('check')}</button><div class="rs-fcres"></div>`;
    if (S.fcChecked) { p.querySelectorAll('input[data-k]').forEach((i) => { i.value = keep[i.dataset.k] ?? ''; }); if (conc) p.querySelector(`input[value="${conc}"]`).checked = true; checkFc(); }
    p.querySelector('.rs-fcheck').onclick = () => { S.fcChecked = true; checkFc(); };
  }
  function checkFc() {
    const p = $('.rs-pan-fc'); const f = S.forced[S.ex]; const T = D.TOL;
    const u1 = num(p.querySelector('[data-k="FEV1"]').value), u2 = num(p.querySelector('[data-k="TIFF"]').value);
    const items = []; let all = true;
    if (Number.isFinite(u1)) { const ok = Math.abs(u1 - f.fev1) <= T.fev1; all &&= ok; items.push(line(ok, t('rs_fFEV1'), fmt(u1), fmt(f.fev1), fmt(T.fev1), null)); }
    if (Number.isFinite(u2)) { const alt = Number.isFinite(u1) ? u1 / S.subj.VC * 100 : null; const ok = Math.abs(u2 - f.tiff) <= T.tiff || (alt != null && Math.abs(u2 - alt) <= 0.6); all &&= ok; items.push(line(ok, t('rs_fTiff'), fmt(u2, 1), fmt(f.tiff, 1), `${T.tiff} %`, null)); }
    const conc = p.querySelector('input[name="rs-fcc"]:checked')?.value; const exp = f.tiff < D.NORMS.tiffMin ? 'c2' : 'c1';
    if (conc) { const ok = conc === exp; all &&= ok; items.push(`<li class="${ok ? 'rs-ok' : 'rs-bad'}">${ok ? '✓' : '✗'} ${t('rs_conclude')}: ${t('rs_fcC' + exp[1])}</li>`); }
    p.querySelectorAll('.rs-fcc label').forEach((l) => { l.classList.remove('right', 'wrong'); const v = l.querySelector('input').value; if (conc && v === exp) l.classList.add('right'); else if (conc && v === conc) l.classList.add('wrong'); });
    p.querySelector('.rs-fcres').innerHTML = items.length ? `<div class="result ${all ? 'ok' : 'bad'}"><h3>${t(all ? 'rs_resOk' : 'rs_resBad')}</h3><ul>${items.join('')}</ul><p class="muted">${t(f.obstructive ? 'rs_fcExplObs' : 'rs_fcExplNorm')}</p></div>` : `<p class="muted">${t('rs_fillAll')}</p>`;
  }

  newSubject(); setMode('live');
  onLang(() => { roTick = 5; renderSubj(); buildRecPanel(); buildFcPanel(); renderFcCtrl(); setModeText(); curInfo(); });
  function setModeText() { $('.rs-task').innerHTML = t(S.mode === 'live' ? 'rs_liveTask' : S.mode === 'rec' ? 'rs_recTask' : 'rs_fcTask'); }
  return {
    tick(dt) { if (S.subj) tickLive(dt); }, draw,
    api: { S, newSubject, setMode, press, check: () => { S.checked = true; checkRec(); }, checkFc: () => { S.fcChecked = true; checkFc(); } },
  };
}

// ================================================================ 2. МЕХАНИКА ДЫХАНИЯ
function buildMech(el) {
  const M = D.MECH;
  const S = { mode: 'quiet', d: 0, t: 0, ptx: false, m: { dV: 0, Ppl: -M.Pel0, Palv: 0, flow: 0 }, hist: [], acc: 0, Pmus: 0 };
  el.innerHTML = `<div class="layout-2 rs-mech">
    <section class="bench">
      <p class="task" data-i18n-html="rs_mechTask">${t('rs_mechTask')}</p>
      <div class="rs-mgrid">
        <div class="rs-donders"></div>
        <div class="stage rs-mstage"><canvas aria-label="graphs"></canvas></div>
      </div>
      <div class="row rs-mctrl"></div>
      <div class="rs-mread"></div>
      <p class="rs-note"><span data-i18n="rs_model">${t('rs_model')}</span> <span data-i18n="schematic">${t('schematic')}</span></p>
    </section>
    <aside class="panel">
      <p class="muted" data-i18n="rs_unitNote">${t('rs_unitNote')}</p>
      <div data-i18n-html="rs_mechWhy">${t('rs_mechWhy')}</div>
      <p class="rs-ptxmsg result bad" hidden data-i18n="rs_ptxOn">${t('rs_ptxOn')}</p>
      <h2 class="h" data-i18n="rs_quiz">${t('rs_quiz')}</h2><div class="rs-quiz"></div>
    </aside></div>`;
  const $ = (s) => el.querySelector(s);
  const cv = $('canvas');
  const ctrl = $('.rs-mctrl');
  const modeSeg = seg([{ id: 'quiet', key: 'rs_auto' }, { id: 'deep', key: 'rs_deep' }, { id: 'manual', key: 'rs_manual' }], (id) => { S.mode = id; S.t = 0; });
  modeSeg.set('quiet'); ctrl.append(modeSeg.el);
  const sl = h(`<label class="rs-slider"><span data-i18n="rs_diaphr">${t('rs_diaphr')}</span><input type="range" min="-30" max="100" value="0"></label>`);
  const range = sl.querySelector('input');
  range.addEventListener('input', () => { S.mode = 'manual'; modeSeg.set('manual'); S.d = range.value / 100; });
  ctrl.append(sl);
  const ptxBtn = h(`<button type="button" class="rs-btn rs-ptxbtn"></button>`);
  ptxBtn.onclick = () => { S.ptx = !S.ptx; if (!S.ptx) { S.m.dV = 0; } renderPtx(); };
  ctrl.append(ptxBtn);
  function renderPtx() { ptxBtn.textContent = t(S.ptx ? 'rs_ptxFix' : 'rs_ptx'); ptxBtn.classList.toggle('on', S.ptx); $('.rs-ptxmsg').hidden = !S.ptx; }
  renderPtx();

  // --- SVG модели Дондерса
  const wrap = $('.rs-donders');
  wrap.innerHTML = `<svg viewBox="-96 0 436 400" class="rs-dsvg" role="img">
    <defs><linearGradient id="rsGlass" x1="0" x2="1"><stop offset="0" stop-color="#9FC4E8" stop-opacity=".22"/><stop offset=".5" stop-color="#9FC4E8" stop-opacity=".06"/><stop offset="1" stop-color="#9FC4E8" stop-opacity=".2"/></linearGradient>
    <radialGradient id="rsLung" cx=".4" cy=".35"><stop offset="0" stop-color="#FFB3BC"/><stop offset="1" stop-color="#D9546A"/></radialGradient></defs>
    <path class="rs-jar" d="M128 62 V40 h84 v22 C 212 92 262 96 262 140 V300 H78 V140 C78 96 128 92 128 62 Z" fill="url(#rsGlass)" stroke="#9FC4E8" stroke-width="2.5"/>
    <rect x="124" y="30" width="92" height="18" rx="4" fill="#5B4636"/>
    <path d="M170 4 V112 M170 112 Q170 122 150 128 L126 136 M170 112 Q170 122 190 128 L214 136" fill="none" stroke="#D8E2EC" stroke-width="7" stroke-linecap="round"/>
    <ellipse class="rs-lungL" cx="120" cy="180" rx="40" ry="46" fill="url(#rsLung)" stroke="#FFD3D9" stroke-width="1.5"/>
    <ellipse class="rs-lungR" cx="220" cy="180" rx="40" ry="46" fill="url(#rsLung)" stroke="#FFD3D9" stroke-width="1.5"/>
    <path class="rs-mem" d="" fill="#C9A66B" fill-opacity=".55" stroke="#E7C98E" stroke-width="3"/>
    <line class="rs-rod" x1="170" x2="170" stroke="#E7C98E" stroke-width="3"/>
    <circle class="rs-knob" cx="170" r="13" fill="#FFC24A" stroke="#fff" stroke-width="2" tabindex="0" role="slider" aria-label="diaphragm"/>
    <path d="M262 210 H292" stroke="#9FC4E8" stroke-width="5"/>
    <path d="M292 150 V280 Q292 292 304 292 Q316 292 316 280 V150" fill="none" stroke="#D8E2EC" stroke-width="2"/>
    <rect class="rs-liqL" x="293.5" width="9" fill="#6FB7FF"/><rect class="rs-liqR" x="305.5" width="9" fill="#6FB7FF"/>
    <rect x="296" y="282" width="16" height="8" fill="#6FB7FF"/>
    <g class="rs-hole" opacity="0"><circle cx="78" cy="220" r="7" fill="#0C1520" stroke="#FF5A6A" stroke-width="2"/><path class="rs-air" d="M40 214 h24 m-6 -5 l6 5 -6 5 M40 228 h24 m-6 -5 l6 5 -6 5" stroke="#FFC24A" stroke-width="2" fill="none"/></g>
    <g class="rs-dlab" font-size="15" fill="#C9D6E4">
      <path d="M-14 104 H96 M-14 200 H84 M-14 330 H110 L118 306" stroke="#56708E" fill="none"/><path class="rs-holeLine" d="M-14 236 H70" stroke="#FF5A6A" fill="none" opacity="0"/>
      <text x="-92" y="100" class="rs-tJar"></text><text x="-92" y="196" class="rs-tLung"></text><text x="-92" y="326" class="rs-tDia"></text><text x="180" y="16" class="rs-tTr"></text><text x="338" y="140" class="rs-tMan" text-anchor="end"></text><text x="-92" y="232" class="rs-tHole" fill="#FF5A6A" opacity="0"></text>
    </g>
    <text class="rs-pread" x="304" y="314" text-anchor="middle" font-size="15" fill="#FFC24A" font-family="Consolas, monospace"><tspan class="rs-pv" x="304" font-weight="700"></tspan><tspan class="rs-pu" x="304" dy="15" font-size="11"></tspan></text>
  </svg>`;
  const svg = wrap.querySelector('svg');
  const q = (s) => svg.querySelector(s);
  function labels() {
    const two = (el, txt) => { const [a, b] = txt.split(' — '); el.innerHTML = `<tspan x="-92">${esc(a)} —</tspan><tspan x="-92" dy="17">${esc(b ?? '')}</tspan>`; };
    two(q('.rs-tJar'), t('rs_jJar')); two(q('.rs-tLung'), t('rs_jLung')); two(q('.rs-tDia'), t('rs_jDia'));
    q('.rs-tTr').textContent = t('rs_jTr'); q('.rs-tMan').textContent = t('rs_jMan'); q('.rs-tHole').textContent = t('rs_jHole');
  }
  labels();
  // перетаскивание плёнки
  let drag = false;
  const knob = q('.rs-knob');
  const toSvgY = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()).y; };
  const setFromY = (y) => { const dy = (y - 322) * 2; S.d = Math.max(-0.3, Math.min(1, (dy - 10) / 70)); range.value = Math.round(S.d * 100); };
  knob.addEventListener('pointerdown', (e) => { e.preventDefault(); drag = true; try { knob.setPointerCapture(e.pointerId); } catch { /* */ } S.mode = 'manual'; modeSeg.set('manual'); setFromY(toSvgY(e)); });
  knob.addEventListener('pointermove', (e) => { if (drag) setFromY(toSvgY(e)); });
  for (const ev of ['pointerup', 'pointercancel']) knob.addEventListener(ev, () => { drag = false; });
  knob.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); S.mode = 'manual'; modeSeg.set('manual'); S.d = Math.max(-0.3, Math.min(1, S.d + (e.key === 'ArrowDown' ? 0.05 : -0.05))); range.value = Math.round(S.d * 100); } });

  function tick(dt) {
    const steps = Math.ceil(dt / 0.005); const h1 = dt / steps;
    for (let i = 0; i < steps; i++) {
      S.t += h1;
      let Pmus;
      if (S.mode === 'manual') Pmus = S.d >= 0 ? S.d * M.PmusMax : S.d / 0.3 * -M.PmusMin;
      else { Pmus = D.mechPmus(S.t, S.mode); S.d = Pmus >= 0 ? Pmus / M.PmusMax : Pmus / -M.PmusMin * 0.3; }
      S.Pmus = Pmus;
      D.mechStep(S.m, Pmus, h1, S.ptx);
    }
    if (S.mode !== 'manual') range.value = Math.round(S.d * 100);
    S.acc += dt;
    while (S.acc >= 0.02) { S.acc -= 0.02; S.hist.push({ ppl: S.m.Ppl, palv: S.m.Palv, flow: S.m.flow, v: S.m.dV }); if (S.hist.length > 600) S.hist.shift(); }
  }
  let rt = 0;
  function drawSvg() {
    const dy = 10 + S.d * 70;
    q('.rs-mem').setAttribute('d', `M78 300 Q170 ${300 + dy} 262 300 Z`);
    const ky = 300 + dy / 2 + 22;
    const rod = q('.rs-rod'); rod.setAttribute('y1', 300 + dy / 2); rod.setAttribute('y2', ky); knob.setAttribute('cy', ky);
    const V = Math.max(0.2, M.FRC + S.m.dV); const k = Math.cbrt(V / M.FRC);
    for (const [c, x] of [['.rs-lungL', 120], ['.rs-lungR', 220]]) { const e = q(c); e.setAttribute('rx', 40 * k); e.setAttribute('ry', 46 * k); e.setAttribute('cx', x + (x < 170 ? 1 : -1) * (1 - k) * 22); e.setAttribute('cy', 136 + 46 * k); }
    const lv = Math.max(-60, Math.min(60, S.m.Ppl * 2.4));
    q('.rs-liqL').setAttribute('y', 230 + lv); q('.rs-liqL').setAttribute('height', 62 - lv);
    q('.rs-liqR').setAttribute('y', 230 - lv); q('.rs-liqR').setAttribute('height', 62 + lv);
    for (const c of ['.rs-hole', '.rs-holeLine', '.rs-tHole']) q(c).setAttribute('opacity', S.ptx ? 1 : 0);
    q('.rs-pv').textContent = fmt(S.m.Ppl, 1); q('.rs-pu').textContent = t('rs_cm');
  }
  function draw() {
    drawSvg();
    const F = fit(cv); if (!F) return;
    const { ctx, w, h: H } = F; const C = cols();
    const ch = [
      { k: 'ppl', key: 'rs_Ppl', r: [-20, 5], step: 5, col: C.red, u: 'rs_cm', d: 1 },
      { k: 'palv', key: 'rs_Palv', r: S.mode === 'quiet' && !S.ptx ? [-2, 2] : [-6, 6], step: 1, col: C.amber, u: 'rs_cm', d: 1 },
      { k: 'flow', key: 'rs_flow', r: S.mode === 'quiet' && !S.ptx ? [-1, 1] : [-3, 3], step: 0.5, col: C.blue, u: 'rs_Ls', d: 2 },
      { k: 'v', key: 'rs_vol', r: [-2.4, 2.2], step: 0.5, col: C.g, u: 'rs_L', d: 2 },
    ];
    const gap = 8, top = 4, padL = 46, padR = 10, n = ch.length;
    const hh = (H - top - 22 - gap * (n - 1)) / n;
    const N = S.hist.length; const win = 600;
    ch.forEach((c, i) => {
      const A = { x: padL, y: top + i * (hh + gap), w: w - padL - padR, h: hh };
      const Y = (v) => A.y + A.h - (v - c.r[0]) / (c.r[1] - c.r[0]) * A.h;
      ctx.fillStyle = 'rgba(255,255,255,0.02)'; ctx.fillRect(A.x, A.y, A.w, A.h);
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
      ctx.font = `10px ${MONO}`; ctx.fillStyle = C.soft; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      const big = (c.r[1] - c.r[0]) / c.step > 8 ? 2 : 1;
      for (let v = Math.ceil(c.r[0] / c.step) * c.step, j = 0; v <= c.r[1] + 1e-9; v += c.step, j++) {
        const y = Math.round(Y(v)) + 0.5; ctx.strokeStyle = Math.abs(v) < 1e-9 ? C.soft : C.grid; ctx.beginPath(); ctx.moveTo(A.x, y); ctx.lineTo(A.x + A.w, y); ctx.stroke();
        if (Math.round(v / c.step) % big === 0) ctx.fillText(fmt(v, c.step < 1 ? 1 : 0), A.x - 4, y);
      }
      ctx.strokeStyle = C.grid2; ctx.strokeRect(A.x + 0.5, A.y + 0.5, A.w, A.h);
      ctx.save(); ctx.beginPath(); ctx.rect(A.x, A.y, A.w, A.h); ctx.clip();
      ctx.strokeStyle = c.col; ctx.lineWidth = 2; ctx.beginPath();
      for (let j = 0; j < N; j++) { const x = A.x + A.w - (N - 1 - j) / win * A.w; const y = Y(S.hist[j][c.k]); if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke(); ctx.restore();
      ctx.font = `600 12px ${FONT}`; ctx.fillStyle = c.col; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      const cur = S.m[c.k === 'v' ? 'dV' : c.k === 'ppl' ? 'Ppl' : c.k === 'palv' ? 'Palv' : 'flow'];
      ctx.fillText(`${t(c.key)}: ${fmt(cur, c.d)} ${t(c.u)}`, A.x + 6, A.y + 3);
    });
    ctx.font = `11px ${FONT}`; ctx.fillStyle = C.soft; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillText(lang === 'en' ? '12 s window' : 'окно 12 с', w - padR, H - 2);
    if ((rt = (rt + 1) % 6) === 0) {
      const mm = (v) => fmt(v * M.cm2mm, 1);
      $('.rs-mread').innerHTML = `<div><span>${t('rs_Ppl')}</span><b class="num">${fmt(S.m.Ppl, 1)}</b> ${t('rs_cm')} <span class="num">(${mm(S.m.Ppl)} ${t('rs_mm')})</span></div>
        <div><span>${t('rs_Palv')}</span><b class="num">${fmt(S.m.Palv, 1)}</b> ${t('rs_cm')} <span class="num">(${mm(S.m.Palv)} ${t('rs_mm')})</span></div>
        <div><span>${t('rs_flow')}</span><b class="num">${fmt(S.m.flow, 2)}</b> ${t('rs_Ls')}</div>
        <div><span>${t('rs_vol')}</span><b class="num">${fmt(S.m.dV, 2)}</b> ${t('rs_L')}</div>`;
    }
  }
  makeQuiz($('.rs-quiz'), D.QUIZ_MECH);
  onLang(() => { labels(); renderPtx(); rt = 5; });
  return { tick, draw, api: { S, setMode: (m) => { S.mode = m; modeSeg.set(m); S.t = 0; }, setD: (d) => { S.mode = 'manual'; modeSeg.set('manual'); S.d = d; }, ptx: (v) => { S.ptx = v; if (!v) S.m.dV = 0; renderPtx(); } } };
}

// ================================================================ 3. ГАЗООБМЕН И ТРАНСПОРТ
function buildGas(el) {
  const NORM = { pH: 7.4, pCO2: 40, T: 37, dpg: 5, fetal: false, co: 0 };
  const S = { c: { ...NORM }, hb: 150, view: 'curve', hover: null, task: null, kind: 0 };
  el.innerHTML = `<div class="layout-2 rs-gas">
    <section class="bench">
      <div class="rs-top"></div>
      <div class="stage rs-gstage"><canvas aria-label="oxyhaemoglobin dissociation curve"></canvas></div>
      <div class="rs-path" hidden></div>
      <div class="rs-gread"></div>
      <p class="rs-note"><span data-i18n="rs_model">${t('rs_model')}</span> <span class="rs-sevnote"></span></p>
    </section>
    <aside class="panel">
      <div class="row rs-presets"></div>
      <div class="rs-sliders"></div>
      <div class="rs-p50card card"></div>
      <div class="rs-gexp" data-i18n-html="rs_gasExpl">${t('rs_gasExpl')}</div>
      <p class="muted" data-i18n="rs_formulaGas">${t('rs_formulaGas')}</p>
      <h2 class="h" data-i18n="rs_tasks">${t('rs_tasks')}</h2><div class="rs-gtask"></div>
    </aside></div>`;
  const $ = (s) => el.querySelector(s);
  const cv = $('canvas');
  const viewSeg = seg([{ id: 'curve', key: 'rs_gvCurve' }, { id: 'path', key: 'rs_gvPath' }], (id) => { S.view = id; $('.rs-gstage').hidden = id !== 'curve'; $('.rs-path').hidden = id !== 'path'; $('.rs-gread').hidden = id !== 'curve'; });
  viewSeg.set('curve'); $('.rs-top').append(viewSeg.el);
  const sevNote = () => { $('.rs-sevnote').textContent = lang === 'en' ? 'Severinghaus equation (1979) with pH, pCO₂ and temperature corrections; 2,3-DPG and HbCO effects are approximate.' : 'Уравнение Северингхауса (1979) с поправками на pH, pCO₂ и температуру; влияние 2,3-ДФГ и HbCO — приближённое.'; };
  sevNote();

  // ползунки
  const SL = [['pH', 'rs_pH', 6.9, 7.7, 0.01, 2], ['pCO2', 'rs_pCO2', 15, 90, 1, 0], ['T', 'rs_temp', 32, 42, 0.1, 1], ['dpg', 'rs_dpg', 0, 9, 0.1, 1], ['co', 'rs_coHb', 0, 60, 1, 0], ['hb', 'rs_hb', 70, 190, 5, 0]];
  const box = $('.rs-sliders');
  const inputs = {};
  for (const [k, key, mn, mx, st, d] of SL) {
    const row = h(`<label class="rs-slider rs-gs"><span><span data-i18n="${key}">${t(key)}</span> <b class="num" data-v="${k}"></b></span><input type="range" min="${mn}" max="${mx}" step="${st}"></label>`);
    const inp = row.querySelector('input'); inputs[k] = { inp, d };
    inp.addEventListener('input', () => { const v = +inp.value; if (k === 'co') S.c.co = v / 100; else if (k === 'hb') S.hb = v; else S.c[k] = v; syncLabels(); });
    box.append(row);
  }
  const hbSeg = seg([{ id: 'A', key: 'rs_hbA' }, { id: 'F', key: 'rs_hbF' }], (id) => { S.c.fetal = id === 'F'; syncLabels(); });
  box.append(hbSeg.el);
  function syncInputs() {
    for (const k of Object.keys(inputs)) inputs[k].inp.value = k === 'co' ? S.c.co * 100 : k === 'hb' ? S.hb : S.c[k];
    hbSeg.set(S.c.fetal ? 'F' : 'A'); syncLabels();
  }
  function syncLabels() {
    for (const k of Object.keys(inputs)) el.querySelector(`[data-v="${k}"]`).textContent = fmt(k === 'co' ? S.c.co * 100 : k === 'hb' ? S.hb : S.c[k], inputs[k].d);
    renderP50();
  }
  const pre = $('.rs-presets');
  for (const [key, c] of [['rs_pNorm', NORM], ['rs_pTissue', { ...NORM, pH: 7.25, pCO2: 55, T: 38.5 }]]) {
    const b = h(`<button type="button" class="ghost-btn" data-i18n="${key}">${t(key)}</button>`);
    b.onclick = () => { S.c = { ...c }; syncInputs(); };
    pre.append(b);
  }
  function renderP50() {
    const P = D.p50exact(S.c), Sa = D.sat(100, S.c), Sv = D.sat(40, S.c);
    const Ca = D.o2content(S.hb, Sa, 100), Cv = D.o2content(S.hb, Sv, 40);
    $('.rs-p50card').innerHTML = `<div class="rs-p50"><span>${t('rs_P50')}</span> <b class="num">${fmt(P, 1)}</b> ${t('rs_mm')} <span class="muted">(${t('rs_P50n')})</span></div>`;
    $('.rs-gread').innerHTML = `<div><span>${t('rs_rdA')}</span><b class="num">${fmt(Sa * 100, 1)} %</b></div><div><span>${t('rs_rdV')}</span><b class="num">${fmt(Sv * 100, 1)} %</b></div>
      <div><span>${t('rs_rdCa')}</span><b class="num">${fmt(Ca, 1)}</b> ${t('rs_ml100')}</div><div><span>${t('rs_rdCv')}</span><b class="num">${fmt(Cv, 1)}</b> ${t('rs_ml100')}</div>
      <div><span>${t('rs_rdAV')}</span><b class="num">${fmt(Ca - Cv, 1)}</b> ${t('rs_ml100')}</div><div><span>${t('rs_rdKEK')}</span><b class="num">${fmt(D.ODC.huefner * S.hb / 10 * (1 - S.c.co), 1)}</b> ${t('rs_ml100')}</div>`;
  }
  syncInputs();

  // кривая
  function draw() {
    if (S.view !== 'curve') return;
    const F = fit(cv); if (!F) return;
    const { ctx, w, h: H } = F; const C = cols();
    const A = { x: 54, y: 14, w: w - 70, h: H - 54 };
    const { X, Y } = grid(ctx, A, [0, 120], [0, 100], [5, 20], [5, 10], { xTitle: t('rs_axisPO2'), yTitle: t('rs_axisSat'), yEvery: A.h < 300 ? 2 : 1 });
    const curve = (c, col, dash, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.beginPath(); for (let p = 0; p <= 120; p += 0.5) { const x = X(p), y = Y(D.sat(p, c) * 100); if (p) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]); };
    ctx.save(); ctx.beginPath(); ctx.rect(A.x, A.y, A.w, A.h); ctx.clip();
    curve(NORM, C.soft, [6, 5], 1.5);
    curve(S.c, C.red, [], 2.6);
    // P50
    const P = D.p50exact(S.c), y50 = (1 - S.c.co) * 50;
    ctx.strokeStyle = C.amber; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(A.x, Y(y50)); ctx.lineTo(X(P), Y(y50)); ctx.lineTo(X(P), A.y + A.h); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(X(P), Y(y50), 4.5, 0, 7); ctx.fill();
    ctx.font = `bold 12px ${MONO}`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(`P₅₀ ${fmt(P, 1)}`, X(P) - 6, Y(y50) - 4);
    // точки артерия / вена
    for (const [p, key, col] of [[100, 'rs_ptA', C.red], [40, 'rs_ptV', C.blue]]) {
      const y = Y(D.sat(p, S.c) * 100); ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(X(p), y, 6, 0, 7); ctx.fill(); ctx.stroke();
      ctx.font = `12px ${FONT}`; ctx.fillStyle = C.ink; ctx.textAlign = p > 60 ? 'right' : 'left'; ctx.textBaseline = 'top'; ctx.fillText(t(key), X(p) + (p > 60 ? -8 : 9), y + 7);
    }
    // задача: отметка pO2
    if (S.task?.type === 'read') { ctx.strokeStyle = C.violet; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(X(S.task.p), A.y); ctx.lineTo(X(S.task.p), A.y + A.h); ctx.stroke(); ctx.setLineDash([]); }
    // наведение: только pO2 (насыщение студент читает сам по сетке)
    if (S.hover != null) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(S.hover), A.y); ctx.lineTo(X(S.hover), A.y + A.h); ctx.stroke(); ctx.fillStyle = C.ink; ctx.font = `11px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(`pO₂ ${fmt(S.hover)}`, X(S.hover), A.y + 2); }
    ctx.restore();
    ctx.font = `12px ${FONT}`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillStyle = C.soft; ctx.fillText(`- - ${t('rs_ref')}`, A.x + A.w - 6, A.y + A.h - 6);
  }
  cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); const p = (e.clientX - r.left - 54) / (r.width - 70) * 120; S.hover = p >= 0 && p <= 120 ? Math.round(p) : null; });
  cv.addEventListener('pointerleave', () => { S.hover = null; });

  // путь O2/CO2
  function renderPath() {
    const rows = D.PP.map((p, i) => {
      const extra = p.id === 'alv' ? `<div class="rs-pp-note">${t('rs_pathAlvCap')}: O₂ 100 → 40 (Δ ≈ 60), CO₂ 46 → 40 (Δ ≈ 6)</div>` : p.id === 'tis' ? `<div class="rs-pp-note">${t('rs_pathTisCap')}: O₂ 95 → 20–40, CO₂ 46–60 → 40</div>` : '';
      return `${p.id === 'exp' ? '<hr>' : ''}<div class="rs-pp"><div class="rs-pp-l">${i < 5 ? `<span class="rs-pp-n">${i + 1}</span>` : ''}${esc(tr(p))}</div>
        <div class="rs-pp-bars"><div class="rs-bar o2"><i style="width:${p.o2 / 160 * 100}%"></i><span class="num">${t('rs_pathO2')} ${p.o2t}</span></div>
        <div class="rs-bar co2"><i style="width:${Math.max(0.6, p.co2 / 160 * 100)}%"></i><span class="num">${t('rs_pathCO2')} ${p.co2t}</span></div></div></div>${extra}`;
    }).join('');
    $('.rs-path').innerHTML = `<h3 class="h">${t('rs_pathTitle')}</h3>${rows}<p class="rs-pp-ex">${t('rs_pathExpl')}</p>`;
  }
  renderPath();

  // задачи
  function newTask() {
    const kinds = ['read', 'content', 'shift'];
    const type = kinds[S.kind++ % 3];
    if (type === 'read') {
      const cond = D.READ_CONDS[Math.floor(Math.random() * D.READ_CONDS.length)];
      const p = [30, 40, 50, 60, 70, 80][Math.floor(Math.random() * 6)];
      S.task = { type, cond, p, ans: D.sat(p, cond.p) * 100 };
      S.c = { ...cond.p }; syncInputs();
      if (S.view !== 'curve') { viewSeg.set('curve'); S.view = 'curve'; $('.rs-gstage').hidden = false; $('.rs-path').hidden = true; $('.rs-gread').hidden = false; }
    } else if (type === 'content') {
      const hb = 110 + 5 * Math.floor(Math.random() * 11), pa = 95 + Math.floor(Math.random() * 6), pv = 36 + Math.floor(Math.random() * 7);
      const sa = Math.round(D.sat(pa, NORM) * 100), sv = Math.round(D.sat(pv, NORM) * 100);
      const kek = 1.34 * hb / 10, ca = kek * sa / 100 + 0.003 * pa, cvv = kek * sv / 100 + 0.003 * pv;
      S.task = { type, hb, pa, pv, sa, sv, kek, ca, cv: cvv, av: ca - cvv };
    } else {
      const sh = D.SHIFTS[Math.floor(Math.random() * D.SHIFTS.length)];
      S.task = { type, sh };
    }
    S.task.done = false; S.task.vals = {}; S.task.pick = null;
    renderTask();
  }
  function renderTask() {
    const tk = S.task; const tb = $('.rs-gtask');
    let html = '';
    if (tk.type === 'read') html = `<p>${t('rs_tRead', { cond: esc(tr(tk.cond)), p: tk.p })}</p><div class="rs-form"><label class="rs-f"><span>${t('rs_tReadF')}</span><input data-k="s" inputmode="decimal"></label></div>`;
    else if (tk.type === 'content') html = `<p>${t('rs_tCont', { hb: tk.hb, pa: tk.pa, sa: tk.sa, pv: tk.pv, sv: tk.sv })}</p><div class="rs-form">${[['kek', 'rs_tKEK'], ['ca', 'rs_tCa'], ['cv', 'rs_tCv'], ['av', 'rs_tAV']].map(([k, key]) => `<label class="rs-f"><span>${t(key)}</span><input data-k="${k}" inputmode="decimal"></label>`).join('')}</div>`;
    else html = `<p>${t('rs_tShift', { cond: esc(L2(tk.sh)) })}</p><div class="opts rs-shopts">${[['R', 'rs_sR'], ['L', 'rs_sL'], ['0', 'rs_s0']].map(([k, key]) => `<button type="button" data-k="${k}">${t(key)}</button>`).join('')}</div>`;
    html += `<div class="row rs-tbtns">${tk.type !== 'shift' ? `<button type="button" class="primary rs-tcheck">${t('check')}</button>` : ''}<button type="button" class="ghost-btn rs-tnew">${t('rs_newTask')}</button></div><div class="rs-tres"></div>`;
    tb.innerHTML = html;
    tb.querySelectorAll('input[data-k]').forEach((i) => { i.value = tk.vals[i.dataset.k] ?? ''; i.addEventListener('input', () => { tk.vals[i.dataset.k] = i.value; }); });
    tb.querySelector('.rs-tnew').onclick = newTask;
    tb.querySelector('.rs-tcheck')?.addEventListener('click', () => { tk.done = true; checkTask(); });
    tb.querySelectorAll('.rs-shopts button').forEach((b) => b.addEventListener('click', () => { tk.pick = b.dataset.k; tk.done = true; checkTask(); }));
    if (tk.done) checkTask();
  }
  function checkTask() {
    const tk = S.task; const tb = $('.rs-gtask'); const T = D.TOL; let html = '';
    if (tk.type === 'read') {
      const u = num(tk.vals.s); const ok = Math.abs(u - tk.ans) <= T.sat;
      html = `<div class="result ${ok ? 'ok' : 'bad'}"><h3>${t(ok ? 'right' : 'wrong')}</h3><ul>${line(ok, t('rs_tReadF'), fmt(u), fmt(tk.ans, 1), `${T.sat} %`)}</ul></div>`;
    } else if (tk.type === 'content') {
      let all = true; const items = [];
      for (const [k, key] of [['kek', 'rs_tKEK'], ['ca', 'rs_tCa'], ['cv', 'rs_tCv'], ['av', 'rs_tAV']]) {
        const u = num(tk.vals[k]); if (!Number.isFinite(u)) { all = false; continue; }
        const alt = k === 'av' && Number.isFinite(num(tk.vals.ca) - num(tk.vals.cv)) ? num(tk.vals.ca) - num(tk.vals.cv) : null;
        const ok = Math.abs(u - tk[k]) <= T.content || (alt != null && Math.abs(u - alt) < 0.05); all &&= ok;
        items.push(line(ok, t(key), fmt(u, 2), fmt(tk[k], 2), fmt(T.content, 1)));
      }
      const how = lang === 'en'
        ? `Capacity = 1.34 × ${fmt(tk.hb / 10, 1)} = ${fmt(tk.kek, 2)}; CaO₂ = ${fmt(tk.kek, 2)} × ${fmt(tk.sa / 100, 2)} + 0.003 × ${tk.pa} = ${fmt(tk.ca, 2)}; CvO₂ = ${fmt(tk.kek, 2)} × ${fmt(tk.sv / 100, 2)} + 0.003 × ${tk.pv} = ${fmt(tk.cv, 2)}. Normal A-V difference ≈ 4–6 ml/100 ml.`
        : `Ёмкость = 1,34 × ${fmt(tk.hb / 10, 1)} = ${fmt(tk.kek, 2)}; CaO₂ = ${fmt(tk.kek, 2)} × ${fmt(tk.sa / 100, 2)} + 0,003 × ${tk.pa} = ${fmt(tk.ca, 2)}; CvO₂ = ${fmt(tk.kek, 2)} × ${fmt(tk.sv / 100, 2)} + 0,003 × ${tk.pv} = ${fmt(tk.cv, 2)}. В норме А-В разница ≈ 4–6 мл/100 мл (45–55 мл/л).`;
      html = `<div class="result ${all ? 'ok' : 'bad'}"><h3>${t(all ? 'rs_resOk' : 'rs_resBad')}</h3><ul>${items.join('')}</ul><p class="muted">${how}</p></div>`;
    } else {
      const exp = tk.sh[2] > 0 ? 'R' : 'L'; const ok = tk.pick === exp;
      tb.querySelectorAll('.rs-shopts button').forEach((b) => { b.disabled = true; if (b.dataset.k === exp) b.classList.add('right'); else if (b.dataset.k === tk.pick) b.classList.add('wrong'); });
      html = `<div class="result ${ok ? 'ok' : 'bad'}"><h3>${t(ok ? 'right' : 'wrong')}</h3><p>${t(exp === 'R' ? 'rs_sR' : 'rs_sL')}. ${t('rs_tryIt')}</p></div>`;
    }
    tb.querySelector('.rs-tres').innerHTML = html;
  }
  newTask();
  onLang(() => { renderPath(); renderTask(); syncLabels(); sevNote(); });
  return { draw, api: { S, setC: (c) => { Object.assign(S.c, c); syncInputs(); }, newTask, renderTask, checkTask } };
}

// ================================================================ 4. РЕГУЛЯЦИЯ ДЫХАНИЯ
function buildReg(el) {
  let rest = D.regInit(); for (let i = 0; i < 12000; i++) D.regStep(rest, 0.05, { mix: 'air', mode: 'auto' });
  rest.t = 0;
  const S = { s: { ...rest }, mix: 'air', mode: 'auto', VL: D.REG.FRC, ex: false, speed: 5, paused: false, hist: [], acc: 0, ev: { key: 'rs_ev_air' }, hold: null, afterHyper: false, sel: null };
  el.innerHTML = `<div class="layout-2 rs-reg">
    <section class="bench">
      <p class="task" data-i18n="rs_regTask">${t('rs_regTask')}</p>
      <div class="rs-rgrid">
        <div class="rs-scheme"><div class="h" data-i18n="rs_schemeTitle">${t('rs_schemeTitle')}</div><div class="rs-svgbox"></div><div class="rs-sinfo"></div></div>
        <div class="rs-rright"><div class="stage rs-rstage"><canvas aria-label="blood gases"></canvas></div><div class="rs-rread"></div></div>
      </div>
      <p class="rs-note"><span data-i18n="rs_model">${t('rs_model')}</span> <span data-i18n="schematic">${t('schematic')}</span></p>
    </section>
    <aside class="panel">
      <h2 class="h" data-i18n="rs_mix">${t('rs_mix')}</h2><fieldset class="chips stack rs-mixes"></fieldset>
      <h2 class="h" data-i18n="rs_act">${t('rs_act')}</h2><div class="rs-acts"></div>
      <div class="row rs-speed"></div>
      <div class="rs-ev result"></div>
      <p class="muted rs-norm1"></p><p class="muted rs-norm2"></p>
      <h2 class="h" data-i18n="rs_quiz">${t('rs_quiz')}</h2><div class="rs-quiz"></div>
    </aside></div>`;
  const $ = (s) => el.querySelector(s);
  const cv = $('canvas');
  // смеси
  const MIX = [['air', 'rs_mxAir'], ['o14', 'rs_mx14'], ['o10', 'rs_mx10'], ['co2', 'rs_mxCO2'], ['bag', 'rs_mxBag'], ['bagAbs', 'rs_mxBagAbs']];
  const mixBox = $('.rs-mixes');
  for (const [id, key] of MIX) {
    const l = h(`<label><input type="radio" name="rs-mix" value="${id}" ${id === 'air' ? 'checked' : ''}> <span data-i18n="${key}">${t(key)}</span></label>`);
    l.querySelector('input').addEventListener('change', () => setMix(id));
    mixBox.append(l);
  }
  function setMix(id) {
    S.mix = id; S.s.bagO2 = 0.2093; S.s.bagCO2 = 0.0003;
    mixBox.querySelector(`input[value="${id}"]`).checked = true;
    S.ev = { key: id === 'air' ? 'rs_ev_air' : id === 'co2' ? 'rs_ev_co2' : id.startsWith('bag') ? 'rs_ev_bag' : 'rs_ev_hypox' };
    renderEv();
  }
  // действия
  const acts = $('.rs-acts');
  const bHyper = h('<button type="button" class="rs-btn wide"></button>'), bSt = h('<button type="button" class="rs-btn wide"></button>'), bGe = h('<button type="button" class="rs-btn wide"></button>'), bEx = h('<button type="button" class="rs-btn wide"></button>'), bReset = h('<button type="button" class="ghost-btn wide"></button>');
  acts.append(bHyper, bSt, bGe, bEx, bReset);
  bHyper.onclick = () => { if (S.mode === 'hyper') { S.mode = 'auto'; S.ev = { key: 'rs_ev_post' }; } else { endHold(false); S.mode = 'hyper'; S.afterHyper = true; S.ev = { key: 'rs_ev_hyper' }; } renderActs(); renderEv(); };
  const startHold = (test) => { if (S.mode === 'hold') { endHold(false); return; } S.mode = 'hold'; S.VL = test === 'stange' ? D.REG.VLstange : D.REG.VLgenche; S.hold = { test, t0: S.s.t }; S.ev = { key: 'rs_ev_hold' }; renderActs(); renderEv(); };
  bSt.onclick = () => startHold('stange'); bGe.onclick = () => startHold('genche');
  bEx.onclick = () => { S.ex = !S.ex; S.ev = { key: S.ex ? 'rs_ev_ex' : 'rs_ev_exStop' }; renderActs(); renderEv(); };
  bReset.onclick = () => reset();
  function reset() { S.s = { ...rest, t: 0 }; S.mode = 'auto'; S.VL = D.REG.FRC; S.ex = false; S.hold = null; S.afterHyper = false; S.hist = []; setMix('air'); renderActs(); }
  function endHold(byBreak) {
    if (S.mode !== 'hold' || !S.hold) return;
    const dur = S.s.t - S.hold.t0;
    if (byBreak) S.ev = { key: 'rs_break', test: S.hold.test, s: dur, c: S.s.PA_CO2, o: D.regPaO2(S.s), after: S.afterHyper };
    S.mode = 'auto'; S.VL = D.REG.FRC; S.hold = null; S.afterHyper = false; renderActs(); renderEv();
  }
  function renderActs() {
    bHyper.textContent = t(S.mode === 'hyper' ? 'rs_hyperStop' : 'rs_hyper'); bHyper.classList.toggle('on', S.mode === 'hyper');
    const hs = S.mode === 'hold';
    bSt.textContent = t(hs && S.hold?.test === 'stange' ? 'rs_holdStop' : 'rs_stange'); bSt.classList.toggle('on', hs && S.hold?.test === 'stange');
    bGe.textContent = t(hs && S.hold?.test === 'genche' ? 'rs_holdStop' : 'rs_genche'); bGe.classList.toggle('on', hs && S.hold?.test === 'genche');
    bEx.textContent = t(S.ex ? 'rs_exStop' : 'rs_ex'); bEx.classList.toggle('on', S.ex);
    bReset.textContent = t('rs_reset');
  }
  function renderEv() {
    const e = S.ev; let html;
    if (e.key === 'rs_break') {
      const norm = tr(e.test === 'stange' ? D.STANGE : D.GENCHE);
      html = `<b>${t('rs_break', { s: fmt(e.s), test: tr(D.TESTS[e.test]), c: fmt(e.c), o: fmt(e.o), norm })}</b>` + (e.after ? `<p>${t('rs_ev_post')}</p>` : `<p>${t('rs_ev_hold')}</p>`);
    } else html = t(e.key);
    $('.rs-ev').innerHTML = html;
    $('.rs-norm1').textContent = tr(D.STANGE); $('.rs-norm2').textContent = tr(D.GENCHE);
  }
  // скорость
  const spSeg = seg([{ id: '1', key: 'rs_x1' }, { id: '5', key: 'rs_x5' }, { id: '20', key: 'rs_x20' }], (id) => { S.speed = +id; });
  const spLab = h(`<span class="muted" data-i18n="rs_speed">${t('rs_speed')}</span>`);
  const bPause = h('<button type="button" class="ghost-btn"></button>');
  bPause.onclick = () => { S.paused = !S.paused; bPause.textContent = t(S.paused ? 'rs_play' : 'rs_pause'); };
  bPause.textContent = t('rs_pause');
  $('.rs-speed').append(spLab, spSeg.el, bPause); spSeg.set('5');

  // схема
  const svgBox = $('.rs-svgbox');
  svgBox.innerHTML = `<svg viewBox="0 0 400 446" class="rs-ssvg" role="img">
    <path class="rs-n rs-nerve" d="M350 252 C 300 236 250 210 206 184" /><path class="rs-n rs-nerve" d="M298 392 C 280 320 240 240 204 194" /><path class="rs-n rs-nerve" d="M74 332 C 110 290 150 230 194 188" />
    <path class="rs-n" d="M62 234 C 100 248 130 262 160 270" /><path class="rs-n rs-motor" d="M172 286 C 172 340 150 370 150 396" /><path class="rs-n rs-motor" d="M172 36 C 172 70 172 80 172 92" />
    <g data-id="cortex" class="rs-el"><path d="M40 66 C 70 14 274 14 304 66" class="rs-shape" fill="none" stroke-width="14"/><text x="172" y="60" text-anchor="middle"></text></g>
    <path d="M128 92 h88 a22 22 0 0 1 0 60 h-88 a22 22 0 0 1 0 -60z" class="rs-brain"/><text x="246" y="128" class="rs-tiny rs-lpons"></text>
    <path d="M132 152 h80 c 4 30 -6 60 -26 80 h-28 c -20 -20 -30 -50 -26 -80z" class="rs-brain"/><text x="220" y="214" class="rs-tiny rs-lmed"></text>
    <rect x="160" y="232" width="24" height="124" rx="10" class="rs-brain"/><text x="192" y="320" class="rs-tiny rs-lsp"></text>
    <g data-id="pnx" class="rs-el"><circle cx="172" cy="112" r="11" class="rs-shape"/><text x="4" y="86"></text></g>
    <g data-id="drg" class="rs-el"><circle cx="196" cy="180" r="11" class="rs-shape"/><text x="196" y="183.5" text-anchor="middle" class="rs-in"></text></g>
    <g data-id="vrg" class="rs-el"><circle cx="160" cy="194" r="11" class="rs-shape"/><text x="160" y="197.5" text-anchor="middle" class="rs-in"></text></g>
    <g data-id="cchemo" class="rs-el"><path d="M134 168 l-10 6 l10 6 l-10 6 l10 6" class="rs-shape" fill="none" stroke-width="4"/><text x="4" y="170"></text></g>
    <g data-id="carotid" class="rs-el"><path d="M360 446 V 262 M360 262 L 344 214 M360 262 L376 214" class="rs-vessel"/><ellipse cx="350" cy="252" rx="9" ry="7" class="rs-shape"/><text x="396" y="196" text-anchor="end"></text></g>
    <g data-id="aortic" class="rs-el"><path d="M250 446 C 250 396 340 388 346 440" class="rs-vessel"/><circle cx="298" cy="392" r="7" class="rs-shape"/><text x="396" y="372" text-anchor="end"></text></g>
    <g data-id="stretch" class="rs-el"><path d="M46 304 c -24 10 -30 60 -10 76 c 14 10 40 4 44 -16 c 4 -24 -8 -54 -34 -60z" class="rs-shape"/><text x="4" y="296"></text></g>
    <g data-id="prop" class="rs-el"><rect x="20" y="222" width="40" height="22" rx="10" class="rs-shape"/><text x="4" y="214"></text></g>
    <g data-id="phrenic" class="rs-el"><path d="M80 420 C 110 380 190 380 222 420" class="rs-shape" fill="none" stroke-width="8"/><text x="150" y="440" text-anchor="middle"></text></g>
  </svg>`;
  const ssvg = svgBox.querySelector('svg');
  function schemeLabels() {
    const put = (tx, str, wrap) => {
      const x = tx.getAttribute('x');
      if (!wrap || !str.includes(' ')) { tx.textContent = str; return; }
      const i = str.indexOf(' '); tx.innerHTML = `<tspan x="${x}">${esc(str.slice(0, i))}</tspan><tspan x="${x}" dy="14">${esc(str.slice(i + 1))}</tspan>`;
    };
    ssvg.querySelectorAll('.rs-el').forEach((g) => put(g.querySelector('text'), L2(D.SCHEME_SHORT[g.dataset.id]), ['cchemo', 'pnx'].includes(g.dataset.id)));
    put(ssvg.querySelector('.rs-lpons'), L2(D.SCHEME_SHORT.pons)); put(ssvg.querySelector('.rs-lmed'), L2(D.SCHEME_SHORT.medulla), true); put(ssvg.querySelector('.rs-lsp'), L2(D.SCHEME_SHORT.spinal), true);
    renderInfo();
  }
  ssvg.querySelectorAll('.rs-el').forEach((g) => {
    g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
    const pick = () => { S.sel = g.dataset.id; ssvg.querySelectorAll('.rs-el').forEach((x) => x.classList.toggle('sel', x === g)); renderInfo(); };
    g.addEventListener('click', pick); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });
  function renderInfo() {
    const it = D.SCHEME.find((x) => x.id === S.sel);
    $('.rs-sinfo').innerHTML = it ? `<b>${esc(tr(it))}</b>${it.la ? ` — <i>${esc(it.la)}</i>` : ''}<br>${esc(tr(it, 'd'))}` : `<span>${t('rs_schemeHelp')}</span>`;
  }
  function activeSet() {
    const s = S.s, pa = D.regPaO2(s); const breathing = S.mode !== 'hold';
    return { cortex: S.mode === 'hyper' || S.mode === 'hold', cchemo: s.PA_CO2 > 42, carotid: pa < 75 || s.PA_CO2 > 45, aortic: pa < 75 || s.PA_CO2 > 45,
      stretch: (breathing && s.VT > 1.0) || (S.mode === 'hold' && S.VL > 3), prop: S.ex, pnx: breathing, drg: breathing, vrg: breathing, phrenic: breathing };
  }

  // моделирование
  function tick(dt) {
    if (S.paused) return;
    let sim = dt * S.speed;
    while (sim > 1e-9) {
      const h1 = Math.min(0.05, sim); sim -= h1;
      D.regStep(S.s, h1, { mix: S.mix, mode: S.mode, VL: S.VL, ex: S.ex });
      if (S.mode === 'hold' && S.s.D >= D.breakLimit(S.VL)) endHold(true);
      S.acc += h1;
      if (S.acc >= 0.5) { S.acc -= 0.5; S.hist.push({ t: S.s.t, o: D.regPaO2(S.s), c: S.s.PA_CO2, v: S.s.VE }); if (S.hist.length > 600) S.hist.shift(); }
    }
  }
  let rt = 0;
  function draw() {
    const act = activeSet();
    ssvg.querySelectorAll('.rs-el').forEach((g) => g.classList.toggle('on', !!act[g.dataset.id]));
    const F = fit(cv); if (!F) return;
    const { ctx, w, h: H } = F; const C = cols();
    const A = { x: 44, y: w < 520 ? 42 : 26, w: w - 88, h: H - (w < 520 ? 78 : 62) };
    const tN = S.s.t, win = 240;
    const xr = [Math.max(0, tN - win), Math.max(win, tN)];
    const { X, Y } = grid(ctx, A, xr, [0, 160], [10, 60], [10, 20], { xTitle: lang === 'en' ? 'model time, s' : 'время модели, с', yEvery: A.h < 250 ? 2 : 1 });
    // правая ось: VE 0–40
    const YV = (v) => A.y + A.h - v / 40 * A.h;
    ctx.font = `11px ${MONO}`; ctx.fillStyle = C.g; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    for (let v = 0; v <= 40; v += 10) ctx.fillText(fmt(v), A.x + A.w + 5, YV(v));
    ctx.save(); ctx.beginPath(); ctx.rect(A.x, A.y, A.w, A.h); ctx.clip();
    const H2 = S.hist;
    const plot = (key, col, yf, lw = 2.2) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); let first = true; for (const p of H2) { if (p.t < xr[0]) continue; const x = X(p.t), y = yf(p[key]); if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y); } ctx.stroke(); };
    plot('o', C.red, Y); plot('c', C.blue, Y); plot('v', C.g, YV);
    ctx.restore();
    // легенда
    ctx.font = `600 12px ${FONT}`; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    let lx = A.x, ly = 3; const leg = [[`${t('rs_PaO2')}, ${t('rs_mm')}`, C.red], [`${t('rs_PaCO2')}, ${t('rs_mm')}`, C.blue], [`${t('rs_VE')}, ${t('rs_lmin')} →`, C.g]];
    for (const [s, c] of leg) { const wd = ctx.measureText(s).width + 18; if (lx > A.x && lx + wd > w - 4) { lx = A.x; ly += 16; } ctx.fillStyle = c; ctx.fillRect(lx, ly + 5, 14, 3); ctx.fillText(s, lx + 18, ly); lx += wd + 14; }
    if ((rt = (rt + 1) % 6) === 0) {
      const s = S.s; const ext = [];
      if (S.mode === 'hold' && S.hold) ext.push(`<span class="rs-holdt">${t('rs_holdT', { s: fmt(s.t - S.hold.t0) })}</span>`);
      if (S.mix.startsWith('bag')) ext.push(t('rs_bagT', { o: fmt(s.bagO2 * 100, 1), c: fmt(s.bagCO2 * 100, 1) }));
      $('.rs-rread').innerHTML = `<div><span>${t('rs_PaO2')}</span><b class="num" style="color:${C.red}">${fmt(D.regPaO2(s))}</b></div>
        <div><span>${t('rs_PaCO2')}</span><b class="num" style="color:${C.blue}">${fmt(s.PA_CO2, 1)}</b></div>
        <div><span>${t('rs_pHa')}</span><b class="num">${fmt(D.regPH(s), 2)}</b></div>
        <div><span>${t('rs_VE')}</span><b class="num" style="color:${C.g}">${fmt(s.VE, 1)}</b> ${t('rs_lmin')}</div>
        <div><span>${t('rs_RR')}</span><b class="num">${fmt(s.f)}</b>${t('rs_permin')}</div>
        <div><span>${t('rs_VT')}</span><b class="num">${fmt(s.VT * 1000)}</b> ${t('rs_mlU')}</div>
        <div class="rs-ext">${t('rs_simT')}: <b class="num">${fmt(s.t)}</b> ${lang === 'en' ? 's' : 'с'} ${ext.length ? ' · ' + ext.join(' · ') : ''}</div>`;
    }
  }
  makeQuiz($('.rs-quiz'), D.QUIZ_REG);
  schemeLabels(); renderActs(); renderEv();
  onLang(() => { rt = 5; schemeLabels(); renderActs(); renderEv(); bPause.textContent = t(S.paused ? 'rs_play' : 'rs_pause'); });
  return { tick, draw, api: { S, setMix, reset, hyper: () => bHyper.click(), stange: () => bSt.click(), genche: () => bGe.click(), ex: () => bEx.click(),
    run: (sec) => { const p = S.paused; S.paused = false; const sp = S.speed; S.speed = 1; for (let i = 0; i < sec * 20; i++) tick(0.05); S.speed = sp; S.paused = p; } } };
}

// ================================================================ каркас раздела
let rootEl = null, cur = null, running = false, last = 0, frame = 0;
const BUILD = { spiro: buildSpiro, mech: buildMech, gas: buildGas, reg: buildReg };
const inst = {}, boxes = {};
let tabs = null;

function loop(ts) {
  if (!rootEl || rootEl.hidden || document.hidden) { running = false; return; }
  const dt = Math.min(0.1, Math.max(0, (ts - last) / 1000)); last = ts;
  const s = inst[cur];
  if ((++frame & 31) === 1) sizeBox();
  if (s) { s.tick?.(dt); s.draw?.(); }
  requestAnimationFrame(loop);
}
function start() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && rootEl && !rootEl.hidden) start(); });

// На компьютере раздел занимает ровно высоту окна: стол не растягивается, панель прокручивается.
function sizeBox() {
  const b = boxes[cur]; if (!b || rootEl.hidden) return;
  if (innerWidth <= 760) { b.style.height = ''; return; }
  const top = b.getBoundingClientRect().top + scrollY;
  const foot = document.querySelector('.foot')?.offsetHeight ?? 0;
  const hh = `${Math.max(560, Math.floor(innerHeight - top - foot))}px`;
  if (b.style.height !== hh) b.style.height = hh;
}
addEventListener('resize', sizeBox);

function select(id) {
  cur = id;
  for (const k of Object.keys(BUILD)) { if (boxes[k]) boxes[k].hidden = k !== id; }
  if (!inst[id]) { inst[id] = BUILD[id](boxes[id]); }
  sizeBox();
  start();
}

addStrings({ rs_x1: '×1', rs_x5: '×5', rs_x20: '×20' }, { rs_x1: '×1', rs_x5: '×5', rs_x20: '×20' });

export default {
  id: 'resp',
  init(root) {
    rootEl = root;
    onLang(() => setTimeout(sizeBox, 0));
    // раздел показали (снят hidden) — запустить анимацию; спрятали — цикл остановится сам
    new MutationObserver(() => { if (!root.hidden) { sizeBox(); start(); } }).observe(root, { attributes: true, attributeFilter: ['hidden'] });
    root.classList.add('rs-root');
    tabs = subTabs(root, 'resp', [{ id: 'spiro', key: 'rs_tab_spiro' }, { id: 'mech', key: 'rs_tab_mech' }, { id: 'gas', key: 'rs_tab_gas' }, { id: 'reg', key: 'rs_tab_reg' }], select);
    for (const k of Object.keys(BUILD)) { const b = document.createElement('div'); b.className = 'rs-box'; b.hidden = true; root.append(b); boxes[k] = b; }
    window.__resp = {
      get cur() { return cur; }, D, inst,
      select: (id) => tabs.select(id),
    };
  },
  show(sub) { tabs.select(sub || tabs.current || 'spiro'); sizeBox(); start(); },
};
