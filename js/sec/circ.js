// Раздел «Давление и почки» (id circ): измерение АД по Короткову, гемодинамика и барорефлекс, нефрон, тест.
// Все нормы, коэффициенты моделей и тексты задач — в js/data/circ.js (ПРОВЕРИТЬ ПРЕПОДАВАТЕЛЮ).
// Кривые и схемы — модели, рассчитанные программой, а не записи пациентов.
import { t, tr, addStrings, onLang, lang, esc, shuffle, applyStatic } from '../i18n.js';
import { subTabs, h, scoreText } from '../ui.js';
import { KOROT, BP_CLASSES, classifyBP, HEMO, NEPH, QUIZ } from '../data/circ.js';

/* ---------------------------------------------------------------- общие строки */
addStrings({
  ci_t_k: 'Давление по Короткову', ci_t_h: 'Гемодинамика и барорефлекс', ci_t_n: 'Нефрон и мочеобразование', ci_t_q: 'Тест',
  ci_model: 'Модель, рассчитанная программой.', ci_mmhg: 'мм рт. ст.', ci_mmhgs: 'мм рт. ст./с', ci_bpm: 'уд/мин',
  ci_ml: 'мл', ci_lmin: 'л/мин', ci_mlmin: 'мл/мин', ci_dyn: 'дин·с·см⁻⁵', ci_s: 'с',
}, {
  ci_t_k: 'Korotkoff blood pressure', ci_t_h: 'Haemodynamics & baroreflex', ci_t_n: 'Nephron & urine formation', ci_t_q: 'Quiz',
  ci_model: 'Model computed by the program.', ci_mmhg: 'mmHg', ci_mmhgs: 'mmHg/s', ci_bpm: 'bpm',
  ci_ml: 'ml', ci_lmin: 'l/min', ci_mlmin: 'ml/min', ci_dyn: 'dyn·s·cm⁻⁵', ci_s: 's',
});

/* ---------------------------------------------------------------- помощники */
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rnd = (a, b) => a + Math.random() * (b - a);
const rndi = (a, b) => Math.floor(rnd(a, b + 1));
const fmt = (x, d = 0) => { const s = Number(x).toFixed(d); return lang === 'ru' ? s.replace('.', ',') : s; };
const parseNum = (s) => { const v = parseFloat(String(s ?? '').replace(',', '.').trim()); return Number.isFinite(v) ? v : NaN; };
const visible = (el) => !!el && !document.hidden && el.getClientRects().length > 0;
const cssv = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const SVGNS = 'http://www.w3.org/2000/svg';
function sv(tag, attrs = {}, parent = null) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.append(e);
  return e;
}
/** Подогнать canvas под размер на экране с учётом devicePixelRatio. null — если canvas не виден (размер 0). */
function fitCanvas(cv) {
  const r = cv.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: r.width, h: r.height };
}
/** Сгладить ломаную (Catmull-Rom → кривые Безье) в атрибут d. */
function smoothPath(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}
/** Ползунок с подписью: возвращает элемент label; значение в .num обновляет onInput. */
function slider({ key, min, max, step, value, unit = '', dec = 0, cls = '' }) {
  const el = h(`<label class="ci-sl ${cls}"><span class="ci-sl-t"><span data-i18n="${key}">${t(key)}</span>
    <b class="num"></b> <span class="ci-sl-u" ${unit ? `data-i18n="${unit}"` : ''}>${unit ? t(unit) : ''}</span></span>
    <input type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`);
  const inp = el.querySelector('input'), out = el.querySelector('.num');
  const upd = () => { out.textContent = fmt(+inp.value, dec); };
  inp.addEventListener('input', upd); upd();
  el.input = inp; el.set = (v) => { inp.value = v; upd(); };
  onLang(upd);
  return el;
}

/* ---------------------------------------------------------------- цикл анимации */
let root = null, tabs = null, active = null, rafId = 0, lastT = 0;
const panes = {};
function loop(now) {
  rafId = 0;
  if (!root || !visible(root)) return;                       // вкладка скрыта — останавливаемся
  const dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0.016;
  lastT = now;
  try { active?.frame?.(dt); } catch (e) { console.error(e); return; }
  rafId = requestAnimationFrame(loop);
}
function ensureLoop() { if (!rafId) { lastT = 0; rafId = requestAnimationFrame(loop); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) ensureLoop(); });

const SUBS = [
  { id: 'korotkov', key: 'ci_t_k' }, { id: 'hemodyn', key: 'ci_t_h' },
  { id: 'nephron', key: 'ci_t_n' }, { id: 'quiz', key: 'ci_t_q' },
];
const BUILD = {};
const hooks = {};

function switchTo(id) {
  active?.hide?.();
  for (const k in panes) panes[k].el.hidden = k !== id;
  if (!panes[id]) { panes[id] = BUILD[id](); applyStatic(panes[id].el); root.append(panes[id].el); }
  panes[id].el.hidden = false;
  active = panes[id];
  active.show?.();
  ensureLoop();
}

export default {
  id: 'circ',
  init(r) {
    root = r; root.classList.add('ci');
    tabs = subTabs(root, 'circ', SUBS, switchTo);
    window.__circ = hooks;
  },
  show(sub) { tabs.select(sub); ensureLoop(); },
};

/* =================================================================================
   1. ДАВЛЕНИЕ ПО КОРОТКОВУ
   ================================================================================= */
addStrings({
  ci_k_task: 'Измерьте АД методом Короткова. Закройте вентиль, накачайте манжету грушей, затем приоткройте вентиль и слушайте тоны. Отметьте САД (первый тон) и ДАД (исчезновение тонов).',
  ci_k_pump: 'Груша: сжать', ci_k_pumpHint: 'нажмите или держите', ci_k_valve: 'Вентиль:', ci_k_release: 'Выпустить весь воздух',
  ci_k_markS: 'Отметить САД', ci_k_markD: 'Отметить ДАД', ci_k_sndOn: 'Звук: вкл', ci_k_sndOff: 'Звук: выкл',
  ci_k_tone: 'Тоны Короткова', ci_k_toneSub: 'в фонендоскопе', ci_k_radial: 'пульс на лучевой', ci_k_loupe: 'лупа ×3',
  ci_k_vClosed: 'Вентиль закрыт — давление держится.', ci_k_vOk: 'Скорость спуска в норме (2–3 мм рт. ст./с).',
  ci_k_vFast: 'Слишком быстро: между ударами давление падает больше чем на 4 мм рт. ст.', ci_k_vSlow: 'Медленнее нормы: измерение затянется.',
  ci_k_vFast2: 'Очень быстро — так только выпускают воздух после измерения.',
  ci_k_subj: 'Испытуемый № {n}', ci_k_subjSub: 'сидит, рука на столе на уровне сердца', ci_k_new: 'Новый испытуемый',
  ci_k_gapOpt: 'Усложнение: аускультативный провал (испытуемый с АГ)',
  ci_k_s1: '1. Запишите результат', ci_k_sad: 'САД', ci_k_dad: 'ДАД',
  ci_k_s2: '2. Рассчитайте по истинным значениям', ci_k_pp: 'ПД', ci_k_map: 'СрАД',
  ci_k_s3: '3. Оцените уровень АД', ci_k_proto: 'Протокол измерения (модель)',
  ci_k_method: 'Методика измерения', ci_k_theory: 'Почему слышны тоны; фазы; классификация АД',
  ci_k_clsH: 'Классификация АД (мм рт. ст.)', ci_k_needBoth: 'Введите оба числа.',
  ci_k_okBoth: 'САД и ДАД измерены верно (допуск ±{tol} мм рт. ст.).', ci_k_badBoth: 'Есть ошибки измерения',
  ci_k_truth: 'Истинное АД испытуемого: <b class="num">{sad}/{dad}</b> мм рт. ст., ЧСС <span class="num">{hr}</span> уд/мин.',
  ci_k_rates: 'Скорость спуска: у САД <span class="num">{rs}</span>, у ДАД <span class="num">{rd}</span> мм рт. ст./с; накачано до <span class="num">{max}</span>.',
  ci_e_none: 'Сначала проведите измерение: закройте вентиль, накачайте манжету, затем приоткройте вентиль.',
  ci_e_under: 'Манжета накачана только до {max} мм рт. ст. — это ниже САД ({sad}). Тоны были слышны сразу, начало I фазы пропущено, САД занижено. Накачивайте до исчезновения пульса на лучевой артерии и ещё на 20–30 мм рт. ст.',
  ci_e_gapStart: 'Манжета накачана до {max} мм рт. ст. — внутрь аускультативного провала ({lo}–{hi}). Тоны после провала ошибочно приняты за первые: САД сильно занижено. Защита — пальпаторный контроль: накачивать на 20–30 мм рт. ст. выше исчезновения пульса на лучевой артерии.',
  ci_e_gapSad: 'Отмеченное САД совпадает с нижней границей аускультативного провала ({lo}): первые тоны (I фаза) вы пропустили или приняли тишину провала за отсутствие тонов.',
  ci_e_gapDad: 'Вы приняли начало аускультативного провала ({hi}) за ДАД. Тоны затем появляются снова — слушайте до полного исчезновения.',
  ci_e_fast: 'Слишком быстрый спуск: около {r} мм рт. ст./с, т. е. {pb} мм рт. ст. между ударами сердца. Тон может прозвучать на столько же ниже истинного уровня. Нужно 2–3 мм рт. ст./с.',
  ci_n_slow: 'Спуск медленнее {r} мм рт. ст./с: измерение затягивается, возникает венозный застой в руке, это больно, ДАД может завышаться.',
  ci_n_over: 'Накачано до {max} мм рт. ст. — намного выше нужного (САД + 20–30). Это больно для испытуемого.',
  ci_e_noDad: 'Спуск не доведён до исчезновения тонов: ДАД не измерено.',
  ci_e_sadLow: 'САД {you} — ниже истинного ({sad}): первый тон появился раньше.',
  ci_e_sadHigh: 'САД {you} — выше истинного ({sad}): при таком давлении артерия ещё пережата, тонов нет.',
  ci_e_dadHigh: 'ДАД {you} — выше истинного ({dad}). Возможно, за ДАД принято приглушение тонов (IV фаза, около {p4}); у взрослых ДАД — исчезновение тонов (V фаза).',
  ci_e_dadLow: 'ДАД {you} — ниже истинного ({dad}): тоны исчезли раньше.',
  ci_k_s2res: 'ПД = {sad} − {dad} = <b>{pp}</b>; СрАД = {dad} + {pp} / 3 ≈ <b>{map}</b> мм рт. ст.',
  ci_k_s3res: 'АД {sad}/{dad}: <b>{cls}</b> ({crit}).',
  ci_k_ok: 'Верно', ci_k_bad: 'Неверно', ci_k_score: 'Верных измерений: <b>{ok}</b> из {n}',
  ci_k_legend: 'Линия — давление в манжете; точки — тоны (цвет — фаза: I, II, III, IV); пунктир — ваши отметки.',
  ci_k_ph: 'Фазы тонов Короткова',
}, {
  ci_k_task: 'Measure blood pressure by the Korotkoff method. Close the valve, inflate the cuff with the bulb, then open the valve slightly and listen. Mark systolic (first sound) and diastolic (sounds disappear).',
  ci_k_pump: 'Bulb: squeeze', ci_k_pumpHint: 'tap or hold', ci_k_valve: 'Valve:', ci_k_release: 'Release all air',
  ci_k_markS: 'Mark systolic', ci_k_markD: 'Mark diastolic', ci_k_sndOn: 'Sound: on', ci_k_sndOff: 'Sound: off',
  ci_k_tone: 'Korotkoff sounds', ci_k_toneSub: 'in the stethoscope', ci_k_radial: 'radial pulse', ci_k_loupe: 'loupe ×3',
  ci_k_vClosed: 'Valve closed — pressure holds.', ci_k_vOk: 'Deflation rate is right (2–3 mmHg/s).',
  ci_k_vFast: 'Too fast: pressure falls more than 4 mmHg between beats.', ci_k_vSlow: 'Slower than recommended: the reading will take long.',
  ci_k_vFast2: 'Very fast — only for releasing air after the reading.',
  ci_k_subj: 'Subject No. {n}', ci_k_subjSub: 'seated, arm on the table at heart level', ci_k_new: 'New subject',
  ci_k_gapOpt: 'Harder: auscultatory gap (hypertensive subject)',
  ci_k_s1: '1. Record the result', ci_k_sad: 'SBP', ci_k_dad: 'DBP',
  ci_k_s2: '2. Calculate from the true values', ci_k_pp: 'PP', ci_k_map: 'MAP',
  ci_k_s3: '3. Classify the blood pressure', ci_k_proto: 'Measurement record (model)',
  ci_k_method: 'Measurement technique', ci_k_theory: 'Why the sounds appear; phases; BP classification',
  ci_k_clsH: 'Blood pressure classification (mmHg)', ci_k_needBoth: 'Enter both numbers.',
  ci_k_okBoth: 'Systolic and diastolic measured correctly (tolerance ±{tol} mmHg).', ci_k_badBoth: 'Measurement errors',
  ci_k_truth: 'True blood pressure: <b class="num">{sad}/{dad}</b> mmHg, heart rate <span class="num">{hr}</span> bpm.',
  ci_k_rates: 'Deflation rate: at systolic <span class="num">{rs}</span>, at diastolic <span class="num">{rd}</span> mmHg/s; inflated to <span class="num">{max}</span>.',
  ci_e_none: 'First take a reading: close the valve, inflate the cuff, then open the valve slightly.',
  ci_e_under: 'The cuff was inflated only to {max} mmHg — below systolic ({sad}). Sounds were heard at once, the start of phase I was missed, systolic is underestimated. Inflate until the radial pulse disappears, then 20–30 mmHg more.',
  ci_e_gapStart: 'The cuff was inflated to {max} mmHg — into the auscultatory gap ({lo}–{hi}). Sounds after the gap were taken as the first ones: systolic is badly underestimated. Protection — palpation: inflate 20–30 mmHg above loss of the radial pulse.',
  ci_e_gapSad: 'Your systolic equals the lower edge of the auscultatory gap ({lo}): you missed the phase I sounds or took the silent gap for absence of sounds.',
  ci_e_gapDad: 'You took the start of the auscultatory gap ({hi}) for diastolic. The sounds come back — listen until they disappear completely.',
  ci_e_fast: 'Deflation too fast: about {r} mmHg/s, i.e. {pb} mmHg between heartbeats. A sound may be heard that much below the true level. Use 2–3 mmHg/s.',
  ci_n_slow: 'Deflation slower than {r} mmHg/s: the reading takes too long, venous congestion develops in the arm, it hurts, diastolic may read high.',
  ci_n_over: 'Inflated to {max} mmHg — far above what is needed (systolic + 20–30). This is painful for the subject.',
  ci_e_noDad: 'Deflation did not continue until the sounds disappeared: diastolic was not measured.',
  ci_e_sadLow: 'Systolic {you} is below the true value ({sad}): the first sound came earlier.',
  ci_e_sadHigh: 'Systolic {you} is above the true value ({sad}): at that pressure the artery is still occluded, there are no sounds.',
  ci_e_dadHigh: 'Diastolic {you} is above the true value ({dad}). Perhaps muffling (phase IV, about {p4}) was taken for diastolic; in adults diastolic is disappearance (phase V).',
  ci_e_dadLow: 'Diastolic {you} is below the true value ({dad}): the sounds disappeared earlier.',
  ci_k_s2res: 'PP = {sad} − {dad} = <b>{pp}</b>; MAP = {dad} + {pp} / 3 ≈ <b>{map}</b> mmHg.',
  ci_k_s3res: 'BP {sad}/{dad}: <b>{cls}</b> ({crit}).',
  ci_k_ok: 'Correct', ci_k_bad: 'Wrong', ci_k_score: 'Correct readings: <b>{ok}</b> of {n}',
  ci_k_legend: 'Line — cuff pressure; dots — sounds (colour = phase: I, II, III, IV); dashed — your marks.',
  ci_k_ph: 'Korotkoff phases',
});

/* ----- звук: синтез тонов Короткова (Web Audio, только после действия пользователя) */
const SND = { ac: null, master: null, noise: null, on: true };
function audioInit() {
  if (!SND.ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { SND.ac = new AC(); } catch { return null; }
    SND.master = SND.ac.createGain(); SND.master.gain.value = 0.9; SND.master.connect(SND.ac.destination);
    const n = SND.ac.sampleRate * 0.5, buf = SND.ac.createBuffer(1, n, SND.ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    SND.noise = buf;
  }
  if (SND.ac.state === 'suspended') SND.ac.resume().catch(() => {});
  return SND.ac;
}
function playKorot(phase, loud) {
  const ac = SND.ac;
  if (!SND.on || !ac || ac.state !== 'running' || loud <= 0) return;
  const now = ac.currentTime + 0.01;
  const muffled = phase === 'IV';
  // глухой «стук»: синус с падающей частотой
  const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
  o.type = 'sine';
  o.frequency.setValueAtTime(muffled ? 75 : 120, now);
  o.frequency.exponentialRampToValueAtTime(muffled ? 45 : 60, now + 0.09);
  lp.type = 'lowpass'; lp.frequency.value = muffled ? 160 : 500;
  const dur = muffled ? 0.17 : 0.1;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(Math.max(0.001, loud), now + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(lp); lp.connect(g); g.connect(SND.master);
  o.start(now); o.stop(now + dur + 0.02);
  // щелчок (чёткость) — кроме приглушённой IV фазы
  const noiseBurst = (f, q, amp, len) => {
    const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), ng = ac.createGain();
    s.buffer = SND.noise; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.exponentialRampToValueAtTime(Math.max(0.001, amp), now + 0.01);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + len);
    s.connect(bp); bp.connect(ng); ng.connect(SND.master);
    s.start(now, Math.random() * 0.2); s.stop(now + len + 0.02);
  };
  if (!muffled) noiseBurst(420, 2, loud * 0.35, 0.035);
  if (phase === 'II') noiseBurst(320, 0.9, loud * 0.4, 0.2);     // шум II фазы
}

/* ----- модель испытуемого */
function makeSubject(withGap) {
  const pool = withGap ? KOROT.subjects.filter((s) => ['ah2', 'ah3', 'isah'].includes(s.cls)) : KOROT.subjects;
  for (let tries = 0; tries < 200; tries++) {
    let r = Math.random() * pool.reduce((a, s) => a + s.w, 0);
    const p = pool.find((s) => (r -= s.w) < 0) ?? pool[0];
    const sad = rndi(p.sad[0], p.sad[1]), dad = rndi(p.dad[0], p.dad[1]), hr = rndi(p.hr[0], p.hr[1]);
    if (classifyBP(sad, dad) !== p.cls) continue;
    const subj = { sad, dad, hr, gap: null };
    if (withGap) {
      const hi = sad - rndi(KOROT.gap.belowSad[0], KOROT.gap.belowSad[1]);
      const lo = hi - rndi(KOROT.gap.width[0], KOROT.gap.width[1]);
      if (lo < dad + 15) continue;
      subj.gap = [lo, hi];
    }
    return subj;
  }
  return { sad: 120, dad: 80, hr: 72, gap: null };
}
/** Какой тон слышен при давлении P в манжете: { id, loud } или null. */
function korotAt(P, s) {
  if (P >= s.sad || P <= s.dad) return null;
  if (s.gap && P > s.gap[0] && P < s.gap[1]) return null;
  const f = (s.sad - P) / (s.sad - s.dad);
  let acc = 0;
  for (const ph of KOROT.phases) {
    if (!ph.frac) continue;
    if (f <= acc + ph.frac) { const u = (f - acc) / ph.frac; return { id: ph.id, loud: ph.loud[0] + (ph.loud[1] - ph.loud[0]) * u }; }
    acc += ph.frac;
  }
  return { id: 'IV', loud: 0.3 };
}
const phaseStart = (s, id) => { let acc = 0; for (const ph of KOROT.phases) { if (ph.id === id) break; acc += ph.frac; } return s.sad - acc * (s.sad - s.dad); };
const PH_COL = { I: '--tr-ecg', II: '--tr-amber', III: '--tr-red', IV: '--tr-violet' };

/* ----- оценка измерения */
function sampleAt(log, tt) {
  if (!log.length) return 0;
  if (tt <= log[0].t) return log[0].P;
  for (let i = 1; i < log.length; i++) if (log[i].t >= tt) return log[i].P;
  return log[log.length - 1].P;
}
function rateAt(log, level) {
  for (let i = log.length - 1; i > 0; i--) {
    if (log[i - 1].P >= level && log[i].P < level) {
      const tc = log[i].t, a = sampleAt(log, tc - 1.5), b = sampleAt(log, tc + 1.5);
      const span = Math.min(tc + 1.5, log[log.length - 1].t) - Math.max(tc - 1.5, log[0].t);
      return span > 0.2 ? Math.max(0, (a - b) / span) : null;
    }
  }
  return null;
}
function evaluateKorot(subj, meas, sadIn, dadIn) {
  const tol = KOROT.tol, errs = [], notes = [];
  if (!meas || meas.maxP < 20) return { none: true, errs: [['ci_e_none', {}]], notes, okS: false, okD: false };
  const okS = Math.abs(sadIn - subj.sad) <= tol, okD = Math.abs(dadIn - subj.dad) <= tol;
  const max = Math.round(meas.maxP), g = subj.gap;
  let gapStart = false;
  if (meas.maxP < subj.sad) {
    if (g && meas.maxP <= g[1]) { gapStart = true; errs.push(['ci_e_gapStart', { max, lo: g[0], hi: g[1] }]); }
    else errs.push(['ci_e_under', { max, sad: subj.sad }]);
  } else if (meas.maxP > subj.sad + 60) notes.push(['ci_n_over', { max }]);
  const rs = rateAt(meas.log, subj.sad), rd = rateAt(meas.log, subj.dad);
  const reachedDad = meas.log.some((x) => x.P < subj.dad - 2);
  if (!reachedDad) errs.push(['ci_e_noDad', {}]);
  const rr = 60 / subj.hr, rmax = Math.max(rs ?? 0, rd ?? 0);
  if (rmax > KOROT.rateFast) errs.push(['ci_e_fast', { r: fmt(rmax, 1), pb: fmt(rmax * rr, 0) }]);
  else if ((rs != null && rs < KOROT.rateSlow) || (rd != null && rd < KOROT.rateSlow)) notes.push(['ci_n_slow', { r: fmt(KOROT.rateSlow, 1) }]);
  if (!okS) {
    if (g && !gapStart && Math.abs(sadIn - g[0]) <= tol) errs.push(['ci_e_gapSad', { lo: g[0] }]);
    else if (sadIn < subj.sad) errs.push(['ci_e_sadLow', { you: sadIn, sad: subj.sad }]);
    else errs.push(['ci_e_sadHigh', { you: sadIn, sad: subj.sad }]);
  }
  if (!okD && reachedDad) {
    if (g && Math.abs(dadIn - g[1]) <= tol) errs.push(['ci_e_gapDad', { hi: g[1] }]);
    else if (dadIn > subj.dad) errs.push(['ci_e_dadHigh', { you: dadIn, dad: subj.dad, p4: Math.round(phaseStart(subj, 'IV')) }]);
    else errs.push(['ci_e_dadLow', { you: dadIn, dad: subj.dad }]);
  }
  return { okS, okD, errs, notes, rs, rd, max };
}

BUILD.korotkov = function buildKorot() {
  const el = h(`<div class="layout-2 ci-k">
    <section class="bench">
      <p class="task" data-i18n="ci_k_task"></p>
      <div class="ci-k-scene"></div>
      <div class="ci-k-ctrl">
        <button type="button" class="ci-pump"><b data-i18n="ci_k_pump"></b><small data-i18n="ci_k_pumpHint"></small></button>
        <div class="ci-valve">
          <label><span data-i18n="ci_k_valve"></span> <b class="num ci-rate">0</b> <span data-i18n="ci_mmhgs"></span>
            <input type="range" class="ci-rate-in" min="0" max="10" step="0.5" value="0"></label>
          <p class="ci-valve-hint"></p>
        </div>
        <div class="ci-k-btns">
          <button type="button" class="ci-bbtn ci-mark-s" data-i18n="ci_k_markS"></button>
          <button type="button" class="ci-bbtn ci-mark-d" data-i18n="ci_k_markD"></button>
          <button type="button" class="ci-bbtn ci-release" data-i18n="ci_k_release"></button>
          <button type="button" class="ci-bbtn ci-snd" aria-pressed="true"></button>
        </div>
      </div>
      <div class="ci-proto" hidden><div class="h" data-i18n="ci_k_proto"></div><canvas></canvas>
        <p class="ci-legend"><span data-i18n="ci_k_legend"></span> <span data-i18n="ci_model"></span></p></div>
    </section>
    <aside class="panel">
      <div class="card ci-subj"><div class="ci-subj-row"><div><b class="ci-subj-t"></b><div class="muted" data-i18n="ci_k_subjSub"></div></div>
        <button type="button" class="ghost-btn ci-new" data-i18n="ci_k_new"></button></div>
        <label class="ci-chk"><input type="checkbox" class="ci-gap"> <span data-i18n="ci_k_gapOpt"></span></label></div>
      <h3 class="ci-step" data-i18n="ci_k_s1"></h3>
      <div class="ci-fields">
        <label><span data-i18n="ci_k_sad"></span><input class="num ci-in-s" inputmode="numeric" autocomplete="off"></label>
        <label><span data-i18n="ci_k_dad"></span><input class="num ci-in-d" inputmode="numeric" autocomplete="off"></label>
        <span class="muted" data-i18n="ci_mmhg"></span>
      </div>
      <button type="button" class="primary ci-check1" data-i18n="check"></button>
      <div class="ci-res1"></div>
      <div class="ci-step2" hidden>
        <h3 class="ci-step" data-i18n="ci_k_s2"></h3>
        <div class="ci-fields">
          <label><span data-i18n="ci_k_pp"></span><input class="num ci-in-pp" inputmode="decimal" autocomplete="off"></label>
          <label><span data-i18n="ci_k_map"></span><input class="num ci-in-map" inputmode="decimal" autocomplete="off"></label>
          <span class="muted" data-i18n="ci_mmhg"></span>
        </div>
        <button type="button" class="primary ci-check2" data-i18n="check"></button>
        <div class="ci-res2"></div>
      </div>
      <div class="ci-step3" hidden>
        <h3 class="ci-step" data-i18n="ci_k_s3"></h3>
        <fieldset class="chips stack ci-cls"></fieldset>
        <button type="button" class="primary ci-check3" data-i18n="check"></button>
        <div class="ci-res3"></div>
      </div>
      <p class="q-score ci-score"></p>
      <details class="method"><summary data-i18n="ci_k_method"></summary><ol class="ci-method"></ol></details>
      <details class="method"><summary data-i18n="ci_k_theory"></summary><p class="ci-theory"></p>
        <div class="h" data-i18n="ci_k_ph"></div><ul class="ci-phases"></ul>
        <div class="h" data-i18n="ci_k_clsH"></div><table class="ci-table ci-cls-table"></table></details>
    </aside>
  </div>`);
  const $ = (s) => el.querySelector(s);

  /* ---------- сцена SVG */
  const C = { x: 470, y: 192, R: 158 };
  const svg = sv('svg', { viewBox: '0 0 760 470', class: 'ci-k-svg', role: 'img' });
  $('.ci-k-scene').append(svg);
  const defs = sv('defs', {}, svg);
  defs.innerHTML = `
    <radialGradient id="ci-bulb-g" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#B8434E"/><stop offset="1" stop-color="#5E141C"/></radialGradient>
    <linearGradient id="ci-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7B999"/><stop offset="1" stop-color="#B9876A"/></linearGradient>
    <radialGradient id="ci-face-g" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#FBFAF5"/><stop offset="1" stop-color="#E2DED1"/></radialGradient>
    <clipPath id="ci-loupe-clip"><circle cx="680" cy="78" r="60"/></clipPath>`;
  // рука
  sv('path', { d: 'M0,366 C130,358 300,360 405,372 C520,382 630,388 700,392 L700,434 C630,438 520,442 410,448 C300,456 130,458 0,458 Z', fill: 'url(#ci-skin)' }, svg);
  sv('ellipse', { cx: 728, cy: 413, rx: 34, ry: 23, fill: '#D7A584' }, svg);
  sv('path', { d: 'M405,380 q8,30 2,58', fill: 'none', stroke: '#A97659', 'stroke-width': 2, opacity: 0.6 }, svg);
  // трубки
  sv('path', { d: 'M300,356 C320,330 430,392 470,350', fill: 'none', stroke: '#2B2F36', 'stroke-width': 7, 'stroke-linecap': 'round' }, svg);
  sv('path', { d: 'M140,356 C140,330 110,322 110,290', fill: 'none', stroke: '#2B2F36', 'stroke-width': 7, 'stroke-linecap': 'round' }, svg);
  // манжета
  const cuff = sv('g', {}, svg);
  sv('rect', { x: 108, y: 350, width: 226, height: 112, rx: 12, fill: '#36536F', stroke: '#1E3247', 'stroke-width': 2 }, cuff);
  for (let i = 0; i < 6; i++) sv('line', { x1: 128 + i * 36, y1: 356, x2: 128 + i * 36, y2: 456, stroke: '#2C465F', 'stroke-width': 3 }, cuff);
  sv('rect', { x: 292, y: 356, width: 34, height: 100, rx: 6, fill: '#4B6A88' }, cuff);
  // фонендоскоп
  sv('path', { d: 'M424,424 C432,462 400,470 372,476', fill: 'none', stroke: '#2B2F36', 'stroke-width': 6 }, svg);
  sv('circle', { cx: 420, cy: 410, r: 18, fill: '#C9D2DC', stroke: '#7F8EA0', 'stroke-width': 3 }, svg);
  sv('circle', { cx: 420, cy: 410, r: 9, fill: '#AAB6C4' }, svg);
  // лучевой пульс (запястье)
  const radial = sv('circle', { cx: 682, cy: 404, r: 7, fill: '#FF5A6A', opacity: 0.12 }, svg);
  const radialRing = sv('circle', { cx: 682, cy: 404, r: 7, fill: 'none', stroke: '#FF5A6A', 'stroke-width': 2, opacity: 0 }, svg);
  sv('text', { x: 700, y: 376, 'text-anchor': 'end', class: 'ci-svg-lbl', 'data-i18n': 'ci_k_radial' }, svg).textContent = t('ci_k_radial');
  // груша и вентиль
  const bulb = sv('g', {}, svg);
  sv('ellipse', { cx: 110, cy: 218, rx: 50, ry: 72, fill: 'url(#ci-bulb-g)' }, bulb);
  sv('rect', { x: 98, y: 132, width: 24, height: 16, rx: 3, fill: '#9AA6B4' }, svg);
  const knob = sv('g', {}, svg);
  sv('circle', { cx: 110, cy: 122, r: 13, fill: '#C9D2DC', stroke: '#6E7D8F', 'stroke-width': 2 }, knob);
  sv('line', { x1: 110, y1: 122, x2: 110, y2: 110, stroke: '#1B2430', 'stroke-width': 3 }, knob);
  // индикатор тонов
  const lampG = sv('g', {}, svg);
  sv('circle', { cx: 42, cy: 46, r: 19, fill: '#0A1119', stroke: '#3A4C61', 'stroke-width': 2 }, lampG);
  const lamp = sv('circle', { cx: 42, cy: 46, r: 15, fill: '#F4F7FB', opacity: 0.06 }, lampG);
  const lampRing = sv('circle', { cx: 42, cy: 46, r: 19, fill: 'none', stroke: '#FFC24A', 'stroke-width': 2, opacity: 0 }, lampG);
  sv('text', { x: 70, y: 44, class: 'ci-svg-lbl ci-svg-big', 'data-i18n': 'ci_k_tone' }, svg).textContent = t('ci_k_tone');
  sv('text', { x: 70, y: 70, class: 'ci-svg-lbl', 'data-i18n': 'ci_k_toneSub' }, svg).textContent = t('ci_k_toneSub');
  // манометр
  sv('circle', { cx: C.x, cy: C.y, r: C.R + 9, fill: '#8C99A8', stroke: '#5C6978', 'stroke-width': 3 }, svg);
  const dial = sv('g', { id: 'ci-dial' }, svg);
  sv('circle', { cx: C.x, cy: C.y, r: C.R, fill: 'url(#ci-face-g)' }, dial);
  const pol = (v, r) => { const a = (-150 + v) * Math.PI / 180; return [C.x + r * Math.sin(a), C.y - r * Math.cos(a)]; };
  for (let v = 0; v <= 300; v += 2) {
    const major = v % 10 === 0, [x1, y1] = pol(v, C.R - 7), [x2, y2] = pol(v, C.R - (major ? 24 : 15));
    sv('line', { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: '#1B2430', 'stroke-width': major ? 2 : 0.9 }, dial);
    if (v % 20 === 0) { const [tx, ty] = pol(v, C.R - 40); sv('text', { x: tx.toFixed(1), y: (ty + 5).toFixed(1), class: 'ci-dial-num' }, dial).textContent = v; }
  }
  sv('text', { x: C.x, y: C.y + 62, class: 'ci-dial-unit', 'data-i18n': 'ci_mmhg' }, dial).textContent = t('ci_mmhg');
  const needle = sv('g', { id: 'ci-needle' }, svg);
  sv('line', { x1: C.x, y1: C.y + 24, x2: C.x, y2: C.y - C.R + 12, stroke: '#C0303F', 'stroke-width': 3, 'stroke-linecap': 'round' }, needle);
  sv('circle', { cx: C.x, cy: C.y, r: 9, fill: '#1B2430' }, needle);
  // лупа
  sv('circle', { cx: 680, cy: 78, r: 63, fill: '#0A1119', stroke: '#8C99A8', 'stroke-width': 4 }, svg);
  const loupe = sv('g', { 'clip-path': 'url(#ci-loupe-clip)' }, svg);
  const loupeIn = sv('g', {}, loupe);
  sv('use', { href: '#ci-dial' }, loupeIn); sv('use', { href: '#ci-needle' }, loupeIn);
  sv('text', { x: 680, y: 160, 'text-anchor': 'middle', class: 'ci-svg-lbl', 'data-i18n': 'ci_k_loupe' }, svg).textContent = t('ci_k_loupe');

  /* ---------- состояние */
  const K = {
    P: 0, rate: 0, t: 0, nextBeat: 0.5, lastBeat: -10, subj: null, n: 0, meas: null, logAcc: 0,
    held: false, cool: 0, release: false, lamp: 0, lampCol: '#F4F7FB', ring: 0, radial: 0, bulb: 0, pause: false,
    toneCount: 0, lastTone: null, score: { ok: 0, n: 0 }, done1: false, last: null,
  };
  const rateIn = $('.ci-rate-in');
  function newSubject(subj) {
    K.subj = subj ?? makeSubject($('.ci-gap').checked); K.n++;
    K.P = 0; K.meas = null; K.release = false; K.done1 = false; K.last = null; K.counted = false; K.res2 = K.res3 = null; K.marks = null;
    ['.ci-in-s', '.ci-in-d', '.ci-in-pp', '.ci-in-map'].forEach((s) => { $(s).value = ''; });
    $('.ci-res1').innerHTML = $('.ci-res2').innerHTML = $('.ci-res3').innerHTML = '';
    $('.ci-step2').hidden = $('.ci-step3').hidden = true; $('.ci-proto').hidden = true;
    $('.ci-check2').disabled = $('.ci-check3').disabled = false;
    el.querySelectorAll('.ci-cls input').forEach((i) => { i.checked = false; });
    el.querySelectorAll('.ci-cls label').forEach((l) => l.classList.remove('right', 'wrong'));
    relabel();
  }
  function squeeze() {
    if (K.P < 5) K.meas = { log: [], tones: [], maxP: 0 };
    K.release = false;
    K.P = Math.min(KOROT.scaleMax, K.P + KOROT.pumpStep * (1 - K.P / 420));
    K.bulb = 1;
  }
  function setRate(r) { K.rate = r; rateIn.value = r; $('.ci-rate').textContent = fmt(r, 1); valveHint(); }
  function valveHint() {
    const r = K.rate, [a, b] = KOROT.rateOk;
    const key = r === 0 ? 'ci_k_vClosed' : r < KOROT.rateSlow ? 'ci_k_vSlow' : r < a ? 'ci_k_vSlow' : r <= b + 0.5 ? 'ci_k_vOk' : r <= 6 ? 'ci_k_vFast' : 'ci_k_vFast2';
    const p = $('.ci-valve-hint'); p.textContent = t(key); p.className = 'ci-valve-hint ' + (key === 'ci_k_vOk' ? 'ok' : key.startsWith('ci_k_vFast') ? 'bad' : '');
  }
  /** Показание стрелки: давление + колебания с пульсом (максимальны около среднего АД). */
  function dispP() {
    const s = K.subj, P = K.P;
    if (P < 8) return P;
    const map = s.dad + (s.sad - s.dad) / 3, w = 0.45 * (s.sad - s.dad) + 8;
    const A = 0.5 + 2.6 * Math.exp(-(((P - map) / w) ** 2));
    const ph = (K.t - K.lastBeat) / (60 / s.hr);
    const wave = ph < 0 ? 0 : ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI / 2) : Math.exp(-(ph - 0.12) * 5);
    return P + A * (wave - 0.25);
  }
  function step(dt) {
    if (K.held) { K.cool -= dt; if (K.cool <= 0) { squeeze(); K.cool = 0.42; } }
    const leak = K.release ? 40 : K.rate;
    K.P = Math.max(0, K.P - leak * dt);
    if (K.P === 0) K.release = false;
    K.t += dt;
    if (K.t >= K.nextBeat) beat();
    if (K.meas) {
      K.meas.maxP = Math.max(K.meas.maxP, K.P);
      K.logAcc += dt;
      if (K.logAcc >= 0.1) { K.logAcc = 0; const lg = K.meas.log; if (K.P > 0 || (lg.length && lg[lg.length - 1].P > 0)) lg.push({ t: K.t, P: K.P }); }
    }
  }
  function beat() {
    const s = K.subj, rr = 60 / s.hr;
    K.lastBeat = K.t; K.nextBeat = K.t + rr * (1 + (Math.random() - 0.5) * 0.06);
    if (K.P < s.sad) K.radial = 1;
    const tone = K.P > 0 ? korotAt(K.P, s) : null;
    if (tone) {
      K.toneCount++; K.lastTone = { id: tone.id, P: K.P, loud: tone.loud };
      K.lamp = 0.25 + 0.75 * tone.loud; K.ring = tone.id === 'II' ? 1 : 0;
      K.meas?.tones.push({ t: K.t, P: K.P, ph: tone.id });
      playKorot(tone.id, tone.loud);
    }
  }
  function render(dt) {
    const p = clamp(dispP(), 0, KOROT.scaleMax), ang = -150 + p;
    needle.setAttribute('transform', `rotate(${ang.toFixed(2)} ${C.x} ${C.y})`);
    const a = ang * Math.PI / 180, tx = C.x + (C.R - 20) * Math.sin(a), ty = C.y - (C.R - 20) * Math.cos(a);
    loupeIn.setAttribute('transform', `translate(680 78) scale(3) translate(${(-tx).toFixed(2)} ${(-ty).toFixed(2)})`);
    const dec = Math.exp(-dt * 7);
    K.lamp *= dec; K.ring *= Math.exp(-dt * 4); K.radial *= Math.exp(-dt * 5); K.bulb *= Math.exp(-dt * 9);
    lamp.setAttribute('opacity', (0.06 + 0.94 * K.lamp).toFixed(3));
    lampRing.setAttribute('opacity', K.ring.toFixed(3)); lampRing.setAttribute('r', (19 + 10 * (1 - K.ring)).toFixed(1));
    radial.setAttribute('opacity', (0.12 + 0.88 * K.radial).toFixed(3));
    radialRing.setAttribute('opacity', K.radial.toFixed(3)); radialRing.setAttribute('r', (7 + 12 * (1 - K.radial)).toFixed(1));
    bulb.setAttribute('transform', `translate(110 218) scale(${(1 + 0.12 * K.bulb).toFixed(3)} ${(1 - 0.18 * K.bulb).toFixed(3)}) translate(-110 -218)`);
    knob.setAttribute('transform', `rotate(${(K.rate * 24).toFixed(1)} 110 122)`);
  }

  /* ---------- управление */
  const pump = $('.ci-pump');
  pump.addEventListener('pointerdown', (e) => {
    e.preventDefault(); audioInit();
    try { pump.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    K.held = true; K.cool = 0;
  });
  const up = () => { K.held = false; };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => pump.addEventListener(ev, up));
  pump.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); audioInit(); squeeze(); } });
  rateIn.addEventListener('input', () => { audioInit(); setRate(+rateIn.value); });
  $('.ci-release').addEventListener('click', () => { K.release = true; setRate(0); });
  const mark = (sel) => { audioInit(); $(sel).value = String(Math.round(dispP() / KOROT.readStep) * KOROT.readStep); };
  $('.ci-mark-s').addEventListener('click', () => mark('.ci-in-s'));
  $('.ci-mark-d').addEventListener('click', () => mark('.ci-in-d'));
  $('.ci-snd').addEventListener('click', () => { SND.on = !SND.on; if (SND.on) audioInit(); relabel(); });
  $('.ci-new').addEventListener('click', () => newSubject());
  $('.ci-gap').addEventListener('change', () => newSubject());

  /* ---------- проверка */
  function check1() {
    const s = parseNum($('.ci-in-s').value), d = parseNum($('.ci-in-d').value);
    if (!Number.isFinite(s) || !Number.isFinite(d)) { K.last = { need: true }; renderRes1(); return; }
    const ev = evaluateKorot(K.subj, K.meas, s, d);
    K.last = ev;
    if (!ev.none) {
      if (!K.counted) { K.counted = true; K.score.n++; if (ev.okS && ev.okD) K.score.ok++; }
      K.done1 = true; $('.ci-step2').hidden = false; $('.ci-proto').hidden = false;
      K.marks = { s, d };
      drawProto();
    }
    renderRes1();
  }
  function renderRes1() {
    const box = $('.ci-res1'), ev = K.last;
    if (!ev) { box.innerHTML = ''; return; }
    if (ev.need) { box.innerHTML = `<div class="result bad"><p>${t('ci_k_needBoth')}</p></div>`; return; }
    const ok = ev.okS && ev.okD && !ev.errs.length;
    const s = K.subj;
    const li = (arr, cls) => arr.map(([k, v]) => `<li class="${cls}">${esc(t(k, v))}</li>`).join('');
    box.innerHTML = `<div class="result ${ok ? 'ok' : 'bad'}"><h3>${ok ? t('ci_k_okBoth', { tol: KOROT.tol }) : t('ci_k_badBoth')}</h3>
      ${ev.none ? '' : `<p>${t('ci_k_truth', { sad: s.sad, dad: s.dad, hr: s.hr })}</p>
      <p class="muted">${t('ci_k_rates', { rs: ev.rs == null ? '—' : fmt(ev.rs, 1), rd: ev.rd == null ? '—' : fmt(ev.rd, 1), max: ev.max })}</p>`}
      ${ev.errs.length || ev.notes.length ? `<ul>${li(ev.errs, 'ci-err')}${li(ev.notes, 'ci-note')}</ul>` : ''}</div>`;
    $('.ci-score').innerHTML = t('ci_k_score', { ok: K.score.ok, n: K.score.n });
  }
  function truthPM() { const s = K.subj, pp = s.sad - s.dad; return { pp, map: s.dad + pp / 3 }; }
  function check2() {
    const pp = parseNum($('.ci-in-pp').value), map = parseNum($('.ci-in-map').value), T = truthPM();
    const ok = Math.abs(pp - T.pp) <= 1 && Math.abs(map - T.map) <= KOROT.mapTol;
    K.res2 = ok; renderRes2(); $('.ci-step3').hidden = false;
  }
  function renderRes2() {
    if (K.res2 == null || $('.ci-step2').hidden) { $('.ci-res2').innerHTML = ''; return; }
    const s = K.subj, T = truthPM();
    $('.ci-res2').innerHTML = `<div class="result ${K.res2 ? 'ok' : 'bad'}"><h3>${t(K.res2 ? 'ci_k_ok' : 'ci_k_bad')}</h3>
      <p>${t('ci_k_s2res', { sad: s.sad, dad: s.dad, pp: T.pp, map: fmt(T.map, 1) })}</p></div>`;
  }
  function check3() {
    const sel = el.querySelector('.ci-cls input:checked');
    if (!sel) return;
    const right = classifyBP(K.subj.sad, K.subj.dad);
    el.querySelectorAll('.ci-cls label').forEach((l) => {
      const v = l.querySelector('input').value;
      l.classList.toggle('right', v === right); l.classList.toggle('wrong', v === sel.value && v !== right);
    });
    K.res3 = sel.value === right; renderRes3();
  }
  function renderRes3() {
    if (K.res3 == null || $('.ci-step3').hidden) { $('.ci-res3').innerHTML = ''; return; }
    const c = BP_CLASSES.find((x) => x.id === classifyBP(K.subj.sad, K.subj.dad));
    $('.ci-res3').innerHTML = `<div class="result ${K.res3 ? 'ok' : 'bad'}"><h3>${t(K.res3 ? 'ci_k_ok' : 'ci_k_bad')}</h3>
      <p>${t('ci_k_s3res', { sad: K.subj.sad, dad: K.subj.dad, cls: esc(tr(c)), crit: esc(tr(c, 'crit')) })}</p></div>`;
  }
  $('.ci-check1').addEventListener('click', check1);
  $('.ci-check2').addEventListener('click', check2);
  $('.ci-check3').addEventListener('click', check3);

  /* ---------- протокол измерения (canvas) */
  function drawProto() {
    const cv = $('.ci-proto canvas'), f = fitCanvas(cv);
    const m = K.meas; if (!f || !m || !m.log.length) return;
    const { ctx, w, h: H } = f, s = K.subj;
    const L = 46, Rr = 12, T = 10, B = 26, t0 = m.log[0].t, t1 = m.log[m.log.length - 1].t;
    const pmax = Math.max(60, Math.ceil((m.maxP + 10) / 20) * 20);
    const X = (tt) => L + (tt - t0) / Math.max(1, t1 - t0) * (w - L - Rr), Y = (p) => T + (1 - p / pmax) * (H - T - B);
    ctx.clearRect(0, 0, w, H);
    ctx.fillStyle = cssv('--bench-2'); ctx.fillRect(0, 0, w, H);
    ctx.font = '11px Consolas, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let p = 0; p <= pmax; p += 20) {
      ctx.strokeStyle = cssv('--tr-grid-2'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, Y(p)); ctx.lineTo(w - Rr, Y(p)); ctx.stroke();
      ctx.fillStyle = cssv('--bench-soft'); ctx.fillText(p, L - 6, Y(p));
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const tstep = (t1 - t0) > 60 ? 10 : 5;
    for (let tt = 0; tt <= t1 - t0; tt += tstep) ctx.fillText(`${tt} ${t('ci_s')}`, X(t0 + tt), H - B + 6);
    if (s.gap) { ctx.fillStyle = 'rgba(255,194,74,0.12)'; ctx.fillRect(L, Y(s.gap[1]), w - L - Rr, Y(s.gap[0]) - Y(s.gap[1])); }
    const hline = (p, col, dash, label) => {
      ctx.strokeStyle = col; ctx.setLineDash(dash); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(L, Y(p)); ctx.lineTo(w - Rr, Y(p)); ctx.stroke(); ctx.setLineDash([]);
      if (label) { ctx.fillStyle = col; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(label, w - Rr - 2, Y(p) - 2); }
    };
    hline(s.sad, cssv('--tr-red'), [], `${t('ci_k_sad')} ${s.sad}`);
    hline(s.dad, cssv('--tr-blue'), [], `${t('ci_k_dad')} ${s.dad}`);
    if (K.marks) { hline(K.marks.s, '#FFFFFF', [5, 4]); hline(K.marks.d, '#FFFFFF', [5, 4]); }
    ctx.strokeStyle = '#E4ECF5'; ctx.lineWidth = 1.8; ctx.beginPath();
    m.log.forEach((q, i) => (i ? ctx.lineTo(X(q.t), Y(q.P)) : ctx.moveTo(X(q.t), Y(q.P)))); ctx.stroke();
    for (const q of m.tones) { ctx.fillStyle = cssv(PH_COL[q.ph]); ctx.beginPath(); ctx.arc(X(q.t), Y(q.P), 3.6, 0, 7); ctx.fill(); }
  }

  /* ---------- тексты */
  function relabel() {
    $('.ci-subj-t').textContent = t('ci_k_subj', { n: K.n });
    $('.ci-snd').textContent = t(SND.on ? 'ci_k_sndOn' : 'ci_k_sndOff'); $('.ci-snd').setAttribute('aria-pressed', String(SND.on));
    $('.ci-rate').textContent = fmt(K.rate, 1); valveHint();
    $('.ci-method').innerHTML = KOROT.method[lang === 'en' ? 'en' : 'ru'].map((x) => `<li>${esc(x)}</li>`).join('');
    $('.ci-theory').textContent = tr(KOROT.theory);
    $('.ci-phases').innerHTML = KOROT.phases.map((p) => `<li>${esc(tr(p))}</li>`).join('');
    $('.ci-cls-table').innerHTML = BP_CLASSES.map((c) => `<tr><td>${esc(tr(c))}</td><td class="num">${esc(tr(c, 'crit'))}</td></tr>`).join('');
    const checked = el.querySelector('.ci-cls input:checked')?.value;
    const marks = [...el.querySelectorAll('.ci-cls label')].map((l) => [l.querySelector('input').value, l.className]);
    $('.ci-cls').innerHTML = BP_CLASSES.map((c) => `<label><input type="radio" name="ci-cls" value="${c.id}"> ${esc(tr(c))}</label>`).join('');
    el.querySelectorAll('.ci-cls label').forEach((l) => {
      const v = l.querySelector('input').value; if (v === checked) l.querySelector('input').checked = true;
      const m = marks.find((x) => x[0] === v); if (m) l.className = m[1];
    });
    renderRes1(); renderRes2(); renderRes3();
    if (!$('.ci-proto').hidden) drawProto();
    $('.ci-score').innerHTML = K.score.n ? t('ci_k_score', { ok: K.score.ok, n: K.score.n }) : '';
  }
  onLang(relabel);
  newSubject();
  setRate(0);

  let protoW = 0;
  const pane = {
    el,
    frame(dt) {
      if (!K.pause) step(dt);
      render(dt);
      if (!$('.ci-proto').hidden) { const w = $('.ci-proto canvas').clientWidth; if (w !== protoW) { protoW = w; drawProto(); } }
    },
    hide() { K.held = false; },
  };
  hooks.k = {
    K, step, squeeze, setRate, newSubject, korotAt, evaluateKorot, check1, check2, check3, dispP,
    /** Прогнать модель на sec секунд (шаг 20 мс), вернуть давление в момент первого и последнего тона. */
    run(sec) {
      let first = null, last = null; const c0 = K.toneCount;
      for (let i = 0; i < sec / 0.02; i++) { const c = K.toneCount; step(0.02); if (K.toneCount > c) { if (first == null) first = K.lastTone.P; last = K.lastTone.P; } }
      return { first, last, tones: K.toneCount - c0, P: K.P };
    },
  };
  return pane;
};

/* =================================================================================
   2. ГЕМОДИНАМИКА И БАРОРЕФЛЕКС
   ================================================================================= */
addStrings({
  ci_h_mModel: 'МОК × ОПСС', ci_h_mReflex: 'Барорефлекс: сценарии', ci_h_mBed: 'Давление и скорость по отделам',
  ci_h_hr: 'ЧСС', ci_h_sv: 'Ударный объём', ci_h_r: 'Радиус артериол (× от нормы)', ci_h_eta: 'Вязкость крови (× от нормы)',
  ci_h_reset: 'Норма', ci_h_co: 'МОК', ci_h_tpr: 'ОПСС', ci_h_map: 'АДср', ci_h_bp: 'АД',
  ci_h_taskModel: 'Меняйте ЧСС, ударный объём и радиус артериол — смотрите, как меняются МОК, ОПСС и АД. Модель без рефлексов: так ведёт себя система в первый момент, пока барорефлекс не включился.',
  ci_h_f1: 'МОК = УО × ЧСС = {sv} мл × {hr} /мин = <b>{co}</b> л/мин',
  ci_h_f2: 'ОПСС = ОПСС₀ × η × ({sh} / r⁴ + {sh2}) = <b>{tpr}</b> дин·с·см⁻⁵ ({tprm} мм рт. ст.·мин/л)',
  ci_h_f3: 'АДср ≈ МОК × ОПСС = {co} × {tprm} = <b>{map}</b> мм рт. ст.',
  ci_h_f4: 'ПД ≈ УО / C = {sv} / {c} ≈ {pp}; АД ≈ <b>{sad}/{dad}</b> мм рт. ст.',
  ci_h_pois: 'Закон Пуазейля: R = 8ηl / (πr⁴). Радиус артериол {r} от нормы → их сопротивление × <b>{k}</b>. Артериолы дают около половины ОПСС, поэтому ОПСС × {kt}.',
  ci_h_vesselN: 'норма', ci_h_vesselNow: 'сейчас',
  ci_h_qH: 'Задача', ci_h_qNew: 'Другая задача', ci_h_ans: 'Ответ',
  ci_h_q1: 'ЧСС = {hr} уд/мин, УО = {sv} мл, ОПСС = {tpr} дин·с·см⁻⁵. Найдите МОК (л/мин) и среднее АД (мм рт. ст.). 1 мм рт. ст.·мин/л = 80 дин·с·см⁻⁵.',
  ci_h_q2: 'Радиус артериол уменьшился на {p} %. Во сколько раз возросло их сопротивление (при прочих равных)?',
  ci_h_q3: 'Среднее АД = {map} мм рт. ст., МОК = {co} л/мин. Найдите ОПСС в дин·с·см⁻⁵.',
  ci_h_a1: 'МОК = {sv} × {hr} / 1000 = {co} л/мин; АДср = МОК × ОПСС / 80 = {co} × {tpr} / 80 ≈ {map} мм рт. ст.',
  ci_h_a2: 'R ∝ 1/r⁴: 1 / {r}⁴ = {k}.',
  ci_h_a3: 'ОПСС = АДср / МОК × 80 = {map} / {co} × 80 ≈ {tpr} дин·с·см⁻⁵.',
  ci_h_unitCo: 'МОК, л/мин', ci_h_unitMap: 'АДср', ci_h_unitK: 'раз', ci_h_unitTpr: 'ОПСС',
  ci_h_scen: 'Сценарий', ci_h_loss: 'Объём кровопотери', ci_h_reflexOn: 'Барорефлекс работает', ci_h_start: 'Запустить', ci_h_restart: 'Заново',
  ci_h_speed: 'Время ускорено ×{k}', ci_h_now: 'Сейчас', ci_h_base: 'Исходно', ci_h_prev: 'пунктир — предыдущий запуск',
  ci_h_sum: 'Итог: ЧСС {hr0} → <b>{hr1}</b> ({dhr}); АД {s0}/{d0} → <b>{s1}/{d1}</b>; ОПСС {tp} %; МОК {cp} % от исходного.',
  ci_h_ev_ortho: 'встал', ci_h_ev_bleed: 'кровопотеря', ci_h_ev_exercise: 'нагрузка', ci_h_ev_aschner: 'давление на глаза',
  ci_h_trP: 'АД, мм рт. ст.', ci_h_trHR: 'ЧСС, уд/мин', ci_h_trR: 'ОПСС и МОК, % от исходного',
  ci_h_arcH: 'Рефлекторная дуга (толщина и яркость — активность)', ci_h_how: 'Что происходит',
  ci_h_bedTask: 'Нажмите на отдел сосудистого русла. Объёмная скорость Q одинакова во всех отделах, линейная v = Q / S.',
  ci_h_bedCo: 'МОК (объёмная скорость)', ci_h_bedP: 'Давление, мм рт. ст.', ci_h_bedV: 'Линейная скорость v, см/с', ci_h_bedS: 'Суммарная площадь сечения S, см²',
  ci_h_bedLog: 'логарифмическая шкала', ci_h_bedMean: 'среднее', ci_h_bedPulse: 'пульсовые колебания',
  ci_h_bedInfo: 'Давление в начале отдела ≈ <b>{p0}</b>, в конце ≈ <b>{p1}</b> мм рт. ст. Скорость v ≈ <b>{v}</b> см/с. Площадь сечения ≈ <b>{s}</b> см².',
  ci_h_bedSum: 'АД в аорте ≈ <b>{map}</b>; падение давления на артериолах — <b>{dp}</b> мм рт. ст. ({pc} % всего); давление в начале капилляров ≈ <b>{pc0}</b>.',
  ci_h_bedTbl: 'Сводка: среднее давление в начале отдела и линейная скорость',
}, {
  ci_h_mModel: 'CO × TPR', ci_h_mReflex: 'Baroreflex: scenarios', ci_h_mBed: 'Pressure & velocity along the vessels',
  ci_h_hr: 'Heart rate', ci_h_sv: 'Stroke volume', ci_h_r: 'Arteriolar radius (× normal)', ci_h_eta: 'Blood viscosity (× normal)',
  ci_h_reset: 'Normal', ci_h_co: 'CO', ci_h_tpr: 'TPR', ci_h_map: 'MAP', ci_h_bp: 'BP',
  ci_h_taskModel: 'Change heart rate, stroke volume and arteriolar radius — see how cardiac output, peripheral resistance and pressure change. The model has no reflexes: this is the system at the first moment, before the baroreflex responds.',
  ci_h_f1: 'CO = SV × HR = {sv} ml × {hr} /min = <b>{co}</b> l/min',
  ci_h_f2: 'TPR = TPR₀ × η × ({sh} / r⁴ + {sh2}) = <b>{tpr}</b> dyn·s·cm⁻⁵ ({tprm} mmHg·min/l)',
  ci_h_f3: 'MAP ≈ CO × TPR = {co} × {tprm} = <b>{map}</b> mmHg',
  ci_h_f4: 'PP ≈ SV / C = {sv} / {c} ≈ {pp}; BP ≈ <b>{sad}/{dad}</b> mmHg',
  ci_h_pois: 'Poiseuille law: R = 8ηl / (πr⁴). Arteriolar radius {r} of normal → their resistance × <b>{k}</b>. Arterioles give about half of TPR, so TPR × {kt}.',
  ci_h_vesselN: 'normal', ci_h_vesselNow: 'now',
  ci_h_qH: 'Problem', ci_h_qNew: 'Another problem', ci_h_ans: 'Answer',
  ci_h_q1: 'HR = {hr} bpm, SV = {sv} ml, TPR = {tpr} dyn·s·cm⁻⁵. Find cardiac output (l/min) and mean arterial pressure (mmHg). 1 mmHg·min/l = 80 dyn·s·cm⁻⁵.',
  ci_h_q2: 'Arteriolar radius decreased by {p}%. By what factor did their resistance rise (all else equal)?',
  ci_h_q3: 'MAP = {map} mmHg, cardiac output = {co} l/min. Find TPR in dyn·s·cm⁻⁵.',
  ci_h_a1: 'CO = {sv} × {hr} / 1000 = {co} l/min; MAP = CO × TPR / 80 = {co} × {tpr} / 80 ≈ {map} mmHg.',
  ci_h_a2: 'R ∝ 1/r⁴: 1 / {r}⁴ = {k}.',
  ci_h_a3: 'TPR = MAP / CO × 80 = {map} / {co} × 80 ≈ {tpr} dyn·s·cm⁻⁵.',
  ci_h_unitCo: 'CO, l/min', ci_h_unitMap: 'MAP', ci_h_unitK: 'times', ci_h_unitTpr: 'TPR',
  ci_h_scen: 'Scenario', ci_h_loss: 'Blood loss', ci_h_reflexOn: 'Baroreflex working', ci_h_start: 'Run', ci_h_restart: 'Restart',
  ci_h_speed: 'Time accelerated ×{k}', ci_h_now: 'Now', ci_h_base: 'Baseline', ci_h_prev: 'dashed — previous run',
  ci_h_sum: 'Result: HR {hr0} → <b>{hr1}</b> ({dhr}); BP {s0}/{d0} → <b>{s1}/{d1}</b>; TPR {tp}%; CO {cp}% of baseline.',
  ci_h_ev_ortho: 'stands up', ci_h_ev_bleed: 'blood loss', ci_h_ev_exercise: 'exercise', ci_h_ev_aschner: 'eyeball pressure',
  ci_h_trP: 'BP, mmHg', ci_h_trHR: 'HR, bpm', ci_h_trR: 'TPR and CO, % of baseline',
  ci_h_arcH: 'Reflex arc (thickness and brightness = activity)', ci_h_how: 'What happens',
  ci_h_bedTask: 'Tap a segment of the vascular bed. Volume flow Q is the same in every segment; linear velocity v = Q / S.',
  ci_h_bedCo: 'Cardiac output (volume flow)', ci_h_bedP: 'Pressure, mmHg', ci_h_bedV: 'Linear velocity v, cm/s', ci_h_bedS: 'Total cross-section S, cm²',
  ci_h_bedLog: 'logarithmic scale', ci_h_bedMean: 'mean', ci_h_bedPulse: 'pulsations',
  ci_h_bedInfo: 'Pressure at the start ≈ <b>{p0}</b>, at the end ≈ <b>{p1}</b> mmHg. Velocity v ≈ <b>{v}</b> cm/s. Cross-section ≈ <b>{s}</b> cm².',
  ci_h_bedSum: 'Aortic MAP ≈ <b>{map}</b>; pressure drop across arterioles — <b>{dp}</b> mmHg ({pc}% of total); pressure at capillary entry ≈ <b>{pc0}</b>.',
  ci_h_bedTbl: 'Summary: mean pressure at segment start and linear velocity',
});

const TPR0 = HEMO.map0 / (HEMO.hr0 * HEMO.sv0 / 1000);      // мм рт. ст.·мин/л
/** Расчёт гемодинамики без рефлексов. */
function hemoCalc({ hr, sv, r, eta }) {
  const sh = HEMO.arteriolarShare, kArt = 1 / r ** 4;
  const tpr = TPR0 * eta * (sh * kArt + (1 - sh));
  const co = sv * hr / 1000, map = co * tpr, pp = sv / HEMO.compliance;
  return { co, tpr, tprDyn: tpr * HEMO.dynFactor, map, pp, sad: map + pp * 2 / 3, dad: map - pp / 3, kArt, kTpr: eta * (sh * kArt + (1 - sh)) };
}
/** Форма пульсовой волны давления (модель): 0…1 от ДАД до САД. tt — время от начала систолы, с. */
function pulseShape(tt, RR) {
  const Ts = 0.36 * Math.sqrt(RR), tr = 0.09, tn = 0.06, tau = 0.45;
  if (tt < tr) return Math.sin(Math.PI / 2 * tt / tr);
  if (tt < Ts) return 1 - 0.35 * ((tt - tr) / (Ts - tr)) ** 1.2;
  if (tt < Ts + tn) { const u = (tt - Ts) / tn; return 0.65 - 0.07 * Math.sin(Math.PI * u) + 0.0 * u; }
  const a = Math.exp(-(tt - Ts - tn) / tau), b = Math.exp(-(RR - Ts - tn) / tau);
  return 0.65 * clamp((a - b) / (1 - b), 0, 1);
}
/** Модель барорефлекса для сценариев. opt: { reflex, pct }. */
function makeBaroSim(scId, opt = {}) {
  const R = HEMO.reflex, sc = HEMO.scenarios.find((x) => x.id === scId);
  const st = { t: 0, s: 0, v: 0, pre: 1, tprL: 1, cen: 0, con: 0, vag: 0, sp: R.setpoint };
  function targets(tt) {
    const e = sc.events, on = tt >= e.at, tg = { pre: 1, tprL: 1, cen: 0, con: 0, vag: 0, sp: R.setpoint, tau: 2 };
    if (sc.id === 'ortho' && on) { tg.pre = e.preload; tg.tau = e.tau; }
    if (sc.id === 'bleed') {
      const lv = sc.levels.find((l) => l.pct === (opt.pct ?? 20)) ?? sc.levels[1];
      tg.pre = 1 - (1 - lv.preload) * clamp((tt - e.at) / (e.until - e.at), 0, 1); tg.tau = 1;
    }
    if (sc.id === 'exercise' && on) { Object.assign(tg, { pre: e.preload, tprL: e.tprLocal, cen: e.central, con: e.contr, sp: e.setpoint, tau: e.tau }); }
    if (sc.id === 'aschner' && on && tt < e.until) { tg.vag = e.vagal; tg.tau = 1; }
    return tg;
  }
  function out() {
    const pEff = st.pre + R.venS * Math.max(0, st.s) * (1 - st.pre);
    const sv = HEMO.sv0 * Math.pow(pEff, R.starling) * (1 + R.contrS * st.s + st.con);
    const hr = clamp(HEMO.hr0 * (1 + R.hrS * st.s + R.hrV * st.v + st.cen - st.vag), 35, 200);
    const tpr = TPR0 * st.tprL * (1 + R.tprS * st.s);
    const co = sv * hr / 1000, map = co * tpr, pp = sv / HEMO.compliance;
    return { t: st.t, hr, sv, tpr, co, map, sad: map + pp * 2 / 3, dad: map - pp / 3, s: st.s, v: st.v, vag: st.vag, cen: st.cen };
  }
  function step(dt) {
    const tg = targets(st.t), k = 1 - Math.exp(-dt / tg.tau);
    for (const key of ['pre', 'tprL', 'cen', 'con', 'vag', 'sp']) st[key] += (tg[key] - st[key]) * k;
    const o = out(), e = (o.map - st.sp) / st.sp, on = opt.reflex !== false;
    const sT = on ? clamp(-R.kS * e, R.sMin, R.sMax) : 0, vT = on ? clamp(-R.kV * e, R.vMin, R.vMax) : 0;
    st.s += (sT - st.s) * (1 - Math.exp(-dt / R.tauS));
    st.v += (vT - st.v) * (1 - Math.exp(-dt / R.tauV));
    st.t += dt;
  }
  return { sc, st, step, out };
}
/** Прогнать сценарий до конца и вернуть исходные и конечные значения (для теста). */
function runScenario(id, opt = {}) {
  const m = makeBaroSim(id, opt), o0 = m.out();
  let minMap = o0.map, minHr = o0.hr, maxHr = o0.hr;
  while (m.st.t < m.sc.dur) { m.step(0.05); const o = m.out(); minMap = Math.min(minMap, o.map); minHr = Math.min(minHr, o.hr); maxHr = Math.max(maxHr, o.hr); }
  return { base: o0, end: m.out(), minMap, minHr, maxHr };
}

BUILD.hemodyn = function buildHemo() {
  const el = h(`<div class="layout-2 ci-h">
    <section class="bench">
      <fieldset class="chips ci-mode ci-hmode">
        <label><input type="radio" name="ci-hm" value="model" checked> <span data-i18n="ci_h_mModel"></span></label>
        <label><input type="radio" name="ci-hm" value="reflex"> <span data-i18n="ci_h_mReflex"></span></label>
        <label><input type="radio" name="ci-hm" value="bed"> <span data-i18n="ci_h_mBed"></span></label>
      </fieldset>
      <div class="ci-hm" data-m="model">
        <p class="task" data-i18n="ci_h_taskModel"></p>
        <canvas class="ci-mon"></canvas>
        <div class="ci-h-row"><svg class="ci-vessel" viewBox="0 0 200 150"></svg><div class="ci-calc"></div></div>
      </div>
      <div class="ci-hm" data-m="reflex" hidden>
        <div class="ci-rf-grid">
          <div><canvas class="ci-trend"></canvas><p class="ci-legend ci-trend-leg"></p></div>
          <div><div class="h" data-i18n="ci_h_arcH"></div><svg class="ci-arc" viewBox="0 0 430 324"></svg></div>
        </div>
      </div>
      <div class="ci-hm" data-m="bed" hidden>
        <p class="task" data-i18n="ci_h_bedTask"></p>
        <div class="ci-bed-wrap"><svg class="ci-bed"></svg></div>
      </div>
      <p class="ci-legend" data-i18n="ci_model"></p>
    </section>
    <aside class="panel">
      <div class="ci-hp" data-m="model">
        <div class="ci-sls"></div>
        <button type="button" class="ghost-btn ci-h-reset" data-i18n="ci_h_reset"></button>
        <div class="card ci-q"><div class="h" data-i18n="ci_h_qH"></div><p class="ci-q-text"></p>
          <div class="ci-fields ci-q-fields"></div>
          <div class="row"><button type="button" class="primary ci-q-check" data-i18n="check"></button>
          <button type="button" class="ghost-btn ci-q-new" data-i18n="ci_h_qNew"></button></div>
          <div class="ci-q-res"></div><p class="q-score ci-q-score"></p></div>
      </div>
      <div class="ci-hp" data-m="reflex" hidden>
        <fieldset class="chips stack ci-scen"><legend data-i18n="ci_h_scen"></legend></fieldset>
        <fieldset class="chips ci-loss"><legend data-i18n="ci_h_loss"></legend></fieldset>
        <label class="ci-chk"><input type="checkbox" class="ci-reflex" checked> <span data-i18n="ci_h_reflexOn"></span></label>
        <div class="row"><button type="button" class="primary ci-run" data-i18n="ci_h_start"></button><span class="muted ci-speed"></span></div>
        <table class="ci-table ci-vals"></table>
        <div class="ci-sum"></div>
        <div class="h" data-i18n="ci_h_how"></div><ol class="ci-expl"></ol>
      </div>
      <div class="ci-hp" data-m="bed" hidden>
        <div class="ci-bed-sls"></div>
        <div class="ci-bed-sum"></div>
        <div class="card ci-bed-info"></div>
        <div class="h" data-i18n="ci_h_bedTbl"></div><table class="ci-table ci-bed-tbl"></table>
      </div>
    </aside>
  </div>`);
  const $ = (s) => el.querySelector(s);
  let mode = 'model';
  el.querySelectorAll('.ci-hmode input').forEach((i) => i.addEventListener('change', () => setMode(i.value)));
  function setMode(m) {
    mode = m;
    el.querySelectorAll('.ci-hmode input').forEach((i) => { i.checked = i.value === m; });
    el.querySelectorAll('.ci-hm, .ci-hp').forEach((x) => { x.hidden = x.dataset.m !== m; });
    if (m === 'bed') drawBed();
    if (m === 'reflex') drawTrend();
  }

  /* ---------- A. модель МОК × ОПСС */
  const sl = {
    hr: slider({ key: 'ci_h_hr', min: HEMO.ranges.hr[0], max: HEMO.ranges.hr[1], step: 1, value: HEMO.hr0, unit: 'ci_bpm' }),
    sv: slider({ key: 'ci_h_sv', min: HEMO.ranges.sv[0], max: HEMO.ranges.sv[1], step: 1, value: HEMO.sv0, unit: 'ci_ml' }),
    r: slider({ key: 'ci_h_r', min: HEMO.ranges.r[0], max: HEMO.ranges.r[1], step: 0.01, value: 1, dec: 2 }),
    eta: slider({ key: 'ci_h_eta', min: HEMO.ranges.eta[0], max: HEMO.ranges.eta[1], step: 0.05, value: 1, dec: 2 }),
  };
  Object.values(sl).forEach((s) => { $('.ci-sls').append(s); s.input.addEventListener('input', updModel); });
  $('.ci-h-reset').addEventListener('click', () => { sl.hr.set(HEMO.hr0); sl.sv.set(HEMO.sv0); sl.r.set(1); sl.eta.set(1); updModel(); });
  const par = () => ({ hr: +sl.hr.input.value, sv: +sl.sv.input.value, r: +sl.r.input.value, eta: +sl.eta.input.value });
  // сечение сосуда
  const ves = $('.ci-vessel');
  sv('circle', { cx: 70, cy: 70, r: 50, fill: 'none', stroke: '#93A7BE', 'stroke-dasharray': '4 4' }, ves);
  const vWall = sv('circle', { cx: 70, cy: 70, r: 56, fill: '#8E3B47' }, ves);
  const vLumen = sv('circle', { cx: 70, cy: 70, r: 50, fill: '#D94A5A' }, ves);
  const vTxt1 = sv('text', { x: 140, y: 52, class: 'ci-svg-lbl' }, ves), vTxt2 = sv('text', { x: 140, y: 72, class: 'ci-svg-lbl ci-svg-big' }, ves);
  const vTxt3 = sv('text', { x: 140, y: 92, class: 'ci-svg-lbl' }, ves);
  sv('text', { x: 70, y: 144, 'text-anchor': 'middle', class: 'ci-svg-lbl', 'data-i18n': 'ci_h_vesselN' }, ves).textContent = t('ci_h_vesselN');
  let cur = hemoCalc(par());
  function updModel() {
    const p = par(); cur = hemoCalc(p);
    vLumen.setAttribute('r', (50 * p.r).toFixed(1)); vWall.setAttribute('r', (50 * p.r + 6 + 4 * (1 - p.r)).toFixed(1));
    vTxt1.textContent = `r = ${fmt(p.r, 2)} r₀`; vTxt2.textContent = `R × ${fmt(cur.kArt, 2)}`; vTxt3.textContent = `1 / r⁴`;
    const sh = HEMO.arteriolarShare;
    $('.ci-calc').innerHTML = `<p>${t('ci_h_f1', { sv: p.sv, hr: p.hr, co: fmt(cur.co, 2) })}</p>
      <p>${t('ci_h_f2', { sh: fmt(sh, 1), sh2: fmt(1 - sh, 1), tpr: Math.round(cur.tprDyn), tprm: fmt(cur.tpr, 1) })}</p>
      <p>${t('ci_h_f3', { co: fmt(cur.co, 2), tprm: fmt(cur.tpr, 1), map: Math.round(cur.map) })}</p>
      <p>${t('ci_h_f4', { sv: p.sv, c: fmt(HEMO.compliance, 1), pp: Math.round(cur.pp), sad: Math.round(cur.sad), dad: Math.round(cur.dad) })}</p>
      <p class="ci-pois">${t('ci_h_pois', { r: fmt(p.r, 2), k: fmt(cur.kArt, 2), kt: fmt(cur.kTpr, 2) })}</p>`;
  }
  // монитор: развёртка пульсовой волны
  const mon = { buf: [], x: 0, beatT: 0, tt: 0, rr: 60 / HEMO.hr0, w: 0 };
  function drawMonitor(dt) {
    const f = fitCanvas($('.ci-mon')); if (!f) return;
    const { ctx, w, h: H } = f, narrow = w < 560;
    const gx0 = 44, gw = narrow ? w - gx0 - 8 : w - gx0 - 190, top = narrow ? 52 : 10, bot = H - 22;
    if (mon.w !== gw) { mon.w = gw; mon.buf = new Array(Math.max(1, Math.round(gw))).fill(null); mon.x = 0; }
    const sweep = 6, pxs = gw / sweep;
    let adv = dt * pxs;
    while (adv > 0) {
      const d = Math.min(1, adv); adv -= d; const ds = d / pxs;
      mon.tt += ds; if (mon.tt - mon.beatT >= mon.rr) { mon.beatT = mon.tt; mon.rr = 60 / par().hr; }
      mon.x = (mon.x + d) % gw;
      const xi = Math.floor(mon.x);
      mon.buf[xi] = cur.dad + (cur.sad - cur.dad) * pulseShape(mon.tt - mon.beatT, mon.rr);
      for (let k = 1; k <= 10; k++) mon.buf[(xi + k) % mon.buf.length] = null;     // стирающая полоса
    }
    const pmax = 200, Y = (p) => top + (1 - p / pmax) * (bot - top);
    ctx.fillStyle = cssv('--bench-2'); ctx.fillRect(0, 0, w, H);
    ctx.font = '11px Consolas, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let p = 0; p <= pmax; p += 20) {
      ctx.strokeStyle = p % 40 ? cssv('--tr-grid') : cssv('--tr-grid-2'); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx0, Y(p)); ctx.lineTo(gx0 + gw, Y(p)); ctx.stroke();
      if (p % 40 === 0) { ctx.fillStyle = cssv('--bench-soft'); ctx.fillText(p, gx0 - 6, Y(p)); }
    }
    ctx.strokeStyle = cssv('--tr-red'); ctx.lineWidth = 2; ctx.beginPath(); let pen = false;
    mon.buf.forEach((v, i) => { if (v == null) { pen = false; return; } const X = gx0 + i, yy = Y(v); if (pen) ctx.lineTo(X, yy); else { ctx.moveTo(X, yy); pen = true; } });
    ctx.stroke();
    ctx.fillStyle = cssv('--bench-soft'); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(t('ci_mmhg'), gx0 + 4, top + 12);
    const items = [
      [t('ci_h_bp'), `${Math.round(cur.sad)}/${Math.round(cur.dad)}`, `(${Math.round(cur.map)})`, '--tr-red'],
      [t('ci_h_hr'), `${par().hr}`, t('ci_bpm'), '--tr-ecg'],
      [t('ci_h_co'), fmt(cur.co, 1), t('ci_lmin'), '--tr-blue'],
      [t('ci_h_tpr'), `${Math.round(cur.tprDyn)}`, '', '--tr-amber'],
    ];
    if (narrow) {
      items.forEach((it, i) => {
        const x = 8 + (i % 2) * (w / 2), y = 18 + Math.floor(i / 2) * 22;
        ctx.fillStyle = cssv(it[3]); ctx.font = '12px Segoe UI, sans-serif'; ctx.fillText(it[0], x, y);
        ctx.font = 'bold 15px Consolas, monospace'; ctx.fillText(`${it[1]} ${it[2]}`, x + 50, y);
      });
    } else {
      items.forEach((it, i) => {
        const x = w - 178, y = 26 + i * ((H - 30) / 4);
        ctx.fillStyle = cssv(it[3]); ctx.font = '12px Segoe UI, sans-serif'; ctx.fillText(it[0], x, y);
        ctx.font = 'bold 24px Consolas, monospace'; ctx.fillText(it[1], x, y + 26); const wv = ctx.measureText(it[1]).width;
        ctx.font = '12px Consolas, monospace'; ctx.fillText(it[2], x + wv + 6, y + 26);
      });
    }
  }
  // задачи
  const Q = { cur: null, ok: 0, n: 0, answered: false };
  function newQ() {
    const type = rndi(1, 3); let q;
    if (type === 1) {
      const hr = rndi(55, 110), svv = rndi(50, 95), tpr = rndi(10, 18) * 100;
      const co = Math.round(hr * svv / 100) / 10;            // л/мин, 1 знак
      q = { type, v: { hr, sv: svv, tpr }, ans: [co, co * tpr / 80], tol: [{ abs: 0.1 }, { rel: 0.03, abs: 1 }], units: ['ci_h_unitCo', 'ci_h_unitMap'] };
    } else if (type === 2) {
      const p = [10, 15, 20, 25, 30, 50][rndi(0, 5)], r = 1 - p / 100;
      q = { type, v: { p, r }, ans: [1 / r ** 4], tol: [{ rel: 0.03 }], units: ['ci_h_unitK'] };
    } else {
      const map = rndi(75, 120), co = rndi(35, 80) / 10;
      q = { type, v: { map, co }, ans: [map / co * 80], tol: [{ rel: 0.03 }], units: ['ci_h_unitTpr'] };
    }
    Q.cur = q; Q.answered = false; Q.res = null;
    $('.ci-q-fields').innerHTML = q.units.map((u, i) => `<label><span data-i18n="${u}">${t(u)}</span><input class="num" data-i="${i}" inputmode="decimal" autocomplete="off"></label>`).join('');
    renderQ();
  }
  function renderQ() {
    const q = Q.cur, v = q.v;
    const vars = q.type === 1 ? { hr: v.hr, sv: v.sv, tpr: v.tpr } : q.type === 2 ? { p: v.p } : { map: v.map, co: fmt(v.co, 1) };
    $('.ci-q-text').textContent = t(`ci_h_q${q.type}`, vars);
    if (!Q.res) { $('.ci-q-res').innerHTML = ''; } else {
      const a = q.type === 1 ? t('ci_h_a1', { sv: v.sv, hr: v.hr, co: fmt(q.ans[0], 1), tpr: v.tpr, map: Math.round(q.ans[1]) })
        : q.type === 2 ? t('ci_h_a2', { r: fmt(v.r, 2), k: fmt(q.ans[0], 2) }) : t('ci_h_a3', { map: v.map, co: fmt(v.co, 1), tpr: Math.round(q.ans[0]) });
      $('.ci-q-res').innerHTML = `<div class="result ${Q.res.ok ? 'ok' : 'bad'}"><h3>${t(Q.res.ok ? 'right' : 'wrong')}</h3><p>${t('ci_h_ans')}: ${esc(a)}</p></div>`;
    }
    $('.ci-q-score').innerHTML = Q.n ? scoreText(Q.ok, Q.n) : '';
  }
  function checkQ() {
    const q = Q.cur, ins = [...el.querySelectorAll('.ci-q-fields input')].map((i) => parseNum(i.value));
    if (ins.some((x) => !Number.isFinite(x))) return;
    const ok = q.ans.every((a, i) => Math.abs(ins[i] - a) <= (q.tol[i].abs ?? 0) + (q.tol[i].rel ?? 0) * Math.abs(a) + 1e-9);
    if (!Q.answered) { Q.n++; if (ok) Q.ok++; Q.answered = true; }
    Q.res = { ok }; renderQ();
  }
  $('.ci-q-check').addEventListener('click', checkQ);
  $('.ci-q-new').addEventListener('click', newQ);

  /* ---------- B. барорефлекс */
  const RF = { id: 'ortho', pct: 20, reflex: true, sim: null, acc: 0, samples: [], prev: null, running: false, done: false, sampAcc: 0 };
  function scenChips() {
    $('.ci-scen').innerHTML = `<legend>${t('ci_h_scen')}</legend>` + HEMO.scenarios.map((s) =>
      `<label><input type="radio" name="ci-scen" value="${s.id}" ${s.id === RF.id ? 'checked' : ''}> ${esc(tr(s))}</label>`).join('');
    const lv = HEMO.scenarios.find((s) => s.id === 'bleed').levels;
    $('.ci-loss').innerHTML = `<legend>${t('ci_h_loss')}</legend>` + lv.map((l) =>
      `<label><input type="radio" name="ci-loss" value="${l.pct}" ${l.pct === RF.pct ? 'checked' : ''}> <span class="num">${l.pct} %</span></label>`).join('');
    $('.ci-loss').hidden = RF.id !== 'bleed';
    el.querySelectorAll('.ci-scen input').forEach((i) => i.addEventListener('change', () => { RF.id = i.value; RF.prev = null; $('.ci-loss').hidden = RF.id !== 'bleed'; resetRun(); }));
    el.querySelectorAll('.ci-loss input').forEach((i) => i.addEventListener('change', () => { RF.pct = +i.value; resetRun(); }));
  }
  $('.ci-reflex').addEventListener('change', (e) => { RF.reflex = e.target.checked; resetRun(); });
  $('.ci-run').addEventListener('click', () => { if (RF.running || RF.done) resetRun(); RF.running = true; relabelRun(); });
  function resetRun() {
    if (RF.done && RF.samples.length) RF.prev = { id: RF.id, samples: RF.samples };
    if (RF.prev && RF.prev.id !== RF.id) RF.prev = null;
    RF.sim = makeBaroSim(RF.id, { reflex: RF.reflex, pct: RF.pct }); RF.acc = 0; RF.sampAcc = 0;
    RF.samples = [RF.sim.out()]; RF.running = false; RF.done = false;
    relabelRun(); renderExpl(); drawTrend(); updVals(); updArc(0);
  }
  function relabelRun() {
    const sc = HEMO.scenarios.find((s) => s.id === RF.id);
    $('.ci-run').textContent = t(RF.running || RF.done ? 'ci_h_restart' : 'ci_h_start');
    $('.ci-speed').textContent = t('ci_h_speed', { k: fmt(sc.speed, 1).replace(/[.,]0$/, '') });
  }
  function renderExpl() {
    const sc = HEMO.scenarios.find((s) => s.id === RF.id);
    $('.ci-expl').innerHTML = sc.text[lang === 'en' ? 'en' : 'ru'].map((x) => `<li>${esc(x)}</li>`).join('');
  }
  function updVals() {
    const o = RF.samples[RF.samples.length - 1], b = RF.samples[0];
    const row = (name, f, unit) => `<tr><td>${name}</td><td class="num">${f(b)}</td><td class="num"><b>${f(o)}</b></td><td>${unit}</td></tr>`;
    $('.ci-vals').innerHTML = `<tr><th></th><th>${t('ci_h_base')}</th><th>${t('ci_h_now')}</th><th></th></tr>`
      + row(t('ci_h_bp'), (x) => `${Math.round(x.sad)}/${Math.round(x.dad)}`, t('ci_mmhg'))
      + row(t('ci_h_map'), (x) => Math.round(x.map), t('ci_mmhg'))
      + row(t('ci_h_hr'), (x) => Math.round(x.hr), t('ci_bpm'))
      + row(t('ci_h_sv'), (x) => Math.round(x.sv), t('ci_ml'))
      + row(t('ci_h_co'), (x) => fmt(x.co, 1), t('ci_lmin'))
      + row(t('ci_h_tpr'), (x) => Math.round(x.tpr * HEMO.dynFactor), t('ci_dyn'));
    if (RF.done) {
      const dhr = Math.round(o.hr) - Math.round(b.hr);
      $('.ci-sum').innerHTML = `<div class="result"><p>${t('ci_h_sum', { hr0: Math.round(b.hr), hr1: Math.round(o.hr), dhr: (dhr > 0 ? '+' : '') + dhr,
        s0: Math.round(b.sad), d0: Math.round(b.dad), s1: Math.round(o.sad), d1: Math.round(o.dad), tp: Math.round(o.tpr / b.tpr * 100), cp: Math.round(o.co / b.co * 100) })}</p></div>`;
    } else $('.ci-sum').innerHTML = '';
  }
  function stepRun(dt) {
    if (!RF.running) return;
    const sc = RF.sim.sc; RF.acc += dt * sc.speed;
    let changed = false;
    while (RF.acc >= 0.05 && RF.sim.st.t < sc.dur) {
      RF.sim.step(0.05); RF.acc -= 0.05; RF.sampAcc += 0.05;
      if (RF.sampAcc >= 0.25 - 1e-9) { RF.sampAcc = 0; RF.samples.push(RF.sim.out()); changed = true; }
    }
    if (RF.sim.st.t >= sc.dur - 1e-9) { RF.running = false; RF.done = true; relabelRun(); changed = true; }
    if (changed) { drawTrend(); updVals(); }
  }
  function drawTrend() {
    const f = fitCanvas($('.ci-trend')); if (!f) return;
    const { ctx, w, h: H } = f, sc = HEMO.scenarios.find((s) => s.id === RF.id), b = RF.samples[0];
    ctx.fillStyle = cssv('--bench-2'); ctx.fillRect(0, 0, w, H);
    const L = 40, Rm = 10, gap = 22, n = 3, ph = (H - 22 - gap * n) / n;
    const X = (tt) => L + tt / sc.dur * (w - L - Rm);
    const panels = [
      { key: 'ci_h_trP', lo: 20, hi: 180, step: 40 },
      { key: 'ci_h_trHR', lo: 40, hi: 160, step: 40 },
      { key: 'ci_h_trR', lo: 0, hi: 300, step: 100 },
    ];
    ctx.font = '11px Consolas, monospace';
    panels.forEach((p, i) => {
      const y0 = gap + i * (ph + gap), Y = (v) => y0 + (1 - (clamp(v, p.lo, p.hi) - p.lo) / (p.hi - p.lo)) * ph;
      p.Y = Y;
      ctx.fillStyle = cssv('--bench-soft'); ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.font = '12px Segoe UI, sans-serif';
      ctx.fillText(t(p.key), L, y0 - 4);
      ctx.font = '11px Consolas, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (let v = p.lo; v <= p.hi; v += p.step) {
        ctx.strokeStyle = cssv('--tr-grid-2'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(w - Rm, Y(v)); ctx.stroke();
        ctx.fillStyle = cssv('--bench-soft'); ctx.fillText(v, L - 5, Y(v));
      }
    });
    // время и событие
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = cssv('--bench-soft');
    for (let tt = 0; tt <= sc.dur; tt += 10) ctx.fillText(`${tt}`, X(tt), H - 18);
    ctx.textAlign = 'right'; ctx.fillText(t('ci_s'), L - 5, H - 18);
    const ev = sc.events;
    ctx.strokeStyle = cssv('--tr-amber'); ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
    const evx = [ev.at, ev.until].filter((x) => x != null);
    evx.forEach((tt) => { ctx.beginPath(); ctx.moveTo(X(tt), gap); ctx.lineTo(X(tt), H - 22); ctx.stroke(); });
    ctx.setLineDash([]);
    ctx.fillStyle = cssv('--tr-amber'); ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = '12px Segoe UI, sans-serif';
    ctx.fillText(t(`ci_h_ev_${sc.id}`), X(ev.at) + 4, gap + 2);
    const series = (arr, fn, Y, col, width = 2, dash = []) => {
      ctx.strokeStyle = col; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.beginPath();
      arr.forEach((o, i) => { const x = X(o.t), y = Y(fn(o)); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.stroke(); ctx.setLineDash([]);
    };
    const [pP, pH, pR] = panels, red = cssv('--tr-red');
    const drawSet = (arr, ghost) => {
      if (!arr.length) return;
      const a = ghost ? 0.45 : 1, dash = ghost ? [5, 4] : [];
      ctx.globalAlpha = a;
      if (!ghost) {
        ctx.fillStyle = 'rgba(255,90,106,0.18)'; ctx.beginPath();
        arr.forEach((o, i) => { const x = X(o.t), y = pP.Y(o.sad); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
        for (let i = arr.length - 1; i >= 0; i--) ctx.lineTo(X(arr[i].t), pP.Y(arr[i].dad));
        ctx.closePath(); ctx.fill();
      }
      series(arr, (o) => o.sad, pP.Y, red, 1.2, dash); series(arr, (o) => o.dad, pP.Y, red, 1.2, dash);
      series(arr, (o) => o.map, pP.Y, '#FFFFFF', 2, dash);
      series(arr, (o) => o.hr, pH.Y, cssv('--tr-ecg'), 2, dash);
      series(arr, (o) => o.tpr / b.tpr * 100, pR.Y, cssv('--tr-amber'), 2, dash);
      series(arr, (o) => o.co / b.co * 100, pR.Y, cssv('--tr-blue'), 2, dash);
      ctx.globalAlpha = 1;
    };
    if (RF.prev && RF.prev.id === RF.id) drawSet(RF.prev.samples, true);
    drawSet(RF.samples, false);
    $('.ci-trend-leg').innerHTML = `<span style="color:var(--tr-red)">■</span> ${t('ci_h_bp')} &nbsp; <span style="color:#fff">━</span> ${t('ci_h_map')} &nbsp; <span style="color:var(--tr-ecg)">━</span> ${t('ci_h_hr')} &nbsp; <span style="color:var(--tr-amber)">━</span> ${t('ci_h_tpr')} &nbsp; <span style="color:var(--tr-blue)">━</span> ${t('ci_h_co')}${RF.prev && RF.prev.id === RF.id ? ` &nbsp; · ${t('ci_h_prev')}` : ''}`;
  }
  // рефлекторная дуга
  const arc = $('.ci-arc');
  const BW = 126, BH = 56, cx = [6, 152, 298];
  const NODES = {
    sinus: [cx[0], 6], aorta: [cx[0], 104], n5: [cx[2], 6], nts: [cx[1], 56], vagc: [cx[2], 104],
    vmc: [cx[1], 160], symp: [cx[1], 262], heart: [cx[2], 262], vessels: [cx[0], 262],
  };
  const COL = { aff: '#FFC24A', vag: '#6FB7FF', sym: '#FF5A6A', inh: '#C49BFF' };
  const EDGES = [
    { id: 'n9', a: 'sinus', b: 'nts', c: 'aff', lbl: 'IX', from: 'r', to: 'l' },
    { id: 'n10a', a: 'aorta', b: 'nts', c: 'aff', lbl: 'X', from: 'r', to: 'l' },
    { id: 'n5', a: 'n5', b: 'vagc', c: 'aff', lbl: 'V', from: 'b', to: 't' },
    { id: 'nv', a: 'nts', b: 'vagc', c: 'vag', lbl: '+', from: 'r', to: 'l' },
    { id: 'nm', a: 'nts', b: 'vmc', c: 'inh', lbl: '−', from: 'b', to: 't' },
    { id: 'ms', a: 'vmc', b: 'symp', c: 'sym', lbl: '', from: 'b', to: 't' },
    { id: 'sh', a: 'symp', b: 'heart', c: 'sym', lbl: '', from: 'r', to: 'l' },
    { id: 'sv', a: 'symp', b: 'vessels', c: 'sym', lbl: '', from: 'l', to: 'r' },
    { id: 'vh', a: 'vagc', b: 'heart', c: 'vag', lbl: 'X', from: 'b', to: 't' },
  ];
  sv('defs', {}, arc).innerHTML = Object.entries(COL).map(([k, c]) =>
    `<marker id="ci-ar-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`).join('');
  const anchor = (n, side) => { const [x, y] = NODES[n]; return side === 'r' ? [x + BW, y + BH / 2] : side === 'l' ? [x, y + BH / 2] : side === 't' ? [x + BW / 2, y] : [x + BW / 2, y + BH]; };
  const edgeEls = {};
  for (const e of EDGES) {
    const [x1, y1] = anchor(e.a, e.from), [x2, y2] = anchor(e.b, e.to);
    const d = (e.from === 'r' || e.from === 'l') && (e.to === 'r' || e.to === 'l')
      ? `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}` : `M${x1},${y1} C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}`;
    const p = sv('path', { d, fill: 'none', stroke: COL[e.c], 'stroke-width': 3, 'stroke-dasharray': '7 6', 'marker-end': `url(#ci-ar-${e.c})` }, arc);
    let tl = null;
    if (e.lbl) tl = sv('text', { x: (x1 + x2) / 2 + 4, y: (y1 + y2) / 2 - 5, class: 'ci-arc-edge', fill: COL[e.c] }, arc);
    if (tl) tl.textContent = e.lbl;
    edgeEls[e.id] = { p, e, off: 0, act: 0.5 };
  }
  const nodeEls = {};
  for (const [id, [x, y]] of Object.entries(NODES)) {
    const g = sv('g', { class: 'ci-arc-node' }, arc);
    const r = sv('rect', { x, y, width: BW, height: BH, rx: 8 }, g);
    const tx = sv('text', { x: x + BW / 2, y: y + 17, 'text-anchor': 'middle' }, g);
    nodeEls[id] = { g, r, tx, x, y };
  }
  const NODE_TXT = { sinus: 'sinus', aorta: 'aorta', n5: 'n5', nts: 'nts', vagc: 'vagc', vmc: 'vmc', symp: 'symp', heart: 'heart', vessels: 'vessels' };
  function wrap(s, n) { const out = []; let line = ''; for (const w of s.split(' ')) { if ((line + ' ' + w).trim().length > n && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); } if (line) out.push(line); return out; }
  function relabelArc() {
    for (const [id, ne] of Object.entries(nodeEls)) {
      const a = HEMO.arc[NODE_TXT[id]], lines = wrap(tr(a), 19).slice(0, a.la ? 2 : 3);
      ne.tx.innerHTML = '';
      lines.forEach((ln, i) => { sv('tspan', { x: ne.x + BW / 2, dy: i ? 14 : 0 }, ne.tx).textContent = ln; });
      if (a.la) { const ts = sv('tspan', { x: ne.x + BW / 2, dy: 15, class: 'la ci-arc-la' }, ne.tx); ts.textContent = a.la; }
      const nl = lines.length + (a.la ? 1 : 0);
      ne.tx.setAttribute('y', ne.y + BH / 2 - (nl - 1) * 7 + 4);
    }
  }
  function updArc(dt) {
    const o = RF.samples[RF.samples.length - 1] ?? RF.sim?.out(); if (!o) return;
    const sp = HEMO.reflex.setpoint, on = RF.reflex;
    const baro = clamp((o.map - 40) / (sp - 40) * 0.55, 0.05, 1);
    const vag = clamp(0.45 + (on ? o.v : 0) + o.vag * 1.2 - o.cen * 0.4, 0.05, 1);
    const sym = clamp(0.45 + (on ? o.s : 0) + o.cen * 0.4, 0.05, 1);
    const act = { n9: baro, n10a: baro, n5: o.vag > 0.02 ? 0.4 + o.vag : 0, nv: on ? baro : 0.12, nm: on ? baro : 0.12, ms: sym, sh: sym, sv: sym, vh: vag };
    for (const [id, ee] of Object.entries(edgeEls)) {
      const a = act[id] ?? 0.5; ee.act = a;
      ee.off -= dt * (10 + 70 * a);
      ee.p.setAttribute('stroke-dashoffset', ee.off.toFixed(1));
      ee.p.setAttribute('stroke-width', (1.2 + 5 * a).toFixed(2));
      ee.p.setAttribute('opacity', (0.18 + 0.82 * a).toFixed(2));
    }
    nodeEls.n5.g.setAttribute('opacity', RF.id === 'aschner' ? 1 : 0.35);
  }
  /* ---------- C. отделы сосудистого русла */
  const B = { co: HEMO.hr0 * HEMO.sv0 / 1000, r: 1, sel: 'artl' };
  const bsl = {
    co: slider({ key: 'ci_h_bedCo', min: 2, max: 20, step: 0.1, value: B.co, unit: 'ci_lmin', dec: 1 }),
    r: slider({ key: 'ci_h_r', min: HEMO.ranges.r[0], max: HEMO.ranges.r[1], step: 0.01, value: 1, dec: 2 }),
  };
  Object.values(bsl).forEach((s) => { $('.ci-bed-sls').append(s); s.input.addEventListener('input', () => { B.co = +bsl.co.input.value; B.r = +bsl.r.input.value; drawBed(); }); });
  function bedCalc() {
    const co0 = HEMO.hr0 * HEMO.sv0 / 1000, Rtot0 = (HEMO.map0 - HEMO.cvp) / co0;
    const R = HEMO.bed.map((s) => s.rShare * Rtot0 * (s.id === 'artl' ? 1 / B.r ** 4 : 1));
    const P = []; for (let k = 0; k <= R.length; k++) P.push(HEMO.cvp + B.co * R.slice(k).reduce((a, x) => a + x, 0));
    const Q = B.co * 1000 / 60;                                     // см³/с
    const v = HEMO.bed.map((s) => Q / s.area);
    const ppK = B.co / co0;                                          // пульсовые колебания ∝ УО (при той же ЧСС)
    return { P, v, ppK, Q };
  }
  function drawBed() {
    const svgB = $('.ci-bed'), W = Math.max(300, $('.ci-bed-wrap').clientWidth || 0);
    if (!$('.ci-bed-wrap').clientWidth) return;
    const narrow = W < 560, H = narrow ? 596 : 470;
    svgB.setAttribute('viewBox', `0 0 ${W} ${H}`); svgB.style.height = `${H}px`;
    svgB.innerHTML = '';
    const c = bedCalc(), n = HEMO.bed.length, L = 46, Rm = narrow ? 40 : 52;
    const cw = (W - L - Rm) / n, xb = (k) => L + k * cw, xc = (i) => L + (i + 0.5) * cw;
    const p0 = 16, p1 = narrow ? 210 : 200, labY = p1 + 8, q0 = narrow ? 336 : 262, q1 = H - 30;
    const Yp = (p) => p0 + (1 - clamp(p, 0, 140) / 140) * (p1 - p0);
    const Yl = (x) => q0 + (1 - (Math.log10(clamp(x, 0.01, 10000)) + 2) / 6) * (q1 - q0);       // 10⁻² … 10⁴
    // выделенный столбец
    HEMO.bed.forEach((s, i) => {
      const r = sv('rect', { x: xb(i), y: p0 - 6, width: cw, height: q1 - p0 + 10, class: 'ci-bed-col' + (s.id === B.sel ? ' sel' : ''), 'data-id': s.id, tabindex: 0, role: 'button', 'aria-label': tr(s) }, svgB);
      r.addEventListener('click', () => { B.sel = s.id; drawBed(); });
      r.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); B.sel = s.id; drawBed(); } });
    });
    // оси давления
    for (let p = 0; p <= 140; p += 20) {
      sv('line', { x1: L, y1: Yp(p), x2: W - Rm, y2: Yp(p), class: 'ci-grid' }, svgB);
      sv('text', { x: L - 6, y: Yp(p) + 4, class: 'ci-ax', 'text-anchor': 'end' }, svgB).textContent = p;
    }
    sv('text', { x: L, y: p0 - 4, class: 'ci-ax-t' }, svgB).textContent = t('ci_h_bedP');
    // пульсовая полоса
    const band = [], bandLo = [];
    HEMO.bed.forEach((s, i) => {
      const mid = (c.P[i] + c.P[i + 1]) / 2, a = (s.sys - s.dia) / 2 * c.ppK;
      band.push([xc(i), Yp(mid + a)]); bandLo.push([xc(i), Yp(mid - a)]);
    });
    const firstHalf = [[xb(0), Yp(c.P[0] + (HEMO.bed[0].sys - HEMO.bed[0].dia) / 2 * c.ppK)], ...band];
    const lowHalf = [...bandLo].reverse().concat([[xb(0), Yp(c.P[0] - (HEMO.bed[0].sys - HEMO.bed[0].dia) / 2 * c.ppK)]]);
    sv('path', { d: `M${firstHalf.map((p) => p.join(',')).join(' L')} L${lowHalf.map((p) => p.join(',')).join(' L')} Z`, class: 'ci-band' }, svgB);
    sv('path', { d: 'M' + c.P.map((p, k) => `${xb(k).toFixed(1)},${Yp(p).toFixed(1)}`).join(' L'), class: 'ci-pline' }, svgB);
    c.P.forEach((p, k) => sv('circle', { cx: xb(k), cy: Yp(p), r: 3, fill: '#FF5A6A' }, svgB));
    // подписи отделов
    HEMO.bed.forEach((s, i) => {
      const tx = sv('text', { x: xc(i), y: labY + 12, class: 'ci-bed-lbl' + (s.id === B.sel ? ' sel' : ''), 'text-anchor': narrow ? 'end' : 'middle' }, svgB);
      if (narrow) tx.setAttribute('transform', `rotate(-40 ${xc(i)} ${labY + 12})`);
      tx.textContent = tr(s);
    });
    // лог-шкала
    for (let e = -2; e <= 4; e++) {
      const v = 10 ** e;
      sv('line', { x1: L, y1: Yl(v), x2: W - Rm, y2: Yl(v), class: 'ci-grid' }, svgB);
      sv('text', { x: L - 6, y: Yl(v) + 4, class: 'ci-ax ci-ax-v', 'text-anchor': 'end' }, svgB).textContent = e < 0 ? String(v).replace('.', lang === 'ru' ? ',' : '.') : String(v);
      sv('text', { x: W - Rm + 5, y: Yl(v) + 4, class: 'ci-ax ci-ax-s' }, svgB).textContent = String(v);
    }
    sv('text', { x: L, y: q0 - (narrow ? 26 : 8), class: 'ci-ax-t ci-ax-v' }, svgB).textContent = `${t('ci_h_bedV')}`;
    sv('text', { x: W - Rm, y: q0 - 8, class: 'ci-ax-t ci-ax-s', 'text-anchor': 'end' }, svgB).textContent = `${t('ci_h_bedS')}`;
    sv('text', { x: (L + W - Rm) / 2, y: H - 8, class: 'ci-ax', 'text-anchor': 'middle' }, svgB).textContent = `(${t('ci_h_bedLog')})`;
    HEMO.bed.forEach((s, i) => sv('rect', { x: xc(i) - cw * 0.28, y: Yl(s.area), width: cw * 0.56, height: q1 - Yl(s.area), class: 'ci-sbar' }, svgB));
    sv('path', { d: 'M' + c.v.map((v, i) => `${xc(i).toFixed(1)},${Yl(v).toFixed(1)}`).join(' L'), class: 'ci-vline' }, svgB);
    c.v.forEach((v, i) => sv('circle', { cx: xc(i), cy: Yl(v), r: 4, class: 'ci-vdot' }, svgB));
    // панель
    const i = HEMO.bed.findIndex((s) => s.id === B.sel), s = HEMO.bed[i];
    const vf = (v) => fmt(v, v < 0.1 ? 3 : v < 1 ? 2 : v < 10 ? 1 : 0);
    $('.ci-bed-info').innerHTML = `<h3>${esc(tr(s))}</h3><p>${t('ci_h_bedInfo', { p0: Math.round(c.P[i]), p1: Math.round(c.P[i + 1]), v: vf(c.v[i]), s: s.area })}</p><p class="muted">${esc(tr(s, 'note'))}</p>`;
    const ia = HEMO.bed.findIndex((x) => x.id === 'artl'), ic = HEMO.bed.findIndex((x) => x.id === 'cap');
    const dp = c.P[ia] - c.P[ia + 1];
    $('.ci-bed-sum').innerHTML = `<p>${t('ci_h_bedSum', { map: Math.round(c.P[0]), dp: Math.round(dp), pc: Math.round(dp / (c.P[0] - HEMO.cvp) * 100), pc0: Math.round(c.P[ic]) })}</p>`;
    $('.ci-bed-tbl').innerHTML = HEMO.bed.map((x, k) => `<tr class="${x.id === B.sel ? 'sel' : ''}"><td>${esc(tr(x))}</td><td class="num">${Math.round(c.P[k])}</td><td>${t('ci_mmhg')}</td><td class="num">${vf(c.v[k])}</td><td>${lang === 'en' ? 'cm/s' : 'см/с'}</td></tr>`).join('');
  }

  /* ---------- общее */
  function relabel() {
    updModel(); renderQ(); scenChips(); relabelRun(); renderExpl(); updVals(); relabelArc(); drawTrend();
    if (mode === 'bed') drawBed();
  }
  onLang(relabel);
  newQ(); resetRun(); relabel();
  let bedW = 0, trW = 0;
  hooks.h = { hemoCalc, makeBaroSim, runScenario, setMode, RF, B, sl, updModel, bedCalc, Q, checkQ, newQ, get cur() { return cur; }, finish() { while (RF.running) stepRun(1); } };
  return {
    el,
    frame(dt) {
      if (mode === 'model') drawMonitor(dt);
      if (mode === 'reflex') {
        stepRun(dt); updArc(dt);
        const w = $('.ci-trend').clientWidth; if (w !== trW) { trW = w; drawTrend(); }
      }
      if (mode === 'bed') { const w = $('.ci-bed-wrap').clientWidth; if (w !== bedW) { bedW = w; drawBed(); } }
    },
  };
};

/* =================================================================================
   3. НЕФРОН И МОЧЕОБРАЗОВАНИЕ
   ================================================================================= */
addStrings({
  ci_n_mSubs: 'Вещества', ci_n_mFilt: 'Фильтрация', ci_n_mHorm: 'Гормоны', ci_n_mGlu: 'Глюкоза', ci_n_mClr: 'Задачи на клиренс',
  ci_n_cortex: 'Корковое вещество', ci_n_medulla: 'Мозговое вещество', ci_n_osmU: 'мОсм/л',
  ci_n_legend: 'Числа в рамках — осмолярность канальцевой жидкости, мОсм/л; фон — градиент осмолярности интерстиция (300 → 1200). Нефрон юкстамедуллярный.',
  ci_n_subH: 'Выберите вещество', ci_n_where: 'Где и сколько (% от профильтрованного)', ci_n_excr: 'Выводится с мочой: {x} % от профильтрованного',
  ci_n_r: 'реабсорбция', ci_n_s: 'секреция', ci_n_f: 'только фильтрация',
  ci_n_kR: 'реабс.', ci_n_kS: 'секр.',
  ci_n_filtTask: 'ЭФД = Pгк − (Pонк + Pкапс). СКФ = Kf × ЭФД (Kf ≈ {kf} мл/мин на 1 мм рт. ст.).',
  ci_n_pgk: 'Pгк — гидростатическое в капиллярах клубочка', ci_n_ponk: 'Pонк — онкотическое плазмы', ci_n_pcap: 'Pкапс — давление в капсуле',
  ci_n_efp: 'ЭФД = {pgk} − ({ponk} + {pcap}) = <b>{efp}</b> мм рт. ст.',
  ci_n_gfr: 'СКФ ≈ {kf} × {efp} = <b>{gfr}</b> мл/мин ({day} л/сут первичной мочи); фильтрационная фракция = СКФ / ППТ ≈ {ff} %.',
  ci_n_anuria: 'ЭФД ≤ 0 — фильтрация прекращается (анурия).',
  ci_n_out: 'наружу', ci_n_in: 'внутрь', ci_n_net: 'итог',
  ci_n_reset: 'Норма', ci_n_scenH: 'Ситуации',
  ci_n_hormH: 'Гормоны', ci_n_adh: 'АДГ', ci_n_adhNone: 'нет (несахарный диабет)', ci_n_adhNorm: 'норма', ci_n_adhMax: 'максимум (жажда, обезвоживание)',
  ci_n_aldoOn: 'Альдостерон повышен', ci_n_anpOn: 'ПНП повышен (растяжение предсердий)',
  ci_n_urineH: 'Окончательная моча (модель)', ci_n_V: 'Диурез', ci_n_lday: 'л/сут', ci_n_uosm: 'Осмолярность', ci_n_sg: 'Относительная плотность',
  ci_n_naEx: 'Выведение Na⁺', ci_n_kEx: 'Выведение K⁺', ci_n_mmolday: 'ммоль/сут', ci_n_gfrS: 'СКФ',
  ci_n_hint: 'В нефроне показаны частицы воды (синие) и Na⁺ (жёлтые). Золотом подсвечены места действия включённых гормонов.',
  ci_n_gluP: 'Глюкоза плазмы', ci_n_mmol: 'ммоль/л',
  ci_n_gluRes: 'Профильтровано {L} ммоль/мин, реабсорбировано {R}, выведено <b>{E}</b> ммоль/мин ({g} г/сут).',
  ci_n_gluYes: 'Глюкозурия есть: концентрация выше почечного порога ({thr} ммоль/л), переносчики SGLT части нефронов насыщены.',
  ci_n_gluNo: 'Глюкозурии нет: вся профильтрованная глюкоза реабсорбируется в проксимальном канальце.',
  ci_n_gluNorm: 'Норма глюкозы плазмы натощак: {a}–{b} ммоль/л.',
  ci_n_gluChart: 'Титрационная кривая глюкозы (модель)', ci_n_cF: 'профильтровано', ci_n_cR: 'реабсорбировано', ci_n_cE: 'выведено',
  ci_n_gluNote: 'Порог ≈ {thr} ммоль/л ниже, чем Tm / СКФ: нефроны неодинаковы, и у части из них переносчики насыщаются раньше (в модели пороги нефронов распределены от {a} до {b} ммоль/л, Tm ≈ {tm} ммоль/мин).',
  ci_n_clrH: 'Клиренс C = U × V / P', ci_n_new: 'Другая задача',
  ci_n_c1: 'В плазму ввели инулин. Концентрация в плазме P = {P} мг/мл, в моче U = {U} мг/мл, диурез V = {V} мл/мин. Найдите СКФ (мл/мин).',
  ci_n_c2: 'Парааминогиппуровая кислота: P = {P} мг/мл, U = {U} мг/мл, V = {V} мл/мин. Найдите эффективный почечный плазмоток (мл/мин).',
  ci_n_c3: 'Клиренс ПАГ = {C} мл/мин, гематокрит = {ht}. Найдите почечный кровоток (мл/мин).',
  ci_n_c4: 'Клиренс инулина = {cin} мл/мин, клиренс ПАГ = {cpah} мл/мин. Найдите фильтрационную фракцию (%).',
  ci_n_c5: 'Вещество X: P = {P} мг/мл, U = {U} мг/мл, V = {V} мл/мин; клиренс инулина = {cin} мл/мин. Как почка обрабатывает X?',
  ci_n_c6: 'Глюкоза плазмы {P} ммоль/л (почечный порог ≈ {thr} ммоль/л). Будет ли глюкоза в моче?',
  ci_n_a1: 'C = U × V / P = {U} × {V} / {P} ≈ {C} мл/мин. Инулин только фильтруется → это СКФ.',
  ci_n_a2: 'C = U × V / P = {U} × {V} / {P} ≈ {C} мл/мин — эффективный почечный плазмоток (ПАГ почти полностью удаляется за один проход).',
  ci_n_a3: 'Кровоток = плазмоток / (1 − Ht) = {C} / (1 − {ht}) ≈ {R} мл/мин.',
  ci_n_a4: 'ФФ = СКФ / ППТ = {cin} / {cpah} ≈ {F} % (норма около 20 %).',
  ci_n_a5: 'C(X) = U × V / P ≈ {C} мл/мин; клиренс инулина {cin}. {why}',
  ci_n_a5r: 'C(X) < C(инулина) → X реабсорбируется.', ci_n_a5s: 'C(X) > C(инулина) → X секретируется.', ci_n_a5f: 'C(X) = C(инулина) → X только фильтруется.',
  ci_n_a6y: 'Да: {P} > {thr} ммоль/л — профильтрованная глюкоза превышает реабсорбционную способность части нефронов.',
  ci_n_a6n: 'Нет: {P} < {thr} ммоль/л — вся профильтрованная глюкоза реабсорбируется.',
  ci_n_oR: 'реабсорбируется', ci_n_oS: 'секретируется', ci_n_oF: 'только фильтруется', ci_n_yes: 'да', ci_n_no: 'нет',
  ci_n_unitC: 'мл/мин', ci_n_unitF: '%',
}, {
  ci_n_mSubs: 'Substances', ci_n_mFilt: 'Filtration', ci_n_mHorm: 'Hormones', ci_n_mGlu: 'Glucose', ci_n_mClr: 'Clearance problems',
  ci_n_cortex: 'Cortex', ci_n_medulla: 'Medulla', ci_n_osmU: 'mOsm/l',
  ci_n_legend: 'Boxed numbers — tubular fluid osmolarity, mOsm/l; background — interstitial osmolarity gradient (300 → 1200). Juxtamedullary nephron.',
  ci_n_subH: 'Choose a substance', ci_n_where: 'Where and how much (% of filtered load)', ci_n_excr: 'Excreted in urine: {x}% of the filtered load',
  ci_n_r: 'reabsorption', ci_n_s: 'secretion', ci_n_f: 'filtration only',
  ci_n_kR: 'reabs.', ci_n_kS: 'secr.',
  ci_n_filtTask: 'NFP = Pgc − (πp + Pbc). GFR = Kf × NFP (Kf ≈ {kf} ml/min per mmHg).',
  ci_n_pgk: 'Pgc — glomerular capillary hydrostatic', ci_n_ponk: 'πp — plasma oncotic', ci_n_pcap: 'Pbc — Bowman capsule pressure',
  ci_n_efp: 'NFP = {pgk} − ({ponk} + {pcap}) = <b>{efp}</b> mmHg',
  ci_n_gfr: 'GFR ≈ {kf} × {efp} = <b>{gfr}</b> ml/min ({day} l/day of filtrate); filtration fraction = GFR / RPF ≈ {ff}%.',
  ci_n_anuria: 'NFP ≤ 0 — filtration stops (anuria).',
  ci_n_out: 'out', ci_n_in: 'in', ci_n_net: 'net',
  ci_n_reset: 'Normal', ci_n_scenH: 'Situations',
  ci_n_hormH: 'Hormones', ci_n_adh: 'ADH', ci_n_adhNone: 'none (diabetes insipidus)', ci_n_adhNorm: 'normal', ci_n_adhMax: 'maximal (thirst, dehydration)',
  ci_n_aldoOn: 'Aldosterone raised', ci_n_anpOn: 'ANP raised (atrial stretch)',
  ci_n_urineH: 'Final urine (model)', ci_n_V: 'Urine output', ci_n_lday: 'l/day', ci_n_uosm: 'Osmolarity', ci_n_sg: 'Specific gravity',
  ci_n_naEx: 'Na⁺ excretion', ci_n_kEx: 'K⁺ excretion', ci_n_mmolday: 'mmol/day', ci_n_gfrS: 'GFR',
  ci_n_hint: 'The nephron shows water particles (blue) and Na⁺ (yellow). Gold marks where the switched-on hormones act.',
  ci_n_gluP: 'Plasma glucose', ci_n_mmol: 'mmol/l',
  ci_n_gluRes: 'Filtered {L} mmol/min, reabsorbed {R}, excreted <b>{E}</b> mmol/min ({g} g/day).',
  ci_n_gluYes: 'Glucosuria: plasma glucose is above the renal threshold ({thr} mmol/l), SGLT carriers of some nephrons are saturated.',
  ci_n_gluNo: 'No glucosuria: all filtered glucose is reabsorbed in the proximal tubule.',
  ci_n_gluNorm: 'Normal fasting plasma glucose: {a}–{b} mmol/l.',
  ci_n_gluChart: 'Glucose titration curve (model)', ci_n_cF: 'filtered', ci_n_cR: 'reabsorbed', ci_n_cE: 'excreted',
  ci_n_gluNote: 'The threshold ≈ {thr} mmol/l is below Tm / GFR because nephrons differ and some saturate earlier (in the model nephron thresholds are spread from {a} to {b} mmol/l, Tm ≈ {tm} mmol/min).',
  ci_n_clrH: 'Clearance C = U × V / P', ci_n_new: 'Another problem',
  ci_n_c1: 'Inulin was infused. Plasma P = {P} mg/ml, urine U = {U} mg/ml, urine flow V = {V} ml/min. Find GFR (ml/min).',
  ci_n_c2: 'Para-aminohippuric acid: P = {P} mg/ml, U = {U} mg/ml, V = {V} ml/min. Find effective renal plasma flow (ml/min).',
  ci_n_c3: 'PAH clearance = {C} ml/min, haematocrit = {ht}. Find renal blood flow (ml/min).',
  ci_n_c4: 'Inulin clearance = {cin} ml/min, PAH clearance = {cpah} ml/min. Find the filtration fraction (%).',
  ci_n_c5: 'Substance X: P = {P} mg/ml, U = {U} mg/ml, V = {V} ml/min; inulin clearance = {cin} ml/min. How does the kidney handle X?',
  ci_n_c6: 'Plasma glucose {P} mmol/l (renal threshold ≈ {thr} mmol/l). Will there be glucose in the urine?',
  ci_n_a1: 'C = U × V / P = {U} × {V} / {P} ≈ {C} ml/min. Inulin is only filtered → this is GFR.',
  ci_n_a2: 'C = U × V / P = {U} × {V} / {P} ≈ {C} ml/min — effective renal plasma flow (PAH is almost fully removed in one pass).',
  ci_n_a3: 'Blood flow = plasma flow / (1 − Hct) = {C} / (1 − {ht}) ≈ {R} ml/min.',
  ci_n_a4: 'FF = GFR / RPF = {cin} / {cpah} ≈ {F}% (normal about 20%).',
  ci_n_a5: 'C(X) = U × V / P ≈ {C} ml/min; inulin clearance {cin}. {why}',
  ci_n_a5r: 'C(X) < C(inulin) → X is reabsorbed.', ci_n_a5s: 'C(X) > C(inulin) → X is secreted.', ci_n_a5f: 'C(X) = C(inulin) → X is only filtered.',
  ci_n_a6y: 'Yes: {P} > {thr} mmol/l — filtered glucose exceeds the reabsorptive capacity of some nephrons.',
  ci_n_a6n: 'No: {P} < {thr} mmol/l — all filtered glucose is reabsorbed.',
  ci_n_oR: 'reabsorbed', ci_n_oS: 'secreted', ci_n_oF: 'only filtered', ci_n_yes: 'yes', ci_n_no: 'no',
  ci_n_unitC: 'ml/min', ci_n_unitF: '%',
});

const SEG_ORDER = ['pct', 'dtl', 'atl', 'tal', 'dct', 'cd'];
const SEG_PTS = {
  pct: [[170, 92], [148, 72], [122, 86], [100, 64], [72, 74], [64, 104], [92, 118], [70, 140], [84, 164], [104, 176], [108, 198]],
  dtl: [[108, 198], [108, 300], [108, 420], [108, 560]],
  atl: [[108, 560], [111, 584], [132, 597], [153, 584], [156, 560], [156, 420]],
  tal: [[156, 420], [156, 300], [156, 206], [164, 162], [188, 142]],
  dct: [[188, 142], [222, 150], [250, 132], [280, 152], [310, 132], [340, 152], [372, 138], [400, 140]],
  cd: [[400, 140], [420, 150], [428, 190], [428, 400], [428, 610]],
};
const SEG_W = { pct: 13, dtl: 8, atl: 8, tal: 14, dct: 12, cd: 17 };
const SEG_BADGE = { glom: [256, 96], pct: [26, 160], dtl: [86, 330], atl: [184, 592], tal: [180, 330], dct: [312, 106], cd: [456, 330] };
const SEG_SUB = { glom: [270, 76, 'start'], pct: [6, 188, 'start'], dtl: [98, 364, 'end'], atl: [184, 624, 'middle'], tal: [172, 364, 'start'], dct: [312, 84, 'middle'], cd: [414, 364, 'end'] };
const SEG_NUM = { glom: 1, pct: 2, dtl: 3, atl: 4, tal: 5, dct: 6, cd: 7 };

/** Модель окончательной мочи при данных гормонах. */
function urineModel(H) {
  const U = NEPH.urine;
  let na = U.naEx, k = U.kEx, uosm = U.uosm[H.adh], gfr = NEPH.gfr0;
  if (H.aldo) {
    const blk = H.anp ? U.anp.aldoBlock : 0;
    na *= 1 - (1 - U.aldo.na) * (1 - blk); k *= 1 + (U.aldo.k - 1) * (1 - blk);
  }
  if (H.anp) { na *= U.anp.na; gfr *= U.anp.gfr; uosm *= U.anp.uosm; }
  const load = U.osmLoad + 2 * (na - U.naEx) + (k - U.kEx);
  let V = load / uosm / 1000 * 1000;                     // л/сут (мОсм / мОсм/л)
  V = Math.max(U.minV, V);
  const osm = load / V;
  return { V, uosm: osm, sg: 1 + osm * 0.000025, na, k, gfr };
}
/** Глюкоза: профильтровано / выведено (ммоль/мин) при концентрации P (ммоль/л). */
function glucoseModel(P, gfr = NEPH.gfr0) {
  const g = NEPH.glucose, G = gfr / 1000;                // л/мин
  const L = G * P;
  let E;
  if (P <= g.thrMin) E = 0;
  else if (P >= g.thrMax) E = G * (P - (g.thrMin + g.thrMax) / 2);
  else E = G * (P - g.thrMin) ** 2 / (2 * (g.thrMax - g.thrMin));
  return { L, E, R: L - E, Tm: G * (g.thrMin + g.thrMax) / 2 };
}

BUILD.nephron = function buildNeph() {
  const el = h(`<div class="layout-2 ci-n">
    <section class="bench">
      <fieldset class="chips ci-mode ci-nmode">
        ${['subs', 'filt', 'horm', 'glu', 'clr'].map((m, i) => `<label><input type="radio" name="ci-nm" value="${m}" ${i ? '' : 'checked'}> <span data-i18n="ci_n_m${m[0].toUpperCase() + m.slice(1)}"></span></label>`).join('')}
      </fieldset>
      <div class="ci-neph-wrap"><svg class="ci-neph" viewBox="0 0 520 640" role="img"></svg></div>
      <ol class="ci-seg-legend"></ol>
      <p class="ci-legend"><span data-i18n="ci_n_legend"></span> <span data-i18n="schematic"></span></p>
    </section>
    <aside class="panel">
      <div class="ci-np" data-m="subs">
        <fieldset class="chips ci-subs"><legend data-i18n="ci_n_subH"></legend></fieldset>
        <div class="card ci-sub-info"></div>
      </div>
      <div class="ci-np" data-m="filt" hidden>
        <p class="muted ci-filt-task"></p>
        <div class="ci-filt-sls"></div>
        <div class="ci-forces"></div>
        <div class="ci-filt-res"></div>
        <div class="h" data-i18n="ci_n_scenH"></div>
        <div class="ci-filt-scen"></div>
        <p class="ci-filt-note muted"></p>
      </div>
      <div class="ci-np" data-m="horm" hidden>
        <fieldset class="chips stack ci-adh"><legend data-i18n="ci_n_adh"></legend></fieldset>
        <label class="ci-chk"><input type="checkbox" class="ci-aldo"> <span data-i18n="ci_n_aldoOn"></span></label>
        <label class="ci-chk"><input type="checkbox" class="ci-anp"> <span data-i18n="ci_n_anpOn"></span></label>
        <div class="card ci-urine"></div>
        <p class="muted" data-i18n="ci_n_hint"></p>
        <div class="ci-horm-notes"></div>
      </div>
      <div class="ci-np" data-m="glu" hidden>
        <div class="ci-glu-sl"></div>
        <div class="ci-glu-res"></div>
        <div class="h" data-i18n="ci_n_gluChart"></div>
        <canvas class="ci-glu-cv"></canvas>
        <p class="ci-legend ci-glu-leg"></p>
        <p class="muted ci-glu-note"></p>
      </div>
      <div class="ci-np" data-m="clr" hidden>
        <div class="card ci-q"><div class="h" data-i18n="ci_n_clrH"></div><p class="ci-c-text"></p>
          <div class="ci-c-ans"></div>
          <div class="row"><button type="button" class="primary ci-c-check" data-i18n="check"></button>
          <button type="button" class="ghost-btn ci-c-new" data-i18n="ci_n_new"></button></div>
          <div class="ci-c-res"></div><p class="q-score ci-c-score"></p></div>
      </div>
    </aside>
  </div>`);
  const $ = (s) => el.querySelector(s);
  const N = { mode: 'subs', sub: 'na', H: { adh: 'norm', aldo: false, anp: false }, glu: 5, pgk: NEPH.pgk0, ponk: NEPH.ponk0, pcap: NEPH.pcap0, parts: [], spawn: 0 };

  /* ---------- SVG нефрона */
  const svg = $('.ci-neph');
  sv('defs', {}, svg).innerHTML = `
    <linearGradient id="ci-osm-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FB7FF" stop-opacity="0.06"/><stop offset="1" stop-color="#FFC24A" stop-opacity="0.38"/></linearGradient>
    <filter id="ci-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>`;
  sv('rect', { x: 0, y: 0, width: 520, height: 190, fill: '#18263A' }, svg);
  sv('rect', { x: 0, y: 190, width: 520, height: 450, fill: 'url(#ci-osm-g)' }, svg);
  sv('line', { x1: 0, y1: 190, x2: 520, y2: 190, stroke: '#93A7BE', 'stroke-dasharray': '5 5', opacity: 0.6 }, svg);
  const zl1 = sv('text', { x: 272, y: 184, class: 'ci-zone' }, svg), zl2 = sv('text', { x: 272, y: 208, class: 'ci-zone' }, svg);
  for (const [v, y] of [[300, 196], [600, 333], [900, 470], [1200, 607]]) {
    sv('text', { x: 514, y: y + 4, 'text-anchor': 'end', class: 'ci-osm-scale' }, svg).textContent = v;
    sv('line', { x1: 488, y1: y - 10, x2: 516, y2: y - 10, stroke: '#93A7BE', opacity: 0.4 }, svg);
  }
  const osmUnit = sv('text', { x: 514, y: 632, 'text-anchor': 'end', class: 'ci-osm-scale' }, svg);
  // артериолы и клубочек
  sv('path', { d: 'M300,14 C270,30 248,46 232,66', fill: 'none', stroke: '#C0303F', 'stroke-width': 9, 'stroke-linecap': 'round' }, svg);
  sv('path', { d: 'M214,58 C222,36 238,18 262,4', fill: 'none', stroke: '#8E2A3A', 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
  const segG = sv('g', {}, svg);
  const glomG = sv('g', { class: 'ci-seg', 'data-seg': 'glom' }, segG);
  const glomHl = sv('circle', { cx: 205, cy: 88, r: 40, class: 'ci-hl', filter: 'url(#ci-glow)' }, glomG);
  sv('circle', { cx: 205, cy: 88, r: 36, fill: '#22344A', stroke: '#D8E2EE', 'stroke-width': 3 }, glomG);
  for (const [dx, dy, r] of [[-10, -8, 9], [8, -10, 8], [12, 6, 9], [-6, 10, 9], [0, 0, 7], [-16, 4, 6]]) sv('circle', { cx: 205 + dx, cy: 88 + dy, r, fill: 'none', stroke: '#E0505E', 'stroke-width': 3.2 }, glomG);
  const segEls = { glom: { g: glomG, hl: glomHl } };
  for (const id of SEG_ORDER) {
    const d = smoothPath(SEG_PTS[id]), g = sv('g', { class: 'ci-seg', 'data-seg': id }, segG);
    const hl = sv('path', { d, class: 'ci-hl', 'stroke-width': SEG_W[id] + 14, filter: 'url(#ci-glow)' }, g);
    sv('path', { d, class: 'ci-tube-o', 'stroke-width': SEG_W[id] + 4 }, g);
    const p = sv('path', { d, class: 'ci-tube', 'stroke-width': SEG_W[id] }, g);
    segEls[id] = { g, hl, p, len: 0 };
  }
  const partG = sv('g', {}, svg);
  const badgeG = sv('g', {}, svg);
  const badgeTxt = {};
  for (const [id, [x, y]] of Object.entries(SEG_BADGE)) {
    sv('circle', { cx: x, cy: y, r: 11, class: 'ci-badge' }, badgeG);
    sv('text', { x, y: y + 4.5, 'text-anchor': 'middle', class: 'ci-badge-t' }, badgeG).textContent = SEG_NUM[id];
    const [sx, sy, sa] = SEG_SUB[id];
    badgeTxt[id] = sv('text', { x: sx, y: sy, 'text-anchor': sa, class: 'ci-badge-sub' }, badgeG);
  }
  const osmG = sv('g', {}, svg), osmEls = {};
  for (const [id, [x, y]] of Object.entries({ pctEnd: [44, 214], loopTip: [132, 626], dctStart: [236, 178], cdCortex: [470, 176], urine: [428, 630] })) {
    const g = sv('g', { class: 'ci-osm' }, osmG);
    const r = sv('rect', { x: x - 24, y: y - 13, width: 48, height: 20, rx: 5 }, g);
    const tx = sv('text', { x, y: y + 2, 'text-anchor': 'middle' }, g);
    osmEls[id] = { g, r, tx, x };
  }
  const hormLbl = sv('g', {}, svg);
  // длины сегментов (для движения частиц)
  function measure() { for (const id of SEG_ORDER) segEls[id].len = segEls[id].p.getTotalLength(); }

  /* ---------- частицы */
  function subById(id) { return NEPH.subs.find((s) => s.id === id); }
  /** Шаги вещества с учётом гормонов и глюкозы: [{seg, kind, pct}] */
  function stepsFor(id) {
    const s = subById(id); let steps = s.steps.map(([seg, kind, pct]) => ({ seg, kind, pct }));
    const um = urineModel(N.H);
    if (id === 'water') {
      const ex = um.V / (um.gfr * 1.44) * 100;              // % профильтрованной воды
      steps = steps.map((x) => (x.seg === 'cd' ? { ...x, pct: Math.max(0, 20 - ex) } : x));
    }
    if (id === 'na') {
      const ex = um.na / (um.gfr * 1.44 * 140) * 100;
      steps = steps.map((x) => (x.seg === 'cd' ? { ...x, pct: Math.max(0, 5 - ex) } : x));
    }
    if (id === 'glu') { const g = glucoseModel(N.glu); steps = [{ seg: 'pct', kind: 'r', pct: g.L > 0 ? (1 - g.E / g.L) * 100 : 100 }]; }
    return steps;
  }
  function activeSubs() { return N.mode === 'horm' ? ['water', 'na'] : N.mode === 'glu' ? ['glu'] : N.mode === 'filt' ? ['water'] : N.mode === 'subs' ? [N.sub] : []; }
  function condProbs(id) {
    const steps = stepsFor(id), out = {}; let rem = 100;
    for (const st of steps) {
      if (st.kind === 'r') { out[st.seg] = { r: rem > 0 ? clamp(st.pct / rem, 0, 1) : 0 }; rem -= st.pct; }
      else out[st.seg] = { s: st.pct };
    }
    return out;
  }
  let probs = {};
  function refreshProbs() { probs = {}; for (const id of activeSubs()) probs[id] = condProbs(id); }
  function newPart(id, segIdx, s, secreted) {
    const c = sv('circle', { r: 3.6, fill: subById(id).color }, partG);
    const p = { id, seg: segIdx, s, c, exitAt: null, out: 0, inn: secreted ? 1 : 0, side: Math.random() < 0.5 ? -1 : 1 };
    decideExit(p);
    N.parts.push(p);
    return p;
  }
  function decideExit(p) {
    const seg = SEG_ORDER[p.seg], pr = probs[p.id]?.[seg];
    p.exitAt = pr?.r && Math.random() < pr.r ? segEls[seg].len * rnd(0.12, 0.9) : null;
    if (p.exitAt != null && p.exitAt < p.s) p.exitAt = p.s + 1;
  }
  const SPEED = 120;
  function partStep(dt) {
    const subs = activeSubs();
    const gfrK = N.mode === 'filt' ? clamp(filtCalc().gfr / NEPH.gfr0, 0, 2) : 1;
    N.spawn += dt;
    if (N.spawn > 0.16) {
      N.spawn = 0;
      for (const id of subs) {
        const sec = id === 'h' || id === 'pah';
        if (!sec && Math.random() < gfrK * (id === 'na' && subs.length > 1 ? 0.6 : 1) && N.parts.length < 160) newPart(id, 0, 0, false);
        // секреция: частицы входят в каналец в отделах с kind 's'
        for (const [seg, pr] of Object.entries(probs[id] ?? {})) {
          if (pr.s == null) continue;
          const rate = id === 'pah' ? 2.4 : id === 'h' ? (seg === 'pct' ? 0.9 : 0.5) : pr.s / 100 * 1.2;
          if (Math.random() < rate * 0.5 && N.parts.length < 160) { const si = SEG_ORDER.indexOf(seg); newPart(id, si, segEls[seg].len * rnd(0.1, 0.85), true); }
        }
        if (id === 'pah' && Math.random() < 0.3 && N.parts.length < 160) newPart(id, 0, 0, false);
      }
    }
    for (const p of N.parts) {
      const seg = SEG_ORDER[p.seg], se = segEls[seg];
      if (p.out > 0) { p.out += dt / 0.8; }
      else if (p.inn > 0) { p.inn = Math.max(0, p.inn - dt / 0.6); }
      else {
        p.s += SPEED * dt * (seg === 'cd' ? 1.3 : seg === 'dtl' || seg === 'atl' ? 1.15 : 1);
        if (p.exitAt != null && p.s >= p.exitAt) { p.s = p.exitAt; p.out = 0.001; }
        else if (p.s >= se.len) {
          if (p.seg + 1 >= SEG_ORDER.length) { p.dead = true; continue; }
          p.seg++; p.s -= se.len; decideExit(p);
        }
      }
      const s2 = SEG_ORDER[p.seg], e2 = segEls[s2], pt = e2.p.getPointAtLength(clamp(p.s, 0, e2.len));
      let x = pt.x, y = pt.y, op = 1;
      const off = p.out > 0 ? p.out : p.inn;
      if (off > 0) {
        const pt2 = e2.p.getPointAtLength(clamp(p.s + 2, 0, e2.len)), pt1 = e2.p.getPointAtLength(clamp(p.s - 2, 0, e2.len));
        let nx = -(pt2.y - pt1.y), ny = pt2.x - pt1.x; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
        const dist = 30 * Math.min(1, off) * p.side; x += nx * dist; y += ny * dist;
        op = p.out > 0 ? clamp(1.25 - p.out, 0, 1) : 1;
        if (p.out >= 1.25) p.dead = true;
      }
      p.c.setAttribute('cx', x.toFixed(1)); p.c.setAttribute('cy', y.toFixed(1)); p.c.setAttribute('opacity', op.toFixed(2));
    }
    if (N.parts.some((p) => p.dead)) { N.parts = N.parts.filter((p) => { if (p.dead) p.c.remove(); return !p.dead; }); }
  }
  function clearParts() { N.parts.forEach((p) => p.c.remove()); N.parts = []; }

  /* ---------- подсветки, подписи на схеме */
  function renderSvg() {
    zl1.textContent = t('ci_n_cortex'); zl2.textContent = t('ci_n_medulla'); osmUnit.textContent = t('ci_n_osmU');
    const hl = {};
    for (const k of Object.keys(badgeTxt)) badgeTxt[k].textContent = '';
    if (N.mode === 'subs') {
      for (const st of stepsFor(N.sub)) {
        hl[st.seg] = st.kind;
        badgeTxt[st.seg].textContent = st.kind === 'r' ? `${t('ci_n_kR')} ${Math.round(st.pct)}%` : st.pct ? `${t('ci_n_kS')} ${Math.round(st.pct)}%` : t('ci_n_kS');
        badgeTxt[st.seg].setAttribute('class', `ci-badge-sub ${st.kind}`);
      }
    }
    if (N.mode === 'filt') hl.glom = 'h';
    if (N.mode === 'glu') { hl.pct = 'r'; const g = glucoseModel(N.glu); badgeTxt.pct.textContent = `${t('ci_n_kR')} ${Math.round(g.L ? g.R / g.L * 100 : 100)}%`; badgeTxt.pct.setAttribute('class', 'ci-badge-sub r'); }
    hormLbl.innerHTML = '';
    if (N.mode === 'horm') {
      const on = [];
      if (N.H.adh !== 'none') on.push(['adh', N.H.adh === 'max' ? 'АДГ↑' : 'АДГ']);
      if (N.H.aldo) on.push(['aldo', lang === 'en' ? 'Aldo' : 'Альдо']);
      if (N.H.anp) on.push(['anp', lang === 'en' ? 'ANP' : 'ПНП']);
      const tags = {};
      for (const [hid, lbl] of on) for (const seg of NEPH.hormones[hid].where) { hl[seg] = 'h'; (tags[seg] ??= []).push(hid === 'adh' && lang === 'en' ? (N.H.adh === 'max' ? 'ADH↑' : 'ADH') : lbl); }
      for (const [seg, list] of Object.entries(tags)) {
        const [x, y, a] = SEG_SUB[seg]; const tx = sv('text', { x, y, 'text-anchor': a, class: 'ci-badge-sub h' }, hormLbl);
        tx.textContent = list.join(' + ');
      }
    }
    for (const [id, se] of Object.entries(segEls)) se.g.setAttribute('class', `ci-seg ${hl[id] ? 'hl-' + hl[id] : ''}`);
    // осмолярность
    const um = urineModel(N.H), op = NEPH.osmPoints;
    const cdC = N.H.adh === 'none' ? Math.round(Math.min(100, um.uosm + 20)) : 300;
    const vals = { pctEnd: op.pctEnd, loopTip: op.loopTip, dctStart: op.dctStart, cdCortex: cdC, urine: Math.round(um.uosm) };
    for (const [k, v] of Object.entries(vals)) {
      const e = osmEls[k]; e.tx.textContent = v; const w = Math.max(40, String(v).length * 9 + 14);
      e.r.setAttribute('width', w); e.r.setAttribute('x', e.x - w / 2);
      e.g.setAttribute('class', `ci-osm ${k === 'urine' ? 'urine' : ''}`);
    }
    $('.ci-seg-legend').innerHTML = Object.keys(SEG_NUM).map((k) => `<li><b>${SEG_NUM[k]}</b> ${esc(tr(NEPH.segs[k]))} <i>${esc(NEPH.segs[k].la)}</i></li>`).join('');
  }

  /* ---------- режимы */
  el.querySelectorAll('.ci-nmode input').forEach((i) => i.addEventListener('change', () => setMode(i.value)));
  function setMode(m) {
    N.mode = m;
    el.querySelectorAll('.ci-nmode input').forEach((i) => { i.checked = i.value === m; });
    el.querySelectorAll('.ci-np').forEach((x) => { x.hidden = x.dataset.m !== m; });
    clearParts(); refreshProbs(); renderSvg();
    if (m === 'glu') drawGlu();
  }
  // вещества
  function renderSubs() {
    $('.ci-subs').innerHTML = `<legend>${t('ci_n_subH')}</legend>` + NEPH.subs.map((s) =>
      `<label><input type="radio" name="ci-sub" value="${s.id}" ${s.id === N.sub ? 'checked' : ''}> <span class="ci-dot" style="background:${s.color}"></span>${esc(tr(s))}</label>`).join('');
    el.querySelectorAll('.ci-subs input').forEach((i) => i.addEventListener('change', () => { N.sub = i.value; clearParts(); refreshProbs(); renderSvg(); renderSubInfo(); }));
    renderSubInfo();
  }
  function renderSubInfo() {
    const s = subById(N.sub), steps = stepsFor(N.sub);
    const rows = steps.length ? steps.map((st) => `<tr><td>${SEG_NUM[st.seg]}. ${esc(tr(NEPH.segs[st.seg]))}</td><td>${t(st.kind === 'r' ? 'ci_n_r' : 'ci_n_s')}</td><td class="num">${st.pct ? Math.round(st.pct) + ' %' : '—'}</td></tr>`).join('')
      : `<tr><td colspan="3">${t('ci_n_f')}</td></tr>`;
    $('.ci-sub-info').innerHTML = `<h3><span class="ci-dot" style="background:${s.color}"></span>${esc(tr(s))}</h3>
      <div class="h">${t('ci_n_where')}</div><table class="ci-table">${rows}</table>
      <p><b>${t('ci_n_excr', { x: esc(s.excr) })}</b></p><p class="muted">${esc(tr(s, 'note'))}</p>`;
  }
  // фильтрация
  const fsl = {
    pgk: slider({ key: 'ci_n_pgk', min: NEPH.ranges.pgk[0], max: NEPH.ranges.pgk[1], step: 1, value: NEPH.pgk0, unit: 'ci_mmhg' }),
    ponk: slider({ key: 'ci_n_ponk', min: NEPH.ranges.ponk[0], max: NEPH.ranges.ponk[1], step: 1, value: NEPH.ponk0, unit: 'ci_mmhg' }),
    pcap: slider({ key: 'ci_n_pcap', min: NEPH.ranges.pcap[0], max: NEPH.ranges.pcap[1], step: 1, value: NEPH.pcap0, unit: 'ci_mmhg' }),
  };
  Object.values(fsl).forEach((s) => { $('.ci-filt-sls').append(s); s.input.addEventListener('input', () => { N.fscen = null; renderFilt(); }); });
  const kf = NEPH.gfr0 / (NEPH.pgk0 - NEPH.ponk0 - NEPH.pcap0);
  function filtCalc() {
    const pgk = +fsl.pgk.input.value, ponk = +fsl.ponk.input.value, pcap = +fsl.pcap.input.value;
    const efp = pgk - ponk - pcap, gfr = Math.max(0, kf * efp);
    return { pgk, ponk, pcap, efp, gfr, ff: gfr / NEPH.rpf0 * 100 };
  }
  function renderFilt() {
    const f = filtCalc();
    $('.ci-filt-task').textContent = t('ci_n_filtTask', { kf: fmt(kf, 2) });
    const sc = 2.4, bar = (v, cls, lbl) => `<div class="ci-fbar ${cls}" style="width:${Math.max(0, v) * sc}px"><span>${lbl}</span></div>`;
    $('.ci-forces').innerHTML = `<div class="ci-frow"><span class="ci-flbl">${t('ci_n_out')}</span>${bar(f.pgk, 'out', `Pгк ${f.pgk}`.replace('Pгк', lang === 'en' ? 'Pgc' : 'Pгк'))}</div>
      <div class="ci-frow"><span class="ci-flbl">${t('ci_n_in')}</span>${bar(f.ponk, 'onk', `${lang === 'en' ? 'πp' : 'Pонк'} ${f.ponk}`)}${bar(f.pcap, 'cap', `${lang === 'en' ? 'Pbc' : 'Pкапс'} ${f.pcap}`)}</div>
      <div class="ci-frow"><span class="ci-flbl">${t('ci_n_net')}</span>${bar(Math.abs(f.efp), f.efp > 0 ? 'net' : 'neg', `${f.efp}`)}</div>`;
    $('.ci-filt-res').innerHTML = `<div class="result ${f.efp > 0 ? '' : 'bad'}"><p>${t('ci_n_efp', f)}</p>
      ${f.efp > 0 ? `<p>${t('ci_n_gfr', { kf: fmt(kf, 2), efp: f.efp, gfr: Math.round(f.gfr), day: fmt(f.gfr * 1.44, 0), ff: fmt(f.ff, 0) })}</p>` : `<p><b>${t('ci_n_anuria')}</b></p>`}</div>`;
    $('.ci-filt-scen').innerHTML = NEPH.filtScen.map((s) => `<button type="button" class="ghost-btn ci-fs ${N.fscen === s.id ? 'on' : ''}" data-id="${s.id}">${esc(tr(s))}</button>`).join('')
      + `<button type="button" class="ghost-btn ci-fs-reset">${t('ci_n_reset')}</button>`;
    el.querySelectorAll('.ci-fs').forEach((b) => b.addEventListener('click', () => {
      const s = NEPH.filtScen.find((x) => x.id === b.dataset.id); fsl.pgk.set(s.pgk); fsl.ponk.set(s.ponk); fsl.pcap.set(s.pcap); N.fscen = s.id; renderFilt();
    }));
    $('.ci-fs-reset').addEventListener('click', () => { fsl.pgk.set(NEPH.pgk0); fsl.ponk.set(NEPH.ponk0); fsl.pcap.set(NEPH.pcap0); N.fscen = null; renderFilt(); });
    const s = NEPH.filtScen.find((x) => x.id === N.fscen);
    $('.ci-filt-note').textContent = s ? tr(s, 'note') : '';
  }
  // гормоны
  function renderHormCtl() {
    $('.ci-adh').innerHTML = `<legend>${t('ci_n_adh')}</legend>` + ['none', 'norm', 'max'].map((k) =>
      `<label><input type="radio" name="ci-adh" value="${k}" ${N.H.adh === k ? 'checked' : ''}> ${t('ci_n_adh' + k[0].toUpperCase() + k.slice(1))}</label>`).join('');
    el.querySelectorAll('.ci-adh input').forEach((i) => i.addEventListener('change', () => { N.H.adh = i.value; hormChanged(); }));
  }
  $('.ci-aldo').addEventListener('change', (e) => { N.H.aldo = e.target.checked; hormChanged(); });
  $('.ci-anp').addEventListener('change', (e) => { N.H.anp = e.target.checked; hormChanged(); });
  function hormChanged() { refreshProbs(); renderSvg(); renderUrine(); }
  function renderUrine() {
    const u = urineModel(N.H), base = urineModel({ adh: 'norm', aldo: false, anp: false });
    const fill = clamp(Math.log10(u.V / 0.3) / Math.log10(20 / 0.3), 0.05, 1);
    const col = u.uosm > 900 ? '#D9A12B' : u.uosm > 450 ? '#E8C55A' : u.uosm > 200 ? '#F0DE95' : '#F4F0D6';
    const arrow = (v, b) => (v > b * 1.05 ? ' ↑' : v < b * 0.95 ? ' ↓' : '');
    $('.ci-urine').innerHTML = `<div class="h">${t('ci_n_urineH')}</div><div class="ci-urine-row">
      <svg viewBox="0 0 60 90" class="ci-beaker"><rect x="10" y="${(84 - 70 * fill).toFixed(1)}" width="40" height="${(70 * fill).toFixed(1)}" fill="${col}"/>
      <path d="M8,10 L8,86 L52,86 L52,10" fill="none" stroke="#56606E" stroke-width="3"/></svg>
      <table class="ci-table">
      <tr><td>${t('ci_n_V')}</td><td class="num"><b>${fmt(u.V, 1)}</b>${arrow(u.V, base.V)}</td><td>${t('ci_n_lday')}</td></tr>
      <tr><td>${t('ci_n_uosm')}</td><td class="num"><b>${Math.round(u.uosm)}</b>${arrow(u.uosm, base.uosm)}</td><td>${t('ci_n_osmU')}</td></tr>
      <tr><td>${t('ci_n_sg')}</td><td class="num">${fmt(u.sg, 3)}</td><td></td></tr>
      <tr><td>${t('ci_n_naEx')}</td><td class="num">${Math.round(u.na)}${arrow(u.na, base.na)}</td><td>${t('ci_n_mmolday')}</td></tr>
      <tr><td>${t('ci_n_kEx')}</td><td class="num">${Math.round(u.k)}${arrow(u.k, base.k)}</td><td>${t('ci_n_mmolday')}</td></tr>
      <tr><td>${t('ci_n_gfrS')}</td><td class="num">${Math.round(u.gfr)}${arrow(u.gfr, base.gfr)}</td><td>${t('ci_mlmin')}</td></tr></table></div>
      <p class="ci-legend">${t('ci_model')}</p>`;
    const notes = [];
    if (N.H.adh !== 'none') notes.push(['adh', NEPH.hormones.adh]); if (N.H.aldo) notes.push(['aldo', NEPH.hormones.aldo]); if (N.H.anp) notes.push(['anp', NEPH.hormones.anp]);
    if (N.H.adh === 'none') notes.push(['adh', NEPH.hormones.adh]);
    $('.ci-horm-notes').innerHTML = notes.map(([, x]) => `<details class="method" open><summary>${esc(tr(x))}</summary><p>${esc(tr(x, 'note'))}</p></details>`).join('');
  }
  // глюкоза
  const gsl = slider({ key: 'ci_n_gluP', min: 2, max: 30, step: 0.5, value: N.glu, unit: 'ci_n_mmol', dec: 1 });
  $('.ci-glu-sl').append(gsl);
  gsl.input.addEventListener('input', () => { N.glu = +gsl.input.value; refreshProbs(); renderSvg(); renderGlu(); drawGlu(); });
  function renderGlu() {
    const g = glucoseModel(N.glu), gs = NEPH.glucose;
    const gday = g.E * 1440 * gs.molarMass / 1000;
    $('.ci-glu-res').innerHTML = `<div class="result ${g.E > 0 ? 'bad' : 'ok'}"><p>${t(g.E > 0 ? 'ci_n_gluYes' : 'ci_n_gluNo', { thr: gs.thrMin })}</p>
      <p>${t('ci_n_gluRes', { L: fmt(g.L, 2), R: fmt(g.R, 2), E: fmt(g.E, 2), g: fmt(gday, 0) })}</p><p class="muted">${t('ci_n_gluNorm', { a: fmt(gs.norm[0], 1), b: fmt(gs.norm[1], 1) })}</p></div>`;
    $('.ci-glu-note').textContent = t('ci_n_gluNote', { thr: gs.thrMin, a: gs.thrMin, b: gs.thrMax, tm: fmt(g.Tm, 2) });
    $('.ci-glu-leg').innerHTML = `<span style="color:var(--tr-blue)">━</span> ${t('ci_n_cF')} &nbsp; <span style="color:var(--tr-ecg)">━</span> ${t('ci_n_cR')} &nbsp; <span style="color:var(--tr-red)">━</span> ${t('ci_n_cE')} · ${t('ci_model')}`;
  }
  function drawGlu() {
    const f = fitCanvas($('.ci-glu-cv')); if (!f) return;
    const { ctx, w, h: H } = f, L = 40, Rm = 10, T = 10, Bm = 38, pmax = 30, ymax = 4;
    const X = (p) => L + p / pmax * (w - L - Rm), Y = (v) => T + (1 - v / ymax) * (H - T - Bm);
    ctx.fillStyle = cssv('--bench'); ctx.fillRect(0, 0, w, H);
    ctx.font = '11px Consolas, monospace'; ctx.fillStyle = cssv('--bench-soft');
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let v = 0; v <= ymax; v += 1) { ctx.strokeStyle = cssv('--tr-grid-2'); ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(w - Rm, Y(v)); ctx.stroke(); ctx.fillText(v, L - 5, Y(v)); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let p = 0; p <= pmax; p += 5) ctx.fillText(p, X(p), H - Bm + 4);
    ctx.fillText(`${t('ci_n_gluP')}, ${t('ci_n_mmol')}`, (L + w) / 2, H - 14);
    ctx.save(); ctx.translate(11, (T + H - Bm) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(lang === 'en' ? 'mmol/min' : 'ммоль/мин', 0, -6); ctx.restore();
    const g0 = NEPH.glucose;
    ctx.fillStyle = 'rgba(255,194,74,0.10)'; ctx.fillRect(X(g0.thrMin), T, X(g0.thrMax) - X(g0.thrMin), H - T - Bm);
    const line = (fn, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); for (let p = 0; p <= pmax; p += 0.25) { const v = fn(glucoseModel(p)); if (p) ctx.lineTo(X(p), Y(v)); else ctx.moveTo(X(p), Y(v)); } ctx.stroke(); };
    line((g) => g.L, cssv('--tr-blue')); line((g) => g.R, cssv('--tr-ecg')); line((g) => g.E, cssv('--tr-red'));
    ctx.strokeStyle = '#fff'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(N.glu), T); ctx.lineTo(X(N.glu), H - Bm); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = cssv('--tr-amber'); ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = '11px Segoe UI, sans-serif';
    ctx.fillText(lang === 'en' ? 'threshold' : 'порог', X(g0.thrMin) + 3, T + 2);
  }
  // задачи на клиренс
  const CQ = { q: null, ok: 0, n: 0, answered: false, res: null };
  const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
  function newC() {
    const type = rndi(1, 6), cl = NEPH.clearance; let q;
    if (type === 1 || type === 2) {
      const C = type === 1 ? rndi(cl.inulin[0], cl.inulin[1]) : rndi(cl.pah[0], cl.pah[1]) ;
      const P = type === 1 ? r2(rnd(0.2, 0.5)) : r2(rnd(0.01, 0.03) * 100) / 100 || 0.02;
      const V = r1(rnd(0.8, 2.0)), U = r1(C * P / V);
      q = { type, v: { P, U, V }, ans: U * V / P, unit: 'ci_n_unitC' };
    } else if (type === 3) {
      const C = rndi(cl.pah[0], cl.pah[1]), ht = r2(rnd(cl.ht[0], cl.ht[1]));
      q = { type, v: { C, ht }, ans: C / (1 - ht), unit: 'ci_n_unitC' };
    } else if (type === 4) {
      const cin = rndi(cl.inulin[0], cl.inulin[1]), cpah = rndi(cl.pah[0], cl.pah[1]);
      q = { type, v: { cin, cpah }, ans: cin / cpah * 100, unit: 'ci_n_unitF' };
    } else if (type === 5) {
      const cin = rndi(cl.inulin[0], cl.inulin[1]), kind = ['r', 's', 'f'][rndi(0, 2)];
      const k = kind === 'r' ? rnd(0.2, 0.7) : kind === 's' ? rnd(1.8, 4.5) : 1;
      const P = r2(rnd(0.5, 2)), V = r1(rnd(0.8, 2)), U = r1(cin * k * P / V);
      q = { type, v: { P, U, V, cin }, kind: Math.abs(U * V / P - cin) / cin < 0.05 ? 'f' : U * V / P < cin ? 'r' : 's', opts: ['r', 's', 'f'] };
    } else {
      const P = [4.5, 6, 8, 9, 12, 14, 18, 22][rndi(0, 7)];
      q = { type, v: { P, thr: NEPH.glucose.thrMin }, kind: P > NEPH.glucose.thrMin ? 'y' : 'n', opts: ['y', 'n'] };
    }
    CQ.q = q; CQ.answered = false; CQ.res = null; CQ.sel = null;
    renderC(true);
  }
  function renderC(rebuild) {
    const q = CQ.q, v = q.v, f = (x) => fmt(x, x < 0.1 ? 3 : x < 1 ? 2 : 1).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '');
    const vars = { P: f(v.P ?? 0), U: f(v.U ?? 0), V: f(v.V ?? 0), C: v.C, ht: fmt(v.ht ?? 0, 2), cin: v.cin, cpah: v.cpah, thr: v.thr };
    $('.ci-c-text').textContent = t(`ci_n_c${q.type}`, vars);
    if (rebuild || q.opts) {
      if (q.opts) {
        const lbl = { r: 'ci_n_oR', s: 'ci_n_oS', f: 'ci_n_oF', y: 'ci_n_yes', n: 'ci_n_no' };
        $('.ci-c-ans').innerHTML = `<fieldset class="chips">${q.opts.map((o) => `<label class="${CQ.res ? (o === q.kind ? 'right' : o === CQ.sel ? 'wrong' : '') : ''}"><input type="radio" name="ci-c" value="${o}" ${CQ.sel === o ? 'checked' : ''}> ${t(lbl[o])}</label>`).join('')}</fieldset>`;
        el.querySelectorAll('.ci-c-ans input').forEach((i) => i.addEventListener('change', () => { CQ.sel = i.value; }));
      } else if (rebuild) {
        $('.ci-c-ans').innerHTML = `<div class="ci-fields"><label><span>${t('ci_h_ans')}</span><input class="num ci-c-in" inputmode="decimal" autocomplete="off"></label><span class="muted" data-i18n="${q.unit}">${t(q.unit)}</span></div>`;
      }
    }
    if (!CQ.res) $('.ci-c-res').innerHTML = '';
    else {
      let a;
      if (q.type === 1) a = t('ci_n_a1', { ...vars, C: Math.round(q.ans) });
      else if (q.type === 2) a = t('ci_n_a2', { ...vars, C: Math.round(q.ans) });
      else if (q.type === 3) a = t('ci_n_a3', { ...vars, R: Math.round(q.ans) });
      else if (q.type === 4) a = t('ci_n_a4', { ...vars, F: fmt(q.ans, 1) });
      else if (q.type === 5) a = t('ci_n_a5', { ...vars, C: Math.round(v.U * v.V / v.P), why: t(`ci_n_a5${q.kind}`) });
      else a = t(q.kind === 'y' ? 'ci_n_a6y' : 'ci_n_a6n', vars);
      $('.ci-c-res').innerHTML = `<div class="result ${CQ.res.ok ? 'ok' : 'bad'}"><h3>${t(CQ.res.ok ? 'right' : 'wrong')}</h3><p>${esc(a)}</p></div>`;
    }
    $('.ci-c-score').innerHTML = CQ.n ? scoreText(CQ.ok, CQ.n) : '';
  }
  function checkC() {
    const q = CQ.q; let ok;
    if (q.opts) { if (!CQ.sel) return; ok = CQ.sel === q.kind; }
    else { const x = parseNum($('.ci-c-in')?.value); if (!Number.isFinite(x)) return; ok = Math.abs(x - q.ans) <= Math.abs(q.ans) * NEPH.clearance.tolPct / 100 + 0.05; }
    if (!CQ.answered) { CQ.answered = true; CQ.n++; if (ok) CQ.ok++; }
    CQ.res = { ok }; renderC(false);
  }
  $('.ci-c-check').addEventListener('click', checkC);
  $('.ci-c-new').addEventListener('click', newC);

  function relabel() { renderSvg(); renderSubs(); renderFilt(); renderHormCtl(); renderUrine(); renderGlu(); drawGlu(); renderC(true); if (CQ.q && !CQ.q.opts && CQ.lastIn != null) { /* значение поля сохраняется браузером */ } }
  onLang(relabel);
  newC(); relabel(); setMode('subs');
  let gluW = 0;
  hooks.n = { N, urineModel, glucoseModel, filtCalc, fsl, setMode, CQ, newC, checkC, stepsFor, gsl, get parts() { return N.parts.length; } };
  return {
    el,
    show() { measure(); },
    frame(dt) {
      if (!segEls.cd.len) measure();
      if (segEls.cd.len) partStep(dt);
      if (N.mode === 'glu') { const w = $('.ci-glu-cv').clientWidth; if (w !== gluW) { gluW = w; drawGlu(); } }
    },
  };
};

/* =================================================================================
   4. ТЕСТ
   ================================================================================= */
addStrings({
  ci_q_title: 'Тест по разделу «Давление и почки»', ci_q_n: 'Вопрос {i} из {n}', ci_q_done: 'Тест завершён: {ok} из {n}.',
}, {
  ci_q_title: 'Quiz: blood pressure & kidney', ci_q_n: 'Question {i} of {n}', ci_q_done: 'Quiz finished: {ok} of {n}.',
});
BUILD.quiz = function buildQuiz() {
  const el = h(`<div class="layout-1 ci-quiz"><div class="sheet"><h2 data-i18n="ci_q_title"></h2><div class="ci-qbody"></div></div></div>`);
  const S = { list: [], i: 0, ok: 0, picked: null };
  function start() {
    S.list = shuffle(QUIZ.map((_, i) => i)).slice(0, 10).map((qi) => ({ qi, order: shuffle([0, 1, 2, 3]) }));
    S.i = 0; S.ok = 0; S.picked = null; render();
  }
  function render() {
    const body = el.querySelector('.ci-qbody');
    if (S.i >= S.list.length) {
      body.innerHTML = `<div class="result ${S.ok >= 7 ? 'ok' : 'bad'}"><h3>${t('ci_q_done', { ok: S.ok, n: S.list.length })}</h3></div>
        <button type="button" class="primary ci-q-again">${t('again')}</button>`;
      body.querySelector('.ci-q-again').addEventListener('click', start);
      return;
    }
    const it = S.list[S.i], q = QUIZ[it.qi], A = lang === 'en' ? q.aEn : q.a;
    body.innerHTML = `<p class="q-score">${t('ci_q_n', { i: S.i + 1, n: S.list.length })} · ${scoreText(S.ok, S.i + (S.picked != null ? 1 : 0))}</p>
      <p class="ci-q-q"><b>${esc(tr({ ru: q.q, en: q.qEn }))}</b></p>
      <div class="opts">${it.order.map((k) => `<button type="button" data-k="${k}" class="${S.picked == null ? '' : k === q.ok ? 'right' : k === S.picked ? 'wrong' : ''}" ${S.picked != null ? 'disabled' : ''}>${esc(A[k])}</button>`).join('')}</div>
      ${S.picked != null ? `<div class="result ${S.picked === q.ok ? 'ok' : 'bad'}"><h3>${t(S.picked === q.ok ? 'right' : 'wrong')}</h3><p>${esc(tr({ ru: q.why, en: q.whyEn }))}</p></div>
      <p><button type="button" class="primary ci-q-next">${t('next')}</button></p>` : ''}`;
    body.querySelectorAll('.opts button').forEach((b) => b.addEventListener('click', () => {
      if (S.picked != null) return; S.picked = +b.dataset.k; if (S.picked === q.ok) S.ok++; render();
    }));
    body.querySelector('.ci-q-next')?.addEventListener('click', () => { S.i++; S.picked = null; render(); });
  }
  onLang(render);
  start();
  hooks.q = { S, start, render };
  return { el };
};
