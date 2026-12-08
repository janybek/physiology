// Раздел «Возбудимые ткани»: потенциал покоя, потенциал действия (Ходжкин–Хаксли),
// синапс и проведение, сокращение мышцы. Все числа и тексты — в js/data/excit.js.
import { addStrings, t, tr, onLang, lang, shuffle, esc } from '../i18n.js';
import { subTabs, h, scoreText } from '../ui.js';
import * as D from '../data/excit.js';

addStrings({
  ex_sub_rest: 'Потенциал покоя', ex_sub_ap: 'Потенциал действия', ex_sub_syn: 'Синапс и проведение', ex_sub_mus: 'Сокращение мышцы',
  // общее
  ex_model: 'Модель, рассчитанная программой', ex_why: 'Разбор', ex_quiz: 'Вопросы', ex_done: 'Вопросы закончились.',
  ex_restart: 'Пройти заново', ex_outside: 'снаружи', ex_inside: 'внутри', ex_perm: 'Проницаемости (относительные)',
  ex_conc: 'Концентрации, ммоль/л', ex_reset: 'Вернуть норму',
  // ПП
  ex_eq: 'Равновесные потенциалы (Нернст, 37 °C)', ex_vm: 'Потенциал покоя (Гольдман–Ходжкин–Кац)',
  ex_pump: 'Электрогенный вклад Na⁺/K⁺-АТФазы', ex_pumpOn: 'учитывать (−5 мВ)',
  ex_exper: 'Эксперименты', ex_formula: 'Формулы',
  ex_formulaHtml: `<p><b>Нернст</b> (равновесный потенциал одного иона, 37 °C):<br><span class="num">E = (61,5 / z) · lg([ион]<sub>нар</sub> / [ион]<sub>вн</sub>)</span></p>
    <p><b>Гольдман–Ходжкин–Кац</b> (мембранный потенциал при нескольких ионах):<br>
    <span class="num">Vm = 61,5 · lg[ (P<sub>K</sub>K<sub>нар</sub> + P<sub>Na</sub>Na<sub>нар</sub> + P<sub>Cl</sub>Cl<sub>вн</sub>) / (P<sub>K</sub>K<sub>вн</sub> + P<sub>Na</sub>Na<sub>вн</sub> + P<sub>Cl</sub>Cl<sub>нар</sub>) ]</span></p>
    <p class="muted">Для Cl⁻ (z = −1) концентрации стоят «наоборот». 61,5 мВ = 2,303 · RT/F при 37 °C.</p>`,
  ex_ionK: 'K⁺', ex_ionNa: 'Na⁺', ex_ionCl: 'Cl⁻',
  ex_restHint: 'Двигайте ползунки и смотрите, куда уходит потенциал покоя. Чем выше проницаемость иона, тем сильнее он «тянет» Vm к своему равновесному потенциалу.',
  ex_depolMsg: 'Мембрана деполяризована относительно нормы.', ex_hyperMsg: 'Мембрана гиперполяризована относительно нормы.',
  ex_normMsg: 'Потенциал покоя в пределах нормы.',
}, {
  ex_sub_rest: 'Resting potential', ex_sub_ap: 'Action potential', ex_sub_syn: 'Synapse & conduction', ex_sub_mus: 'Muscle contraction',
  ex_model: 'Model computed by the program', ex_why: 'Explanation', ex_quiz: 'Questions', ex_done: 'No more questions.',
  ex_restart: 'Start again', ex_outside: 'outside', ex_inside: 'inside', ex_perm: 'Permeabilities (relative)',
  ex_conc: 'Concentrations, mmol/L', ex_reset: 'Back to normal',
  ex_eq: 'Equilibrium potentials (Nernst, 37 °C)', ex_vm: 'Resting potential (Goldman–Hodgkin–Katz)',
  ex_pump: 'Electrogenic contribution of the Na⁺/K⁺-ATPase', ex_pumpOn: 'include (−5 mV)',
  ex_exper: 'Experiments', ex_formula: 'Equations',
  ex_formulaHtml: `<p><b>Nernst</b> (equilibrium potential of one ion, 37 °C):<br><span class="num">E = (61.5 / z) · log([ion]<sub>out</sub> / [ion]<sub>in</sub>)</span></p>
    <p><b>Goldman–Hodgkin–Katz</b> (membrane potential with several ions):<br>
    <span class="num">Vm = 61.5 · log[ (P<sub>K</sub>K<sub>out</sub> + P<sub>Na</sub>Na<sub>out</sub> + P<sub>Cl</sub>Cl<sub>in</sub>) / (P<sub>K</sub>K<sub>in</sub> + P<sub>Na</sub>Na<sub>in</sub> + P<sub>Cl</sub>Cl<sub>out</sub>) ]</span></p>
    <p class="muted">For Cl⁻ (z = −1) the concentrations are the other way round. 61.5 mV = 2.303 · RT/F at 37 °C.</p>`,
  ex_ionK: 'K⁺', ex_ionNa: 'Na⁺', ex_ionCl: 'Cl⁻',
  ex_restHint: 'Move the sliders and watch where the resting potential goes. The higher an ion’s permeability, the harder it pulls Vm towards its own equilibrium potential.',
  ex_depolMsg: 'The membrane is depolarised compared with normal.', ex_hyperMsg: 'The membrane is hyperpolarised compared with normal.',
  ex_normMsg: 'The resting potential is within the normal range.',
});

/* ======================= общие помощники ======================= */
const RTF = 61.54; // 2,303 · RT/F при 37 °C, мВ
export const nernst = (out, inn, z = 1) => (RTF / z) * Math.log10(out / inn);
export function ghk(c, p) {
  const num = p.K * c.K_out + p.Na * c.Na_out + p.Cl * c.Cl_in;
  const den = p.K * c.K_in + p.Na * c.Na_in + p.Cl * c.Cl_out;
  if (num <= 0 || den <= 0) return NaN;
  return RTF * Math.log10(num / den);
}

const CSS = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888';
const fmt = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d).replace('.', lang === 'en' ? '.' : ',').replace('-', '−') : '—');
/** Пояснение объекта данных: поля ru_txt / en_txt. */
const dtxt = (o) => (o ? (lang === 'en' ? o.en_txt ?? o.ru_txt : o.ru_txt) ?? '' : '');

/** Подготовить canvas под devicePixelRatio. Вернёт null, если размер нулевой (скрытая вкладка). */
function fit(cv) {
  const r = cv.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) {
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, r.width, r.height);
  return { ctx, w: r.width, h: r.height };
}

/** Анимация, которая сама останавливается на скрытой вкладке. */
function loop(fn, alive) {
  let id = 0;
  const step = (ts) => {
    if (!alive()) { id = 0; return; }
    if (!document.hidden) { try { fn(ts); } catch (e) { console.error(e); id = 0; return; } }
    id = requestAnimationFrame(step);
  };
  id = requestAnimationFrame(step);
  return () => { if (id) cancelAnimationFrame(id); id = 0; };
}

/** Ползунок с подписью и числом. */
function slider(host, { label, min, max, step, value, unit = '', fmtv, onInput }) {
  const el = h(`<label class="ex-sl"><span class="ex-sl-top"><span class="ex-sl-lab"></span><b class="num ex-sl-val"></b></span>
    <input type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`);
  const inp = el.querySelector('input'), lab = el.querySelector('.ex-sl-lab'), val = el.querySelector('.ex-sl-val');
  const show = () => { val.textContent = (fmtv ? fmtv(+inp.value) : fmt(+inp.value, step < 1 ? 2 : 0)) + unit; };
  inp.addEventListener('input', () => { show(); onInput(+inp.value); });
  const api = { el, inp, show, set lab(v) { lab.textContent = v; }, setValue(v) { inp.value = v; show(); } };
  lab.textContent = typeof label === 'function' ? label() : label;
  api.relabel = () => { lab.textContent = typeof label === 'function' ? label() : label; show(); };
  show(); host.append(el);
  return api;
}

/** Вопросы с проверкой. st — состояние (сохраняется при смене языка). */
function quiz(host, qs, st, titleKey = 'ex_quiz') {
  if (!st.order) { st.order = shuffle(qs.map((q, i) => i)); st.i = 0; st.ok = 0; st.done = 0; st.picked = -1; }
  const el = h(`<div class="ex-quiz"><div class="h"></div><div class="q-score"></div><p class="task"></p>
    <div class="opts"></div><div class="ex-res"></div>
    <div class="row ex-qrow"><button class="primary ex-next" hidden></button></div></div>`);
  host.append(el);
  const title = el.querySelector('.h'), sc = el.querySelector('.q-score'), task = el.querySelector('.task');
  const opts = el.querySelector('.opts'), res = el.querySelector('.ex-res'), next = el.querySelector('.ex-next');
  function render() {
    title.textContent = t(titleKey);
    sc.innerHTML = scoreText(st.ok, st.done);
    if (st.i >= st.order.length) {
      task.textContent = t('ex_done'); opts.innerHTML = ''; res.innerHTML = '';
      next.hidden = false; next.textContent = t('ex_restart');
      next.onclick = () => { st.order = shuffle(qs.map((q, i) => i)); st.i = 0; st.ok = 0; st.done = 0; st.picked = -1; render(); };
      return;
    }
    const q = qs[st.order[st.i]];
    if (!q._ord) q._ord = shuffle(q.opts.map((o, i) => i));
    task.innerHTML = esc(tr(q));
    opts.innerHTML = '';
    q._ord.forEach((oi) => {
      const o = q.opts[oi];
      const b = document.createElement('button');
      b.innerHTML = esc(tr(o));
      if (st.picked >= 0) {
        b.disabled = true;
        if (o.ok) b.classList.add('right');
        else if (oi === st.picked) b.classList.add('wrong');
      } else b.onclick = () => { st.picked = oi; if (o.ok) { st.ok++; } st.done++; render(); };
      opts.append(b);
    });
    if (st.picked >= 0) {
      const good = q.opts[st.picked].ok;
      res.innerHTML = `<div class="result ${good ? 'ok' : 'bad'}"><h3>${good ? t('right') : t('wrong')}</h3><p>${esc(tr(q, 'why'))}</p></div>`;
      next.hidden = false; next.textContent = t('next');
      next.onclick = () => { st.i++; st.picked = -1; render(); };
    } else { res.innerHTML = ''; next.hidden = true; }
  }
  render();
  return { render };
}

/* ======================= 1. Потенциал покоя ======================= */
const restSt = {
  c: { K_in: D.IONS.K.in, K_out: D.IONS.K.out, Na_in: D.IONS.Na.in, Na_out: D.IONS.Na.out, Cl_in: D.IONS.Cl.in, Cl_out: D.IONS.Cl.out },
  p: { ...D.PERM }, pump: true, exp: 'norm', quiz: {},
};
const REST_DEFAULT = JSON.parse(JSON.stringify({ c: restSt.c, p: restSt.p }));

export function restValues(st = restSt) {
  const eK = nernst(st.c.K_out, st.c.K_in, 1);
  const eNa = nernst(st.c.Na_out, st.c.Na_in, 1);
  const eCl = nernst(st.c.Cl_out, st.c.Cl_in, -1);
  const vm = ghk(st.c, st.p) + (st.pump ? D.PUMP_MV : 0);
  return { eK, eNa, eCl, vm };
}

function buildRest(root) {
  root.innerHTML = '';
  const wrap = h(`<div class="layout-2"></div>`);
  const bench = h(`<div class="bench"></div>`);
  const panel = h(`<div class="panel"></div>`);
  wrap.append(bench, panel); root.append(wrap);

  bench.append(h(`<p class="task">${esc(t('ex_restHint'))}</p>`));
  const stage = h(`<div class="stage ex-memb"><canvas></canvas></div>`);
  bench.append(stage);
  const read = h(`<div class="ex-read"></div>`);
  bench.append(read);
  bench.append(h(`<p class="scope-keys">${esc(t('ex_model'))}. ${esc(t('schematic'))}</p>`));

  // ---- показания
  function readout() {
    const v = restValues();
    read.innerHTML = `
      <div class="ex-rbox"><span class="h">${esc(t('ex_eq'))}</span>
        <div class="ex-rrow"><span>E(K⁺)</span><b class="num">${fmt(v.eK)} ${lang === 'en' ? 'mV' : 'мВ'}</b></div>
        <div class="ex-rrow"><span>E(Na⁺)</span><b class="num">${fmt(v.eNa)} ${lang === 'en' ? 'mV' : 'мВ'}</b></div>
        <div class="ex-rrow"><span>E(Cl⁻)</span><b class="num">${fmt(v.eCl)} ${lang === 'en' ? 'mV' : 'мВ'}</b></div></div>
      <div class="ex-rbox ex-vm"><span class="h">${esc(t('ex_vm'))}</span>
        <div class="ex-big num">${fmt(v.vm)} <span>${lang === 'en' ? 'mV' : 'мВ'}</span></div>
        <p class="ex-note">${esc(v.vm > -60 ? t('ex_depolMsg') : v.vm < -95 ? t('ex_hyperMsg') : t('ex_normMsg'))}</p>
        <p class="ex-note muted">${esc(tr(D.REST_NORM))}</p></div>`;
  }

  // ---- панель
  const sliders = [];
  function group(titleKey, items) {
    const g = h(`<div class="ex-group"><span class="h">${esc(t(titleKey))}</span></div>`);
    panel.append(g);
    for (const it of items) sliders.push(slider(g, it));
    return g;
  }
  const ionName = { K: 'ex_ionK', Na: 'ex_ionNa', Cl: 'ex_ionCl' };
  group('ex_conc', ['K', 'Na', 'Cl'].flatMap((ion) => [
    { label: () => `${t(ionName[ion])} ${t('ex_outside')}`, min: D.ION_RANGE[ion].out[0], max: D.ION_RANGE[ion].out[1], step: 1,
      value: restSt.c[`${ion}_out`], onInput: (v) => { restSt.c[`${ion}_out`] = v; restSt.exp = ''; readout(); } },
    { label: () => `${t(ionName[ion])} ${t('ex_inside')}`, min: D.ION_RANGE[ion].in[0], max: D.ION_RANGE[ion].in[1], step: 1,
      value: restSt.c[`${ion}_in`], onInput: (v) => { restSt.c[`${ion}_in`] = v; restSt.exp = ''; readout(); } },
  ]));
  group('ex_perm', ['K', 'Na', 'Cl'].map((ion) => ({
    label: () => `P(${t(ionName[ion])})`, min: D.PERM_RANGE[ion][0], max: D.PERM_RANGE[ion][1], step: 0.01,
    value: restSt.p[ion], onInput: (v) => { restSt.p[ion] = v; readout(); },
  })));

  const pumpBox = h(`<fieldset class="chips stack ex-pump"><legend></legend>
    <label><input type="checkbox" ${restSt.pump ? 'checked' : ''}><span></span></label></fieldset>`);
  panel.append(pumpBox);
  pumpBox.querySelector('input').addEventListener('change', (e) => { restSt.pump = e.target.checked; readout(); });

  const expBox = h(`<div class="ex-group"><span class="h">${esc(t('ex_exper'))}</span><div class="row ex-exp-btns"></div><div class="ex-exp-txt"></div></div>`);
  panel.append(expBox);
  const expTxt = expBox.querySelector('.ex-exp-txt');
  const expBtns = expBox.querySelector('.ex-exp-btns');
  function applyExp(e) {
    restSt.exp = e.id;
    if (e.id === 'norm') { restSt.c = { ...REST_DEFAULT.c }; restSt.p = { ...REST_DEFAULT.p }; restSt.pump = true; }
    else {
      restSt.c = { ...REST_DEFAULT.c }; restSt.p = { ...REST_DEFAULT.p }; restSt.pump = true;
      for (const [k, v] of Object.entries(e.set)) { if (k === 'pump') restSt.pump = !!v; else restSt.c[k] = v; }
    }
    syncControls(); readout(); showExp();
  }
  function showExp() {
    const e = D.EXPERIMENTS.find((x) => x.id === restSt.exp);
    expTxt.innerHTML = e && e.ru_txt ? `<div class="result"><p>${esc(dtxt(e))}</p></div>` : '';
    expBtns.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === restSt.exp)));
  }
  for (const e of D.EXPERIMENTS) {
    const b = document.createElement('button');
    b.className = 'ghost-btn ex-exp'; b.dataset.id = e.id;
    b.onclick = () => applyExp(e);
    expBtns.append(b);
  }
  panel.append(h(`<details class="method"><summary>${esc(t('ex_formula'))}</summary>${t('ex_formulaHtml')}</details>`));
  const qHost = h('<div></div>'); panel.append(qHost);
  const q = quiz(qHost, D.REST_Q, restSt.quiz);

  function syncControls() {
    const ions = ['K', 'Na', 'Cl'];
    let i = 0;
    for (const ion of ions) { sliders[i++].setValue(restSt.c[`${ion}_out`]); sliders[i++].setValue(restSt.c[`${ion}_in`]); }
    for (const ion of ions) sliders[i++].setValue(restSt.p[ion]);
    pumpBox.querySelector('input').checked = restSt.pump;
  }

  function relabelAll() {
    sliders.forEach((s) => s.relabel());
    pumpBox.querySelector('legend').textContent = t('ex_pump');
    pumpBox.querySelector('span').textContent = t('ex_pumpOn');
    expBox.querySelector('.h').textContent = t('ex_exper');
    expBtns.querySelectorAll('button').forEach((b) => { b.textContent = tr(D.EXPERIMENTS.find((x) => x.id === b.dataset.id)); });
    readout(); showExp(); q.render();
  }
  relabelAll();

  /* ---- анимация мембраны ---- */
  const cv = stage.querySelector('canvas');
  const IONS3 = [
    { ion: 'K', col: '--tr-ecg' }, { ion: 'Na', col: '--tr-red' }, { ion: 'Cl', col: '--tr-blue' },
  ];
  const parts = [];
  for (const { ion } of IONS3) for (let k = 0; k < 26; k++) parts.push({ ion, x: Math.random(), y: Math.random(), vx: 0, vy: 0, side: k % 2 });
  let alive = true;
  const stop = loop(() => {
    const f = fit(cv); if (!f) return;
    const { ctx, w, h: H } = f;
    const mTop = H * 0.44, mBot = H * 0.56;
    // фон: наружная и внутренняя среда
    ctx.fillStyle = CSS('--bench-2'); ctx.fillRect(0, 0, w, H);
    ctx.fillStyle = 'rgba(111,183,255,.07)'; ctx.fillRect(0, 0, w, mTop);
    ctx.fillStyle = 'rgba(255,194,74,.05)'; ctx.fillRect(0, mBot, w, H - mBot);
    // мембрана — липидный бислой
    ctx.fillStyle = '#2E4258'; ctx.fillRect(0, mTop, w, mBot - mTop);
    ctx.fillStyle = '#44607D';
    for (let x = 4; x < w; x += 9) { ctx.beginPath(); ctx.arc(x, mTop + 3.5, 3.2, 0, 7); ctx.arc(x, mBot - 3.5, 3.2, 0, 7); ctx.fill(); }
    // каналы: ширина окна пропорциональна проницаемости
    const chan = [
      { ion: 'K', x: w * 0.2, col: CSS('--tr-ecg'), p: restSt.p.K / 1 },
      { ion: 'Na', x: w * 0.45, col: CSS('--tr-red'), p: restSt.p.Na / 0.5 },
      { ion: 'Cl', x: w * 0.7, col: CSS('--tr-blue'), p: restSt.p.Cl / 1 },
    ];
    for (const c of chan) {
      const op = Math.max(0.06, Math.min(1, c.p));
      ctx.fillStyle = c.col; ctx.globalAlpha = 0.25 + 0.6 * op;
      const gw = 5 + 12 * op;
      ctx.fillRect(c.x - gw / 2, mTop - 2, gw, mBot - mTop + 4);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#E4ECF5'; ctx.font = '600 11px var(--ui), sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(c.ion === 'K' ? 'K⁺' : c.ion === 'Na' ? 'Na⁺' : 'Cl⁻', c.x, mTop - 26);
    }
    // насос
    if (restSt.pump) {
      const px = w * 0.89;
      ctx.fillStyle = '#C49BFF'; ctx.globalAlpha = 0.85;
      ctx.fillRect(px - 11, mTop - 4, 22, mBot - mTop + 8); ctx.globalAlpha = 1;
      ctx.fillStyle = '#0C1520'; ctx.font = '600 10px var(--ui), sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('ATP', px, (mTop + mBot) / 2 + 3.5);
      ctx.fillStyle = '#C49BFF'; ctx.font = '11px var(--ui), sans-serif';
      ctx.fillText('3Na⁺↑ 2K⁺↓', px, mTop - 26);
    }
    // ионы
    const conc = restSt.c;
    const maxN = { K: 200, Na: 200, Cl: 160 };
    for (const p of parts) {
      const outN = conc[`${p.ion}_out`] / maxN[p.ion], inN = conc[`${p.ion}_in`] / maxN[p.ion];
      // решаем, где рисовать: доля наружу
      const share = outN / (outN + inN + 1e-6);
      const idx = parts.indexOf(p);
      const outside = (idx % 26) / 26 < share;
      p.x += (Math.random() - 0.5) * 0.004; p.y += (Math.random() - 0.5) * 0.01;
      if (p.x < 0.02) p.x = 0.02; if (p.x > 0.98) p.x = 0.98;
      if (p.y < 0) p.y = 0; if (p.y > 1) p.y = 1;
      const yy = outside ? 8 + p.y * (mTop - 16) : mBot + 8 + p.y * (H - mBot - 16);
      const col = p.ion === 'K' ? CSS('--tr-ecg') : p.ion === 'Na' ? CSS('--tr-red') : CSS('--tr-blue');
      ctx.fillStyle = col; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.arc(p.x * w, yy, 4, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    // заряды у мембраны: минусы внутри, плюсы снаружи (по модулю Vm)
    const vm = restValues().vm;
    const n = Math.max(0, Math.min(14, Math.round(Math.abs(vm) / 7)));
    ctx.font = '600 13px var(--num), monospace'; ctx.textAlign = 'center';
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * (w / Math.max(n, 1));
      ctx.fillStyle = vm < 0 ? '#FFC24A' : '#6FB7FF'; ctx.fillText(vm < 0 ? '+' : '–', x, mTop - 8);
      ctx.fillStyle = vm < 0 ? '#6FB7FF' : '#FFC24A'; ctx.fillText(vm < 0 ? '–' : '+', x, mBot + 16);
    }
    ctx.fillStyle = CSS('--bench-soft'); ctx.font = '12px var(--ui), sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(t('ex_outside').replace(/^./, (c) => c.toUpperCase()), 8, 16);
    ctx.fillText(t('ex_inside').replace(/^./, (c) => c.toUpperCase()), 8, H - 12);
  }, () => alive);

  return { relabel: relabelAll, destroy() { alive = false; stop(); } };
}
/* ======================= 2. Потенциал действия ======================= */
addStrings({
  ex_stim: 'Стимул', ex_amp: 'Сила тока', ex_dur: 'Длительность', ex_iv: 'Интервал между стимулами',
  ex_single: 'Одиночный стимул', ex_pair: 'Парные стимулы', ex_ramp: 'Медленно нарастающий ток',
  ex_rampT: 'Время нарастания', ex_run: 'Подать стимул', ex_findThr: 'Найти порог',
  ex_block: 'Блокаторы каналов', ex_sd: 'Кривая «сила — длительность»',
  ex_sdAdd: 'Измерить порог при этой длительности', ex_sdClear: 'Очистить точки',
  ex_rheo: 'Реобаза', ex_chron: 'Хронаксия', ex_sdHint: 'Меняйте длительность и добавляйте точки: получится кривая Гоорвега–Вейса. Реобаза — её горизонтальная асимптота, хронаксия — время при силе в две реобазы.',
  ex_vmAx: 'Vm, мВ', ex_gAx: 'g, мСм/см²', ex_iAx: 'I, мкА/см²', ex_ms: 'мс',
  ex_apYes: 'ПД возник', ex_apNo: 'ПД не возник (подпороговый стимул)',
  ex_ap2yes: 'Второй стимул дал ПД', ex_ap2no: 'Второй стимул ответа не дал — рефрактерность',
  ex_peak: 'Пик', ex_ampAP: 'Амплитуда ПД', ex_thrIs: 'Порог при этой длительности',
  ex_apHint: 'Это настоящая модель Ходжкина–Хаксли: четыре дифференциальных уравнения решаются численно (метод Рунге–Кутты, шаг 0,01 мс).',
  ex_gna: 'gNa', ex_gk: 'gK', ex_rampNote: 'Чем медленнее нарастает ток, тем выше порог: развивается инактивация Na⁺-каналов (аккомодация). При очень медленном нарастании ПД не возникает совсем.',
  ex_noSpike: 'возбуждения нет', ex_spikeAt: 'ПД при токе',
  ex_mode: 'Режим стимуляции',
}, {
  ex_stim: 'Stimulus', ex_amp: 'Current strength', ex_dur: 'Duration', ex_iv: 'Interval between stimuli',
  ex_single: 'Single stimulus', ex_pair: 'Paired stimuli', ex_ramp: 'Slowly rising current',
  ex_rampT: 'Rise time', ex_run: 'Apply stimulus', ex_findThr: 'Find threshold',
  ex_block: 'Channel blockers', ex_sd: 'Strength–duration curve',
  ex_sdAdd: 'Measure the threshold for this duration', ex_sdClear: 'Clear points',
  ex_rheo: 'Rheobase', ex_chron: 'Chronaxie', ex_sdHint: 'Change the duration and add points: you get the Hoorweg–Weiss curve. Rheobase is its horizontal asymptote, chronaxie is the time at twice rheobase.',
  ex_vmAx: 'Vm, mV', ex_gAx: 'g, mS/cm²', ex_iAx: 'I, µA/cm²', ex_ms: 'ms',
  ex_apYes: 'Action potential fired', ex_apNo: 'No action potential (subthreshold stimulus)',
  ex_ap2yes: 'The second stimulus fired an AP', ex_ap2no: 'The second stimulus gave no response — refractoriness',
  ex_peak: 'Peak', ex_ampAP: 'AP amplitude', ex_thrIs: 'Threshold for this duration',
  ex_apHint: 'This is a real Hodgkin–Huxley model: four differential equations solved numerically (Runge–Kutta, step 0.01 ms).',
  ex_gna: 'gNa', ex_gk: 'gK', ex_rampNote: 'The more slowly the current rises, the higher the threshold: Na⁺ channel inactivation develops (accommodation). With a very slow rise no AP appears at all.',
  ex_noSpike: 'no excitation', ex_spikeAt: 'AP at current',
  ex_mode: 'Stimulation mode',
});

const HH = D.HH;
function hhRates(V) {
  const x = V + 40, y = V + 55;
  const am = Math.abs(x) < 1e-6 ? 1 : 0.1 * x / (1 - Math.exp(-x / 10));
  const bm = 4 * Math.exp(-(V + 65) / 18);
  const ah = 0.07 * Math.exp(-(V + 65) / 20);
  const bh = 1 / (1 + Math.exp(-(V + 35) / 10));
  const an = Math.abs(y) < 1e-6 ? 0.1 : 0.01 * y / (1 - Math.exp(-y / 10));
  const bn = 0.125 * Math.exp(-(V + 65) / 80);
  return [am, bm, ah, bh, an, bn];
}
function hhSteady(V) {
  const [am, bm, ah, bh, an, bn] = hhRates(V);
  return [V, am / (am + bm), ah / (ah + bh), an / (an + bn)];
}
function hhDeriv(s, I, fNa, fK) {
  const [V, m, hh, n] = s;
  const [am, bm, ah, bh, an, bn] = hhRates(V);
  const iNa = fNa * HH.gNa * m * m * m * hh * (V - HH.ENa);
  const iK = fK * HH.gK * n * n * n * n * (V - HH.EK);
  const iL = HH.gL * (V - HH.EL);
  return [(I - iNa - iK - iL) / HH.Cm, am * (1 - m) - bm * m, ah * (1 - hh) - bh * hh, an * (1 - n) - bn * n];
}

/** Численное решение модели Ходжкина–Хаксли. stim(t) — ток, мкА/см². */
export function hhRun({ stim, T = 40, fNa = 1, fK = 1, sample = 0.05 }) {
  const dt = HH.dt;
  let s = hhSteady(HH.V0);
  // Удерживающий ток: при блоке каналов исходный покой перестаёт быть равновесием, и мембрана «уплывала» бы
  // сама собой. Компенсируем это постоянным током (в норме он равен нулю), чтобы покой оставался −65 мВ.
  const s0 = hhSteady(HH.V0);
  const hold = fNa * HH.gNa * s0[1] ** 3 * s0[2] * (HH.V0 - HH.ENa)
    + fK * HH.gK * s0[3] ** 4 * (HH.V0 - HH.EK) + HH.gL * (HH.V0 - HH.EL);
  const stim0 = stim;
  stim = (tt) => stim0(tt) + hold;
  const out = { t: [], V: [], gNa: [], gK: [], I: [], m: [], h: [], n: [] };
  const N = Math.round(T / dt), every = Math.max(1, Math.round(sample / dt));
  let maxV = -1e9, maxAfter = [];
  for (let i = 0; i <= N; i++) {
    const tt = i * dt;
    if (i % every === 0) {
      out.t.push(tt); out.V.push(s[0]);
      out.gNa.push(fNa * HH.gNa * s[1] ** 3 * s[2]); out.gK.push(fK * HH.gK * s[3] ** 4);
      out.m.push(s[1]); out.h.push(s[2]); out.n.push(s[3]); out.I.push(stim0(tt));
    }
    if (s[0] > maxV) maxV = s[0];
    const k1 = hhDeriv(s, stim(tt), fNa, fK);
    const s2 = [0, 1, 2, 3].map((j) => s[j] + dt / 2 * k1[j]);
    const k2 = hhDeriv(s2, stim(tt + dt / 2), fNa, fK);
    const s3 = [0, 1, 2, 3].map((j) => s[j] + dt / 2 * k2[j]);
    const k3 = hhDeriv(s3, stim(tt + dt / 2), fNa, fK);
    const s4 = [0, 1, 2, 3].map((j) => s[j] + dt * k3[j]);
    const k4 = hhDeriv(s4, stim(tt + dt), fNa, fK);
    s = [0, 1, 2, 3].map((j) => s[j] + dt / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    if (!Number.isFinite(s[0])) { s[0] = HH.V0; break; }
  }
  out.maxV = maxV; out.spike = maxV > 0; out.amp = maxV - HH.V0; out.maxAfter = maxAfter;
  return out;
}
const pulseStim = (amp, dur, t0) => (t) => (t >= t0 && t < t0 + dur ? amp : 0);
/** Порог (мкА/см²) для прямоугольного импульса данной длительности. */
export function hhThreshold(dur, fNa = 1, fK = 1) {
  let lo = 0, hi = 4000;
  const T = Math.max(30, dur + 25);
  if (!hhRun({ stim: pulseStim(hi, dur, 1), T, fNa, fK, sample: 1 }).spike) return NaN;
  for (let k = 0; k < 34; k++) {
    const mid = (lo + hi) / 2;
    if (hhRun({ stim: pulseStim(mid, dur, 1), T, fNa, fK, sample: 1 }).spike) hi = mid; else lo = mid;
  }
  return hi;
}

const apSt = { amp: 20, dur: 0.5, iv: D.AP_LIMITS.ivDefault, mode: 'single', block: 'none', rampT: 20, sd: [], run: null, quiz: {}, msg: '' };

function buildAp(root) {
  root.innerHTML = '';
  const wrap = h('<div class="layout-2"></div>');
  const bench = h('<div class="bench"></div>');
  const panel = h('<div class="panel"></div>');
  wrap.append(bench, panel); root.append(wrap);
  bench.append(h(`<p class="task ex-aphint"></p>`));
  const stage = h('<div class="stage ex-apstage"><canvas></canvas></div>');
  bench.append(stage);
  const msg = h('<div class="ex-msg"></div>');
  bench.append(msg);
  bench.append(h(`<p class="scope-keys">${esc(t('ex_model'))}</p>`));

  const blk = () => D.BLOCKERS.find((b) => b.id === apSt.block);
  function simulate() {
    const b = blk();
    if (apSt.mode === 'ramp') {
      const T = apSt.rampT + 12;
      const top = apSt.amp;
      const stim = (tt) => (tt < 1 ? 0 : Math.min(top, top * (tt - 1) / apSt.rampT));
      apSt.run = hhRun({ stim, T, fNa: b.fNa, fK: b.fK });
      apSt.run.kind = 'ramp';
    } else if (apSt.mode === 'pair') {
      const T = 1 + apSt.iv + 25;
      const s1 = pulseStim(apSt.amp, apSt.dur, 1), s2 = pulseStim(apSt.amp, apSt.dur, 1 + apSt.iv);
      apSt.run = hhRun({ stim: (tt) => s1(tt) + s2(tt), T, fNa: b.fNa, fK: b.fK });
      apSt.run.kind = 'pair';
    } else {
      const T = Math.max(30, apSt.dur + 28);
      apSt.run = hhRun({ stim: pulseStim(apSt.amp, apSt.dur, 1), T, fNa: b.fNa, fK: b.fK });
      apSt.run.kind = 'single';
    }
    showMsg();
  }
  function showMsg() {
    const r = apSt.run; if (!r) { msg.innerHTML = ''; return; }
    const mv = lang === 'en' ? 'mV' : 'мВ';
    let txt = '';
    if (r.kind === 'pair') {
      const i0 = r.t.findIndex((x) => x > 1 + apSt.iv + apSt.dur + 0.3);
      const second = i0 > 0 && Math.max(...r.V.slice(i0)) > 0;
      const first = Math.max(...r.V.slice(0, i0 > 0 ? i0 : r.V.length)) > 0;
      txt = `<b>${esc(first ? t('ex_apYes') : t('ex_apNo'))}</b> · ${esc(second ? t('ex_ap2yes') : t('ex_ap2no'))}`;
    } else if (r.kind === 'ramp') {
      let i = 1; while (i < r.V.length && !(r.V[i] - r.V[i - 1] > 1.5)) i++;
      txt = i < r.V.length
        ? `<b>${esc(t('ex_apYes'))}</b> · ${esc(t('ex_spikeAt'))} <span class="num">${fmt(r.I[i], 1)}</span> ${lang === 'en' ? 'µA/cm²' : 'мкА/см²'}`
        : `<b>${esc(t('ex_apNo'))}</b> · ${esc(t('ex_noSpike'))}`;
    } else {
      txt = r.spike
        ? `<b class="ex-ok">${esc(t('ex_apYes'))}</b> · ${esc(t('ex_peak'))}: <span class="num">${fmt(r.maxV)} ${mv}</span> · ${esc(t('ex_ampAP'))}: <span class="num">${fmt(r.amp)} ${mv}</span>`
        : `<b class="ex-bad">${esc(t('ex_apNo'))}</b> · ${esc(t('ex_peak'))}: <span class="num">${fmt(r.maxV)} ${mv}</span>`;
    }
    const b = blk();
    msg.innerHTML = `<p class="ex-msg-main">${txt}</p><p class="ex-note muted">${esc(dtxt(b))}</p>`;
  }

  /* ---- панель ---- */
  const sl = {};
  const g1 = h(`<div class="ex-group"><span class="h ex-h-stim"></span></div>`);
  panel.append(g1);
  sl.amp = slider(g1, { label: () => `${t('ex_amp')}, ${lang === 'en' ? 'µA/cm²' : 'мкА/см²'}`, min: D.AP_LIMITS.amp[0], max: 120, step: 0.5, value: apSt.amp,
    onInput: (v) => { apSt.amp = v; simulate(); } });
  sl.dur = slider(g1, { label: () => `${t('ex_dur')}, ${t('ex_ms')}`, min: 0.05, max: 10, step: 0.05, value: apSt.dur,
    fmtv: (v) => fmt(v, 2), onInput: (v) => { apSt.dur = v; simulate(); } });
  sl.iv = slider(g1, { label: () => `${t('ex_iv')}, ${t('ex_ms')}`, min: D.AP_LIMITS.iv[0], max: D.AP_LIMITS.iv[1], step: 0.5, value: apSt.iv,
    fmtv: (v) => fmt(v, 1), onInput: (v) => { apSt.iv = v; simulate(); } });
  sl.ramp = slider(g1, { label: () => `${t('ex_rampT')}, ${t('ex_ms')}`, min: 1, max: 200, step: 1, value: apSt.rampT,
    onInput: (v) => { apSt.rampT = v; simulate(); } });

  const modeBox = h(`<fieldset class="chips stack ex-mode"><legend></legend></fieldset>`);
  panel.append(modeBox);
  for (const m of [['single', 'ex_single'], ['pair', 'ex_pair'], ['ramp', 'ex_ramp']]) {
    const lab = h(`<label><input type="radio" name="ex-mode" value="${m[0]}" ${apSt.mode === m[0] ? 'checked' : ''}><span data-k="${m[1]}"></span></label>`);
    lab.querySelector('input').addEventListener('change', () => {
      apSt.mode = m[0];
      // для аккомодации берём силу в несколько реобаз: при быстром нарастании ПД будет, при медленном — нет
      if (apSt.mode === 'ramp' && apSt.amp > 14) { apSt.amp = 12; sl.amp.setValue(12); }
      syncMode(); simulate();
    });
    modeBox.append(lab);
  }
  function syncMode() {
    sl.iv.el.hidden = apSt.mode !== 'pair';
    sl.ramp.el.hidden = apSt.mode !== 'ramp';
    sl.dur.el.hidden = apSt.mode === 'ramp';
    rampNote.hidden = apSt.mode !== 'ramp';
  }
  const rampNote = h(`<p class="muted ex-rampnote"></p>`);
  panel.append(rampNote);

  const blkBox = h(`<fieldset class="chips stack ex-blk"><legend></legend></fieldset>`);
  panel.append(blkBox);
  for (const b of D.BLOCKERS) {
    const lab = h(`<label><input type="radio" name="ex-blk" value="${b.id}" ${apSt.block === b.id ? 'checked' : ''}><span data-blk="${b.id}"></span></label>`);
    lab.querySelector('input').addEventListener('change', () => { apSt.block = b.id; simulate(); relabel(); });
    blkBox.append(lab);
  }

  const btns = h(`<div class="row ex-btns"><button class="primary ex-b-run"></button><button class="ghost-btn ex-b-thr"></button></div>`);
  panel.append(btns);
  btns.querySelector('.ex-b-run').onclick = () => simulate();
  btns.querySelector('.ex-b-thr').onclick = () => {
    const b = blk();
    const th = hhThreshold(apSt.mode === 'ramp' ? 10 : apSt.dur, b.fNa, b.fK);
    if (Number.isFinite(th)) { apSt.amp = Math.min(120, Math.round(th * 20) / 20 + 0.5); sl.amp.setValue(apSt.amp); }
    simulate();
    thrOut.innerHTML = Number.isFinite(th)
      ? `${esc(t('ex_thrIs'))}: <b class="num">${fmt(th, 2)}</b> ${lang === 'en' ? 'µA/cm²' : 'мкА/см²'}`
      : `${esc(t('ex_apNo'))}`;
  };
  const thrOut = h('<p class="ex-note"></p>'); panel.append(thrOut);

  // кривая сила-длительность
  const sdBox = h(`<div class="ex-group ex-sd"><span class="h ex-h-sd"></span><p class="muted ex-sd-hint"></p>
    <div class="ex-sdcanvas"><canvas></canvas></div>
    <div class="row"><button class="ghost-btn ex-sd-add"></button><button class="ghost-btn ex-sd-clr"></button></div>
    <p class="ex-note ex-sd-out"></p></div>`);
  panel.append(sdBox);
  const sdCv = sdBox.querySelector('canvas');
  sdBox.querySelector('.ex-sd-add').onclick = () => {
    const b = blk();
    const d = apSt.mode === 'ramp' ? 1 : apSt.dur;
    const th = hhThreshold(d, b.fNa, b.fK);
    if (Number.isFinite(th) && !apSt.sd.some((p) => Math.abs(p.d - d) < 1e-6)) apSt.sd.push({ d, i: th });
    apSt.sd.sort((x, y) => x.d - y.d);
    drawSd(); sdOut();
  };
  sdBox.querySelector('.ex-sd-clr').onclick = () => { apSt.sd = []; drawSd(); sdOut(); };
  const sdOutEl = sdBox.querySelector('.ex-sd-out');
  function sdOut() {
    if (apSt.sd.length < 2) { sdOutEl.innerHTML = ''; return; }
    const rheo = apSt.sd[apSt.sd.length - 1].i; // точка с самой большой длительностью
    // хронаксия: длительность, где порог = 2·реобаза (линейная интерполяция по точкам)
    let chron = NaN;
    for (let k = 0; k < apSt.sd.length - 1; k++) {
      const a = apSt.sd[k], c = apSt.sd[k + 1];
      if ((a.i - 2 * rheo) * (c.i - 2 * rheo) <= 0) {
        chron = a.d + (c.d - a.d) * (2 * rheo - a.i) / (c.i - a.i); break;
      }
    }
    const ua = lang === 'en' ? 'µA/cm²' : 'мкА/см²';
    sdOutEl.innerHTML = `${esc(t('ex_rheo'))} ≈ <b class="num">${fmt(rheo, 2)}</b> ${ua}` +
      (Number.isFinite(chron) ? ` · ${esc(t('ex_chron'))} ≈ <b class="num">${fmt(chron, 2)}</b> ${esc(t('ex_ms'))}` : '');
  }
  function drawSd() {
    const f = fit(sdCv); if (!f) return;
    const { ctx, w, h: H } = f;
    const L = 40, R = 8, Tp = 10, B = 26;
    const x0 = Math.log10(0.05), x1 = Math.log10(20);
    const ymax = Math.max(20, ...apSt.sd.map((p) => p.i)) * 1.1;
    const X = (d) => L + (Math.log10(d) - x0) / (x1 - x0) * (w - L - R);
    const Y = (i) => H - B - i / ymax * (H - B - Tp);
    ctx.fillStyle = CSS('--bench'); ctx.fillRect(0, 0, w, H);
    ctx.strokeStyle = CSS('--tr-grid'); ctx.lineWidth = 1;
    for (const d of [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20]) {
      ctx.beginPath(); ctx.moveTo(X(d), Tp); ctx.lineTo(X(d), H - B); ctx.stroke();
    }
    ctx.fillStyle = CSS('--bench-soft'); ctx.font = '10px var(--num), monospace'; ctx.textAlign = 'center';
    for (const d of [0.05, 0.2, 1, 5, 20]) ctx.fillText(String(d).replace('.', lang === 'en' ? '.' : ','), X(d), H - 13);
    ctx.textAlign = 'left'; ctx.font = '10px var(--ui), sans-serif';
    ctx.fillText(t('ex_ms'), w - 24, H - 3);
    ctx.save(); ctx.translate(10, H / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText(t('ex_iAx'), 0, 0); ctx.restore();
    ctx.strokeStyle = CSS('--tr-grid-2'); ctx.beginPath(); ctx.moveTo(L, Tp); ctx.lineTo(L, H - B); ctx.lineTo(w - R, H - B); ctx.stroke();
    ctx.fillStyle = CSS('--bench-soft'); ctx.textAlign = 'right'; ctx.font = '10px var(--num), monospace';
    for (let k = 0; k <= 2; k++) { const v = ymax * k / 2; ctx.fillText(fmt(v, 0), L - 4, Y(v) + 3); }
    if (apSt.sd.length) {
      const rheo = apSt.sd[apSt.sd.length - 1].i;
      ctx.strokeStyle = CSS('--tr-amber'); ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(L, Y(rheo)); ctx.lineTo(w - R, Y(rheo)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(L, Y(2 * rheo)); ctx.lineTo(w - R, Y(2 * rheo)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = CSS('--tr-ecg'); ctx.lineWidth = 2; ctx.beginPath();
      apSt.sd.forEach((p, k) => (k ? ctx.lineTo(X(p.d), Y(p.i)) : ctx.moveTo(X(p.d), Y(p.i))));
      ctx.stroke();
      ctx.fillStyle = CSS('--tr-ecg');
      for (const p of apSt.sd) { ctx.beginPath(); ctx.arc(X(p.d), Y(p.i), 3.2, 0, 7); ctx.fill(); }
    }
  }

  const qHost = h('<div></div>'); panel.append(qHost);
  const q = quiz(qHost, D.AP_Q, apSt.quiz);
  panel.append(h(`<details class="method"><summary>${esc(t('ex_formula'))}</summary><p class="muted">${esc(tr(D.AP_FACTS))}</p></details>`));

  /* ---- рисование графиков ---- */
  const cv = stage.querySelector('canvas');
  let alive = true;
  function draw() {
    const f = fit(cv); if (!f) return;
    const { ctx, w, h: H } = f;
    ctx.fillStyle = CSS('--bench'); ctx.fillRect(0, 0, w, H);
    const r = apSt.run; if (!r) return;
    const L = 46, R = 10;
    const hV = (H - 24) * 0.58, hG = (H - 24) * 0.42;
    const T = r.t[r.t.length - 1] || 1;
    const X = (tt) => L + tt / T * (w - L - R);
    const vMin = -90, vMax = 55;
    const YV = (v) => 8 + (vMax - v) / (vMax - vMin) * hV;
    const gMax = Math.max(12, ...r.gNa, ...r.gK) * 1.08;
    const YG = (g) => 8 + hV + 16 + (1 - g / gMax) * hG;
    // сетка
    ctx.strokeStyle = CSS('--tr-grid'); ctx.lineWidth = 1;
    for (let v = vMin; v <= vMax; v += 30) { ctx.beginPath(); ctx.moveTo(L, YV(v)); ctx.lineTo(w - R, YV(v)); ctx.stroke(); }
    for (let k = 0; k <= 4; k++) { const g = gMax * k / 4; ctx.beginPath(); ctx.moveTo(L, YG(g)); ctx.lineTo(w - R, YG(g)); ctx.stroke(); }
    const tick = T <= 12 ? 2 : T <= 45 ? 5 : T <= 120 ? 20 : 50;
    ctx.fillStyle = CSS('--bench-soft'); ctx.font = '10px var(--num), monospace'; ctx.textAlign = 'center';
    for (let tt = 0; tt <= T; tt += tick) {
      ctx.strokeStyle = CSS('--tr-grid'); ctx.beginPath(); ctx.moveTo(X(tt), 8); ctx.lineTo(X(tt), 8 + hV); ctx.stroke();
      if (X(tt) < w - R - 22) ctx.fillText(String(tt), X(tt), H - 4);
    }
    // уровни
    ctx.textAlign = 'right';
    for (let v = vMin; v <= vMax; v += 30) ctx.fillText(String(v), L - 5, YV(v) + 3);
    for (let k = 0; k <= 2; k++) { const g = gMax * k / 2; ctx.fillText(fmt(g, 0), L - 5, YG(g) + 3); }
    ctx.strokeStyle = CSS('--tr-grid-2'); ctx.setLineDash([3, 5]);
    ctx.beginPath(); ctx.moveTo(L, YV(0)); ctx.lineTo(w - R, YV(0)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(L, YV(HH.V0)); ctx.lineTo(w - R, YV(HH.V0)); ctx.stroke();
    ctx.setLineDash([]);
    // оси-подписи
    ctx.save(); ctx.translate(11, 8 + hV / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = CSS('--bench-soft'); ctx.font = '11px var(--ui), sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(t('ex_vmAx'), 0, 0); ctx.restore();
    ctx.save(); ctx.translate(11, 8 + hV + 16 + hG / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center';
    ctx.fillText(t('ex_gAx'), 0, 0); ctx.restore();
    ctx.textAlign = 'right'; ctx.fillText(t('ex_ms'), w - R, H - 4);
    // ток стимула (тонкой линией под Vm)
    const iMax = Math.max(1, ...r.I);
    ctx.strokeStyle = CSS('--tr-violet'); ctx.lineWidth = 1.4; ctx.beginPath();
    r.t.forEach((tt, k) => { const y = 8 + hV - r.I[k] / iMax * (hV * 0.16); k ? ctx.lineTo(X(tt), y) : ctx.moveTo(X(tt), y); });
    ctx.stroke();
    // Vm
    ctx.strokeStyle = CSS('--tr-ecg'); ctx.lineWidth = 2.2; ctx.beginPath();
    r.t.forEach((tt, k) => { const y = YV(Math.max(vMin, Math.min(vMax, r.V[k]))); k ? ctx.lineTo(X(tt), y) : ctx.moveTo(X(tt), y); });
    ctx.stroke();
    // gNa, gK
    ctx.strokeStyle = CSS('--tr-red'); ctx.lineWidth = 2; ctx.beginPath();
    r.t.forEach((tt, k) => { const y = YG(r.gNa[k]); k ? ctx.lineTo(X(tt), y) : ctx.moveTo(X(tt), y); });
    ctx.stroke();
    ctx.strokeStyle = CSS('--tr-blue'); ctx.beginPath();
    r.t.forEach((tt, k) => { const y = YG(r.gK[k]); k ? ctx.lineTo(X(tt), y) : ctx.moveTo(X(tt), y); });
    ctx.stroke();
    // легенда
    ctx.font = '600 11px var(--ui), sans-serif'; ctx.textAlign = 'left';
    ctx.fillStyle = CSS('--tr-red'); ctx.fillText(t('ex_gna'), L + 6, 8 + hV + 28);
    ctx.fillStyle = CSS('--tr-blue'); ctx.fillText(t('ex_gk'), L + 40, 8 + hV + 28);
    ctx.fillStyle = CSS('--tr-violet'); ctx.fillText(t('ex_iAx'), L + 70, 8 + hV + 28);
  }
  const stop = loop(() => { draw(); drawSd(); }, () => alive);

  function relabel() {
    bench.querySelector('.ex-aphint').textContent = t('ex_apHint');
    g1.querySelector('.ex-h-stim').textContent = t('ex_stim');
    Object.values(sl).forEach((s) => s.relabel());
    modeBox.querySelector('legend').textContent = t('ex_mode');
    modeBox.querySelectorAll('span[data-k]').forEach((s) => { s.textContent = t(s.dataset.k); });
    blkBox.querySelector('legend').textContent = t('ex_block');
    blkBox.querySelectorAll('span[data-blk]').forEach((s) => { s.textContent = tr(D.BLOCKERS.find((b) => b.id === s.dataset.blk)); });
    btns.querySelector('.ex-b-run').textContent = t('ex_run');
    btns.querySelector('.ex-b-thr').textContent = t('ex_findThr');
    sdBox.querySelector('.ex-h-sd').textContent = t('ex_sd');
    sdBox.querySelector('.ex-sd-hint').textContent = t('ex_sdHint');
    sdBox.querySelector('.ex-sd-add').textContent = t('ex_sdAdd');
    sdBox.querySelector('.ex-sd-clr').textContent = t('ex_sdClear');
    rampNote.textContent = t('ex_rampNote');
    bench.querySelector('.scope-keys').textContent = t('ex_model');
    const det = panel.querySelector('details.method');
    det.querySelector('summary').textContent = t('ex_formula');
    det.querySelector('p').textContent = tr(D.AP_FACTS);
    thrOut.innerHTML = '';
    syncMode(); sdOut(); showMsg(); q.render();
  }
  relabel(); simulate();
  return { relabel, destroy() { alive = false; stop(); } };
}
/* ======================= 3. Синапс и проведение ======================= */
addStrings({
  ex_step: 'Шаг', ex_nextStep: 'Следующий шаг', ex_prevStep: 'Назад', ex_play: 'Проиграть', ex_pause: 'Пауза', ex_fromStart: 'Сначала',
  ex_drug: 'Вещества и условия', ex_eppAmp: 'Амплитуда ПКП', ex_eppThr: 'Порог для ПД волокна',
  ex_muscleAP: 'ПД мышечного волокна', ex_yes: 'есть', ex_no: 'нет',
  ex_cond: 'Проведение по волокну', ex_unmyel: 'Безмиелиновое (C)', ex_myel: 'Миелиновое (Aα)',
  ex_slow: 'Замедление анимации', ex_impulses: 'Проведено импульсов', ex_speedReal: 'Реальная скорость',
  ex_fibers: 'Классификация волокон (Эрлангер — Гассер)', ex_fibD: 'Диаметр, мкм', ex_fibV: 'Скорость, м/с', ex_fibType: 'Тип', ex_fibFun: 'Функция',
  ex_fibTask: 'Задание: сопоставьте волокна',
  ex_term: 'Пресинаптическая терминаль', ex_cleft: 'Синаптическая щель', ex_plate: 'Концевая пластинка мышечного волокна',
  ex_sux1: 'Сначала подёргивания, затем блок: пластинка стойко деполяризована, Na⁺-каналы рядом инактивированы.',
}, {
  ex_step: 'Step', ex_nextStep: 'Next step', ex_prevStep: 'Back', ex_play: 'Play', ex_pause: 'Pause', ex_fromStart: 'From the start',
  ex_drug: 'Agents and conditions', ex_eppAmp: 'EPP amplitude', ex_eppThr: 'Threshold for the muscle AP',
  ex_muscleAP: 'Muscle fibre action potential', ex_yes: 'yes', ex_no: 'no',
  ex_cond: 'Conduction along the fibre', ex_unmyel: 'Unmyelinated (C)', ex_myel: 'Myelinated (Aα)',
  ex_slow: 'Animation slowdown', ex_impulses: 'Impulses conducted', ex_speedReal: 'Real speed',
  ex_fibers: 'Fibre classification (Erlanger & Gasser)', ex_fibD: 'Diameter, µm', ex_fibV: 'Speed, m/s', ex_fibType: 'Type', ex_fibFun: 'Function',
  ex_fibTask: 'Task: match the fibres',
  ex_term: 'Presynaptic terminal', ex_cleft: 'Synaptic cleft', ex_plate: 'End plate of the muscle fibre',
  ex_sux1: 'First twitching, then block: the end plate is persistently depolarised and the neighbouring Na⁺ channels are inactivated.',
});

const synSt = { step: 0, playing: true, drug: 'none', slow: 200, imp: { u: 0, m: 0 }, quiz: {}, fquiz: {} };

/** Модель ПКП: амплитуда в мВ и вывод о ПД волокна. */
export function eppModel(drugId) {
  const d = D.DRUGS.find((x) => x.id === drugId) || D.DRUGS[0];
  let amp = D.EPP_MAX * d.release * d.recept;
  if (d.ache < 1 && !d.depol) amp *= 1.35; // медиатор задерживается в щели
  amp = Math.min(amp, 75);
  const ap = d.depol ? 'block' : amp >= D.EPP_THRESHOLD;
  return { amp, ap, drug: d };
}

function fiberQuestions() {
  return D.FIBERS.map((f) => {
    const others = shuffle(D.FIBERS.filter((x) => x.id !== f.id)).slice(0, 3);
    const opts = shuffle([{ ru: f.name, en: f.name, ok: true }, ...others.map((o) => ({ ru: o.name, en: o.name }))]);
    return {
      ru: `Какие волокна это: ${f.ru.replace(/\.$/, '')}?`, en: `Which fibres are these: ${f.en.replace(/\.$/, '')}?`,
      opts,
      why: `${f.name}: диаметр ${f.d} мкм, скорость ${f.v} м/с, ${f.myel}.`,
      whyEn: `${f.name}: diameter ${f.d} µm, speed ${f.v} m/s, ${f.myelEn}.`,
    };
  });
}
const FIB_Q = fiberQuestions();

function buildSyn(root) {
  root.innerHTML = '';
  const wrap = h('<div class="layout-2"></div>');
  const bench = h('<div class="bench"></div>');
  const panel = h('<div class="panel"></div>');
  wrap.append(bench, panel); root.append(wrap);

  const stepP = h('<p class="task ex-stepP"></p>');
  bench.append(stepP);
  const stage = h('<div class="stage ex-synstage"><canvas></canvas></div>');
  bench.append(stage);
  const ctrls = h(`<div class="row ex-synctl"><button class="ghost-btn ex-prev"></button><button class="primary ex-next2"></button>
    <button class="ghost-btn ex-play"></button><button class="ghost-btn ex-rst"></button><span class="ex-stepn num"></span></div>`);
  bench.append(ctrls);
  const condStage = h(`<div class="ex-cond"><span class="h ex-h-cond"></span><div class="stage ex-condstage"><canvas></canvas></div></div>`);
  bench.append(condStage);
  bench.append(h(`<p class="scope-keys">${esc(t('ex_model'))}. ${esc(t('schematic'))}</p>`));

  /* ---- панель: вещества ---- */
  const drugBox = h(`<fieldset class="chips stack ex-drugs"><legend></legend></fieldset>`);
  panel.append(drugBox);
  for (const d of D.DRUGS) {
    const lab = h(`<label><input type="radio" name="ex-drug" value="${d.id}" ${synSt.drug === d.id ? 'checked' : ''}><span data-d="${d.id}"></span></label>`);
    lab.querySelector('input').addEventListener('change', () => { synSt.drug = d.id; showDrug(); });
    drugBox.append(lab);
  }
  const drugOut = h('<div class="ex-drugout"></div>'); panel.append(drugOut);
  function showDrug() {
    const m = eppModel(synSt.drug);
    const mv = lang === 'en' ? 'mV' : 'мВ';
    const verdict = m.ap === 'block' ? t('ex_sux1') : m.ap ? t('ex_yes') : t('ex_no');
    const bar = Math.max(2, Math.min(100, m.amp / 75 * 100));
    const thrPos = D.EPP_THRESHOLD / 75 * 100;
    drugOut.innerHTML = `
      <div class="ex-rrow"><span>${esc(t('ex_eppAmp'))}</span><b class="num">${fmt(m.amp, 0)} ${mv}</b></div>
      <div class="ex-eppbar"><i style="width:${bar}%"></i><u style="left:${thrPos}%"></u></div>
      <p class="ex-note muted">${esc(t('ex_eppThr'))}: <span class="num">${D.EPP_THRESHOLD} ${mv}</span></p>
      <div class="result ${m.ap === true ? 'ok' : 'bad'}"><h3>${esc(t('ex_muscleAP'))}: ${esc(m.ap === 'block' ? t('ex_no') : m.ap ? t('ex_yes') : t('ex_no'))}</h3>
        <p>${esc(m.ap === 'block' ? verdict : dtxt(m.drug))}</p>${m.ap === 'block' ? `<p>${esc(dtxt(m.drug))}</p>` : ''}</div>`;
    drugBox.querySelectorAll('input').forEach((i) => { i.checked = i.value === synSt.drug; });
  }

  /* ---- таблица волокон ---- */
  const fibBox = h(`<div class="ex-group"><span class="h ex-h-fib"></span><div class="ex-fibtab"></div>
    <p class="muted ex-cond-txt"></p></div>`);
  panel.append(fibBox);
  function showFib() {
    const tb = fibBox.querySelector('.ex-fibtab');
    tb.innerHTML = `<table class="ex-tab"><thead><tr><th>${esc(t('ex_fibType'))}</th><th>${esc(t('ex_fibD'))}</th><th>${esc(t('ex_fibV'))}</th><th>${esc(t('ex_fibFun'))}</th></tr></thead><tbody>${
      D.FIBERS.map((f) => `<tr><td><b>${esc(f.name)}</b></td><td class="num">${esc(f.d)}</td><td class="num">${esc(f.v)}</td><td>${esc(tr(f))}</td></tr>`).join('')}</tbody></table>`;
    fibBox.querySelector('.ex-cond-txt').textContent = tr(D.CONDUCT_TXT);
  }

  const fqHost = h(`<div class="ex-group"><div class="ex-fq"></div></div>`);
  panel.append(fqHost);
  const fq = quiz(fqHost.querySelector('.ex-fq'), FIB_Q, synSt.fquiz, 'ex_fibTask');
  const qHost = h('<div></div>'); panel.append(qHost);
  const q = quiz(qHost, D.SYN_Q, synSt.quiz);

  /* ---- управление шагами ---- */
  function setStep(n) {
    synSt.step = (n + D.SYN_STEPS.length) % D.SYN_STEPS.length;
    stepTxt();
  }
  function stepTxt() {
    stepP.textContent = tr(D.SYN_STEPS[synSt.step]);
    ctrls.querySelector('.ex-stepn').textContent = `${t('ex_step')} ${synSt.step + 1} / ${D.SYN_STEPS.length}`;
    ctrls.querySelector('.ex-play').textContent = synSt.playing ? t('ex_pause') : t('ex_play');
  }
  ctrls.querySelector('.ex-next2').onclick = () => { synSt.playing = false; setStep(synSt.step + 1); };
  ctrls.querySelector('.ex-prev').onclick = () => { synSt.playing = false; setStep(synSt.step - 1); };
  ctrls.querySelector('.ex-play').onclick = () => { synSt.playing = !synSt.playing; stepTxt(); };
  ctrls.querySelector('.ex-rst').onclick = () => { synSt.playing = false; setStep(0); };

  /* ---- анимация синапса ---- */
  const cv = stage.querySelector('canvas');
  const ccv = condStage.querySelector('canvas');
  let alive = true, lastTs = 0, acc = 0, phase = 0;
  const STEP_MS = 2600;
  const uState = { x: 0 }, mState = { node: 0, x: 0 };
  function drawSyn(dt) {
    const f = fit(cv); if (!f) return;
    const { ctx, w, h: H } = f;
    ctx.fillStyle = CSS('--bench-2'); ctx.fillRect(0, 0, w, H);
    const st = synSt.step, m = eppModel(synSt.drug);
    const termBot = H * 0.42, plateTop = H * 0.62;
    // терминаль
    ctx.fillStyle = '#20364C';
    ctx.beginPath(); ctx.moveTo(w * 0.08, 0); ctx.lineTo(w * 0.92, 0);
    ctx.lineTo(w * 0.92, termBot - 14); ctx.quadraticCurveTo(w * 0.5, termBot + 8, w * 0.08, termBot - 14);
    ctx.closePath(); ctx.fill();
    // аксон сверху
    ctx.fillStyle = '#1A2C40'; ctx.fillRect(w * 0.42, 0, w * 0.16, 14);
    // ПД, бегущий по аксону (шаг 0)
    if (st === 0) {
      const y = (phase % 1) * (termBot - 10);
      ctx.fillStyle = CSS('--tr-ecg'); ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.ellipse(w * 0.5, y, 16, 8, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    if (st >= 1) { // терминаль деполяризована
      ctx.strokeStyle = CSS('--tr-ecg'); ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(w * 0.1, termBot - 13); ctx.quadraticCurveTo(w * 0.5, termBot + 7, w * 0.9, termBot - 13); ctx.stroke();
    }
    // Ca-каналы
    const caX = [w * 0.28, w * 0.72];
    for (const cx of caX) {
      ctx.fillStyle = st >= 1 ? CSS('--tr-amber') : '#44607D';
      ctx.fillRect(cx - 7, termBot - 16, 14, 16);
    }
    ctx.font = '11px var(--ui), sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = CSS('--tr-amber'); ctx.fillText('Ca²⁺', caX[0], termBot - 24);
    if (st >= 1) { // Ca входит
      for (let k = 0; k < 6; k++) {
        const pr = (phase * 1.3 + k / 6) % 1;
        for (const cx of caX) {
          ctx.globalAlpha = 0.9 - pr * 0.6; ctx.fillStyle = CSS('--tr-amber');
          ctx.beginPath(); ctx.arc(cx + Math.sin(k * 2) * 6, termBot - 16 - 10 + pr * -40 + 40, 3.4, 0, 7); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    // везикулы
    const ves = [[0.2, 0.17], [0.36, 0.11], [0.5, 0.2], [0.64, 0.12], [0.8, 0.18]];
    ves.forEach((v, k) => {
      const fused = st >= 2 && k % 2 === 0;
      const yy = fused ? termBot - 18 : H * v[1];
      ctx.strokeStyle = '#8FB4D6'; ctx.lineWidth = 2;
      ctx.fillStyle = m.drug.release < 0.5 ? '#3A4D62' : '#2B6CA3';
      ctx.beginPath(); ctx.arc(w * v[0], yy, 11, 0, 7); ctx.fill(); ctx.stroke();
      if (m.drug.release >= 0.5) { ctx.fillStyle = '#CFE3F7'; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(w * v[0] + Math.cos(j * 1.7) * 4.5, yy + Math.sin(j * 1.7) * 4.5, 1.7, 0, 7); ctx.fill(); } }
    });
    // щель
    ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.fillRect(0, termBot, w, plateTop - termBot);
    // ACh в щели
    if (st >= 3) {
      const n = Math.round(22 * m.drug.release);
      for (let k = 0; k < n; k++) {
        const pr = Math.min(1, (phase * 0.8 + (k % 7) / 7) % 1 + (st >= 4 ? 0.35 : 0));
        const x = w * (0.12 + 0.76 * ((k * 0.137) % 1));
        const y = termBot + 6 + pr * (plateTop - termBot - 12);
        ctx.fillStyle = '#CFE3F7'; ctx.globalAlpha = st >= 6 && m.drug.ache > 0.5 ? 0.25 : 0.95;
        ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    // фермент
    if (st >= 6) {
      ctx.fillStyle = m.drug.ache > 0.5 ? CSS('--tr-violet') : '#5A4A72';
      for (const x of [w * 0.16, w * 0.46, w * 0.84]) { ctx.beginPath(); ctx.arc(x, (termBot + plateTop) / 2, 7, 0, 7); ctx.fill(); }
      ctx.fillStyle = CSS('--bench-soft'); ctx.font = '10px var(--ui), sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(lang === 'en' ? 'acetylcholinesterase' : 'ацетилхолинэстераза', w * 0.5 + 10, (termBot + plateTop) / 2 + 3);
    }
    // концевая пластинка со складками
    ctx.fillStyle = '#3A2A33'; ctx.fillRect(0, plateTop, w, H - plateTop);
    ctx.strokeStyle = '#6E4A58'; ctx.lineWidth = 2;
    for (let x = 10; x < w; x += 26) { ctx.beginPath(); ctx.moveTo(x, plateTop); ctx.lineTo(x, plateTop + (H - plateTop) * 0.45); ctx.stroke(); }
    // рецепторы
    for (let k = 0; k < 10; k++) {
      const x = w * (0.06 + k * 0.095);
      const occupied = st >= 4;
      const blocked = m.drug.recept < 0.6 && k % 4 !== 0;
      ctx.fillStyle = blocked ? '#8A5A5A' : (occupied && st >= 4 ? CSS('--tr-ecg') : '#8E6A78');
      ctx.fillRect(x - 6, plateTop - 5, 12, 12);
    }
    // ПКП и ПД мышцы
    if (st >= 4) {
      const amp = m.amp / 75;
      ctx.strokeStyle = CSS('--tr-amber'); ctx.lineWidth = 2.2;
      const base = H - 12, hgt = (H - plateTop) * 0.55;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const u = (x / w - 0.5) * 6;
        const y = base - amp * hgt * Math.exp(-u * u / 2);
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = CSS('--tr-amber'); ctx.font = '11px var(--ui), sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('ПКП / EPP', 6, base - amp * hgt - 6);
    }
    if (st >= 5 && m.ap === true) {
      ctx.strokeStyle = CSS('--tr-ecg'); ctx.lineWidth = 2.5;
      const xp = (phase % 1);
      ctx.beginPath(); ctx.arc(w * xp, H - 16, 9, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(w * (1 - xp), H - 16, 9, 0, 7); ctx.stroke();
    }
    // подписи
    ctx.fillStyle = CSS('--bench-soft'); ctx.font = '11px var(--ui), sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(t('ex_term'), 8, 26);
    ctx.fillText(t('ex_cleft'), 8, termBot + 14);
    ctx.fillText(t('ex_plate'), 8, plateTop + 16);
  }

  function drawCond(dt) {
    const f = fit(ccv); if (!f) return;
    const { ctx, w, h: H } = f;
    ctx.fillStyle = CSS('--bench'); ctx.fillRect(0, 0, w, H);
    const L = 110, R = 12, len = w - L - R;
    const mm = 30; // длина участка волокна, мм
    const kSlow = synSt.slow;
    // безмиелиновое
    const vU = D.FIBER_DEMO.unmyel, vM = D.FIBER_DEMO.myel;
    // реальное время прохождения участка, мс: мм / (м/с) = мс. Умножаем на замедление — получаем время показа.
    const tU = mm / vU * kSlow, tM = mm / vM * kSlow;
    uState.x += dt / tU;
    if (uState.x >= 1) { uState.x = 0; synSt.imp.u++; }
    mState.x += dt / tM;
    if (mState.x >= 1) { mState.x = 0; synSt.imp.m++; }
    const rows = [
      { y: H * 0.3, lab: t('ex_unmyel'), v: vU, x: uState.x, myel: false, n: synSt.imp.u },
      { y: H * 0.72, lab: t('ex_myel'), v: vM, x: mState.x, myel: true, n: synSt.imp.m },
    ];
    for (const r of rows) {
      ctx.fillStyle = CSS('--bench-soft'); ctx.font = '600 11px var(--ui), sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(r.lab, 6, r.y - 16);
      ctx.font = '10px var(--ui), sans-serif';
      ctx.fillText(`${r.v} ${lang === 'en' ? 'm/s' : 'м/с'} · ${t('ex_impulses')}: ${r.n}`, 6, r.y + 16);
      // волокно
      ctx.fillStyle = '#2C3F56'; ctx.fillRect(L, r.y - 9, len, 18);
      let spikeX = L + r.x * len;
      if (r.myel) {
        const nodes = 14, seg = len / nodes;
        ctx.fillStyle = '#4A6A8C';
        for (let k = 0; k < nodes; k++) ctx.fillRect(L + k * seg + 2, r.y - 11, seg - 5, 22);
        const ni = Math.floor(r.x * nodes);
        spikeX = L + (ni + 0.98) * seg;
      }
      ctx.fillStyle = CSS('--tr-ecg'); ctx.globalAlpha = 0.95;
      ctx.beginPath(); ctx.ellipse(spikeX, r.y, r.myel ? 7 : 11, 12, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }

  }

  const slowSl = slider(condStage, { label: () => t('ex_slow'), min: 50, max: 1000, step: 50, value: synSt.slow,
    fmtv: (v) => '×' + v, onInput: (v) => { synSt.slow = v; } });

  const stop = loop((ts) => {
    const dt = lastTs ? Math.min(100, ts - lastTs) : 16; lastTs = ts;
    phase += dt / 1400;
    if (synSt.playing) { acc += dt; if (acc > STEP_MS) { acc = 0; setStep(synSt.step + 1); } }
    drawSyn(dt); drawCond(dt);
  }, () => alive);

  function relabel() {
    drugBox.querySelector('legend').textContent = t('ex_drug');
    drugBox.querySelectorAll('span[data-d]').forEach((s) => { s.textContent = tr(D.DRUGS.find((d) => d.id === s.dataset.d)); });
    ctrls.querySelector('.ex-next2').textContent = t('ex_nextStep');
    ctrls.querySelector('.ex-prev').textContent = t('ex_prevStep');
    ctrls.querySelector('.ex-rst').textContent = t('ex_fromStart');
    condStage.querySelector('.ex-h-cond').textContent = t('ex_cond');
    fibBox.querySelector('.ex-h-fib').textContent = t('ex_fibers');
    bench.querySelector('.scope-keys').textContent = `${t('ex_model')}. ${t('schematic')}`;
    slowSl.relabel();
    stepTxt(); showDrug(); showFib(); q.render(); fq.render();
  }
  relabel();
  return { relabel, destroy() { alive = false; stop(); } };
}
/* ======================= 4. Сокращение мышцы ======================= */
addStrings({
  ex_kymo: 'Миограмма на кимографе', ex_freq: 'Частота стимулов', ex_hz: 'Гц',
  ex_force: 'Сила, отн. ед.', ex_time: 'Время, мс', ex_mode2: 'Характер сокращения',
  ex_strength: 'Сила стимула', ex_units: 'Вовлечено двигательных единиц',
  ex_fatigue: 'Длительная стимуляция (утомление)', ex_fatigueStop: 'Остановить',
  ex_sarc: 'Саркомер: скольжение нитей', ex_len: 'Длина саркомера', ex_um: 'мкм',
  ex_lf: 'Зависимость «длина — сила»', ex_relForce: 'Сила при этой длине саркомера',
  ex_maxF: 'Максимум миограммы', ex_pessim: 'Оптимум и пессимум',
  ex_cond2: 'Условная часть модели', ex_recruit: 'Вовлечение двигательных единиц',
}, {
  ex_kymo: 'Myogram on the kymograph', ex_freq: 'Stimulus frequency', ex_hz: 'Hz',
  ex_force: 'Force, rel. units', ex_time: 'Time, ms', ex_mode2: 'Type of contraction',
  ex_strength: 'Stimulus strength', ex_units: 'Motor units recruited',
  ex_fatigue: 'Prolonged stimulation (fatigue)', ex_fatigueStop: 'Stop',
  ex_sarc: 'Sarcomere: sliding filaments', ex_len: 'Sarcomere length', ex_um: 'µm',
  ex_lf: 'Length–force relationship', ex_relForce: 'Force at this sarcomere length',
  ex_maxF: 'Myogram maximum', ex_pessim: 'Optimum and pessimum',
  ex_cond2: 'Conventional part of the model', ex_recruit: 'Recruitment of motor units',
});

const musSt = { freq: 1, strength: 100, fatigue: false, fatT: 0, step: 0, playing: true, len: 2.1, quiz: {} };

/** Доля вовлечённых двигательных единиц при силе стимула s (%). */
export function recruitment(s) {
  let f = 0, n = 0;
  for (const u of D.MOTOR_UNITS) if (s >= u.thr) { f += u.w; n++; }
  return { f, n, total: D.MOTOR_UNITS.length };
}
/** Относительная сила по кривой «длина — сила». */
export function forceAtLength(l) {
  const P = D.LENGTH_FORCE;
  if (l <= P[0][0] || l >= P[P.length - 1][0]) return 0;
  for (let i = 0; i < P.length - 1; i++) {
    if (l >= P[i][0] && l <= P[i + 1][0]) {
      const k = (l - P[i][0]) / (P[i + 1][0] - P[i][0]);
      return P[i][1] + k * (P[i + 1][1] - P[i][1]);
    }
  }
  return 0;
}
/** Миограмма: массив силы (отн. ед.) с шагом MUS.dt мс. */
export function myogram({ freq, T = 1500, strength = 100, fatigue = false, len = 2.1 }) {
  const M = D.MUS, dt = M.dt;
  const gain = recruitment(strength).f * forceAtLength(len);
  const pess = freq > D.PESSIMUM.optimum ? 1 - D.PESSIMUM.drop * (freq - D.PESSIMUM.optimum) / (60 - D.PESSIMUM.optimum) : 1;
  let ca = 0, F = 0, next = 0, caT = -1e9;
  const out = [], stims = [], pend = [];
  for (let tt = 0; tt < T; tt += dt) {
    if (tt >= next) { pend.push(tt + M.lat); stims.push(tt); next += 1000 / freq; }
    if (pend.length && tt >= pend[0]) { pend.shift(); ca = 1; caT = tt; }
    if (tt - caT > M.plateau) ca -= ca / M.tauCa * dt;
    F += (ca - F) / (ca > F ? M.tauUp : M.tauDown) * dt;
    const fat = fatigue ? D.FATIGUE.floor + (1 - D.FATIGUE.floor) * Math.exp(-tt / D.FATIGUE.tau) : 1;
    out.push(F * gain * pess * fat);
  }
  return { f: out, stims, dt, gain, pess, max: Math.max(...out) };
}

function buildMus(root) {
  root.innerHTML = '';
  const wrap = h('<div class="layout-2"></div>');
  const bench = h('<div class="bench"></div>');
  const panel = h('<div class="panel"></div>');
  wrap.append(bench, panel); root.append(wrap);

  bench.append(h('<p class="task ex-mushint"></p>'));
  const kymo = h('<div class="stage ex-kymo"><canvas></canvas></div>');
  bench.append(kymo);
  const kmsg = h('<div class="ex-msg"></div>');
  bench.append(kmsg);
  const sarcWrap = h(`<div class="ex-sarcwrap"><span class="h ex-h-sarc"></span><div class="stage ex-sarc"><canvas></canvas></div>
    <p class="task ex-sarcstep"></p>
    <div class="row ex-sarcctl"><button class="ghost-btn ex-sprev"></button><button class="primary ex-snext"></button>
      <button class="ghost-btn ex-splay"></button><span class="ex-sstepn num"></span></div></div>`);
  bench.append(sarcWrap);
  bench.append(h(`<p class="scope-keys">${esc(t('ex_model'))}. ${esc(t('schematic'))}</p>`));

  /* ---- панель ---- */
  const g = h('<div class="ex-group"></div>'); panel.append(g);
  const slF = slider(g, { label: () => `${t('ex_freq')}, ${t('ex_hz')}`, min: D.FREQ_RANGE[0], max: D.FREQ_RANGE[1], step: 1, value: musSt.freq,
    onInput: (v) => { musSt.freq = v; recalc(); } });
  const slS = slider(g, { label: () => `${t('ex_strength')}, %`, min: 0, max: 100, step: 1, value: musSt.strength,
    onInput: (v) => { musSt.strength = v; recalc(); } });
  const slL = slider(g, { label: () => `${t('ex_len')}, ${t('ex_um')}`, min: 1.3, max: 3.65, step: 0.05, value: musSt.len,
    fmtv: (v) => fmt(v, 2), onInput: (v) => { musSt.len = v; recalc(); drawLF(); } });
  const info = h('<div class="ex-rbox"></div>'); panel.append(info);
  const fatBtn = h('<button class="primary wide ex-fat"></button>'); panel.append(fatBtn);
  fatBtn.onclick = () => { musSt.fatigue = !musSt.fatigue; musSt.fatT = 0; recalc(); };
  const lfBox = h(`<div class="ex-group"><span class="h ex-h-lf"></span><div class="ex-lfcanvas"><canvas></canvas></div>
    <p class="muted ex-lf-txt"></p></div>`);
  panel.append(lfBox);
  const recBox = h(`<div class="ex-group"><span class="h ex-h-rec"></span><div class="ex-reccanvas"><canvas></canvas></div>
    <p class="muted ex-rec-txt"></p></div>`);
  panel.append(recBox);
  const pessBox = h(`<details class="method ex-pess"><summary></summary><p class="muted"></p></details>`);
  panel.append(pessBox);
  const fatTxt = h('<p class="muted ex-fat-txt"></p>'); panel.append(fatTxt);
  const qHost = h('<div></div>'); panel.append(qHost);
  const q = quiz(qHost, D.MUS_Q, musSt.quiz);

  /* ---- расчёт ---- */
  let run = null;
  function recalc() {
    const T = musSt.fatigue ? 20000 : 1500;
    run = myogram({ freq: musSt.freq, T, strength: musSt.strength, fatigue: musSt.fatigue, len: musSt.len });
    showInfo();
  }
  function modeOf(f) { return D.FREQ_MODES.find((m) => f <= m.max) || D.FREQ_MODES[D.FREQ_MODES.length - 1]; }
  function showInfo() {
    const r = recruitment(musSt.strength);
    const md = modeOf(musSt.freq);
    info.innerHTML = `
      <div class="ex-rrow"><span>${esc(t('ex_mode2'))}</span><b>${esc(tr(md))}</b></div>
      <div class="ex-rrow"><span>${esc(t('ex_maxF'))}</span><b class="num">${fmt(run ? run.max : 0, 2)}</b></div>
      <div class="ex-rrow"><span>${esc(t('ex_units'))}</span><b class="num">${r.n} / ${r.total}</b></div>
      <div class="ex-rrow"><span>${esc(t('ex_relForce'))}</span><b class="num">${fmt(forceAtLength(musSt.len), 2)}</b></div>`;
    kmsg.innerHTML = `<p class="ex-msg-main"><b>${esc(tr(md))}</b></p><p class="ex-note muted">${esc(dtxt(md))}</p>`;
    fatBtn.textContent = musSt.fatigue ? t('ex_fatigueStop') : t('ex_fatigue');
    fatTxt.textContent = musSt.fatigue ? tr(D.FATIGUE_TXT) : '';
  }

  /* ---- кимограф ---- */
  const kcv = kymo.querySelector('canvas');
  function drawKymo() {
    const f = fit(kcv); if (!f || !run) return;
    const { ctx, w, h: H } = f;
    const L = 44, R = 10, Tp = 10, B = 34;
    ctx.fillStyle = CSS('--bench'); ctx.fillRect(0, 0, w, H);
    const T = run.f.length * run.dt;
    const X = (tt) => L + tt / T * (w - L - R);
    const Y = (v) => H - B - Math.max(0, Math.min(1.05, v)) / 1.05 * (H - B - Tp);
    ctx.strokeStyle = CSS('--tr-grid'); ctx.lineWidth = 1;
    for (let k = 0; k <= 5; k++) { const v = k / 5; ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(w - R, Y(v)); ctx.stroke(); }
    const tick = T <= 2000 ? 250 : 5000;
    ctx.fillStyle = CSS('--bench-soft'); ctx.font = '10px var(--num), monospace'; ctx.textAlign = 'center';
    for (let tt = 0; tt <= T; tt += tick) {
      ctx.strokeStyle = CSS('--tr-grid'); ctx.beginPath(); ctx.moveTo(X(tt), Tp); ctx.lineTo(X(tt), H - B); ctx.stroke();
      ctx.fillText(String(tt), X(tt), H - 20);
    }
    ctx.textAlign = 'right';
    for (let k = 0; k <= 2; k++) { const v = k / 2; ctx.fillText(fmt(v, 1), L - 5, Y(v) + 3); }
    ctx.strokeStyle = CSS('--tr-grid-2'); ctx.beginPath(); ctx.moveTo(L, Tp); ctx.lineTo(L, H - B); ctx.lineTo(w - R, H - B); ctx.stroke();
    // отметки стимулов
    ctx.strokeStyle = CSS('--tr-violet'); ctx.lineWidth = 1.5;
    const show = run.stims.length > 160 ? run.stims.filter((_, i) => i % Math.ceil(run.stims.length / 160) === 0) : run.stims;
    for (const s of show) { ctx.beginPath(); ctx.moveTo(X(s), H - B + 2); ctx.lineTo(X(s), H - B + 9); ctx.stroke(); }
    // кривая
    ctx.strokeStyle = CSS('--tr-ecg'); ctx.lineWidth = 2.2; ctx.beginPath();
    const stepPx = Math.max(1, Math.round(run.f.length / (w * 2)));
    for (let i = 0; i < run.f.length; i += stepPx) { const x = X(i * run.dt), y = Y(run.f[i]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    ctx.fillStyle = CSS('--bench-soft'); ctx.font = '11px var(--ui), sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(t('ex_time'), w - R, H - 5);
    ctx.save(); ctx.translate(11, (H - B) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center';
    ctx.fillText(t('ex_force'), 0, 0); ctx.restore();
  }

  /* ---- саркомер ---- */
  const scv = sarcWrap.querySelector('canvas');
  let phase = 0;
  function drawSarc() {
    const f = fit(scv); if (!f) return;
    const { ctx, w, h: H } = f;
    ctx.fillStyle = CSS('--bench-2'); ctx.fillRect(0, 0, w, H);
    const st = musSt.step;
    const contracted = st >= 4;
    const lenNorm = (musSt.len - 1.3) / (3.65 - 1.3);
    const half = (0.3 + 0.7 * lenNorm) * (w * 0.42) * (contracted ? 0.82 : 1);
    const cx = w / 2, cy = H * 0.5;
    // Z-диски
    ctx.strokeStyle = '#9FBBD6'; ctx.lineWidth = 4;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * half, cy - H * 0.3); ctx.lineTo(cx + s * half, cy + H * 0.3); ctx.stroke(); }
    // актин
    ctx.strokeStyle = CSS('--tr-blue'); ctx.lineWidth = 5;
    for (const s of [-1, 1]) for (const dy of [-20, 20]) {
      ctx.beginPath(); ctx.moveTo(cx + s * half, cy + dy); ctx.lineTo(cx + s * (half - w * 0.2), cy + dy); ctx.stroke();
    }
    // миозин
    ctx.strokeStyle = CSS('--tr-red'); ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(cx - w * 0.16, cy); ctx.lineTo(cx + w * 0.16, cy); ctx.stroke();
    // головки
    const ang = st >= 4 ? 0.9 : st >= 3 ? 0.25 : -0.4;
    ctx.strokeStyle = CSS('--tr-red'); ctx.lineWidth = 3;
    for (let k = -5; k <= 5; k++) {
      if (k === 0) continue;
      const x = cx + k * (w * 0.03);
      for (const dy of [-1, 1]) {
        const a = ang * (k > 0 ? 1 : -1);
        ctx.beginPath(); ctx.moveTo(x, cy + dy * 3);
        ctx.lineTo(x + Math.sin(a) * 14 * (k > 0 ? 1 : -1) * 0 + (k > 0 ? 10 : -10) * Math.cos(a) * 0 + (k > 0 ? 8 : -8), cy + dy * 16);
        ctx.stroke();
        if (st >= 3) { ctx.fillStyle = CSS('--tr-red'); ctx.beginPath(); ctx.arc(x + (k > 0 ? 8 : -8), cy + dy * 17, 4, 0, 7); ctx.fill(); }
      }
    }
    // тропомиозин на актине
    ctx.strokeStyle = st >= 2 ? '#5C7C9C' : CSS('--tr-amber'); ctx.lineWidth = 2.5;
    for (const s of [-1, 1]) for (const dy of [-20, 20]) {
      const y = cy + dy + (st >= 2 ? (dy > 0 ? 6 : -6) : 0);
      ctx.beginPath(); ctx.moveTo(cx + s * half, y); ctx.lineTo(cx + s * (half - w * 0.2), y); ctx.stroke();
    }
    // Ca
    if (st >= 1) {
      const n = st >= 6 ? 3 : 14;
      for (let k = 0; k < n; k++) {
        const x = cx + Math.sin(k * 1.7 + phase) * w * 0.3;
        const y = cy + Math.cos(k * 2.1 + phase * 0.7) * H * 0.3;
        ctx.fillStyle = CSS('--tr-amber'); ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
      ctx.fillStyle = CSS('--tr-amber'); ctx.font = '11px var(--ui), sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('Ca²⁺', 8, 16);
    }
    if (st >= 5) { ctx.fillStyle = CSS('--tr-violet'); ctx.font = '11px var(--ui), sans-serif'; ctx.textAlign = 'right'; ctx.fillText('ATP', w - 8, 16); }
    ctx.fillStyle = CSS('--bench-soft'); ctx.font = '11px var(--ui), sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`${t('ex_len')} ${fmt(musSt.len, 2)} ${t('ex_um')}`, cx, H - 6);
    ctx.textAlign = 'left'; ctx.fillStyle = CSS('--tr-blue'); ctx.fillText(lang === 'en' ? 'actin' : 'актин', 8, H - 6);
    ctx.textAlign = 'right'; ctx.fillStyle = CSS('--tr-red'); ctx.fillText(lang === 'en' ? 'myosin' : 'миозин', w - 8, H - 6);
  }
  function stepTxt() {
    sarcWrap.querySelector('.ex-sarcstep').textContent = tr(D.SLIDE_STEPS[musSt.step]);
    sarcWrap.querySelector('.ex-sstepn').textContent = `${t('ex_step')} ${musSt.step + 1} / ${D.SLIDE_STEPS.length}`;
    sarcWrap.querySelector('.ex-splay').textContent = musSt.playing ? t('ex_pause') : t('ex_play');
  }
  const setStep = (n) => { musSt.step = (n + D.SLIDE_STEPS.length) % D.SLIDE_STEPS.length; stepTxt(); };
  sarcWrap.querySelector('.ex-snext').onclick = () => { musSt.playing = false; setStep(musSt.step + 1); };
  sarcWrap.querySelector('.ex-sprev').onclick = () => { musSt.playing = false; setStep(musSt.step - 1); };
  sarcWrap.querySelector('.ex-splay').onclick = () => { musSt.playing = !musSt.playing; stepTxt(); };

  /* ---- кривая длина — сила ---- */
  const lcv = lfBox.querySelector('canvas');
  function drawLF() {
    const f = fit(lcv); if (!f) return;
    const { ctx, w, h: H } = f;
    const L = 34, R = 8, Tp = 8, B = 24;
    ctx.fillStyle = CSS('--bench'); ctx.fillRect(0, 0, w, H);
    const X = (l) => L + (l - 1.2) / (3.8 - 1.2) * (w - L - R);
    const Y = (v) => H - B - v * (H - B - Tp);
    ctx.strokeStyle = CSS('--tr-grid');
    for (let k = 0; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(L, Y(k / 4)); ctx.lineTo(w - R, Y(k / 4)); ctx.stroke(); }
    ctx.fillStyle = CSS('--bench-soft'); ctx.font = '10px var(--num), monospace'; ctx.textAlign = 'center';
    for (const l of [1.5, 2, 2.5, 3, 3.5]) ctx.fillText(String(l).replace('.', lang === 'en' ? '.' : ','), X(l), H - 10);
    ctx.textAlign = 'right';
    for (const v of [0, 0.5, 1]) ctx.fillText(fmt(v, 1), L - 4, Y(v) + 3);
    ctx.strokeStyle = CSS('--tr-ecg'); ctx.lineWidth = 2; ctx.beginPath();
    D.LENGTH_FORCE.forEach((p, k) => (k ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))));
    ctx.stroke();
    const v = forceAtLength(musSt.len);
    ctx.fillStyle = CSS('--tr-amber');
    ctx.beginPath(); ctx.arc(X(musSt.len), Y(v), 5, 0, 7); ctx.fill();
    ctx.strokeStyle = CSS('--tr-amber'); ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(X(musSt.len), Y(v)); ctx.lineTo(X(musSt.len), H - B); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = CSS('--bench-soft'); ctx.font = '10px var(--ui), sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(t('ex_um'), w - 26, H - 2);
  }
  /* ---- вовлечение ДЕ ---- */
  const rcv = recBox.querySelector('canvas');
  function drawRec() {
    const f = fit(rcv); if (!f) return;
    const { ctx, w, h: H } = f;
    const L = 30, R = 8, Tp = 8, B = 22;
    ctx.fillStyle = CSS('--bench'); ctx.fillRect(0, 0, w, H);
    const X = (s) => L + s / 100 * (w - L - R);
    const Y = (v) => H - B - v * (H - B - Tp);
    ctx.strokeStyle = CSS('--tr-grid');
    for (let k = 0; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(L, Y(k / 4)); ctx.lineTo(w - R, Y(k / 4)); ctx.stroke(); }
    ctx.strokeStyle = CSS('--tr-blue'); ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(X(0), Y(0));
    for (let s = 0; s <= 100; s++) { ctx.lineTo(X(s), Y(recruitment(s).f)); }
    ctx.stroke();
    const cur = recruitment(musSt.strength).f;
    ctx.fillStyle = CSS('--tr-amber');
    ctx.beginPath(); ctx.arc(X(musSt.strength), Y(cur), 5, 0, 7); ctx.fill();
    ctx.fillStyle = CSS('--bench-soft'); ctx.font = '10px var(--num), monospace'; ctx.textAlign = 'center';
    for (const s of [0, 50, 100]) ctx.fillText(String(s), X(s), H - 8);
    ctx.textAlign = 'right'; for (const v of [0, 1]) ctx.fillText(fmt(v, 1), L - 4, Y(v) + 3);
    ctx.textAlign = 'left'; ctx.font = '10px var(--ui), sans-serif'; ctx.fillText('%', w - 14, H - 2);
  }

  let alive = true, lastTs = 0, acc = 0;
  const stop = loop((ts) => {
    const dt = lastTs ? Math.min(100, ts - lastTs) : 16; lastTs = ts;
    phase += dt / 700;
    if (musSt.playing) { acc += dt; if (acc > 2600) { acc = 0; setStep(musSt.step + 1); } }
    drawKymo(); drawSarc(); drawLF(); drawRec();
  }, () => alive);

  function relabel() {
    bench.querySelector('.ex-mushint').textContent = t('ex_kymo');
    sarcWrap.querySelector('.ex-h-sarc').textContent = t('ex_sarc');
    sarcWrap.querySelector('.ex-snext').textContent = t('ex_nextStep');
    sarcWrap.querySelector('.ex-sprev').textContent = t('ex_prevStep');
    lfBox.querySelector('.ex-h-lf').textContent = t('ex_lf');
    lfBox.querySelector('.ex-lf-txt').textContent = tr(D.LENGTH_TXT);
    recBox.querySelector('.ex-h-rec').textContent = t('ex_recruit');
    recBox.querySelector('.ex-rec-txt').textContent = tr(D.RECRUIT_TXT);
    pessBox.querySelector('summary').textContent = `${t('ex_pessim')} — ${t('ex_cond2')}`;
    pessBox.querySelector('p').textContent = tr(D.OPTIMUM_TXT);
    bench.querySelector('.scope-keys').textContent = `${t('ex_model')}. ${t('schematic')}`;
    [slF, slS, slL].forEach((s) => s.relabel());
    stepTxt(); showInfo(); q.render();
  }
  recalc(); relabel();
  return { relabel, destroy() { alive = false; stop(); } };
}


/* ======================= модуль раздела ======================= */
const views = {};
const builders = { rest: buildRest, ap: buildAp, synapse: buildSyn, muscle: buildMus };
let host = null, tabs = null, cur = null;

export default {
  id: 'excit',
  init(root) {
    root.innerHTML = '';
    tabs = subTabs(root, 'excit', [
      { id: 'rest', key: 'ex_sub_rest' }, { id: 'ap', key: 'ex_sub_ap' },
      { id: 'synapse', key: 'ex_sub_syn' }, { id: 'muscle', key: 'ex_sub_mus' },
    ], (id) => open(id));
    host = document.createElement('div');
    host.className = 'ex-host';
    root.append(host);
    onLang(() => { if (cur && views[cur]) views[cur].relabel(); });
    // хуки для автотеста
    window.__excit = {
      nernst, ghk, restValues, restSt, hhRun, hhThreshold, eppModel, myogram, recruitment, forceAtLength,
      apSt, synSt, musSt, data: D, get cur() { return cur; },
      setSub: (id) => tabs.select(id),
    };
  },
  show(sub) { tabs.select(sub || 'rest'); },
};

function open(id) {
  if (cur && views[cur]) { views[cur].destroy?.(); delete views[cur]; }
  cur = id;
  host.innerHTML = '';
  const b = builders[id] || builders.rest;
  views[id] = b(host);
}
