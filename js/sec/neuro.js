// Раздел «Нервная система»: рефлекторная дуга, рефлексы человека, вегетативная регуляция, нервные центры.
// Всё содержание (тексты, уровни, числа моделей) — в js/data/neuro.js (проверить преподавателю).
import { t, tr, addStrings, onLang, shuffle, esc, lang } from '../i18n.js';
import { subTabs, scoreText } from '../ui.js';
import * as D from '../data/neuro.js';

addStrings({
  ns_tab_arc: 'Рефлекторная дуга', ns_tab_reflex: 'Рефлексы человека', ns_tab_ans: 'Вегетативная регуляция', ns_tab_cns: 'Торможение и центры',
  ns_mode: 'Режим', ns_ms: 'мс', ns_s: 'с', ns_model: 'Модель, рассчитанная программой. Числа учебные.',
  // дуга
  ns_m_scheme: 'Схема', ns_m_build: 'Собери дугу', ns_m_exp: 'Эксперимент', ns_m_time: 'Время рефлекса',
  ns_arcType: 'Тип дуги', ns_poly: 'Полисинаптическая (сгибательный рефлекс)', ns_mono: 'Моносинаптическая (коленный рефлекс)',
  ns_arc_t_scheme: 'Поперечный срез спинного мозга (задняя сторона — сверху). Нажмите на звено дуги — появится его описание.',
  ns_arc_t_build: 'Соберите дугу: нажимайте звенья по порядку — от рецептора к эффектору (на схеме или кнопками в панели).',
  ns_arc_t_exp: 'Спинальная лягушка (головной мозг разрушен, спинной сохранён). Выберите вмешательства и нанесите раздражение.',
  ns_arc_t_time: 'Сколько длится рефлекс у человека? Модель: проведение по волокнам + задержки в синапсах.',
  ns_pickPart: 'Нажмите на звено дуги на схеме.', ns_fire: 'Пустить импульс', ns_five: 'Звенья рефлекторной дуги',
  ns_lbl_skin: 'Кожа', ns_lbl_muscle: 'Мышца', ns_lbl_ganglion: 'Спинномозговой ганглий', ns_lbl_dr: 'Задний корешок', ns_lbl_vr: 'Передний корешок',
  ns_lbl_dh: 'Задний рог', ns_lbl_vh: 'Передний рог', ns_lbl_nerve: 'Спинномозговой\nнерв', ns_lbl_novo: 'новокаин', ns_lbl_strych: 'стрихнин', ns_lbl_ruined: 'разрушен',
  ns_build_step: 'Найдено звеньев: {n} из {N}', ns_build_err: 'ошибок: {n}', ns_build_next: 'Какое звено следующее?',
  ns_build_wrong: 'Не то: «{x}». Подумайте, куда импульс идёт дальше.', ns_build_done: 'Дуга собрана!', ns_build_doneErr: 'Дуга собрана, ошибок: {n}.',
  ns_build_doneTxt: 'Импульс прошёл всю дугу — лапка отдёрнута.',
  ns_interv: 'Вмешательства', ns_stim: 'Раздражение', ns_stim_acid: 'Лапку — в кислоту (по Тюрку)', ns_stim_vr: 'Ток на периферический отрезок переднего корешка',
  ns_stimulate: 'Раздражить', ns_resetFrog: 'Новая лягушка',
  ns_res_flex: 'Ответ есть: лапка отдёргивается', ns_res_conv: 'Ответ: генерализованные судороги', ns_res_none: 'Ответа нет', ns_res_contract: 'Мышца сокращается',
  ns_res_time: 'Время рефлекса по Тюрку: {t} с', ns_res_wait: 'Ждали {t} с — лапка не отдёрнута.',
  ns_stop_receptor: 'Импульс не возник: рецепторы кожи выключены.', ns_stop_dorsal: 'Импульс остановился у перерезки заднего корешка.',
  ns_stop_center: 'Импульс дошёл до спинного мозга, но центральное звено разрушено.', ns_stop_ventral: 'Импульс дошёл до мотонейрона, но остановился у перерезки переднего корешка.',
  ns_full: 'Импульс прошёл всю дугу.', ns_intact: 'Дуга цела: рецептор → афферентный нейрон → вставочные нейроны → мотонейрон → мышца.',
  ns_vr_note: 'Раздражается двигательное волокно ниже места перерезки — мышца сокращается: эфферентное волокно и мышца сохранны. Это не рефлекс: центр не участвует.',
  ns_turck_note: 'Метод Тюрка: лапку спинальной лягушки погружают в {acid} и считают время до отдёргивания (по метроному); после каждой пробы лапку отмывают водой.',
  ns_height: 'Рост: {v} см', ns_syn: 'Синапсов в центре (сгибательный): {v}',
  ns_t_aff: 'Афферентное проведение', ns_t_cen: 'Центральное время (синапсы)', ns_t_eff: 'Эфферентное проведение', ns_t_nmj: 'Нервно-мышечный синапс',
  ns_run: 'Запустить', ns_fibre: 'Афферентные волокна',
  // рефлексы
  ns_m_atlas: 'Атлас рефлексов', ns_m_level: 'Найди уровень поражения',
  ns_rfx_t_atlas: 'Нажмите на отмеченную точку (сухожилие, кожа, свет, вата) — увидите ответ и уровень замыкания дуги.',
  ns_rfx_t_level: 'Клинико-физиологическая задача: по состоянию рефлексов определите, где нарушена дуга. Ответ подсветится на линейке сегментов.',
  ns_f_seg: 'Уровень замыкания', ns_f_stim: 'Раздражение', ns_f_rec: 'Рецептор', ns_f_nerve: 'Нервы', ns_f_resp: 'Ответ', ns_f_type: 'Дуга',
  ns_type_mono: 'моносинаптическая (сухожильный, миотатический рефлекс)', ns_type_poly: 'полисинаптическая',
  ns_brainstem: 'Ствол', ns_eyeZoom: 'Глаз (увеличено)', ns_light: 'Свет', ns_cotton: 'Вата', ns_pickReflex: 'Выберите рефлекс на силуэте или в списке.',
  ns_task_n: 'Задача {n} из {N}', ns_allDone: 'Все задачи решены. Верно: {ok} из {n}.',
  // ВНС
  ns_m_ascheme: 'Схема отделов', ns_m_slider: 'Симпатика ↔ парасимпатика', ns_m_drug: 'Задачи: препараты', ns_m_match: 'Сопоставление',
  ns_ans_t_scheme: 'Нажмите на строку схемы. Сплошная линия — преганглионарное волокно, пунктир — постганглионарное.',
  ns_ans_t_slider: 'Двигайте ползунок или выберите препарат — органы на силуэте меняются. Значения — модель.',
  ns_ans_t_drug: 'Предскажите эффект препарата и назовите рецептор. После ответа силуэт покажет действие препарата.',
  ns_ans_t_match: 'Для каждого эффекта выберите рецептор, через который он реализуется.',
  ns_center: 'Центр', ns_preF: 'Преганглионарное волокно', ns_postF: 'Постганглионарное волокно', ns_gang: 'Ганглий', ns_target: 'Органы',
  ns_synG: 'Синапс в ганглии', ns_synO: 'Синапс на органе', ns_blood: 'кровь',
  ns_para: 'Парасимпатика', ns_symp: 'Симпатика', ns_rest: 'Покой', ns_soma: 'Соматический', ns_tone: 'Преобладание: {x} {v}%',
  ns_drugs: 'Препарат', ns_noDrug: 'Без препарата', ns_mech: 'Механизм', ns_organ: 'Орган', ns_value: 'Значение',
  ns_drug_q: '{drug} ({cls}). Как изменится: «{organ}»?', ns_nochange: 'не изменится', ns_step1: 'Шаг 1. Эффект', ns_step2: 'Шаг 2. Через какой рецептор?',
  ns_rec_right: 'Рецептор: {r}',
  ns_choose: '— выберите —', ns_match_res: 'Верно {ok} из {n}.', ns_match_fix: 'правильно: {r}',
  ns_legend_pre: 'преганглионарное', ns_legend_post: 'постганглионарное',
  // центры
  ns_m_sum: 'Суммация', ns_m_recip: 'Реципрокное торможение', ns_m_irr: 'Иррадиация', ns_m_sech: 'Опыт Сеченова',
  ns_sum_t: 'Модель мотонейрона: E1, E2 — возбуждающие синапсы (ВПСП), I — тормозный (ТПСП). Одного ВПСП мало, чтобы достичь порога.',
  ns_e12: 'E1 + E2 вместе', ns_e12i: 'E1 + E2 + I', ns_series: 'Серия E1 ×3', ns_interval: 'Интервал в серии: {v} мс',
  ns_sum_note: 'Амплитуды ВПСП и ТПСП увеличены для наглядности; время на экране замедлено в {k} раз.',
  ns_threshold: 'порог', ns_vm: 'Vm, мВ', ns_ap: 'ПД',
  ns_sr_E1: 'Один ВПСП ниже порога — потенциала действия нет.', ns_sr_E2: 'Один ВПСП ниже порога — потенциала действия нет.',
  ns_sr_I: 'ТПСП — гиперполяризация: мембрана удаляется от порога.',
  ns_sr_E12_yes: 'Пространственная суммация: ВПСП от двух синапсов сложились — порог достигнут, возник ПД.',
  ns_sr_E12I_no: 'ТПСП вычитается из суммы ВПСП — порог не достигнут: постсинаптическое торможение.',
  ns_sr_E12I_yes: 'Даже с ТПСП порог достигнут.', ns_sr_E12_no: 'Сумма ВПСП не достигла порога.',
  ns_sr_ser_yes: 'Временная суммация: ВПСП следуют часто и наслаиваются — порог достигнут.',
  ns_sr_ser_no: 'Интервал слишком велик: каждый ВПСП успевает угаснуть — суммации нет, ПД не возник.',
  ns_recip_t: 'Афферент Ia от веретён разгибателя возбуждает свой мотонейрон и через тормозный вставочный нейрон тормозит мотонейрон сгибателя.',
  ns_tap: 'Удар по сухожилию', ns_strychBox: 'Стрихнин (блок глициновых рецепторов)',
  ns_ext: 'Разгибатель', ns_flex: 'Сгибатель', ns_inhInt: 'тормозный\nвставочный', ns_ia: 'Ia', ns_mnE: 'мотонейрон\nразгибателя', ns_mnF: 'мотонейрон\nсгибателя',
  ns_contracts: 'сокращается', ns_relaxed: 'расслаблен', ns_cordLbl: 'Спинной мозг',
  ns_irr_t: 'Раздражаем правую заднюю лапку лягушки (вид сверху). Усиливайте раздражение.', ns_strength: 'Сила раздражения: {v} из 4',
  ns_sech_t: 'Таламическая лягушка: большие полушария удалены. Измерьте время рефлекса по Тюрку на каждом этапе.',
  ns_measure: 'Измерить', ns_hemis: 'Полушария\n(удалены)', ns_thal: 'Зрительные\nбугры', ns_mid: 'Средний\nмозг', ns_medul: 'Продолговатый\nмозг',
  ns_inhib: 'торможение', ns_sech_done: 'Все три этапа измерены.', ns_sech_stage: 'Этап {n}: {x}',
}, {
  ns_tab_arc: 'Reflex arc', ns_tab_reflex: 'Human reflexes', ns_tab_ans: 'Autonomic control', ns_tab_cns: 'Inhibition & centres',
  ns_mode: 'Mode', ns_ms: 'ms', ns_s: 's', ns_model: 'Model computed by the program. Teaching values.',
  ns_m_scheme: 'Diagram', ns_m_build: 'Build the arc', ns_m_exp: 'Experiment', ns_m_time: 'Reflex time',
  ns_arcType: 'Arc type', ns_poly: 'Polysynaptic (flexor reflex)', ns_mono: 'Monosynaptic (knee jerk)',
  ns_arc_t_scheme: 'Cross-section of the spinal cord (dorsal side up). Click a link of the arc to see its description.',
  ns_arc_t_build: 'Build the arc: click the links in order, from receptor to effector (on the diagram or with the buttons in the panel).',
  ns_arc_t_exp: 'Spinal frog (brain destroyed, spinal cord intact). Choose interventions and apply a stimulus.',
  ns_arc_t_time: 'How long does a reflex take in a human? Model: conduction along fibres + synaptic delays.',
  ns_pickPart: 'Click a link of the arc on the diagram.', ns_fire: 'Send an impulse', ns_five: 'Links of the reflex arc',
  ns_lbl_skin: 'Skin', ns_lbl_muscle: 'Muscle', ns_lbl_ganglion: 'Spinal ganglion', ns_lbl_dr: 'Dorsal root', ns_lbl_vr: 'Ventral root',
  ns_lbl_dh: 'Dorsal horn', ns_lbl_vh: 'Ventral horn', ns_lbl_nerve: 'Spinal\nnerve', ns_lbl_novo: 'novocaine', ns_lbl_strych: 'strychnine', ns_lbl_ruined: 'destroyed',
  ns_build_step: 'Links found: {n} of {N}', ns_build_err: 'errors: {n}', ns_build_next: 'Which link comes next?',
  ns_build_wrong: 'Not this one: "{x}". Think where the impulse goes next.', ns_build_done: 'The arc is complete!', ns_build_doneErr: 'The arc is complete, errors: {n}.',
  ns_build_doneTxt: 'The impulse travelled the whole arc — the foot is withdrawn.',
  ns_interv: 'Interventions', ns_stim: 'Stimulus', ns_stim_acid: 'Foot into acid (Turck\'s method)', ns_stim_vr: 'Current to the peripheral stump of the ventral root',
  ns_stimulate: 'Stimulate', ns_resetFrog: 'New frog',
  ns_res_flex: 'Response: the foot is withdrawn', ns_res_conv: 'Response: generalized convulsions', ns_res_none: 'No response', ns_res_contract: 'The muscle contracts',
  ns_res_time: 'Turck reflex time: {t} s', ns_res_wait: 'Waited {t} s — the foot was not withdrawn.',
  ns_stop_receptor: 'No impulse arose: the skin receptors are blocked.', ns_stop_dorsal: 'The impulse stopped at the cut in the dorsal root.',
  ns_stop_center: 'The impulse reached the spinal cord, but the central link is destroyed.', ns_stop_ventral: 'The impulse reached the motor neuron but stopped at the cut in the ventral root.',
  ns_full: 'The impulse travelled the whole arc.', ns_intact: 'The arc is intact: receptor → afferent neuron → interneurons → motor neuron → muscle.',
  ns_vr_note: 'The motor fibre is stimulated below the cut — the muscle contracts: the efferent fibre and the muscle are intact. This is not a reflex: the centre is not involved.',
  ns_turck_note: 'Turck\'s method: the foot of a spinal frog is dipped into {acid} and the time to withdrawal is counted (with a metronome); the foot is washed with water after each trial.',
  ns_height: 'Height: {v} cm', ns_syn: 'Central synapses (flexor reflex): {v}',
  ns_t_aff: 'Afferent conduction', ns_t_cen: 'Central time (synapses)', ns_t_eff: 'Efferent conduction', ns_t_nmj: 'Neuromuscular junction',
  ns_run: 'Run', ns_fibre: 'Afferent fibres',
  ns_m_atlas: 'Reflex atlas', ns_m_level: 'Find the lesion level',
  ns_rfx_t_atlas: 'Click a marked point (tendon, skin, light, cotton wool) to see the response and the level where the arc closes.',
  ns_rfx_t_level: 'Clinical physiology problem: from the state of the reflexes, find where the arc is damaged. The answer lights up on the segment ruler.',
  ns_f_seg: 'Level of closure', ns_f_stim: 'Stimulus', ns_f_rec: 'Receptor', ns_f_nerve: 'Nerves', ns_f_resp: 'Response', ns_f_type: 'Arc',
  ns_type_mono: 'monosynaptic (tendon, myotatic reflex)', ns_type_poly: 'polysynaptic',
  ns_brainstem: 'Stem', ns_eyeZoom: 'Eye (magnified)', ns_light: 'Light', ns_cotton: 'Cotton', ns_pickReflex: 'Choose a reflex on the figure or in the list.',
  ns_task_n: 'Problem {n} of {N}', ns_allDone: 'All problems solved. Correct: {ok} of {n}.',
  ns_m_ascheme: 'Divisions', ns_m_slider: 'Sympathetic ↔ parasympathetic', ns_m_drug: 'Problems: drugs', ns_m_match: 'Matching',
  ns_ans_t_scheme: 'Click a row of the diagram. Solid line — preganglionic fibre, dashed — postganglionic.',
  ns_ans_t_slider: 'Move the slider or choose a drug — the organs on the figure change. Values are a model.',
  ns_ans_t_drug: 'Predict the effect of the drug and name the receptor. After you answer, the figure shows the drug\'s action.',
  ns_ans_t_match: 'For each effect choose the receptor that mediates it.',
  ns_center: 'Centre', ns_preF: 'Preganglionic fibre', ns_postF: 'Postganglionic fibre', ns_gang: 'Ganglion', ns_target: 'Targets',
  ns_synG: 'Synapse in the ganglion', ns_synO: 'Synapse on the organ', ns_blood: 'blood',
  ns_para: 'Parasympathetic', ns_symp: 'Sympathetic', ns_rest: 'Rest', ns_soma: 'Somatic', ns_tone: 'Dominance: {x} {v}%',
  ns_drugs: 'Drug', ns_noDrug: 'No drug', ns_mech: 'Mechanism', ns_organ: 'Organ', ns_value: 'Value',
  ns_drug_q: '{drug} ({cls}). How will it change: "{organ}"?', ns_nochange: 'no change', ns_step1: 'Step 1. Effect', ns_step2: 'Step 2. Through which receptor?',
  ns_rec_right: 'Receptor: {r}',
  ns_choose: '— choose —', ns_match_res: 'Correct: {ok} of {n}.', ns_match_fix: 'correct: {r}',
  ns_legend_pre: 'preganglionic', ns_legend_post: 'postganglionic',
  ns_m_sum: 'Summation', ns_m_recip: 'Reciprocal inhibition', ns_m_irr: 'Irradiation', ns_m_sech: 'Sechenov\'s experiment',
  ns_sum_t: 'Motor neuron model: E1, E2 — excitatory synapses (EPSP), I — inhibitory (IPSP). A single EPSP is not enough to reach threshold.',
  ns_e12: 'E1 + E2 together', ns_e12i: 'E1 + E2 + I', ns_series: 'E1 train ×3', ns_interval: 'Interval in the train: {v} ms',
  ns_sum_note: 'EPSP and IPSP amplitudes are enlarged for clarity; on-screen time is slowed {k} times.',
  ns_threshold: 'threshold', ns_vm: 'Vm, mV', ns_ap: 'AP',
  ns_sr_E1: 'A single EPSP is subthreshold — no action potential.', ns_sr_E2: 'A single EPSP is subthreshold — no action potential.',
  ns_sr_I: 'An IPSP hyperpolarizes: the membrane moves away from threshold.',
  ns_sr_E12_yes: 'Spatial summation: EPSPs from two synapses add up — threshold is reached, an AP fires.',
  ns_sr_E12I_no: 'The IPSP subtracts from the summed EPSPs — threshold is not reached: postsynaptic inhibition.',
  ns_sr_E12I_yes: 'Threshold is reached even with the IPSP.', ns_sr_E12_no: 'The summed EPSPs did not reach threshold.',
  ns_sr_ser_yes: 'Temporal summation: EPSPs follow quickly and pile up — threshold is reached.',
  ns_sr_ser_no: 'The interval is too long: each EPSP decays before the next — no summation, no AP.',
  ns_recip_t: 'The Ia afferent from extensor spindles excites its own motor neuron and, through an inhibitory interneuron, inhibits the flexor motor neuron.',
  ns_tap: 'Tap the tendon', ns_strychBox: 'Strychnine (glycine receptor block)',
  ns_ext: 'Extensor', ns_flex: 'Flexor', ns_inhInt: 'inhibitory\ninterneuron', ns_ia: 'Ia', ns_mnE: 'extensor\nmotor neuron', ns_mnF: 'flexor\nmotor neuron',
  ns_contracts: 'contracts', ns_relaxed: 'relaxed', ns_cordLbl: 'Spinal cord',
  ns_irr_t: 'We stimulate the right hind foot of a frog (dorsal view). Increase the stimulus.', ns_strength: 'Stimulus strength: {v} of 4',
  ns_sech_t: 'Thalamic frog: the cerebral hemispheres are removed. Measure Turck\'s reflex time at each stage.',
  ns_measure: 'Measure', ns_hemis: 'Hemispheres\n(removed)', ns_thal: 'Optic\nthalami', ns_mid: 'Midbrain', ns_medul: 'Medulla\noblongata',
  ns_inhib: 'inhibition', ns_sech_done: 'All three stages measured.', ns_sech_stage: 'Stage {n}: {x}',
});

// ---------- Общие помощники ----------
const SVGNS = 'http://www.w3.org/2000/svg';
function S(tag, attrs = {}, parent) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.append(e);
  return e;
}
function setText(el, s) {
  el.textContent = '';
  const lines = String(s).split('\n');
  if (lines.length === 1) { el.textContent = s; return; }
  const x = el.getAttribute('x');
  lines.forEach((ln, i) => { const ts = S('tspan', { x, dy: i ? '1.12em' : 0 }, el); ts.textContent = ln; });
}
/** Подпись SVG, переводится при смене языка (data-key). */
function label(parent, x, y, key, attrs = {}) {
  const e = S('text', { x, y, class: 'ns-lbl', ...attrs }, parent);
  e.dataset.key = key; setText(e, t(key));
  return e;
}
function relabel(svg) { svg.querySelectorAll('[data-key]').forEach((e) => setText(e, t(e.dataset.key))); }
const cssVar = (n, fb) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fb;
const fmt = (v, d = 0) => { const s = Number(v).toFixed(d); return lang === 'en' ? s : s.replace('.', ','); };
const segTxt = (s) => (lang === 'en' ? String(s).replace(/Th/g, 'T') : String(s));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const len = (p) => (p.__len ??= p.getTotalLength());
function nearestLen(p, x, y) {
  const L = len(p); let best = 0, bd = Infinity;
  for (let s = 0; s <= L; s += 2) { const q = p.getPointAtLength(s); const d = (q.x - x) ** 2 + (q.y - y) ** 2; if (d < bd) { bd = d; best = s; } }
  return best;
}
/** Гладкая кривая через точки (Катмулл — Ром). */
function smooth(pts, closed = false) {
  const n = pts.length; const get = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return closed ? `${d}Z` : d;
}
/** Радио/флажки в стиле .chips. */
function chips(name, items, cur, { legend = '', stack = false, type = 'radio' } = {}) {
  return `<fieldset class="chips${stack ? ' stack' : ''}">${legend ? `<legend>${legend}</legend>` : ''}${items.map((it) => {
    const on = type === 'radio' ? it.v === cur : cur.has(it.v);
    return `<label><input type="${type}" name="${name}" value="${it.v}"${on ? ' checked' : ''}> ${it.label}</label>`;
  }).join('')}</fieldset>`;
}
function onChips(root, name, fn) { root.querySelectorAll(`input[name="${name}"]`).forEach((i) => i.addEventListener('change', () => fn(i.value, i.checked))); }

/** Бегущие «импульсы» по SVG-путям. Сегмент: { p, a, b, dur, onStart }. */
function runner(g) {
  let tracks = [];
  return {
    add(segs, onDone, cls = '') {
      if (!segs.length) { onDone?.(); return; }
      const dot = S('circle', { r: 7, class: `ns-dot ${cls}`, cx: -50, cy: -50 }, g);
      tracks.push({ segs, i: 0, t: 0, dot, onDone, started: -1 });
    },
    tick(dt) {
      for (const tk of [...tracks]) {
        let s = tk.segs[tk.i];
        if (tk.started !== tk.i) { tk.started = tk.i; s.onStart?.(); }
        tk.t += dt;
        while (tk.i < tk.segs.length && tk.t >= tk.segs[tk.i].dur) {
          tk.t -= tk.segs[tk.i].dur; tk.i++;
          if (tk.i < tk.segs.length) { tk.started = tk.i; tk.segs[tk.i].onStart?.(); }
        }
        if (tk.i >= tk.segs.length) { tk.dot.remove(); tracks = tracks.filter((x) => x !== tk); tk.onDone?.(); continue; }
        s = tk.segs[tk.i];
        const u = s.dur ? tk.t / s.dur : 1;
        const q = s.p.getPointAtLength(s.a + (s.b - s.a) * u);
        tk.dot.setAttribute('cx', q.x.toFixed(1)); tk.dot.setAttribute('cy', q.y.toFixed(1));
      }
      return tracks.length > 0;
    },
    clear() { tracks.forEach((x) => x.dot.remove()); tracks = []; },
    get busy() { return tracks.length > 0; },
  };
}
const sg = (p, a, b, speed = 560) => ({ p, a, b, dur: Math.abs(b - a) / speed });

// ---------- Цикл анимации ----------
let pageRoot = null; let wrap = null; let tabs = null; let current = null;
const panes = {};
let rafId = 0; let lastTs = 0;
function kick() { if (!rafId) { lastTs = performance.now(); rafId = requestAnimationFrame(frame); } }
function frame(ts) {
  rafId = 0;
  const dt = Math.min(0.1, Math.max(0, (ts - lastTs) / 1000)); lastTs = ts;
  if (document.hidden || !pageRoot || pageRoot.hidden) return; // вкладка скрыта — стоп; show()/visibilitychange запустят снова
  const p = panes[current];
  let more = false;
  try { more = p?.tick ? p.tick(dt) : false; } catch (e) { console.error(e); more = false; }
  if (more) rafId = requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
const hooks = (window.__neuro = window.__neuro || {});

// =====================================================================
// 1. Рефлекторная дуга
// =====================================================================
/** Исход опыта на спинальной лягушке. */
export function arcOutcome(set, stim) {
  if (stim === 'vr') return { stop: null, resp: 'contract', time: null };
  if (set.has('novo')) return { stop: 'receptor', resp: 'none', time: null };
  if (set.has('dorsal')) return { stop: 'dorsal', resp: 'none', time: null };
  if (set.has('cord')) return { stop: 'center', resp: 'none', time: null };
  if (set.has('ventral')) return { stop: 'ventral', resp: 'none', time: null };
  if (set.has('strych')) return { stop: null, resp: 'conv', time: D.TURCK.strychnine };
  return { stop: null, resp: 'flex', time: D.TURCK.normal };
}
/** Время рефлекса у человека (модель), мс. */
export function reflexTime(type, height, syn) {
  const R = D.REFLEX_TIME; const c = R[type]; const k = height / R.refHeight;
  const aff = (c.affLen * k) / c.affV * 1000; const eff = (c.effLen * k) / c.effV * 1000;
  const n = type === 'mono' ? 1 : syn; const cen = n * R.synDelay; const nmj = R.nmjDelay;
  return { aff, cen, eff, nmj, n, total: aff + cen + eff + nmj };
}

function arcSvg(stage) {
  const svg = S('svg', { viewBox: '0 0 800 500', class: 'ns-svg', role: 'img' }, stage);
  const col = { aff: cssVar('--tr-blue', '#6FB7FF'), int: cssVar('--tr-amber', '#FFC24A'), eff: cssVar('--tr-red', '#FF5A6A'), ok: cssVar('--tr-ecg', '#4FE08A') };
  const defs = S('defs', {}, svg);
  const pat = S('pattern', { id: 'nsHatch', width: 12, height: 12, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
  S('rect', { width: 12, height: 12, fill: 'rgba(40,10,14,.55)' }, pat); S('line', { x1: 0, y1: 0, x2: 0, y2: 12, stroke: '#FF5A6A', 'stroke-width': 3 }, pat);
  const polyOnly = []; const monoOnly = [];
  // нервные стволы (фон)
  const nerve = { fill: 'none', stroke: '#22364C', 'stroke-width': 26, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  [[[95, 88], [120, 150], [180, 220], [250, 262]], [[250, 262], [205, 318], [170, 378], [152, 405]],
    [[250, 262], [300, 214], [360, 180], [420, 164], [470, 178]], [[250, 262], [320, 322], [400, 350], [470, 340]]]
    .forEach((pts) => S('path', { d: smooth(pts), ...nerve }, svg));
  // кожа
  S('rect', { x: 15, y: 44, width: 235, height: 40, rx: 6, fill: '#5A4034' }, svg);
  S('path', { d: 'M15 50 Q 40 43 65 50 T 115 50 T 165 50 T 215 50 T 250 50', fill: 'none', stroke: '#D9A98C', 'stroke-width': 4 }, svg);
  // спинной мозг
  S('ellipse', { cx: 590, cy: 260, rx: 165, ry: 125, fill: '#1A2A3C', stroke: '#3A5068', 'stroke-width': 2 }, svg);
  const Lh = [[590, 236], [572, 230], [552, 212], [532, 186], [514, 163], [503, 170], [516, 200], [534, 228], [532, 252], [518, 276], [503, 306], [501, 336], [520, 352], [552, 346], [572, 318], [584, 292], [590, 290]];
  const grey = [...Lh, ...Lh.slice(1, -1).reverse().map(([x, y]) => [1180 - x, y])];
  S('path', { d: smooth(grey, true), fill: '#33455C', stroke: '#4A6280', 'stroke-width': 1.5 }, svg);
  S('circle', { cx: 590, cy: 263, r: 4, fill: '#0C1520' }, svg);
  S('line', { x1: 590, y1: 135, x2: 590, y2: 172, stroke: '#0C1520', 'stroke-width': 3 }, svg);
  S('line', { x1: 590, y1: 385, x2: 590, y2: 350, stroke: '#0C1520', 'stroke-width': 6 }, svg);
  const cordRuin = S('ellipse', { cx: 590, cy: 260, rx: 165, ry: 125, fill: 'url(#nsHatch)', stroke: '#FF5A6A', 'stroke-width': 3, class: 'ns-mark' }, svg);
  // ганглий
  S('ellipse', { cx: 360, cy: 176, rx: 34, ry: 24, fill: '#2C3F56', stroke: '#4A6280', 'stroke-width': 1.5 }, svg);
  // мышца
  const gMus = S('g', {}, svg);
  S('line', { x1: 8, y1: 425, x2: 34, y2: 425, stroke: '#D8D2C4', 'stroke-width': 7, 'stroke-linecap': 'round' }, gMus);
  S('line', { x1: 212, y1: 425, x2: 244, y2: 425, stroke: '#D8D2C4', 'stroke-width': 7, 'stroke-linecap': 'round' }, gMus);
  S('path', { d: smooth([[30, 425], [70, 401], [130, 396], [190, 405], [215, 425], [190, 446], [130, 455], [70, 449]], true), fill: '#7A2F3A', stroke: '#B85666', 'stroke-width': 2 }, gMus);
  for (let i = 0; i < 5; i++) S('path', { d: `M${60 + i * 28} ${408 + (i % 2) * 2} Q ${70 + i * 28} 425 ${60 + i * 28} 444`, fill: 'none', stroke: '#9C4452', 'stroke-width': 1.5 }, gMus);
  const spindle = S('g', {}, gMus);
  S('ellipse', { cx: 160, cy: 425, rx: 22, ry: 7, fill: '#3A1820', stroke: col.aff, 'stroke-width': 2 }, spindle);
  S('path', { d: 'M148 425 q 3 -6 6 0 t 6 0 t 6 0 t 6 0', fill: 'none', stroke: col.aff, 'stroke-width': 1.5 }, spindle);
  // волокна
  const fib = (pts, c, w = 4) => S('path', { d: smooth(pts), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, svg);
  const affPoly = fib([[95, 80], [118, 145], [178, 213], [243, 253], [300, 208], [358, 186], [420, 160], [468, 175], [508, 198], [552, 238]], col.aff);
  const affMono = fib([[160, 422], [163, 388], [192, 328], [243, 262], [300, 212], [358, 190], [420, 164], [468, 179], [498, 214], [512, 262], [517, 306]], col.aff);
  const int = fib([[562, 245], [553, 274], [536, 306]], col.int);
  const eff = fib([[525, 320], [492, 334], [462, 345], [400, 356], [318, 330], [258, 272], [208, 322], [175, 374], [152, 410]], col.eff);
  const irrPaths = [[[562, 245], [600, 262], [652, 312]], [[562, 245], [574, 200], [586, 150]], [[525, 320], [560, 358], [588, 376]]]
    .map((pts) => S('path', { d: smooth(pts), fill: 'none', stroke: col.int, 'stroke-width': 2, 'stroke-dasharray': '5 5', class: 'ns-mark' }, svg));
  polyOnly.push(affPoly, int); monoOnly.push(affMono);
  // окончания в коже
  const rec = S('g', { stroke: col.aff, 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' }, svg);
  S('path', { d: 'M95 80 l -12 -18 M95 80 l 0 -22 M95 80 l 12 -18 M83 62 l -5 -6 M107 62 l 5 -6' }, rec);
  polyOnly.push(rec);
  // тела нейронов
  S('line', { x1: 360, y1: 175, x2: 359, y2: 186, stroke: col.aff, 'stroke-width': 3 }, svg);
  S('circle', { cx: 360, cy: 166, r: 10, fill: col.aff }, svg);
  const intBody = S('circle', { cx: 562, cy: 245, r: 9, fill: col.int }, svg); polyOnly.push(intBody);
  const star = (cx, cy, r1, r2) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? r2 : r1; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
  S('polygon', { points: star(525, 320, 16, 8), fill: col.eff }, svg);
  const mnContra = S('polygon', { points: star(655, 320, 13, 7), fill: col.eff, opacity: 0.35 }, svg);
  // подписи
  const L = (x, y, key, a = {}) => label(svg, x, y, key, a);
  L(20, 32, 'ns_lbl_skin'); L(40, 488, 'ns_lbl_muscle');
  L(286, 128, 'ns_lbl_ganglion'); L(388, 226, 'ns_lbl_dr'); L(318, 398, 'ns_lbl_vr');
  L(20, 268, 'ns_lbl_nerve', { class: 'ns-lbl ns-lbl-s' });
  L(792, 150, 'ns_lbl_dh', { 'text-anchor': 'end' }); L(792, 398, 'ns_lbl_vh', { 'text-anchor': 'end' });
  // метки вмешательств
  const mark = (g) => { g.classList.add('ns-mark'); return g; };
  const cut = (x, y) => { const g = mark(S('g', { stroke: '#FF5A6A', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg)); S('line', { x1: x - 14, y1: y - 16, x2: x + 14, y2: y + 16 }, g); S('line', { x1: x + 14, y1: y - 16, x2: x - 14, y2: y + 16 }, g); return g; };
  const cutD = cut(420, 161); const cutV = cut(430, 350);
  const novo = mark(S('g', {}, svg));
  S('ellipse', { cx: 95, cy: 66, rx: 62, ry: 30, fill: 'rgba(111,183,255,.28)', stroke: col.aff, 'stroke-dasharray': '4 4' }, novo);
  label(novo, 160, 30, 'ns_lbl_novo', { class: 'ns-lbl ns-lbl-blue' });
  const strych = mark(S('g', {}, svg)); label(strych, 590, 118, 'ns_lbl_strych', { class: 'ns-lbl ns-lbl-amber', 'text-anchor': 'middle' });
  const ruinLbl = mark(S('g', {}, svg)); label(ruinLbl, 590, 418, 'ns_lbl_ruined', { class: 'ns-lbl ns-lbl-red', 'text-anchor': 'middle' });
  const drop = mark(S('g', {}, svg)); S('path', { d: 'M95 8 C 88 20 84 26 84 31 a 11 11 0 0 0 22 0 c 0 -5 -4 -11 -11 -23 Z', fill: '#C7F06A', stroke: '#E9FFB0', 'stroke-width': 1.5 }, drop);
  const electrode = mark(S('g', { stroke: '#FFE27A', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg));
  S('line', { x1: 368, y1: 296, x2: 378, y2: 345 }, electrode); S('line', { x1: 396, y1: 296, x2: 393, y2: 348 }, electrode);
  S('path', { d: 'M372 270 l 12 0 l -8 12 l 12 0', fill: 'none', 'stroke-width': 3 }, electrode);
  const hammer = mark(S('g', {}, svg));
  S('line', { x1: 252, y1: 410, x2: 300, y2: 360, stroke: '#D8D2C4', 'stroke-width': 5, 'stroke-linecap': 'round' }, hammer);
  S('rect', { x: 236, y: 396, width: 30, height: 16, rx: 6, fill: '#E06A5A', transform: 'rotate(-45 251 404)' }, hammer);
  // зоны щелчка
  const hot = {};
  const addHot = (id, el, list) => { el.classList.add('ns-hot'); el.dataset.hot = id; (hot[id] ||= []).push(el); if (list) list.push(el); return el; };
  const gHot = S('g', {}, svg);
  addHot('rec', S('circle', { cx: 95, cy: 70, r: 32 }, gHot), polyOnly);
  addHot('rec', S('circle', { cx: 160, cy: 425, r: 26 }, gHot), monoOnly);
  addHot('aff', S('circle', { cx: 360, cy: 174, r: 38 }, gHot));
  addHot('int', S('circle', { cx: 562, cy: 245, r: 24 }, gHot), polyOnly);
  addHot('mn', S('circle', { cx: 525, cy: 320, r: 26 }, gHot));
  addHot('vr', S('circle', { cx: 446, cy: 348, r: 24 }, gHot));
  addHot('eff', S('ellipse', { cx: 95, cy: 425, rx: 80, ry: 42 }, gHot));
  // номера найденных звеньев (режим «Собери»)
  const badgePos = { rec: [130, 104], aff: [398, 140], int: [592, 226], mn: [494, 300], vr: [470, 376], eff: [196, 470] };
  const badges = {};
  for (const [id, [x, y]] of Object.entries(badgePos)) {
    const g = S('g', { class: 'ns-badge' }, svg); S('circle', { cx: x, cy: y, r: 14 }, g);
    badges[id] = S('text', { x, y: y + 5, 'text-anchor': 'middle' }, g); badges[id].parentNode.style.display = 'none';
  }
  const dots = S('g', {}, svg);
  const counter = S('text', { x: 786, y: 36, 'text-anchor': 'end', class: 'ns-counter num' }, svg);
  return { svg, col, polyOnly, monoOnly, gMus, hot, badges, dots, counter, paths: { affPoly, affMono, int, eff, irr: irrPaths },
    marks: { cutD, cutV, novo, strych, cord: cordRuin, ruinLbl, drop, electrode, hammer, mnContra, spindle } };
}

function buildArc(el) {
  const st = { mode: 'scheme', type: 'poly', sel: null,
    build: { next: 0, err: 0, wrong: null, btns: shuffle(D.ARC_LINKS.map((x) => x.id)), done: false },
    exp: { set: new Set(), stim: 'acid', res: null, busy: false },
    time: { height: 175, syn: 3 } };
  el.innerHTML = `<div class="layout-2 ns-arc"><section class="bench"><p class="task ns-task"></p><div class="stage ns-stage ns-stage-arc"></div>
    <p class="ns-cap">${''}</p></section><aside class="panel ns-panel"></aside></div>`;
  const stage = el.querySelector('.ns-stage'); const panel = el.querySelector('.ns-panel'); const taskEl = el.querySelector('.ns-task'); const cap = el.querySelector('.ns-cap');
  const A = arcSvg(stage); const P = A.paths; const run = runner(A.dots);
  const an = { cnt: null, cntLast: null, mus: null, drop: null, delay: null };
  const typeNow = () => (st.mode === 'build' || st.mode === 'exp' ? 'poly' : st.type);
  const fullPoly = () => [sg(P.affPoly, 0, len(P.affPoly)), sg(P.int, 0, len(P.int)), sg(P.eff, 0, len(P.eff))];
  const fullMono = () => [sg(P.affMono, 0, len(P.affMono)), { p: P.eff, a: 0, b: 0, dur: 0.15 }, sg(P.eff, 0, len(P.eff))];
  const cntText = (v, unit) => (unit === 'ms' ? `${fmt(v, 1)} ${t('ns_ms')}` : `${fmt(v, 1)} ${t('ns_s')}`);

  function stopAll() { run.clear(); an.cnt = null; an.cntLast = null; an.mus = null; an.drop = null; an.delay = null; setMus(0); P.irr.forEach((p) => p.classList.remove('on')); A.marks.drop.classList.remove('on'); A.counter.textContent = ''; }
  function setMus(k) { A.gMus.setAttribute('transform', k ? `translate(120 425) scale(${(1 - 0.16 * k).toFixed(3)} ${(1 + 0.35 * k).toFixed(3)}) translate(-120 -425)` : ''); }
  function muscle(kind) { an.mus = { t: 0, kind }; }
  function startCounter(target, dur, unit) { an.cnt = { t: 0, target, dur, unit }; }

  function fire() {
    stopAll();
    if (typeNow() === 'mono') { A.marks.hammer.classList.add('on'); }
    run.add(typeNow() === 'mono' ? fullMono() : fullPoly(), () => muscle('twitch'));
    kick();
  }
  function expSegs(out) {
    if (st.exp.stim === 'vr') return [sg(P.eff, nearestLen(P.eff, 386, 352), len(P.eff))];
    switch (out.stop) {
      case 'receptor': return [];
      case 'dorsal': return [sg(P.affPoly, 0, nearestLen(P.affPoly, 420, 161))];
      case 'center': return [sg(P.affPoly, 0, nearestLen(P.affPoly, 470, 176))];
      case 'ventral': return [sg(P.affPoly, 0, len(P.affPoly)), sg(P.int, 0, len(P.int)), sg(P.eff, 0, nearestLen(P.eff, 430, 350))];
      default: return fullPoly();
    }
  }
  function stimulate() {
    if (st.exp.busy) return;
    stopAll();
    const out = arcOutcome(st.exp.set, st.exp.stim);
    st.exp.res = null; st.exp.busy = true;
    const segs = expSegs(out);
    if (out.resp === 'conv') segs[1].onStart = () => P.irr.forEach((p) => { p.classList.add('on'); run.add([sg(p, 0, len(p), 200)], null, 'ns-dot-s'); });
    const total = segs.reduce((s, x) => s + x.dur, 0);
    if (st.exp.stim === 'acid') { an.drop = { t: 0 }; A.marks.drop.classList.add('on'); startCounter(out.time ?? D.TURCK.wait, total + 0.9, 's'); }
    an.delay = { t: st.exp.stim === 'acid' ? 0.5 : 0.15, fn: () => run.add(segs, () => {
      if (out.resp === 'flex' || out.resp === 'contract') muscle('twitch'); else if (out.resp === 'conv') muscle('conv');
      st.exp.res = out; st.exp.busy = false; render();
    }) };
    render(); kick();
  }
  function runTime() {
    stopAll();
    const ty = st.type; const r = reflexTime(ty, st.time.height, st.time.syn); const K = 0.035;
    const segs = ty === 'mono'
      ? [{ p: P.affMono, a: 0, b: len(P.affMono), dur: r.aff * K }, { p: P.eff, a: 0, b: 0, dur: Math.max(0.12, r.cen * K) }, { p: P.eff, a: 0, b: len(P.eff), dur: r.eff * K }]
      : [{ p: P.affPoly, a: 0, b: len(P.affPoly), dur: r.aff * K }, { p: P.int, a: 0, b: len(P.int), dur: Math.max(0.15, r.cen * K) }, { p: P.eff, a: 0, b: len(P.eff), dur: r.eff * K }];
    if (ty === 'mono') A.marks.hammer.classList.add('on');
    startCounter(r.total, segs.reduce((s, x) => s + x.dur, 0) + r.nmj * K, 'ms');
    run.add(segs, () => muscle('twitch'));
    kick();
  }
  function pick(id) {
    const b = st.build; if (b.done) return;
    const order = D.ARC_LINKS.map((x) => x.id);
    if (id === order[b.next]) {
      b.next++; b.wrong = null;
      if (b.next === order.length) { b.done = true; stopAll(); run.add(fullPoly(), () => muscle('twitch')); kick(); }
    } else if (order.indexOf(id) >= b.next) {
      b.err++; b.wrong = id;
      A.hot[id]?.forEach((e) => { e.classList.remove('ns-bad'); void e.getBoundingClientRect(); e.classList.add('ns-bad'); setTimeout(() => e.classList.remove('ns-bad'), 700); });
    }
    render();
  }
  function onPart(id) {
    if (st.mode === 'scheme') { st.sel = id; render(); } else if (st.mode === 'build') pick(id);
  }
  A.svg.addEventListener('click', (e) => { const hEl = e.target.closest('[data-hot]'); if (hEl) onPart(hEl.dataset.hot); });

  function setMode(m) { st.mode = m; stopAll(); st.exp.busy = false; render(); }
  function linkName(id, mono = false) { const o = (mono ? D.ARC_MONO : D.ARC_LINKS).find((x) => x.id === id); return o ? tr(o) : id; }

  function render() {
    relabel(A.svg);
    const mono = typeNow() === 'mono';
    A.polyOnly.forEach((e) => { e.style.visibility = mono ? 'hidden' : ''; });
    A.monoOnly.forEach((e) => { e.style.visibility = mono ? '' : 'hidden'; });
    const exp = st.mode === 'exp'; const set = st.exp.set; const M = A.marks;
    M.cutD.classList.toggle('on', exp && set.has('dorsal')); M.cutV.classList.toggle('on', exp && set.has('ventral'));
    M.novo.classList.toggle('on', exp && set.has('novo')); M.strych.classList.toggle('on', exp && set.has('strych'));
    M.cord.classList.toggle('on', exp && set.has('cord')); M.ruinLbl.classList.toggle('on', exp && set.has('cord'));
    M.electrode.classList.toggle('on', exp && st.exp.stim === 'vr');
    M.hammer.classList.toggle('on', mono);
    M.mnContra.setAttribute('opacity', exp && set.has('strych') ? 0.9 : 0.35);
    const order = D.ARC_LINKS.map((x) => x.id);
    for (const [id, g] of Object.entries(A.badges)) {
      const i = order.indexOf(id); const show = st.mode === 'build' && i < st.build.next;
      g.parentNode.style.display = show ? '' : 'none'; g.textContent = String(i + 1);
    }
    for (const [id, els] of Object.entries(A.hot)) els.forEach((e) => {
      e.classList.toggle('ns-sel', st.mode === 'scheme' && st.sel === id);
      e.classList.toggle('ns-found', st.mode === 'build' && order.indexOf(id) < st.build.next);
    });
    A.svg.classList.toggle('ns-clickable', st.mode === 'scheme' || st.mode === 'build');
    if (an.cntLast) A.counter.textContent = cntText(an.cntLast.v, an.cntLast.unit);
    taskEl.textContent = t({ scheme: 'ns_arc_t_scheme', build: 'ns_arc_t_build', exp: 'ns_arc_t_exp', time: 'ns_arc_t_time' }[st.mode]);
    cap.textContent = `${t('schematic')} ${st.mode === 'time' ? t('ns_model') : ''}`;
    cap.className = 'ns-cap';

    let body = '';
    const typeChips = chips('ns-arc-type', [{ v: 'poly', label: t('ns_poly') }, { v: 'mono', label: t('ns_mono') }], st.type, { legend: t('ns_arcType'), stack: true });
    if (st.mode === 'scheme') {
      const list = mono ? D.ARC_MONO : D.ARC_LINKS; const o = list.find((x) => x.id === st.sel);
      body = `${typeChips}<div class="card ns-info">${o ? `<h3>${esc(tr(o))}</h3><p>${esc(tr(o, 'desc'))}</p>` : `<p class="muted">${t('ns_pickPart')}</p>`}</div>
        <button class="primary wide" data-act="fire">${t('ns_fire')}</button>
        <details class="method" open><summary>${t('ns_five')}</summary><ol class="ns-ol">${list.map((x) => `<li${x.id === st.sel ? ' class="cur"' : ''}>${esc(tr(x))}</li>`).join('')}</ol><p class="muted">${esc(tr(D.ARC_FIVE))}</p></details>`;
    } else if (st.mode === 'build') {
      const b = st.build; const N = D.ARC_LINKS.length;
      const res = b.done
        ? `<div class="result ${b.err ? 'bad' : 'ok'}"><h3>${b.err ? t('ns_build_doneErr', { n: b.err }) : t('ns_build_done')}</h3><p>${t('ns_build_doneTxt')}</p><ol class="ns-ol">${D.ARC_LINKS.map((x) => `<li>${esc(tr(x))}</li>`).join('')}</ol></div>`
        : b.wrong ? `<div class="result bad"><p>${esc(t('ns_build_wrong', { x: linkName(b.wrong) }))}</p></div>` : '';
      body = `<div class="q-score">${t('ns_build_step', { n: `<b>${b.next}</b>`, N })} · ${t('ns_build_err', { n: b.err })}</div>
        ${b.done ? '' : `<p class="ns-q">${t('ns_build_next')}</p>`}
        <div class="opts ns-linkbtns">${b.btns.map((id) => { const i = order.indexOf(id); const found = i < b.next; return `<button data-link="${id}" class="${found ? 'right' : ''}${b.wrong === id ? ' wrong' : ''}" ${found || b.done ? 'disabled' : ''}>${found ? `<b class="num">${i + 1}.</b> ` : ''}${esc(linkName(id))}</button>`; }).join('')}</div>
        ${res}<div class="row ns-mt"><button class="ghost-btn" data-act="again">${t('again')}</button></div>`;
    } else if (st.mode === 'exp') {
      const r = st.exp.res; let res = '';
      if (r) {
        const ok = r.resp !== 'none';
        const head = { flex: t('ns_res_flex'), conv: t('ns_res_conv'), none: t('ns_res_none'), contract: t('ns_res_contract') }[r.resp];
        const items = [];
        if (st.exp.stim === 'vr') items.push(t('ns_vr_note'));
        else if (r.stop) items.push(t(`ns_stop_${r.stop}`)); else items.push(set.size ? t('ns_full') : t('ns_intact'));
        for (const x of D.EXPERIMENTS) if (set.has(x.id)) items.push(`<b>${esc(tr(x))}.</b> ${esc(tr(x, 'expl'))}`);
        const timeTxt = st.exp.stim === 'acid' ? (r.time != null ? t('ns_res_time', { t: `<b class="num">${fmt(r.time, 1)}</b>` }) : t('ns_res_wait', { t: D.TURCK.wait })) : '';
        res = `<div class="result ${ok ? 'ok' : 'bad'}"><h3>${head}</h3>${timeTxt ? `<p>${timeTxt}</p>` : ''}<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
      }
      body = `<p class="muted">${esc(t('ns_turck_note', { acid: tr(D.TURCK.acid) }))}</p>
        ${chips('ns-arc-exp', D.EXPERIMENTS.map((x) => ({ v: x.id, label: esc(tr(x)) })), set, { legend: t('ns_interv'), stack: true, type: 'checkbox' })}
        ${chips('ns-arc-stim', [{ v: 'acid', label: t('ns_stim_acid') }, { v: 'vr', label: t('ns_stim_vr') }], st.exp.stim, { legend: t('ns_stim'), stack: true })}
        <div class="row"><button class="primary" data-act="stim" ${st.exp.busy ? 'disabled' : ''}>${t('ns_stimulate')}</button><button class="ghost-btn" data-act="reset">${t('ns_resetFrog')}</button></div>${res}`;
    } else {
      const rs = ['mono', 'poly'].map((ty) => ({ ty, r: reflexTime(ty, st.time.height, st.time.syn) }));
      const max = Math.max(...rs.map((x) => x.r.total)); const parts = ['aff', 'cen', 'eff', 'nmj'];
      const bars = rs.map(({ ty, r }) => `<div class="ns-bar${ty === st.type ? ' cur' : ''}"><div class="ns-bar-h">${esc(tr(D.REFLEX_TIME[ty]))}: <b class="num">${fmt(r.total, 1)} ${t('ns_ms')}</b></div>
        <div class="ns-bar-track">${parts.map((k) => `<span class="ns-seg-${k}" style="width:${(r[k] / max * 100).toFixed(2)}%"></span>`).join('')}</div>
        <div class="ns-bar-d">${parts.map((k) => `${t(`ns_t_${k}`)}: <span class="num">${fmt(r[k], 1)}</span>`).join(' · ')}</div></div>`).join('');
      body = `${typeChips}
        <label class="ns-range1">${t('ns_height', { v: `<b class="num">${st.time.height}</b>` })}<input type="range" min="150" max="200" step="1" value="${st.time.height}" data-in="height"></label>
        <label class="ns-range1">${t('ns_syn', { v: `<b class="num">${st.time.syn}</b>` })}<input type="range" min="2" max="6" step="1" value="${st.time.syn}" data-in="syn"></label>
        <button class="primary wide" data-act="run">${t('ns_run')}</button>
        <div class="ns-bars">${bars}</div>
        <div class="ns-legend">${parts.map((k) => `<span><i class="ns-sw ns-seg-${k}"></i>${t(`ns_t_${k}`)}</span>`).join('')}</div>
        <p class="muted">${t('ns_fibre')}: ${esc(tr(D.REFLEX_TIME.mono))} — ${esc(tr(D.REFLEX_TIME.mono.affFibre))}; ${esc(tr(D.REFLEX_TIME.poly))} — ${esc(tr(D.REFLEX_TIME.poly.affFibre))}.</p>
        <p class="muted">${esc(tr(D.REFLEX_TIME.note))}</p>`;
    }
    panel.innerHTML = `${chips('ns-arc-mode', [{ v: 'scheme', label: t('ns_m_scheme') }, { v: 'build', label: t('ns_m_build') }, { v: 'exp', label: t('ns_m_exp') }, { v: 'time', label: t('ns_m_time') }], st.mode, { legend: t('ns_mode') })}${body}`;
    onChips(panel, 'ns-arc-mode', (v) => setMode(v));
    onChips(panel, 'ns-arc-type', (v) => { st.type = v; stopAll(); render(); });
    onChips(panel, 'ns-arc-exp', (v, on) => { if (on) st.exp.set.add(v); else st.exp.set.delete(v); st.exp.res = null; if (!st.exp.busy) stopAll(); render(); });
    onChips(panel, 'ns-arc-stim', (v) => { st.exp.stim = v; st.exp.res = null; if (!st.exp.busy) stopAll(); render(); });
    panel.querySelectorAll('[data-link]').forEach((b) => b.addEventListener('click', () => pick(b.dataset.link)));
    panel.querySelectorAll('[data-in]').forEach((i) => i.addEventListener('input', () => {
      st.time[i.dataset.in] = +i.value;
      const keep = document.activeElement === i; render();
      if (keep) panel.querySelector(`[data-in="${i.dataset.in}"]`)?.focus();
    }));
    const act = { fire, stim: stimulate, run: runTime,
      again: () => { st.build = { next: 0, err: 0, wrong: null, btns: shuffle(D.ARC_LINKS.map((x) => x.id)), done: false }; stopAll(); render(); },
      reset: () => { st.exp.set.clear(); st.exp.res = null; st.exp.busy = false; stopAll(); render(); } };
    panel.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => act[b.dataset.act]()));
    const syn = panel.querySelector('[data-in="syn"]'); if (syn) syn.disabled = st.type === 'mono';
  }

  function tick(dt) {
    let more = false;
    if (an.delay) { an.delay.t -= dt; more = true; if (an.delay.t <= 0) { const f = an.delay.fn; an.delay = null; f(); } }
    if (run.tick(dt)) more = true;
    if (an.drop) {
      an.drop.t += dt; const u = clamp(an.drop.t / 0.5);
      A.marks.drop.setAttribute('transform', `translate(0 ${(u * 38).toFixed(1)})`);
      if (an.drop.t > 0.8) { A.marks.drop.classList.remove('on'); an.drop = null; } else more = true;
    }
    if (an.cnt) {
      an.cnt.t += dt; const v = Math.min(an.cnt.target, an.cnt.target * an.cnt.t / an.cnt.dur);
      an.cntLast = { v, unit: an.cnt.unit }; A.counter.textContent = cntText(v, an.cnt.unit);
      if (an.cnt.t >= an.cnt.dur) an.cnt = null; else more = true;
    }
    if (an.mus) {
      an.mus.t += dt; const T = an.mus.kind === 'conv' ? 2.4 : 0.9; const u = an.mus.t / T;
      if (u < 1) { setMus(an.mus.kind === 'conv' ? Math.abs(Math.sin(u * Math.PI * 6)) * (u < 0.85 ? 1 : (1 - u) / 0.15) : Math.sin(Math.PI * u)); more = true; } else { an.mus = null; setMus(0); }
    }
    return more;
  }
  hooks.arc = { st, setMode, pick, onPart, stimulate, fire, runTime, render,
    setExp(ids, stim = 'acid') { st.exp.set = new Set(ids); st.exp.stim = stim; st.exp.res = null; st.exp.busy = false; stopAll(); render(); } };
  render();
  return { el, render, tick };
}

// =====================================================================
// 2. Рефлексы человека
// =====================================================================
const BRAIN_LBL = { mid: { ru: 'Средний мозг', en: 'Midbrain' }, pons: { ru: 'Мост', en: 'Pons' } };
const RHOT = {
  knee: { x: 394, y: 362, r: 20, hammer: 0 }, ankle: { x: 350, y: 476, r: 20, hammer: 180 },
  biceps: { x: 303, y: 210, r: 17, hammer: -90 }, triceps: { x: 289, y: 248, r: 17, hammer: 90 },
  abdU: { x: 268, y: 240, r: 13, stroke: [244, 236, 286, 244] }, abdM: { x: 272, y: 272, r: 13, stroke: [248, 268, 290, 276] },
  abdL: { x: 268, y: 304, r: 13, stroke: [244, 300, 286, 308] }, plantar: { x: 405, y: 538, r: 18, stroke: [370, 538, 442, 538] },
  pupil: { x: 527, y: 60, r: 26 }, cornea: { x: 527, y: 140, r: 26 },
};
function reflexSvg(stage) {
  const svg = S('svg', { viewBox: '0 0 700 600', class: 'ns-svg', role: 'img' }, stage);
  const defs = S('defs', {}, svg);
  const clip = S('clipPath', { id: 'nsEyeClip' }, defs); S('circle', { cx: 430, cy: 95, r: 58 }, clip);
  const fig = { fill: '#A9B9CC', stroke: '#6F849C', 'stroke-width': 2, 'stroke-linejoin': 'round' };
  const gC = S('g', { stroke: '#34475C', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg);
  S('line', { x1: 140, y1: 190, x2: 140, y2: 560 }, gC); S('line', { x1: 140, y1: 344, x2: 340, y2: 344 }, gC); S('line', { x1: 330, y1: 344, x2: 330, y2: 560 }, gC);
  S('line', { x1: 40, y1: 566, x2: 660, y2: 566, stroke: '#22364C', 'stroke-width': 3 }, svg);
  S('path', { d: smooth([[170, 330], [168, 250], [175, 185], [200, 158], [232, 150], [258, 172], [268, 215], [276, 262], [276, 300], [266, 330]], true), ...fig }, svg);
  const abd = ['abdU', 'abdM', 'abdL'].map((id) => { const h = RHOT[id]; return [id, S('ellipse', { cx: h.x - 6, cy: h.y, rx: 15, ry: 13, fill: '#FF5A6A', opacity: 0 }, svg)]; });
  S('polygon', { points: '180,308 372,318 384,336 372,354 180,352', ...fig }, svg);
  const gShank = S('g', {}, svg);
  S('polygon', { points: '354,336 388,336 384,500 362,500', ...fig }, gShank);
  S('circle', { cx: 371, cy: 336, r: 17, ...fig }, gShank);
  const gFoot = S('g', {}, gShank);
  S('polygon', { points: '358,492 388,496 432,512 432,528 360,528', ...fig }, gFoot);
  const gToes = S('g', {}, gFoot);
  S('polygon', { points: '432,512 456,518 456,528 432,528', ...fig }, gToes);
  S('rect', { x: 220, y: 136, width: 26, height: 26, ...fig }, svg);
  S('circle', { cx: 232, cy: 108, r: 38, ...fig }, svg);
  S('polygon', { points: '266,100 280,114 266,117', ...fig }, svg);
  S('circle', { cx: 252, cy: 98, r: 4, fill: '#1B2430' }, svg);
  S('polygon', { points: '228.3,167.8 306.3,215.8 293.7,236.2 215.7,188.2', ...fig }, svg);
  const gFore = S('g', {}, svg);
  S('polygon', { points: '296.6,215.5 388.6,185.5 395.4,206.5 303.4,236.5', ...fig }, gFore);
  S('ellipse', { cx: 405, cy: 193, rx: 15, ry: 10, transform: 'rotate(-18 405 193)', ...fig }, gFore);
  S('circle', { cx: 300, cy: 226, r: 13, ...fig }, svg);
  // глаз крупно
  S('line', { x1: 256, y1: 98, x2: 372, y2: 95, stroke: '#56708C', 'stroke-dasharray': '4 4' }, svg);
  S('circle', { cx: 430, cy: 95, r: 60, fill: '#0E1824', stroke: '#56708C', 'stroke-width': 2 }, svg);
  const gEc = S('g', { 'clip-path': 'url(#nsEyeClip)' }, svg);
  S('rect', { x: 370, y: 35, width: 120, height: 120, fill: '#8E7A6C' }, gEc);
  S('ellipse', { cx: 430, cy: 97, rx: 48, ry: 26, fill: '#EEF2F6' }, gEc);
  S('circle', { cx: 430, cy: 97, r: 21, fill: '#4F7FB0' }, gEc);
  const pupil = S('circle', { cx: 430, cy: 97, r: 10, fill: '#05080C' }, gEc);
  S('circle', { cx: 423, cy: 90, r: 3.5, fill: '#fff', opacity: 0.8 }, gEc);
  const lid = S('rect', { x: 370, y: 35, width: 120, height: 36, fill: '#8E7A6C', stroke: '#5E4A3E', 'stroke-width': 2 }, gEc);
  label(svg, 430, 176, 'ns_eyeZoom', { class: 'ns-lbl ns-lbl-s', 'text-anchor': 'middle' });
  const beam = S('polygon', { points: '508,52 508,68 452,104 452,86', fill: '#FFE79A', opacity: 0 }, svg);
  // фонарик и вата
  const gLight = S('g', {}, svg);
  S('rect', { x: 512, y: 50, width: 38, height: 20, rx: 4, fill: '#D8D2C4' }, gLight); S('rect', { x: 504, y: 47, width: 10, height: 26, rx: 2, fill: '#FFE27A' }, gLight);
  label(svg, 530, 100, 'ns_light', { class: 'ns-lbl ns-lbl-s', 'text-anchor': 'middle' });
  const gCot = S('g', {}, svg);
  S('line', { x1: 540, y1: 140, x2: 575, y2: 150, stroke: '#D8D2C4', 'stroke-width': 3 }, gCot);
  S('circle', { cx: 527, cy: 137, r: 11, fill: '#F4F6FA' }, gCot); S('circle', { cx: 519, cy: 142, r: 7, fill: '#F4F6FA' }, gCot);
  label(svg, 530, 178, 'ns_cotton', { class: 'ns-lbl ns-lbl-s', 'text-anchor': 'middle' });
  // линейка сегментов
  const ruler = S('g', {}, svg); const cells = {}; const y0 = 160; const ch = 13.5;
  const stem = S('rect', { x: 596, y: 96, width: 48, height: 40, rx: 8, class: 'ns-cell' }, ruler);
  label(ruler, 620, 121, 'ns_brainstem', { class: 'ns-lbl ns-lbl-xs', 'text-anchor': 'middle' });
  D.SEGMENTS.forEach((s, i) => {
    cells[s] = S('rect', { x: 600, y: y0 + i * ch, width: 40, height: ch - 1.5, rx: 2, class: 'ns-cell' }, ruler);
  });
  const groups = [['C', 0, 8], ['Th', 8, 20], ['L', 20, 25], ['S', 25, 30]].map(([g, a, b]) => {
    S('line', { x1: 646, y1: y0 + a * ch + 1, x2: 646, y2: y0 + b * ch - 3, stroke: '#56708C', 'stroke-width': 2 }, ruler);
    const e = S('text', { x: 652, y: y0 + ((a + b) / 2) * ch + 5, class: 'ns-lbl ns-lbl-s' }, ruler); e.textContent = g; return [g, e];
  });
  const segLbl = S('text', { x: 592, y: 0, 'text-anchor': 'end', class: 'ns-seglbl num' }, ruler);
  const brainLbl = S('text', { x: 620, y: 154, 'text-anchor': 'middle', class: 'ns-lbl ns-lbl-xs ns-brainlbl' }, ruler);
  // молоточек и штрих
  const hammer = S('g', { class: 'ns-mark' }, svg); const hamIn = S('g', {}, hammer);
  S('line', { x1: 0, y1: 0, x2: 74, y2: 0, stroke: '#D8D2C4', 'stroke-width': 5, 'stroke-linecap': 'round' }, hamIn);
  S('rect', { x: -8, y: -17, width: 16, height: 34, rx: 6, fill: '#E06A5A' }, hamIn);
  const stroke = S('line', { class: 'ns-mark ns-strokeline', stroke: '#FFE27A', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
  // зоны щелчка
  const gHot = S('g', {}, svg); const hot = {};
  for (const [id, hh] of Object.entries(RHOT)) {
    hot[id] = S('circle', { cx: hh.x, cy: hh.y, r: hh.r, class: 'ns-rhot', 'data-r': id }, gHot);
    const ttl = S('title', {}, hot[id]); ttl.textContent = id;
  }
  return { svg, gShank, gFoot, gToes, gFore, pupil, lid, beam, gCot, abd: Object.fromEntries(abd), cells, stem, segLbl, brainLbl, groups, hammer, hamIn, stroke, hot, y0, ch };
}

function buildReflex(el) {
  const st = { mode: 'atlas', sel: null, hl: null, task: newTasks() };
  function newTasks() { return { order: shuffle([...D.LEVEL_TASKS.keys()]), i: 0, ok: 0, done: 0, picked: null, opts: null }; }
  el.innerHTML = `<div class="layout-2 ns-reflex"><section class="bench"><p class="task ns-task"></p><div class="stage ns-stage ns-stage-rfx"></div><p class="ns-cap"></p></section><aside class="panel ns-panel"></aside></div>`;
  const stage = el.querySelector('.ns-stage'); const panel = el.querySelector('.ns-panel'); const taskEl = el.querySelector('.ns-task'); const cap = el.querySelector('.ns-cap');
  const R = reflexSvg(stage);
  let an = null;
  const byId = (id) => D.REFLEXES.find((x) => x.id === id);

  function highlight(hl) {
    st.hl = hl;
    Object.values(R.cells).forEach((c) => c.classList.remove('on')); R.stem.classList.remove('on');
    R.segLbl.textContent = ''; R.brainLbl.textContent = '';
    if (!hl) return;
    if (hl.brain) { R.stem.classList.add('on'); R.brainLbl.textContent = tr(BRAIN_LBL[hl.brain]); return; }
    const a = D.SEGMENTS.indexOf(hl.from); const b = D.SEGMENTS.indexOf(hl.to);
    if (a < 0 || b < 0) return;
    for (let i = a; i <= b; i++) R.cells[D.SEGMENTS[i]].classList.add('on');
    R.segLbl.setAttribute('y', (R.y0 + ((a + b + 1) / 2) * R.ch + 7).toFixed(1));
    R.segLbl.textContent = segTxt(`${hl.from}–${hl.to}`);
  }
  function hlFor(r) { return r.brain ? { brain: r.id === 'pupil' ? 'mid' : 'pons' } : { from: r.seg[0], to: r.seg[1] }; }

  function trigger(id) {
    st.sel = id; an = { id, t: 0 }; reset();
    highlight(hlFor(byId(id)));
    render(); kick();
  }
  function reset() {
    R.gShank.removeAttribute('transform'); R.gFoot.removeAttribute('transform'); R.gToes.removeAttribute('transform'); R.gFore.removeAttribute('transform');
    R.pupil.setAttribute('r', 10); R.lid.setAttribute('height', 36); R.beam.setAttribute('opacity', 0); R.gCot.removeAttribute('transform');
    Object.values(R.abd).forEach((e) => e.setAttribute('opacity', 0));
    R.hammer.classList.remove('on'); R.stroke.classList.remove('on');
  }
  function apply(id, tt) {
    const h = RHOT[id]; const u = clamp((tt - 0.3) / 0.7); const resp = Math.sin(Math.PI * u);
    if (h.hammer != null) {
      const on = tt < 0.75; R.hammer.classList.toggle('on', on);
      const sw = tt < 0.22 ? -32 * (1 - tt / 0.22) : -20 * Math.sin(Math.PI * clamp((tt - 0.22) / 0.45));
      R.hammer.setAttribute('transform', `translate(${h.x} ${h.y}) rotate(${h.hammer})`);
      R.hamIn.setAttribute('transform', `rotate(${sw.toFixed(1)} 74 0)`);
    }
    if (h.stroke) {
      const [x1, y1, x2, y2] = h.stroke; const v = clamp(tt / 0.35);
      R.stroke.classList.toggle('on', tt < 0.7);
      R.stroke.setAttribute('x1', x1); R.stroke.setAttribute('y1', y1);
      R.stroke.setAttribute('x2', (x1 + (x2 - x1) * v).toFixed(1)); R.stroke.setAttribute('y2', (y1 + (y2 - y1) * v).toFixed(1));
    }
    switch (id) {
      case 'knee': R.gShank.setAttribute('transform', `rotate(${(-32 * resp).toFixed(2)} 371 336)`); break;
      case 'ankle': R.gFoot.setAttribute('transform', `rotate(${(18 * resp).toFixed(2)} 373 503)`); break;
      case 'biceps': R.gFore.setAttribute('transform', `rotate(${(-24 * resp).toFixed(2)} 300 226)`); break;
      case 'triceps': R.gFore.setAttribute('transform', `rotate(${(20 * resp).toFixed(2)} 300 226)`); break;
      case 'abdU': case 'abdM': case 'abdL': R.abd[id].setAttribute('opacity', (0.75 * resp).toFixed(2)); break;
      case 'plantar': R.gToes.setAttribute('transform', `rotate(${(30 * resp).toFixed(2)} 432 520)`); break;
      case 'pupil': {
        R.beam.setAttribute('opacity', tt > 0.05 && tt < 1.7 ? 0.55 : 0);
        const c = clamp((tt - 0.3) / 0.35); const back = clamp((tt - 1.7) / 0.3);
        R.pupil.setAttribute('r', (10 - 5.5 * c * (1 - back)).toFixed(2)); break;
      }
      case 'cornea': {
        const go = clamp(tt / 0.3); const ret = clamp((tt - 0.55) / 0.4);
        R.gCot.setAttribute('transform', `translate(${(-52 * go * (1 - ret)).toFixed(1)} ${(-38 * go * (1 - ret)).toFixed(1)})`);
        const b = Math.sin(Math.PI * clamp((tt - 0.32) / 0.3));
        R.lid.setAttribute('height', (36 + 52 * b).toFixed(1)); break;
      }
      default: break;
    }
  }
  function tick(dt) {
    if (!an) return false;
    an.t += dt; const T = an.id === 'pupil' || an.id === 'cornea' ? 2.0 : 1.4;
    if (an.t >= T) { reset(); an = null; return false; }
    apply(an.id, an.t); return true;
  }
  R.svg.addEventListener('click', (e) => { const hEl = e.target.closest('[data-r]'); if (hEl && st.mode === 'atlas') trigger(hEl.dataset.r); });

  function answer(k) {
    const T = st.task; if (T.picked != null) return;
    const task = D.LEVEL_TASKS[T.order[T.i]];
    T.picked = k; T.done++; if (k === task.answer) T.ok++;
    const m = String(task.opts[task.answer]).match(/((?:C|Th|L|S)\d+)–((?:C|Th|L|S)\d+)/);
    highlight(m ? { from: m[1], to: m[2] } : { brain: /глазодв|зрительн|средний/i.test(task.opts[task.answer]) ? 'mid' : 'pons' });
    render();
  }
  function next() { const T = st.task; T.i++; T.picked = null; T.opts = null; highlight(null); render(); }

  function render() {
    relabel(R.svg);
    R.groups.forEach(([g, e]) => { e.textContent = segTxt(g); });
    highlight(st.hl);
    R.svg.classList.toggle('ns-clickable', st.mode === 'atlas');
    R.svg.classList.toggle('ns-hidehot', st.mode !== 'atlas');
    Object.entries(R.hot).forEach(([id, c]) => { c.classList.toggle('ns-sel', id === st.sel && st.mode === 'atlas'); c.querySelector('title').textContent = tr(byId(id)); });
    taskEl.textContent = t(st.mode === 'atlas' ? 'ns_rfx_t_atlas' : 'ns_rfx_t_level');
    cap.textContent = t('schematic');
    let body = '';
    if (st.mode === 'atlas') {
      const r = st.sel ? byId(st.sel) : null;
      const seg = r ? (r.brain ? tr({ ru: r.segRu, en: r.segEn }) : segTxt(r.segRu)) : '';
      const card = r ? `<div class="card ns-rcard"><h3>${esc(tr(r))}</h3><dl class="ns-dl">
        <dt>${t('ns_f_seg')}</dt><dd><b class="num ns-segbig">${esc(seg)}</b>${tr(r, 'alt') ? `<div class="muted">${esc(segTxt(tr(r, 'alt')))}</div>` : ''}</dd>
        <dt>${t('ns_f_stim')}</dt><dd>${esc(tr(r, 'stim'))}</dd><dt>${t('ns_f_rec')}</dt><dd>${esc(tr(r, 'rec'))}</dd>
        <dt>${t('ns_f_nerve')}</dt><dd>${esc(tr(r, 'nerve'))}</dd><dt>${t('ns_f_resp')}</dt><dd>${esc(tr(r, 'resp'))}</dd>
        <dt>${t('ns_f_type')}</dt><dd>${t(r.type === 'mono' ? 'ns_type_mono' : 'ns_type_poly')}</dd></dl></div>` : `<p class="muted">${t('ns_pickReflex')}</p>`;
      body = `${card}<div class="ns-rlist">${D.REFLEXES.map((x) => `<button data-rr="${x.id}" class="${x.id === st.sel ? 'cur' : ''}"><span>${esc(tr(x))}</span><b class="num">${esc(x.brain ? tr({ ru: x.segRu, en: x.segEn }) : segTxt(x.segRu))}</b></button>`).join('')}</div>`;
    } else {
      const T = st.task; const N = D.LEVEL_TASKS.length;
      if (T.i >= N) {
        body = `<div class="result ${T.ok === N ? 'ok' : 'bad'}"><h3>${t('ns_allDone', { ok: T.ok, n: N })}</h3></div><button class="primary" data-act="again">${t('again')}</button>`;
      } else {
        const task = D.LEVEL_TASKS[T.order[T.i]];
        T.opts ??= shuffle([...task.opts.keys()]);
        const optsTxt = lang === 'en' ? (task.optsEn || task.opts) : task.opts;
        const res = T.picked != null ? `<div class="result ${T.picked === task.answer ? 'ok' : 'bad'}"><h3>${t(T.picked === task.answer ? 'right' : 'wrong')}</h3><p>${esc(segTxt(tr(task, 'expl')))}</p></div><button class="primary ns-mt" data-act="next">${t('next')}</button>` : '';
        body = `<div class="q-score">${scoreText(T.ok, T.done)}</div><p class="ns-q"><b>${t('ns_task_n', { n: T.i + 1, N })}.</b> ${esc(tr(task, 'q'))}</p>
          <div class="opts">${T.opts.map((k) => `<button data-opt="${k}" class="${T.picked != null && k === task.answer ? 'right' : ''}${T.picked === k && k !== task.answer ? ' wrong' : ''}" ${T.picked != null ? 'disabled' : ''}>${esc(segTxt(optsTxt[k]))}</button>`).join('')}</div>${res}`;
      }
    }
    panel.innerHTML = `${chips('ns-rfx-mode', [{ v: 'atlas', label: t('ns_m_atlas') }, { v: 'level', label: t('ns_m_level') }], st.mode, { legend: t('ns_mode') })}${body}`;
    onChips(panel, 'ns-rfx-mode', (v) => { st.mode = v; an = null; reset(); highlight(v === 'atlas' && st.sel ? hlFor(byId(st.sel)) : null); render(); });
    panel.querySelectorAll('[data-rr]').forEach((b) => b.addEventListener('click', () => trigger(b.dataset.rr)));
    panel.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.opt)));
    panel.querySelector('[data-act="next"]')?.addEventListener('click', next);
    panel.querySelector('[data-act="again"]')?.addEventListener('click', () => { st.task = newTasks(); highlight(null); render(); });
  }
  hooks.reflex = { st, trigger, answer, next, render, setMode(m) { st.mode = m; highlight(null); render(); },
    currentTask: () => D.LEVEL_TASKS[st.task.order[st.task.i]], cellsOn: () => Object.entries(R.cells).filter(([, c]) => c.classList.contains('on')).map(([s]) => s) };
  render();
  return { el, render, tick };
}

// =====================================================================
// 3. Вегетативная регуляция
// =====================================================================
const MED = { ACh: { ru: 'АХ', en: 'ACh' }, NA: { ru: 'НА', en: 'NA' }, A: { ru: 'А + НА', en: 'A + NA' } };
const recShort = (id) => { const r = D.RECEPTORS.find((x) => x.id === id); return r ? (lang === 'en' ? r.shortEn ?? r.short : r.short) : id; };
const recList = (s) => String(s).split(',').map(recShort).join(' ');
/** Значение органа при тонусе s (−1 — парасимпатика, +1 — симпатика). */
export function organAt(o, s) { return s >= 0 ? o.rest + s * (o.symp - o.rest) : o.rest + -s * (o.para - o.rest); }

function ansSil(stage) {
  const svg = S('svg', { viewBox: '0 0 540 640', class: 'ns-svg', role: 'img' }, stage);
  const skinFill = '#E3BBA8';
  const g = S('g', {}, svg);
  const skinEls = [];
  const sk = (el) => { skinEls.push(el); return el; };
  sk(S('polygon', { points: '80,130 62,135 40,360 58,365 78,200', fill: skinFill, stroke: '#8D6E62', 'stroke-width': 1.5 }, g));
  sk(S('polygon', { points: '200,130 218,135 240,360 222,365 202,200', fill: skinFill, stroke: '#8D6E62', 'stroke-width': 1.5 }, g));
  sk(S('polygon', { points: '92,356 138,356 130,624 100,624', fill: skinFill, stroke: '#8D6E62', 'stroke-width': 1.5 }, g));
  sk(S('polygon', { points: '142,356 188,356 180,624 150,624', fill: skinFill, stroke: '#8D6E62', 'stroke-width': 1.5 }, g));
  sk(S('path', { d: 'M80,128 Q140,116 200,128 L205,250 Q200,330 190,362 L90,362 Q80,330 75,250 Z', fill: skinFill, stroke: '#8D6E62', 'stroke-width': 1.5 }, g));
  sk(S('rect', { x: 126, y: 104, width: 28, height: 26, fill: skinFill }, g));
  sk(S('circle', { cx: 140, cy: 70, r: 40, fill: skinFill, stroke: '#8D6E62', 'stroke-width': 1.5 }, g));
  // глаза
  const pupils = [124, 156].map((x) => { S('ellipse', { cx: x, cy: 64, rx: 9, ry: 6, fill: '#fff' }, g); S('circle', { cx: x, cy: 64, r: 5.5, fill: '#4F7FB0' }, g); return S('circle', { cx: x, cy: 64, r: 2.6, fill: '#05080C' }, g); });
  S('path', { d: 'M128 90 Q140 96 152 90', fill: 'none', stroke: '#7A4E44', 'stroke-width': 2 }, g);
  const saliva = S('g', { fill: '#9FD3FF' }, g);
  const sweat = S('g', { fill: '#9FD3FF' }, g);
  // лёгкие, бронхи
  S('ellipse', { cx: 110, cy: 178, rx: 25, ry: 40, fill: 'rgba(255,140,150,.30)' }, g);
  S('ellipse', { cx: 170, cy: 178, rx: 25, ry: 40, fill: 'rgba(255,140,150,.30)' }, g);
  const bronchi = S('path', { d: 'M140,112 L140,150 M140,150 L118,170 L106,200 M118,170 L127,200 M140,150 L162,170 L174,200 M162,170 L153,200', fill: 'none', stroke: '#BFDcff', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  const heart = S('path', { d: 'M0,6 C-10,-4 -18,6 -10,14 L0,24 L10,14 C18,6 10,-4 0,6 Z', fill: '#E0303F', stroke: '#8E1D28' }, g);
  const stomach = S('ellipse', { cx: 118, cy: 250, rx: 22, ry: 13, transform: 'rotate(-20 118 250)', fill: '#D9A07A', stroke: '#8D5E44' }, g);
  const gutA = S('path', { fill: 'none', stroke: '#C98A6A', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  const gutB = S('path', { fill: 'none', stroke: '#C98A6A', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  const bladder = S('ellipse', { cx: 140, cy: 340, rx: 16, ry: 12, fill: '#E8D27A', stroke: '#9C8A3A', 'stroke-width': 2 }, g);
  const vSkin = S('line', { x1: 54, y1: 240, x2: 47, y2: 340, stroke: '#C0303F', 'stroke-linecap': 'round' }, g);
  const vMus = S('line', { x1: 168, y1: 400, x2: 166, y2: 560, stroke: '#C0303F', 'stroke-linecap': 'round' }, g);
  const secr = S('g', { fill: '#FFE27A' }, g);
  // карточки
  const anchors = { pupil: [156, 64], hr: [152, 212], bronchi: [170, 175], gut: [168, 296], gsec: [122, 250], saliva: [150, 98], skin: [50, 300], muscle: [167, 470], bladder: [150, 340], sweat: [158, 40] };
  const cards = {};
  D.ORGANS.forEach((o, i) => {
    const y = 8 + i * 62; const x0 = 268;
    const [ax, ay] = anchors[o.id];
    S('polyline', { points: `${ax},${ay} ${x0 - 14},${y + 28} ${x0},${y + 28}`, fill: 'none', stroke: '#56708C', 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
    S('circle', { cx: ax, cy: ay, r: 3, fill: '#93A7BE' }, svg);
    const cg = S('g', { class: 'ns-card' }, svg);
    S('rect', { x: x0, y, width: 262, height: 56, rx: 9 }, cg);
    const name = S('text', { x: x0 + 56, y: y + 22, class: 'ns-cname' }, cg);
    const val = S('text', { x: x0 + 56, y: y + 46, class: 'ns-cval num' }, cg);
    const arrow = S('text', { x: x0 + 28, y: y + 38, 'text-anchor': 'middle', class: 'ns-carrow' }, cg);
    let icon = null;
    if (o.id === 'pupil') { S('circle', { cx: x0 + 28, cy: y + 28, r: 20, fill: '#4F7FB0' }, cg); icon = S('circle', { cx: x0 + 28, cy: y + 28, r: 7, fill: '#05080C' }, cg); arrow.style.display = 'none'; }
    cards[o.id] = { name, val, arrow, icon };
  });
  const cur = Object.fromEntries(D.ORGANS.map((o) => [o.id, o.rest])); let target = { ...cur };
  let phase = 0; let gphase = 0;
  function setTarget(vals) {
    target = vals;
    for (const o of D.ORGANS) {
      const v = vals[o.id]; const c = cards[o.id];
      c.name.textContent = tr(o); c.val.textContent = `${fmt(v, o.dec)} ${lang === 'en' ? o.unitEn : o.unit}`;
      const d = (v - o.rest) / (Math.abs(o.rest) || 1);
      c.arrow.textContent = Math.abs(d) < 0.03 ? '●' : d > 0 ? '▲' : '▼';
      c.arrow.setAttribute('class', `ns-carrow ${Math.abs(d) < 0.03 ? '' : d > 0 ? 'up' : 'down'}`);
    }
    // капли слюны и пота, секреция — пересобираем
    const drops = (grp, n, f) => { grp.textContent = ''; for (let i = 0; i < n; i++) f(i); };
    drops(saliva, Math.round(clamp(vals.saliva / 100 * 1.6, 0, 6)), (i) => S('path', { d: `M${134 + i * 5} ${100 + (i % 2) * 7} q -3 5 0 7 q 3 -2 0 -7 Z`, transform: `scale(1)` }, saliva));
    drops(sweat, Math.round(clamp((vals.sweat - 40) / 50, 0, 7)), (i) => S('path', { d: `M${112 + i * 9} ${40 + (i % 2) * 6} q -4 6 0 8 q 4 -2 0 -8 Z` }, sweat));
    drops(secr, Math.round(clamp(vals.gsec / 100 * 2, 0, 5)), (i) => S('circle', { cx: 104 + i * 7, cy: 236 - (i % 2) * 4, r: 2.4 }, secr));
  }
  function frame(dt) {
    for (const o of D.ORGANS) cur[o.id] += (target[o.id] - cur[o.id]) * Math.min(1, dt * 4);
    phase += dt * cur.hr / 60; gphase += dt * 2.4 * (cur.gut / 100);
    const beat = Math.max(0, Math.sin(phase * Math.PI * 2)) ** 3;
    heart.setAttribute('transform', `translate(152 196) scale(${(1.05 + 0.18 * beat).toFixed(3)})`);
    pupils.forEach((p) => p.setAttribute('r', (cur.pupil * 0.75).toFixed(2)));
    if (cards.pupil.icon) cards.pupil.icon.setAttribute('r', (cur.pupil * 2.4).toFixed(2));
    bronchi.setAttribute('stroke-width', (4.5 * cur.bronchi / 100).toFixed(2));
    const amp = 2 + 5 * clamp(cur.gut / 180);
    const wave = (y0, sgn) => { let d = ''; for (let x = 100; x <= 180; x += 4) d += `${x === 100 ? 'M' : 'L'}${x},${(y0 + sgn * amp * Math.sin(x / 9 - gphase * 3)).toFixed(1)}`; return d; };
    gutA.setAttribute('d', wave(286, 1)); gutB.setAttribute('d', wave(308, -1));
    const tone = cur.bladder / 100; bladder.setAttribute('rx', (22 - 6 * tone).toFixed(1)); bladder.setAttribute('ry', (17 - 5 * tone).toFixed(1));
    bladder.setAttribute('stroke-width', (1 + 2 * tone).toFixed(1));
    vSkin.setAttribute('stroke-width', (5 * cur.skin / 100).toFixed(2)); vMus.setAttribute('stroke-width', (5 * cur.muscle / 100).toFixed(2));
    const k = clamp((cur.skin - 60) / 40, 0, 1.5); // бледность ↔ покраснение
    const mix = (a, b, u) => a.map((x, i) => Math.round(x + (b[i] - x) * u));
    const col = k <= 1 ? mix([226, 214, 204], [227, 187, 168], k) : mix([227, 187, 168], [236, 160, 140], k - 1);
    skinEls.forEach((e) => e.setAttribute('fill', `rgb(${col.join(',')})`));
    void stomach;
  }
  return { svg, setTarget, frame, get target() { return target; } };
}

function buildAns(el) {
  const st = { mode: 'scheme', sel: 'symp', s: 0, drug: null,
    quiz: { order: shuffle([...D.DRUG_TASKS.keys()]), i: 0, dir: null, rec: null, ok: 0, done: 0 },
    match: { order: shuffle([...D.MATCH_ITEMS.keys()]), picks: {}, checked: false } };
  el.innerHTML = `<div class="layout-2 ns-ans"><section class="bench"><p class="task ns-task"></p>
    <div class="ns-scheme"></div><div class="stage ns-stage ns-stage-sil"></div><p class="ns-cap"></p></section><aside class="panel ns-panel"></aside></div>`;
  const schemeEl = el.querySelector('.ns-scheme'); const stage = el.querySelector('.ns-stage'); const panel = el.querySelector('.ns-panel');
  const taskEl = el.querySelector('.ns-task'); const cap = el.querySelector('.ns-cap');
  const sil = ansSil(stage);

  function values() {
    if (st.mode === 'drug') {
      const q = st.quiz; const task = D.DRUG_TASKS[q.order[q.i % q.order.length]];
      if (q.rec != null) return drugVals(task.drug);
      return Object.fromEntries(D.ORGANS.map((o) => [o.id, o.rest]));
    }
    if (st.drug) return drugVals(st.drug);
    return Object.fromEntries(D.ORGANS.map((o) => [o.id, organAt(o, st.s)]));
  }
  function drugVals(id) { const d = D.DRUGS.find((x) => x.id === id); return Object.fromEntries(D.ORGANS.map((o) => [o.id, d.effect[o.id] ?? o.rest])); }

  function schemeHtml() {
    const flexes = { para: [4, 1], symp: [1, 4], sweat: [1, 4], adrenal: [2, 3], soma: [5, 0] };
    return `${D.ANS_PATHS.map((p) => {
      const [f1, f2] = flexes[p.id];
      const m1 = p.med1 ? `${tr(MED[p.med1])} → ${recList(p.rec1)}` : ''; const m2 = `${tr(MED[p.med2])} → ${recList(p.rec2)}`;
      const gang = p.id === 'adrenal' ? `<span class="ns-chrom">${tr({ ru: 'хромаффинные клетки', en: 'chromaffin cells' })}</span>` : p.id === 'soma' ? '' : '<span class="ns-gdot"></span>';
      const fibres = p.id === 'soma'
        ? `<span class="ns-fib pre" style="flex:${f1}"><em>${m2}</em></span>`
        : `<span class="ns-fib pre" style="flex:${f1}"><em>${m1}</em></span>${gang}<span class="ns-fib ${p.id === 'adrenal' ? 'blood' : 'post'}" style="flex:${f2}"><em>${m2}</em></span>`;
      return `<button class="ns-path k-${p.kind}${st.sel === p.id ? ' cur' : ''}" data-path="${p.id}"><span class="ns-pname">${esc(tr(p))}</span>
        <span class="ns-prow"><span class="ns-pc">${esc(tr(p, 'center'))}</span>${fibres}<span class="ns-po">${esc(tr(p, 'target'))}</span></span></button>`;
    }).join('')}<div class="ns-legend ns-legend-d"><span><i class="ns-ln"></i>${t('ns_legend_pre')}</span><span><i class="ns-ln dash"></i>${t('ns_legend_post')}</span>
      <span><i class="ns-sw k-symp"></i>${t('ns_symp')}</span><span><i class="ns-sw k-para"></i>${t('ns_para')}</span><span><i class="ns-sw k-soma"></i>${t('ns_soma')}</span></div>`;
  }

  function render() {
    const showScheme = st.mode === 'scheme' || st.mode === 'match';
    schemeEl.hidden = !showScheme; stage.hidden = showScheme;
    taskEl.textContent = t({ scheme: 'ns_ans_t_scheme', slider: 'ns_ans_t_slider', drug: 'ns_ans_t_drug', match: 'ns_ans_t_match' }[st.mode]);
    cap.textContent = `${t('schematic')}${showScheme ? '' : ` ${t('ns_model')}`}`;
    if (showScheme) {
      schemeEl.innerHTML = schemeHtml();
      schemeEl.querySelectorAll('[data-path]').forEach((b) => b.addEventListener('click', () => { st.sel = b.dataset.path; if (st.mode !== 'scheme') st.mode = 'scheme'; render(); }));
    }
    sil.setTarget(values());
    let body = '';
    if (st.mode === 'scheme') {
      const p = D.ANS_PATHS.find((x) => x.id === st.sel);
      body = `<div class="card"><h3 class="ns-h3">${esc(tr(p))}</h3><dl class="ns-dl">
        <dt>${t('ns_center')}</dt><dd>${esc(tr(p, 'center'))}</dd>
        <dt>${t('ns_preF')}</dt><dd>${esc(tr(p, 'pre'))}</dd>
        ${p.post ? `<dt>${t('ns_postF')}</dt><dd>${esc(tr(p, 'post'))}</dd>` : ''}
        <dt>${t('ns_gang')}</dt><dd>${esc(tr(p, 'gang'))}</dd>
        ${p.med1 ? `<dt>${t('ns_synG')}</dt><dd><b>${tr(MED[p.med1])} → ${recList(p.rec1)}</b></dd>` : ''}
        <dt>${t('ns_synO')}</dt><dd><b>${tr(MED[p.med2])} → ${recList(p.rec2)}</b></dd>
        <dt>${t('ns_target')}</dt><dd>${esc(tr(p, 'target'))}</dd></dl></div>
        <ul class="ns-reclist">${D.RECEPTORS.map((r) => `<li><b>${recShort(r.id)}</b> — ${esc(tr(r))}</li>`).join('')}</ul>`;
    } else if (st.mode === 'slider') {
      const vals = values(); const s = st.s;
      const tone = Math.abs(s) < 0.05 ? t('ns_rest') : t('ns_tone', { x: t(s > 0 ? 'ns_symp' : 'ns_para'), v: Math.round(Math.abs(s) * 100) });
      const drug = st.drug ? D.DRUGS.find((x) => x.id === st.drug) : null;
      const rows = D.ORGANS.map((o) => {
        let mech = '—';
        if (drug) { const tk = D.DRUG_TASKS.find((x) => x.drug === drug.id && x.organ === o.id); mech = tk ? tr(tk, 'expl') : (drug.effect[o.id] == null ? '—' : tr(drug, 'cls')); }
        else if (s > 0.05) mech = tr(o, 'sympNote'); else if (s < -0.05) mech = tr(o, 'paraNote');
        return `<div class="ns-orow"><span class="ns-oname">${esc(tr(o))}</span><b class="num">${fmt(vals[o.id], o.dec)} ${lang === 'en' ? o.unitEn : o.unit}</b><span class="ns-omech">${esc(mech)}</span></div>`;
      }).join('');
      body = `<div class="ns-slider"><div class="ns-slider-l"><span>${t('ns_para')}</span><span>${t('ns_rest')}</span><span>${t('ns_symp')}</span></div>
        <input type="range" min="-100" max="100" step="1" value="${Math.round(s * 100)}" data-in="s" aria-label="${t('ns_para')} — ${t('ns_symp')}">
        <div class="ns-slider-v">${drug ? `<b>${esc(tr(drug))}</b> — ${esc(tr(drug, 'cls'))}` : tone}</div></div>
        ${chips('ns-ans-drug', [{ v: '', label: t('ns_noDrug') }, ...D.DRUGS.map((d) => ({ v: d.id, label: esc(tr(d)) }))], st.drug ?? '', { legend: t('ns_drugs') })}
        <div class="ns-otab">${rows}</div>`;
    } else if (st.mode === 'drug') {
      const q = st.quiz; const task = D.DRUG_TASKS[q.order[q.i % q.order.length]];
      const drug = D.DRUGS.find((x) => x.id === task.drug); const o = D.ORGANS.find((x) => x.id === task.organ);
      const dirs = [['up', tr(o, 'up')], ['down', tr(o, 'down')], ['none', t('ns_nochange')]];
      const step2 = q.dir != null;
      const answered = q.rec != null;
      let res = '';
      if (answered) {
        const okD = q.dir === task.dir; const okR = q.rec === task.rec;
        res = `<div class="result ${okD && okR ? 'ok' : 'bad'}"><h3>${t(okD && okR ? 'right' : 'wrong')}</h3>
          <ul><li>${okD ? '✓' : '✗'} ${esc(dirs.find((d) => d[0] === task.dir)[1])}</li><li>${okR ? '✓' : '✗'} ${t('ns_rec_right', { r: `<b>${recShort(task.rec)}</b>` })}</li></ul>
          <p>${esc(tr(task, 'expl'))}</p></div><button class="primary ns-mt" data-act="next">${t('next')}</button>`;
      }
      body = `<div class="q-score">${scoreText(q.ok, q.done)}</div>
        <p class="ns-q">${esc(t('ns_drug_q', { drug: tr(drug), cls: tr(drug, 'cls'), organ: tr(o) }))}</p>
        <div class="h">${t('ns_step1')}</div>
        <div class="opts">${dirs.map(([v, lbl]) => `<button data-dir="${v}" class="${step2 && v === q.dir ? (answered ? (v === task.dir ? 'right' : 'wrong') : 'picked') : ''}${answered && v === task.dir ? ' right' : ''}" ${step2 ? 'disabled' : ''}>${esc(lbl)}</button>`).join('')}</div>
        ${step2 ? `<div class="h ns-mt">${t('ns_step2')}</div><div class="ns-recbtns">${D.RECEPTORS.map((r) => `<button data-rec="${r.id}" title="${esc(tr(r))}" class="${answered && r.id === task.rec ? 'right' : ''}${answered && r.id === q.rec && r.id !== task.rec ? ' wrong' : ''}" ${answered ? 'disabled' : ''}>${recShort(r.id)}</button>`).join('')}</div>` : ''}
        ${res}`;
    } else {
      const m = st.match; let ok = 0;
      const rows = m.order.map((k) => {
        const it = D.MATCH_ITEMS[k]; const pick = m.picks[k] ?? '';
        const right = m.checked && pick === it.rec; if (right) ok++;
        return `<div class="ns-mrow${m.checked ? (right ? ' right' : ' wrong') : ''}"><span>${esc(tr(it))}</span><select data-m="${k}" ${m.checked ? 'disabled' : ''}>
          <option value="">${t('ns_choose')}</option>${D.RECEPTORS.map((r) => `<option value="${r.id}"${pick === r.id ? ' selected' : ''}>${recShort(r.id)} — ${esc(tr(r))}</option>`).join('')}</select>
          ${m.checked && !right ? `<em class="ns-fix">${t('ns_match_fix', { r: recShort(it.rec) })}</em>` : ''}</div>`;
      }).join('');
      body = `${m.checked ? `<div class="result ${ok === m.order.length ? 'ok' : 'bad'} ns-mb"><h3>${t('ns_match_res', { ok, n: m.order.length })}</h3></div>` : ''}
        <div class="ns-match">${rows}</div>
        <div class="row ns-mt">${m.checked ? '' : `<button class="primary" data-act="check">${t('check')}</button>`}<button class="ghost-btn" data-act="again">${t('again')}</button></div>`;
    }
    panel.innerHTML = `${chips('ns-ans-mode', [{ v: 'scheme', label: t('ns_m_ascheme') }, { v: 'slider', label: t('ns_m_slider') }, { v: 'drug', label: t('ns_m_drug') }, { v: 'match', label: t('ns_m_match') }], st.mode, { legend: t('ns_mode') })}${body}`;
    onChips(panel, 'ns-ans-mode', (v) => { st.mode = v; render(); kick(); });
    onChips(panel, 'ns-ans-drug', (v) => { st.drug = v || null; render(); kick(); });
    const rng = panel.querySelector('[data-in="s"]');
    rng?.addEventListener('input', () => { st.s = +rng.value / 100; st.drug = null; render(); panel.querySelector('[data-in="s"]')?.focus(); kick(); });
    panel.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => { st.quiz.dir = b.dataset.dir; render(); }));
    panel.querySelectorAll('[data-rec]').forEach((b) => b.addEventListener('click', () => {
      const q = st.quiz; if (q.rec != null) return; q.rec = b.dataset.rec; q.done++;
      const task = D.DRUG_TASKS[q.order[q.i % q.order.length]]; if (q.dir === task.dir && q.rec === task.rec) q.ok++;
      render(); kick();
    }));
    panel.querySelector('[data-act="next"]')?.addEventListener('click', () => { const q = st.quiz; q.i++; q.dir = null; q.rec = null; if (q.i % q.order.length === 0) q.order = shuffle(q.order); render(); kick(); });
    panel.querySelectorAll('[data-m]').forEach((s) => s.addEventListener('change', () => { st.match.picks[s.dataset.m] = s.value; }));
    panel.querySelector('[data-act="check"]')?.addEventListener('click', () => { st.match.checked = true; render(); });
    if (st.mode === 'match') panel.querySelector('[data-act="again"]')?.addEventListener('click', () => { st.match = { order: shuffle([...D.MATCH_ITEMS.keys()]), picks: {}, checked: false }; render(); });
  }
  function tick(dt) {
    if (st.mode !== 'slider' && st.mode !== 'drug') return false;
    if (!stage.clientWidth) return false;
    sil.frame(dt); return true;
  }
  hooks.ans = { st, render, values, organAt, setMode(m) { st.mode = m; render(); kick(); },
    setS(v) { st.s = v; st.drug = null; render(); }, setDrug(id) { st.drug = id; render(); }, task: () => D.DRUG_TASKS[st.quiz.order[st.quiz.i % st.quiz.order.length]] };
  render();
  return { el, render, tick, onShow: kick };
}

// =====================================================================
// 4. Торможение и свойства нервных центров
// =====================================================================
/** Модель мембранного потенциала мотонейрона: ВПСП/ТПСП + порог + ПД. */
export function neuronModel(P = D.NEURON) {
  const tp = Math.log(P.tauDecay / P.tauRise) * P.tauDecay * P.tauRise / (P.tauDecay - P.tauRise);
  const kmax = Math.exp(-tp / P.tauDecay) - Math.exp(-tp / P.tauRise);
  const k = (d) => (d < 0 ? 0 : (Math.exp(-d / P.tauDecay) - Math.exp(-d / P.tauRise)) / kmax);
  const ev = []; const spikes = [];
  const lastSpike = (t) => { let s = null; for (const x of spikes) if (x <= t) s = x; return s; };
  function sub(t) {
    const ls = lastSpike(t); let v = P.rest;
    if (ls != null) v -= 8 * Math.exp(-Math.max(0, t - ls - 3) / 5);
    for (const e of ev) if ((ls == null || e.t > ls) && e.t <= t) v += e.amp * k(t - e.t);
    return v;
  }
  function V(t) {
    const ls = lastSpike(t);
    if (ls != null && t - ls < 3) { const u = t - ls; return u < 1 ? P.threshold + (P.spikePeak - P.threshold) * u : P.spikePeak + (P.rest - 8 - P.spikePeak) * (u - 1) / 2; }
    return sub(t);
  }
  let checked = 0;
  function advance(t1) {
    for (let t = checked; t <= t1; t += 0.1) {
      const ls = lastSpike(t);
      if (ls != null && t - ls < P.refractory) continue;
      if (sub(t) >= P.threshold) spikes.push(t);
    }
    checked = t1;
  }
  function trim(t0) { while (ev.length && ev[0].t < t0 - 200) ev.shift(); while (spikes.length > 1 && spikes[1] < t0 - 200) spikes.shift(); }
  return { ev, spikes, V, sub, advance, trim, add(t, amp) { ev.push({ t, amp }); ev.sort((a, b) => a.t - b.t); } };
}
/** Проверка модели без анимации: события [{t, amp}] → число ПД. */
export function simulate(events, P = D.NEURON) {
  const m = neuronModel(P); events.forEach((e) => m.add(e.t, e.amp));
  const end = Math.max(0, ...events.map((e) => e.t)) + 80; m.advance(end);
  let maxSub = -Infinity; for (let t = 0; t <= end; t += 0.1) maxSub = Math.max(maxSub, m.sub(t));
  return { spikes: m.spikes.length, maxSub };
}

function frogSvg(stage) {
  const svg = S('svg', { viewBox: '0 0 600 470', class: 'ns-svg', role: 'img' }, stage);
  const skin = { fill: '#4F7A4A', stroke: '#2F4D2C', 'stroke-width': 2 };
  const limbs = {};
  const limb = (id, pts, root) => {
    const g = S('g', {}, svg);
    S('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: '#2F4D2C', 'stroke-width': 20, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    const line = S('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: '#5E8E58', 'stroke-width': 15, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'ns-limb' }, g);
    limbs[id] = { g, line, root };
  };
  const mir = (pts) => pts.map(([x, y]) => [600 - x, y]);
  const rh = [[340, 322], [440, 300], [420, 400], [474, 440]]; const rf = [[350, 192], [402, 210], [396, 262]];
  limb('rh', rh, rh[0]); limb('lh', mir(rh), mir(rh)[0]); limb('rf', rf, rf[0]); limb('lf', mir(rf), mir(rf)[0]);
  S('ellipse', { cx: 300, cy: 250, rx: 72, ry: 110, ...skin }, svg);
  S('ellipse', { cx: 300, cy: 140, rx: 56, ry: 42, ...skin }, svg);
  S('circle', { cx: 274, cy: 114, r: 10, fill: '#C9D98F', stroke: '#2F4D2C' }, svg); S('circle', { cx: 326, cy: 114, r: 10, fill: '#C9D98F', stroke: '#2F4D2C' }, svg);
  const cordParts = [['c', 165, 215], ['t', 215, 280], ['l', 280, 335]].map(([id, a, b]) => [id, S('line', { x1: 300, y1: a, x2: 300, y2: b, class: 'ns-cordseg', 'stroke-width': 8, 'stroke-linecap': 'round' }, svg)]);
  const beaker = S('g', {}, svg);
  S('rect', { x: 448, y: 424, width: 58, height: 36, rx: 4, fill: 'rgba(199,240,106,.35)', stroke: '#C7F06A', 'stroke-width': 2 }, beaker);
  const t2 = S('text', { x: 477, y: 452, 'text-anchor': 'middle', class: 'ns-lbl ns-lbl-xs' }, beaker); t2.textContent = 'H₂SO₄';
  return { svg, limbs, cord: Object.fromEntries(cordParts) };
}

function recipSvg(stage) {
  const svg = S('svg', { viewBox: '0 0 700 440', class: 'ns-svg', role: 'img' }, stage);
  const col = { aff: cssVar('--tr-blue', '#6FB7FF'), int: '#C9D3DE', eff: cssVar('--tr-red', '#FF5A6A') };
  S('rect', { x: 330, y: 40, width: 260, height: 370, rx: 30, fill: '#1A2A3C', stroke: '#3A5068', 'stroke-width': 2 }, svg);
  label(svg, 460, 30, 'ns_cordLbl', { class: 'ns-lbl ns-lbl-s', 'text-anchor': 'middle' });
  const mus = (y, key) => {
    const g = S('g', {}, svg);
    S('path', { d: smooth([[40, y], [80, y - 24], [150, y - 28], [210, y - 20], [240, y], [210, y + 20], [150, y + 28], [80, y + 24]], true), fill: '#7A2F3A', stroke: '#B85666', 'stroke-width': 2 }, g);
    label(svg, 40, y - 40, key, { class: 'ns-lbl' });
    const st = S('text', { x: 40, y: y + 52, class: 'ns-lbl ns-lbl-s' }, svg);
    return { g, st, y };
  };
  const ext = mus(130, 'ns_ext'); const flex = mus(330, 'ns_flex');
  S('ellipse', { cx: 150, cy: 130, rx: 22, ry: 7, fill: '#3A1820', stroke: col.aff, 'stroke-width': 2 }, svg);
  const fib = (pts, c, w = 4, extra = {}) => S('path', { d: smooth(pts), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...extra }, svg);
  const ia = fib([[150, 124], [200, 80], [300, 70], [400, 80], [440, 120]], col.aff);
  const iaB = fib([[400, 80], [440, 140], [470, 210], [476, 240]], col.aff);
  const effE = fib([[470, 140], [380, 150], [300, 140], [240, 132]], col.eff);
  const effF = fib([[470, 320], [380, 330], [300, 336], [240, 332]], col.eff);
  const inhAx = fib([[486, 250], [496, 285], [482, 312]], col.int, 4, { 'stroke-dasharray': '' });
  const mnE = S('circle', { cx: 470, cy: 140, r: 16, fill: col.eff }, svg); label(svg, 500, 140, 'ns_mnE', { class: 'ns-lbl ns-lbl-s' });
  const mnF = S('circle', { cx: 470, cy: 320, r: 16, fill: col.eff }, svg); label(svg, 500, 330, 'ns_mnF', { class: 'ns-lbl ns-lbl-s' });
  S('circle', { cx: 482, cy: 246, r: 11, fill: '#0C1520', stroke: col.int, 'stroke-width': 3 }, svg); label(svg, 504, 240, 'ns_inhInt', { class: 'ns-lbl ns-lbl-s' });
  const bar = S('line', { x1: 470, y1: 304, x2: 494, y2: 316, stroke: col.int, 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
  const block = S('g', { class: 'ns-mark', stroke: '#FFC24A', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
  S('line', { x1: 474, y1: 296, x2: 500, y2: 322 }, block); S('line', { x1: 500, y1: 296, x2: 474, y2: 322 }, block);
  label(svg, 250, 60, 'ns_ia', { class: 'ns-lbl ns-lbl-blue' });
  const hammer = S('g', {}, svg);
  S('line', { x1: 30, y1: 130, x2: 0, y2: 70, stroke: '#D8D2C4', 'stroke-width': 5, 'stroke-linecap': 'round' }, hammer);
  S('rect', { x: 18, y: 112, width: 16, height: 34, rx: 6, fill: '#E06A5A' }, hammer);
  const dots = S('g', {}, svg);
  return { svg, ext, flex, paths: { ia, iaB, effE, effF, inhAx }, hammer, block, bar, dots, mnF, mnE };
}

function sechSvg(stage) {
  const svg = S('svg', { viewBox: '0 0 700 430', class: 'ns-svg', role: 'img' }, stage);
  const parts = [['hemis', 16, 126, 'ns_hemis'], ['thal', 136, 252, 'ns_thal'], ['mid', 262, 346, 'ns_mid'], ['med', 356, 496, 'ns_medul'], ['cord', 506, 684, 'ns_cordLbl']];
  const els = {};
  for (const [id, a, b, key] of parts) {
    els[id] = S('rect', { x: a, y: 60, width: b - a, height: 62, rx: 14, class: `ns-brain ${id === 'hemis' ? 'gone' : ''}` }, svg);
    label(svg, (a + b) / 2, id === 'cord' ? 97 : 86, key, { class: 'ns-lbl ns-lbl-s', 'text-anchor': 'middle' });
  }
  const salt = S('g', { class: 'ns-mark' }, svg);
  S('rect', { x: 183, y: 36, width: 22, height: 22, fill: '#F4F6FA', stroke: '#93A7BE', transform: 'rotate(45 194 47)' }, salt);
  const st = S('text', { x: 220, y: 40, class: 'ns-lbl ns-lbl-s' }, salt); st.textContent = 'NaCl';
  const inh = S('g', { class: 'ns-mark' }, svg);
  S('path', { d: 'M194 124 C 240 190, 520 190, 585 126', fill: 'none', stroke: '#FF5A6A', 'stroke-width': 4, 'stroke-dasharray': '10 7', 'marker-end': '' }, inh);
  S('path', { d: 'M585 126 l -16 4 l 8 10 Z', fill: '#FF5A6A' }, inh);
  label(inh, 398, 200, 'ns_inhib', { class: 'ns-lbl ns-lbl-red', 'text-anchor': 'middle' });
  S('line', { x1: 80, y1: 400, x2: 680, y2: 400, stroke: '#56708C', 'stroke-width': 2 }, svg);
  const bars = D.SECHENOV.stages.map((s, i) => {
    const x = 130 + i * 190;
    const r = S('rect', { x, y: 400, width: 110, height: 0, rx: 4, class: `ns-sbar s${i}` }, svg);
    const v = S('text', { x: x + 55, y: 392, 'text-anchor': 'middle', class: 'ns-cval num' }, svg);
    const n = S('text', { x: x + 55, y: 422, 'text-anchor': 'middle', class: 'ns-lbl ns-lbl-xs' }, svg);
    return { r, v, n, x };
  });
  const counter = S('text', { x: 686, y: 30, 'text-anchor': 'end', class: 'ns-counter num' }, svg);
  return { svg, salt, inh, bars, counter };
}

function buildCns(el) {
  const st = { mode: 'sum', interval: 4, last: null, strych: false, strength: 1, irrBusy: false, recipRes: null, sech: { times: {}, stage: 0, busy: false } };
  el.innerHTML = `<div class="layout-2 ns-cns"><section class="bench"><p class="task ns-task"></p>
    <div class="stage ns-stage ns-v-sum"><canvas class="ns-osc"></canvas></div>
    <div class="ns-sumbtns ns-v-sum"></div>
    <div class="stage ns-stage ns-v-recip"></div><div class="stage ns-stage ns-v-irr"></div><div class="stage ns-stage ns-v-sech"></div>
    <p class="ns-cap"></p></section><aside class="panel ns-panel"></aside></div>`;
  const panel = el.querySelector('.ns-panel'); const taskEl = el.querySelector('.ns-task'); const cap = el.querySelector('.ns-cap');
  const canvas = el.querySelector('.ns-osc'); const ctx = canvas.getContext('2d'); const sumBtns = el.querySelector('.ns-sumbtns');
  const RC = recipSvg(el.querySelector('.ns-v-recip')); const FR = frogSvg(el.querySelector('.ns-v-irr')); const SC = sechSvg(el.querySelector('.ns-v-sech'));
  const P = D.NEURON;
  let model = neuronModel(P); let now = 0; const flash = { E1: 0, E2: 0, I: 0 };
  let pending = null; // эксперимент, ждущий итога
  const rrun = runner(RC.dots);
  const ran = { recipMus: null, irr: null, sech: null };

  // ---- суммация ----
  function stim(kind) {
    const t0 = now + 3; let evs = []; let span = 0;
    if (kind === 'E1' || kind === 'E2') evs = [[t0, P.epsp, kind]];
    else if (kind === 'I') evs = [[t0, P.ipsp, 'I']];
    else if (kind === 'E12') evs = [[t0, P.epsp, 'E1'], [t0, P.epsp, 'E2']];
    else if (kind === 'E12I') evs = [[t0, P.epsp, 'E1'], [t0, P.epsp, 'E2'], [t0, P.ipsp, 'I']];
    else if (kind === 'ser') { evs = [0, 1, 2].map((i) => [t0 + i * st.interval, P.epsp, 'E1']); span = 2 * st.interval; }
    evs.forEach(([tt, amp, who]) => { model.add(tt, amp); pendingFlash.push([tt, who]); });
    pending = { kind, start: t0, end: t0 + span + 40, spikes0: model.spikes.length };
    st.last = null; render(); kick();
  }
  const pendingFlash = [];
  function sumResult(kind, fired) {
    const map = { E1: 'ns_sr_E1', E2: 'ns_sr_E2', I: 'ns_sr_I', E12: fired ? 'ns_sr_E12_yes' : 'ns_sr_E12_no', E12I: fired ? 'ns_sr_E12I_yes' : 'ns_sr_E12I_no', ser: fired ? 'ns_sr_ser_yes' : 'ns_sr_ser_no' };
    return map[kind];
  }
  function drawOsc() {
    const w = canvas.clientWidth; const h = canvas.clientHeight; if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = cssVar('--bench', '#0C1520'); ctx.fillRect(0, 0, w, h);
    const nw = Math.min(190, w * 0.28); const x0 = nw + 34; const x1 = w - 12; const yT = 30; const yB = h - 26;
    const vy = (v) => yB - ((v + 85) / 125) * (yB - yT);
    // нейрон
    const cx = nw * 0.6; const cy = h * 0.5; const r = Math.min(nw, h) * 0.13;
    ctx.strokeStyle = '#56708C'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + r, cy); ctx.lineTo(nw + 10, cy); ctx.stroke();
    const syn = [['E1', -0.9, cssVar('--tr-ecg', '#4FE08A')], ['E2', 0, cssVar('--tr-ecg', '#4FE08A')], ['I', 0.9, cssVar('--tr-red', '#FF5A6A')]];
    ctx.font = `600 ${Math.max(12, Math.round(r * 0.55))}px Consolas, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const [k, a, c] of syn) {
      const sx = cx - Math.cos(a) * r * 2.3; const sy = cy + Math.sin(a) * r * 2.0;
      ctx.strokeStyle = '#56708C'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(cx - Math.cos(a) * r, cy + Math.sin(a) * r * 0.9); ctx.stroke();
      ctx.fillStyle = c; ctx.globalAlpha = 0.35 + 0.65 * flash[k]; ctx.beginPath(); ctx.arc(sx, sy, r * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = '#E4ECF5'; ctx.fillText(k, sx - r * 0.95, sy);
    }
    const vNow = model.V(now);
    const glow = clamp((vNow - P.rest) / (P.threshold - P.rest));
    ctx.fillStyle = vNow > P.threshold ? '#FFE27A' : `rgb(${Math.round(60 + 120 * glow)},${Math.round(90 + 60 * glow)},${Math.round(130 - 20 * glow)})`;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    // сетка
    ctx.strokeStyle = cssVar('--tr-grid', '#1E2E40'); ctx.lineWidth = 1; ctx.fillStyle = '#93A7BE'; ctx.font = '12px Consolas, monospace'; ctx.textAlign = 'right';
    for (let v = -80; v <= 40; v += 20) { const y = vy(v); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.fillText(String(v), x0 - 5, y); }
    ctx.textAlign = 'left'; ctx.fillText(t('ns_vm'), x0 - 30, 12);
    ctx.strokeStyle = cssVar('--tr-amber', '#FFC24A'); ctx.setLineDash([6, 5]); const yth = vy(P.threshold);
    ctx.beginPath(); ctx.moveTo(x0, yth); ctx.lineTo(x1, yth); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = cssVar('--tr-amber', '#FFC24A'); ctx.textAlign = 'left'; ctx.fillText(t('ns_threshold'), x0 + 4, yth - 8);
    // масштаб времени
    const pxPerMs = (x1 - x0) / P.window; ctx.strokeStyle = '#93A7BE'; ctx.beginPath(); ctx.moveTo(x1 - 50 * pxPerMs, yB + 14); ctx.lineTo(x1, yB + 14); ctx.stroke();
    ctx.fillStyle = '#93A7BE'; ctx.textAlign = 'right'; ctx.fillText(`50 ${t('ns_ms')}`, x1 - 50 * pxPerMs - 6, yB + 15);
    // кривая
    ctx.strokeStyle = cssVar('--tr-ecg', '#4FE08A'); ctx.lineWidth = 2; ctx.beginPath();
    for (let px = 0; px <= x1 - x0; px += 1) { const tt = now - P.window + px / pxPerMs; const y = vy(tt < 0 ? P.rest : model.V(tt)); if (px === 0) ctx.moveTo(x0 + px, y); else ctx.lineTo(x0 + px, y); }
    ctx.stroke();
    // отметки стимулов
    for (const e of model.ev) { const x = x0 + (e.t - (now - P.window)) * pxPerMs; if (x < x0 || x > x1) continue; ctx.fillStyle = e.amp > 0 ? cssVar('--tr-ecg', '#4FE08A') : cssVar('--tr-red', '#FF5A6A'); ctx.fillRect(x - 1, yB - 8, 2, 8); }
    for (const s of model.spikes) { const x = x0 + (s - (now - P.window)) * pxPerMs; if (x < x0 || x > x1) continue; ctx.fillStyle = '#FFE27A'; ctx.textAlign = 'center'; ctx.font = '600 13px Segoe UI, sans-serif'; ctx.fillText(t('ns_ap'), x + 4, vy(P.spikePeak) - 6); }
  }

  // ---- реципрокное торможение ----
  function tap() {
    if (rrun.busy) return;
    const p = RC.paths; st.recipRes = null; ran.recipMus = null;
    ran.hammer = { t: 0 };
    const sp = 420;
    rrun.add([sg(p.ia, 0, len(p.ia), sp), { p: p.effE, a: 0, b: 0, dur: 0.1 }, sg(p.effE, 0, len(p.effE), sp)], () => { ran.recipMus = { t: 0 }; st.recipRes = st.strych ? 'both' : 'recip'; render(); });
    rrun.add([sg(p.ia, 0, nearestLen(p.ia, 400, 80), sp), sg(p.iaB, 0, len(p.iaB), sp), sg(p.inhAx, 0, len(p.inhAx), 300)], () => {
      if (st.strych) rrun.add([{ p: p.effF, a: 0, b: 0, dur: 0.15 }, sg(p.effF, 0, len(p.effF), sp)], null);
    }, 'ns-dot-inh');
    kick();
  }
  function setRecipMus(k) {
    const sc = (m, kk) => m.g.setAttribute('transform', kk ? `translate(140 ${m.y}) scale(${(1 - 0.15 * kk).toFixed(3)} ${(1 + 0.3 * kk).toFixed(3)}) translate(-140 ${-m.y})` : '');
    sc(RC.ext, k); sc(RC.flex, st.strych ? k : 0);
  }
  // ---- иррадиация ----
  function irrLevel() { return st.strych ? D.IRRADIATION[D.IRRADIATION.length - 1] : D.IRRADIATION[st.strength - 1]; }
  function irrGo() { ran.irr = { t: 0, lvl: irrLevel() }; render(); kick(); }
  // ---- Сеченов ----
  function sechMeasure(i) {
    if (st.sech.busy) return;
    st.sech.stage = i; st.sech.busy = true; ran.sech = { t: 0, i, T: D.SECHENOV.stages[i].time };
    render(); kick();
  }

  function render() {
    relabel(RC.svg); relabel(SC.svg);
    el.querySelectorAll('.ns-v-sum').forEach((e) => { e.hidden = st.mode !== 'sum'; });
    el.querySelector('.ns-v-recip').hidden = st.mode !== 'recip'; el.querySelector('.ns-v-irr').hidden = st.mode !== 'irr'; el.querySelector('.ns-v-sech').hidden = st.mode !== 'sech';
    taskEl.textContent = t({ sum: 'ns_sum_t', recip: 'ns_recip_t', irr: 'ns_irr_t', sech: 'ns_sech_t' }[st.mode]);
    cap.textContent = st.mode === 'sum' ? `${t('ns_model')} ${t('ns_sum_note', { k: P.slow })}` : `${t('schematic')}${st.mode === 'sech' ? ` ${t('ns_model')}` : ''}`;
    sumBtns.innerHTML = [['E1', 'E1'], ['E2', 'E2'], ['I', 'I'], ['E12', t('ns_e12')], ['E12I', t('ns_e12i')], ['ser', t('ns_series')]]
      .map(([k, l]) => `<button class="ns-sbtn k-${k}" data-s="${k}">${l}</button>`).join('');
    sumBtns.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => stim(b.dataset.s)));
    // реципрокное: подписи состояния мышц
    const rr = st.recipRes;
    RC.ext.st.textContent = rr ? t('ns_contracts') : ''; RC.flex.st.textContent = rr ? t(rr === 'both' ? 'ns_contracts' : 'ns_relaxed') : '';
    RC.ext.st.setAttribute('class', `ns-lbl ns-lbl-s ${rr ? 'ns-lbl-green' : ''}`); RC.flex.st.setAttribute('class', `ns-lbl ns-lbl-s ${rr === 'both' ? 'ns-lbl-red' : rr ? 'ns-lbl-blue' : ''}`);
    RC.block.classList.toggle('on', st.strych);
    // Сеченов
    SC.salt.classList.toggle('on', st.sech.stage === 1); SC.inh.classList.toggle('on', st.sech.stage === 1);
    D.SECHENOV.stages.forEach((s, i) => {
      const b = SC.bars[i]; const v = st.sech.times[s.id];
      b.n.textContent = tr({ ru: ['До соли', 'Соль', 'Смыто'][i], en: ['Before', 'Salt', 'Washed'][i] });
      if (v != null && !(ran.sech && ran.sech.i === i)) { const hh = v * 11; b.r.setAttribute('y', 400 - hh); b.r.setAttribute('height', hh); b.v.textContent = `${fmt(v, 0)} ${t('ns_s')}`; }
      else if (v == null) { b.r.setAttribute('height', 0); b.v.textContent = ''; }
    });
    let body = '';
    if (st.mode === 'sum') {
      const res = st.last ? `<div class="result ${st.last.fired ? 'ok' : 'bad'}"><h3>${st.last.fired ? `${t('ns_ap')} ✓` : `${t('ns_ap')} ✗`}</h3><p>${t(sumResult(st.last.kind, st.last.fired))}</p></div>` : '';
      body = `
        <label class="ns-range1">${t('ns_interval', { v: `<b class="num">${st.interval}</b>` })}<input type="range" min="2" max="40" step="1" value="${st.interval}" data-in="interval"></label>
        <div class="ns-sumbtns ns-sumbtns-p">${[['E12', t('ns_e12')], ['E12I', t('ns_e12i')], ['ser', t('ns_series')]].map(([k, l]) => `<button class="ghost-btn" data-s="${k}">${l}</button>`).join('')}</div>${res}
        <details class="method"><summary>${t('ns_m_sum')}</summary><p class="muted">${t('ns_sr_E12_yes')} ${t('ns_sr_ser_yes')} ${t('ns_sr_E12I_no')}</p></details>`;
    } else if (st.mode === 'recip') {
      body = `<label class="ns-check"><input type="checkbox" data-in="strych" ${st.strych ? 'checked' : ''}> ${t('ns_strychBox')}</label>
        <button class="primary wide" data-act="tap">${t('ns_tap')}</button>
        ${st.recipRes ? `<div class="result ${st.recipRes === 'recip' ? 'ok' : 'bad'}"><p>${esc(tr(D.RECIPROCAL, st.recipRes === 'recip' ? 'normal' : 'strych'))}</p></div>` : `<p class="muted ns-mt">${esc(tr(D.RECIPROCAL, 'normal'))}</p>`}`;
    } else if (st.mode === 'irr') {
      const lv = irrLevel();
      body = `<label class="ns-range1">${t('ns_strength', { v: `<b class="num">${st.strength}</b>` })}<input type="range" min="1" max="4" step="1" value="${st.strength}" data-in="strength"></label>
        <label class="ns-check"><input type="checkbox" data-in="strych" ${st.strych ? 'checked' : ''}> ${t('ns_strychBox')}</label>
        <button class="primary wide" data-act="irr">${t('ns_stimulate')}</button>
        ${ran.irr || st.irrShown ? `<div class="result ${st.strych ? 'bad' : 'ok'}"><p>${esc(tr(lv))}</p></div>` : ''}
        <p class="muted ns-mt">${esc(tr(D.IRRADIATION_NOTE))}</p>`;
    } else {
      const done = D.SECHENOV.stages.every((s) => st.sech.times[s.id] != null);
      body = `<div class="ns-stages">${D.SECHENOV.stages.map((s, i) => `<div class="ns-stg${st.sech.stage === i ? ' cur' : ''}"><span>${t('ns_sech_stage', { n: i + 1, x: esc(tr(s)) })}</span>
        <button class="${i === 0 || st.sech.times[D.SECHENOV.stages[i - 1].id] != null ? 'primary' : 'ghost-btn'}" data-sech="${i}" ${st.sech.busy ? 'disabled' : ''}>${t('ns_measure')}</button>
        <b class="num">${st.sech.times[s.id] != null ? `${fmt(st.sech.times[s.id], 0)} ${t('ns_s')}` : '—'}</b></div>`).join('')}</div>
        ${done ? `<div class="result ok"><h3>${t('ns_sech_done')}</h3><p>${esc(tr(D.SECHENOV, 'expl'))}</p></div>` : `<p class="muted ns-mt">${esc(t('ns_turck_note', { acid: tr(D.TURCK.acid) }))}</p>`}`;
    }
    panel.innerHTML = `${chips('ns-cns-mode', [{ v: 'sum', label: t('ns_m_sum') }, { v: 'recip', label: t('ns_m_recip') }, { v: 'irr', label: t('ns_m_irr') }, { v: 'sech', label: t('ns_m_sech') }], st.mode, { legend: t('ns_mode') })}${body}`;
    onChips(panel, 'ns-cns-mode', (v) => { st.mode = v; render(); kick(); });
    panel.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => stim(b.dataset.s)));
    panel.querySelectorAll('[data-in]').forEach((i) => i.addEventListener(i.type === 'checkbox' ? 'change' : 'input', () => {
      if (i.type === 'checkbox') st[i.dataset.in] = i.checked; else st[i.dataset.in] = +i.value;
      if (i.dataset.in !== 'interval') { st.recipRes = null; st.irrShown = false; resetIrr(); }
      const k = i.dataset.in; render(); if (i.type !== 'checkbox') panel.querySelector(`[data-in="${k}"]`)?.focus();
    }));
    panel.querySelector('[data-act="tap"]')?.addEventListener('click', tap);
    panel.querySelector('[data-act="irr"]')?.addEventListener('click', irrGo);
    panel.querySelectorAll('[data-sech]').forEach((b) => b.addEventListener('click', () => sechMeasure(+b.dataset.sech)));
    if (st.mode === 'sum') drawOsc();
  }
  function resetIrr() { Object.values(FR.limbs).forEach((l) => { l.g.removeAttribute('transform'); l.line.classList.remove('on'); }); Object.values(FR.cord).forEach((c) => c.classList.remove('on')); }

  function tick(dt) {
    let more = false;
    if (st.mode === 'sum') {
      if (!canvas.clientWidth) return false;
      const dms = (dt * 1000) / P.slow; now += dms; model.advance(now); model.trim(now);
      for (let i = pendingFlash.length - 1; i >= 0; i--) if (pendingFlash[i][0] <= now) { flash[pendingFlash[i][1]] = 1; pendingFlash.splice(i, 1); }
      for (const k in flash) flash[k] = Math.max(0, flash[k] - dt * 1.5);
      if (pending && now >= pending.end) {
        const fired = model.spikes.some((s) => s >= pending.start && s <= pending.end);
        st.last = { kind: pending.kind, fired }; pending = null; render();
      }
      drawOsc(); more = true;
    }
    if (rrun.tick(dt)) more = true;
    if (ran.hammer) { ran.hammer.t += dt; const a = ran.hammer.t < 0.2 ? -30 * (1 - ran.hammer.t / 0.2) : -15 * Math.sin(Math.PI * clamp((ran.hammer.t - 0.2) / 0.4)); RC.hammer.setAttribute('transform', `rotate(${a.toFixed(1)} 0 70)`); if (ran.hammer.t > 0.7) ran.hammer = null; else more = true; }
    if (ran.recipMus) { ran.recipMus.t += dt; const u = ran.recipMus.t / 1.0; if (u < 1) { setRecipMus(Math.sin(Math.PI * u)); more = true; } else { setRecipMus(0); ran.recipMus = null; } }
    if (ran.irr) {
      const r = ran.irr; r.t += dt; const order = ['rh', 'lh', 'rf', 'lf']; const delays = { rh: 0.3, lh: 0.55, rf: 0.8, lf: 1.0 };
      const sides = { rh: -1, lh: 1, rf: -1, lf: 1 };
      FR.cord.l.classList.toggle('on', r.t > 0.2); FR.cord.t.classList.toggle('on', r.t > 0.6 && r.lvl.limbs.length > 2); FR.cord.c.classList.toggle('on', r.t > 0.75 && r.lvl.limbs.length > 2);
      for (const id of order) {
        const L = FR.limbs[id]; const act = r.lvl.limbs.includes(id); L.line.classList.toggle('on', act && r.t > delays[id]);
        const u = clamp((r.t - delays[id]) / 0.8); const k = act ? Math.sin(Math.PI * u) * (st.strych ? 1 : (id === 'rh' ? 1 : 0.7)) : 0;
        const amp = id[1] === 'h' ? 26 : 16;
        L.g.setAttribute('transform', `rotate(${(sides[id] * amp * k).toFixed(2)} ${L.root[0]} ${L.root[1]})`);
      }
      if (r.t > 2.2) { ran.irr = null; st.irrShown = true; render(); } else more = true;
    }
    if (ran.sech) {
      const s = ran.sech; s.t += dt; const dur = s.T * 0.2; const v = Math.min(s.T, s.T * s.t / dur);
      SC.counter.textContent = `${fmt(v, 0)} ${t('ns_s')}`;
      const b = SC.bars[s.i]; const hh = v * 11; b.r.setAttribute('y', 400 - hh); b.r.setAttribute('height', hh); b.v.textContent = `${fmt(v, 0)} ${t('ns_s')}`;
      if (s.t >= dur) { st.sech.times[D.SECHENOV.stages[s.i].id] = s.T; st.sech.busy = false; ran.sech = null; render(); } else more = true;
    }
    return more;
  }
  hooks.cns = { st, simulate, neuronModel, stim, tap, irrGo, sechMeasure, render, setMode(m) { st.mode = m; render(); kick(); }, irrLevel };
  render();
  return { el, render, tick, onShow: () => { kick(); } };
}

// =====================================================================
const BUILDERS = { arc: buildArc, reflex: buildReflex, ans: buildAns, cns: buildCns };
function switchTo(id) {
  current = id;
  for (const [k, p] of Object.entries(panes)) p.el.hidden = k !== id;
  if (!panes[id]) { const el = document.createElement('div'); el.className = 'ns-pane'; wrap.append(el); panes[id] = BUILDERS[id](el); }
  panes[id].el.hidden = false;
  panes[id].onShow?.();
  kick();
}
hooks.reflexTime = reflexTime; hooks.arcOutcome = (ids, stim) => arcOutcome(new Set(ids), stim); hooks.simulate = simulate; hooks.organAt = organAt;

export default {
  id: 'neuro',
  init(root) {
    pageRoot = root;
    tabs = subTabs(root, 'neuro', [{ id: 'arc', key: 'ns_tab_arc' }, { id: 'reflex', key: 'ns_tab_reflex' }, { id: 'ans', key: 'ns_tab_ans' }, { id: 'cns', key: 'ns_tab_cns' }], switchTo);
    wrap = document.createElement('div'); wrap.className = 'ns-wrap'; root.append(wrap);
    onLang(() => { for (const p of Object.values(panes)) p.render(); kick(); });
  },
  show(sub) { tabs.select(sub || tabs.current || 'arc'); kick(); },
};
