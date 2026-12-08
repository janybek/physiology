// ПРОВЕРИТЬ ПРЕПОДАВАТЕЛЮ.
// Данные раздела «Давление и почки»: нормы, коэффициенты моделей, описания, задачи, ответы.
// Всё составлено Claude (ИИ) по памяти о русских учебниках нормальной физиологии (Судаков, Агаджанян, Ткаченко,
// Покровский) и клиническим рекомендациям; цифры нужно сверить. Значения моделей — ориентировочные.
// Поправить можно прямо здесь: программа берёт всё из этого файла.

/* =====================================================================
   1. Измерение АД по Короткову
   ===================================================================== */
export const KOROT = {
  scaleMax: 300,            // шкала манометра, мм рт. ст.
  tol: 4,                   // допуск при проверке САД/ДАД, мм рт. ст.
  rateOk: [2, 3],           // правильная скорость спуска, мм рт. ст./с
  rateFast: 4,              // выше — «слишком быстро» (ошибка)
  rateSlow: 1.5,            // ниже — «слишком медленно» (замечание: венозный застой)
  pumpStep: 18,             // прирост давления за одно сжатие груши, мм рт. ст.
  overInflate: [20, 30],    // накачивать на 20–30 выше исчезновения пульса на лучевой артерии
  readStep: 2,              // АД записывают с точностью до 2 мм рт. ст.
  mapTol: 2,                // допуск для ПД и СрАД
  // Фазы тонов Короткова: доля пульсового давления от САД вниз (сумма = 1). Схематично.
  phases: [
    { id: 'I',   frac: 0.30, loud: [0.45, 0.8], ru: 'I фаза — появление чётких негромких тонов (стуков). Момент появления первого тона = САД.',
      en: 'Phase I — clear tapping sounds appear. The first sound = systolic pressure.' },
    { id: 'II',  frac: 0.30, loud: [0.6, 0.6],  ru: 'II фаза — тоны с шумом («шуршащие»), из-за турбулентного тока крови.',
      en: 'Phase II — sounds acquire a swishing murmur (turbulent flow).' },
    { id: 'III', frac: 0.25, loud: [1, 1],      ru: 'III фаза — громкие отчётливые тоны.',
      en: 'Phase III — loud crisp sounds.' },
    { id: 'IV',  frac: 0.15, loud: [0.35, 0.3], ru: 'IV фаза — резкое приглушение тонов.',
      en: 'Phase IV — abrupt muffling of the sounds.' },
    { id: 'V',   frac: 0,    loud: [0, 0],      ru: 'V фаза — исчезновение тонов. Момент исчезновения = ДАД (у взрослых).',
      en: 'Phase V — the sounds disappear. Disappearance = diastolic pressure (in adults).' },
  ],
  // Аускультативный провал: участок тишины во II фазе у части больных АГ (схема).
  gap: { belowSad: [10, 16], width: [18, 28] },
  // Испытуемые: доля в случайном выборе и диапазоны САД/ДАД/ЧСС.
  subjects: [
    { cls: 'optimal',  w: 20, sad: [104, 118], dad: [64, 78],  hr: [58, 84] },
    { cls: 'normal',   w: 18, sad: [120, 128], dad: [70, 84],  hr: [60, 86] },
    { cls: 'highnorm', w: 14, sad: [130, 138], dad: [80, 88],  hr: [62, 88] },
    { cls: 'ah1',      w: 14, sad: [140, 158], dad: [90, 98],  hr: [64, 90] },
    { cls: 'ah2',      w: 10, sad: [160, 178], dad: [100, 108], hr: [66, 92] },
    { cls: 'ah3',      w: 5,  sad: [180, 200], dad: [110, 118], hr: [68, 94] },
    { cls: 'isah',     w: 7,  sad: [142, 170], dad: [66, 86],  hr: [60, 84] },
    { cls: 'hypo',     w: 12, sad: [80, 88],   dad: [48, 58],  hr: [66, 96] },
  ],
  method: {
    ru: [
      'Испытуемый 5 мин сидит спокойно, спина опирается, рука лежит на столе на уровне сердца.',
      'Манжету накладывают на плечо на 2–3 см выше локтевой ямки; камера манжеты охватывает не менее 80 % окружности плеча.',
      'Фонендоскоп ставят в локтевую ямку над плечевой артерией, не прижимая его манжетой.',
      'Закрыть вентиль, накачать воздух до исчезновения пульса на лучевой артерии и ещё на 20–30 мм рт. ст. выше (пальпаторный метод — защита от аускультативного провала).',
      'Открыть вентиль и выпускать воздух со скоростью 2–3 мм рт. ст. в секунду (около 2 мм рт. ст. на каждый удар сердца).',
      'Появление первого тона (I фаза Короткова) — систолическое давление; исчезновение тонов (V фаза) — диастолическое.',
      'Продолжить выслушивание ещё на 10–20 мм рт. ст. ниже последнего тона, затем выпустить воздух полностью.',
      'Записывать с точностью до 2 мм рт. ст.; измерение повторяют 2 раза с перерывом 1–2 мин.',
    ],
    en: [
      'The subject sits quietly for 5 min, back supported, the arm resting on a table at heart level.',
      'The cuff is placed on the upper arm 2–3 cm above the cubital fossa; the bladder covers at least 80% of the arm circumference.',
      'The stethoscope is placed in the cubital fossa over the brachial artery, not under the cuff.',
      'Close the valve and inflate until the radial pulse disappears, then 20–30 mmHg more (palpatory method protects against the auscultatory gap).',
      'Open the valve and deflate at 2–3 mmHg per second (about 2 mmHg per heartbeat).',
      'The first sound (Korotkoff phase I) is systolic pressure; disappearance of the sounds (phase V) is diastolic.',
      'Listen for another 10–20 mmHg below the last sound, then deflate completely.',
      'Record to the nearest 2 mmHg; repeat twice with 1–2 min between readings.',
    ],
  },
  theory: {
    ru: 'Манжета сдавливает плечевую артерию. Пока давление в манжете выше систолического, кровь не проходит и тонов нет. Когда давление в манжете падает ниже систолического, на пике каждой систолы артерия на мгновение открывается — толчок крови вызывает тон. Когда давление в манжете ниже диастолического, артерия открыта всё время, кровоток ламинарный — тоны исчезают. Метод предложил Н. С. Коротков (1905).',
    en: 'The cuff compresses the brachial artery. While cuff pressure is above systolic, no blood passes and there are no sounds. When cuff pressure falls below systolic, the artery opens briefly at each systolic peak — the jet of blood produces a sound. Below diastolic pressure the artery stays open, flow is laminar and the sounds disappear. The method was proposed by N. S. Korotkov (1905).',
  },
  formulas: {
    pp: { ru: 'Пульсовое давление ПД = САД − ДАД (норма 35–55 мм рт. ст.)', en: 'Pulse pressure PP = SBP − DBP (normal 35–55 mmHg)' },
    map: { ru: 'Среднее давление СрАД ≈ ДАД + ПД / 3 (норма 70–105 мм рт. ст.)', en: 'Mean arterial pressure MAP ≈ DBP + PP / 3 (normal 70–105 mmHg)' },
  },
};

// Классификация уровней АД (Российские клинические рекомендации «Артериальная гипертензия у взрослых», 2020; ESC/ESH 2018).
// Категорию определяют по более высокому из САД/ДАД. Гипотензия — ориентир, единого критерия нет.
export const BP_CLASSES = [
  { id: 'hypo',     ru: 'Артериальная гипотензия',             en: 'Arterial hypotension',              crit: 'САД < 90', critEn: 'SBP < 90' },
  { id: 'optimal',  ru: 'Оптимальное',                         en: 'Optimal',                           crit: '< 120 и < 80', critEn: '< 120 and < 80' },
  { id: 'normal',   ru: 'Нормальное',                          en: 'Normal',                            crit: '120–129 и/или 80–84', critEn: '120–129 and/or 80–84' },
  { id: 'highnorm', ru: 'Высокое нормальное',                  en: 'High normal',                       crit: '130–139 и/или 85–89', critEn: '130–139 and/or 85–89' },
  { id: 'ah1',      ru: 'АГ 1-й степени',                      en: 'Grade 1 hypertension',              crit: '140–159 и/или 90–99', critEn: '140–159 and/or 90–99' },
  { id: 'ah2',      ru: 'АГ 2-й степени',                      en: 'Grade 2 hypertension',              crit: '160–179 и/или 100–109', critEn: '160–179 and/or 100–109' },
  { id: 'ah3',      ru: 'АГ 3-й степени',                      en: 'Grade 3 hypertension',              crit: '≥ 180 и/или ≥ 110', critEn: '≥ 180 and/or ≥ 110' },
  { id: 'isah',     ru: 'Изолированная систолическая АГ',      en: 'Isolated systolic hypertension',    crit: '≥ 140 и < 90', critEn: '≥ 140 and < 90' },
];
/** Категория АД по САД и ДАД. */
export function classifyBP(s, d) {
  if (s < 90) return 'hypo';
  if (s >= 140 && d < 90) return 'isah';
  const lv = (x, cuts) => cuts.findIndex((c) => x < c);
  const order = ['optimal', 'normal', 'highnorm', 'ah1', 'ah2', 'ah3'];
  const ls = lv(s, [120, 130, 140, 160, 180, Infinity]);
  const ld = lv(d, [80, 85, 90, 100, 110, Infinity]);
  return order[Math.max(ls, ld)];
}

/* =====================================================================
   2. Гемодинамика и барорефлекс
   ===================================================================== */
export const HEMO = {
  // Норма покоя (взрослый, лёжа/сидя).
  hr0: 70,          // ЧСС, уд/мин (норма 60–80; 60–90 по разным учебникам)
  sv0: 70,          // ударный объём, мл (60–80)
  map0: 93,         // среднее АД, мм рт. ст.
  // ОПСС в покое: АДср / МОК = 93 / 4,9 ≈ 19 мм рт. ст.·мин/л ≈ 1500 дин·с·см⁻⁵ (норма 1200–1600, в разных учебниках до 2500).
  dynFactor: 80,    // 1 мм рт. ст.·мин/л = 80 дин·с·см⁻⁵
  compliance: 1.6,  // податливость артерий, мл/мм рт. ст.: ПД ≈ УО / C (упрощение)
  arteriolarShare: 0.5, // доля артериол в ОПСС: только эта часть зависит от радиуса по закону Пуазейля (r⁴)
  ranges: { hr: [40, 180], sv: [30, 130], r: [0.7, 1.3], eta: [0.8, 1.6] },
  // Барорефлекс (модель с насыщением). s — симпатическая активность, v — вагусная «отмена/усиление».
  reflex: {
    setpoint: 93,
    kS: 6, sMax: 0.45, sMin: -0.5, tauS: 6,     // симпатический ответ медленнее (секунды)
    kV: 3, vMax: 0.3, vMin: -0.4, tauV: 1.2,   // вагусный — быстрый
    hrS: 1.3, hrV: 1.1,      // вклад в ЧСС: HR = HR0·(1 + hrS·s + hrV·v)
    tprS: 0.5,              // ОПСС = ОПССвнутр·(1 + tprS·s)
    contrS: 0.1,            // сократимость (УО) = ·(1 + contrS·s)
    venS: 0.25,              // венозный тонус: возврат крови подтягивается к норме на venS·s от дефицита
    starling: 2.2,           // УО ∝ преднагрузка^starling (закон Франка — Старлинга, упрощение)
  },
  scenarios: [
    { id: 'ortho', dur: 60, speed: 3, ru: 'Ортостатическая проба (лёжа → стоя)', en: 'Orthostatic test (lying → standing)',
      // в момент вставания около 500 мл крови депонируется в венах ног → венозный возврат и УО падают
      events: { at: 10, preload: 0.85, tau: 2 },
      text: { ru: [
        'На 10-й секунде испытуемый встаёт. Около 400–600 мл крови уходит в вены нижних конечностей: венозный возврат и ударный объём падают, АД кратковременно снижается.',
        'Барорецепторы дуги аорты и каротидного синуса растягиваются меньше — импульсация по нервам IX и X пар уменьшается.',
        'Сосудодвигательный центр продолговатого мозга: тонус вагуса ↓ (ЧСС растёт в первые секунды), симпатический тонус ↑ (сужение артериол и вен, рост сократимости).',
        'Норма: ЧСС учащается на 10–20 уд/мин (до 30), САД почти не меняется (±5–10), ДАД немного повышается. Учащение больше 20–30 уд/мин или падение САД ≥ 20 — признак недостаточной регуляции.',
        'Выключите барорефлекс и повторите: без рефлекса давление падает и не восстанавливается (как при ортостатической гипотензии).',
      ], en: [
        'At 10 s the subject stands up. About 400–600 ml of blood pools in the leg veins: venous return and stroke volume fall, pressure drops briefly.',
        'Baroreceptors of the aortic arch and carotid sinus are stretched less — firing in cranial nerves IX and X decreases.',
        'Medullary vasomotor centre: vagal tone ↓ (heart rate rises within seconds), sympathetic tone ↑ (arteriolar and venous constriction, stronger contraction).',
        'Normal: heart rate increases by 10–20 bpm (up to 30), systolic pressure hardly changes (±5–10), diastolic rises slightly. A rise of more than 20–30 bpm or a systolic fall ≥ 20 suggests poor regulation.',
        'Switch the baroreflex off and repeat: without the reflex pressure falls and does not recover (as in orthostatic hypotension).',
      ] } },
    { id: 'bleed', dur: 90, speed: 3, ru: 'Кровопотеря', en: 'Blood loss',
      // объём кровопотери → доля оставшейся преднагрузки (схема)
      levels: [{ pct: 10, preload: 0.9 }, { pct: 20, preload: 0.78 }, { pct: 30, preload: 0.62 }],
      events: { at: 10, until: 40 },
      text: { ru: [
        'С 10-й по 40-ю секунду модели теряется 10, 20 или 30 % объёма крови (время условно сжато). Падает венозный возврат → ударный объём → АД.',
        'Барорефлекс: тахикардия, сужение артериол (рост ОПСС) и вен (мобилизация крови из депо). Пульсовое давление уменьшается, ДАД держится.',
        '10 %: компенсировано полностью, ЧСС чуть выше нормы. 20 %: тахикардия около 100–120 уд/мин, САД ещё почти в норме. 30 %: рефлекс достигает предела — тахикардия более 120 и падение САД (гиповолемический шок).',
        'Без барорефлекса АД падает пропорционально потере крови.',
      ], en: [
        'From 10 to 40 s the model loses 10, 20 or 30% of blood volume (time is compressed). Venous return falls → stroke volume → pressure.',
        'Baroreflex: tachycardia, arteriolar constriction (TPR rises) and venoconstriction (blood mobilised from reservoirs). Pulse pressure narrows, diastolic pressure is maintained.',
        '10%: fully compensated, heart rate slightly raised. 20%: tachycardia about 100–120 bpm, systolic pressure still nearly normal. 30%: the reflex reaches its limit — heart rate over 120 and falling systolic pressure (hypovolaemic shock).',
        'Without the baroreflex pressure falls in proportion to the blood loss.',
      ] } },
    { id: 'exercise', dur: 60, speed: 2, ru: 'Физическая нагрузка (умеренная)', en: 'Exercise (moderate)',
      events: { at: 10, tau: 6, tprLocal: 0.45, central: 0.9, contr: 0.35, preload: 1.12, setpoint: 106 },
      text: { ru: [
        'С 10-й секунды — работа мышц. Метаболиты (CO₂, H⁺, K⁺, аденозин) расширяют артериолы работающих мышц: ОПСС падает примерно вдвое.',
        '«Центральная команда» коры и гипоталамуса и рефлексы от проприо- и хеморецепторов мышц повышают симпатический тонус и снижают вагусный: ЧСС и сократимость растут, мышечный насос усиливает венозный возврат.',
        'Барорефлекс не мешает росту давления: его «рабочая точка» переставляется на более высокий уровень.',
        'Итог: МОК растёт в 2–4 раза, САД повышается (до 160–180 при значительной нагрузке), ДАД почти не меняется или снижается, пульсовое давление увеличивается.',
      ], en: [
        'From 10 s the muscles work. Metabolites (CO₂, H⁺, K⁺, adenosine) dilate arterioles in active muscle: TPR falls about twofold.',
        '"Central command" from the cortex and hypothalamus and reflexes from muscle receptors raise sympathetic and lower vagal tone: heart rate and contractility rise, the muscle pump increases venous return.',
        'The baroreflex does not oppose the pressure rise: its set point is reset upward.',
        'Result: cardiac output rises 2–4-fold, systolic pressure rises (160–180 in heavy work), diastolic changes little or falls, pulse pressure widens.',
      ] } },
    { id: 'aschner', dur: 50, speed: 1.5, ru: 'Проба Ашнера (глазосердечный рефлекс)', en: 'Aschner test (oculocardiac reflex)',
      events: { at: 10, until: 30, vagal: 0.4 },
      text: { ru: [
        'С 10-й по 30-ю секунду — умеренное давление на глазные яблоки (20 с).',
        'Это не барорефлекс: афферентное звено — глазной нерв (ветвь V пары, тройничного нерва), центр — ядра блуждающего нерва в продолговатом мозге, эфферентное — блуждающий нерв (X) к синусному узлу.',
        'Норма: урежение пульса на 4–12 уд/мин. Больше 12 — повышенный тонус вагуса (ваготония); нет урежения или учащение — преобладание симпатического тонуса.',
        'Небольшое падение АД барорефлекс частично компенсирует.',
      ], en: [
        'From 10 to 30 s — gentle pressure on the eyeballs (20 s).',
        'This is not the baroreflex: the afferent limb is the ophthalmic nerve (branch of cranial nerve V, trigeminal), the centre is the vagal nuclei of the medulla, the efferent limb is the vagus nerve (X) to the sinoatrial node.',
        'Normal: the pulse slows by 4–12 bpm. More than 12 — increased vagal tone; no slowing or speeding up — sympathetic predominance.',
        'The small fall in pressure is partly compensated by the baroreflex.',
      ] } },
  ],
  // Звенья рефлекторной дуги (подписи схемы).
  arc: {
    sinus:   { ru: 'Каротидный синус', en: 'Carotid sinus', la: 'sinus caroticus' },
    aorta:   { ru: 'Дуга аорты', en: 'Aortic arch', la: 'arcus aortae' },
    n9:      { ru: 'IX — синусный нерв (Геринга)', en: 'IX — sinus nerve (Hering)', la: 'n. glossopharyngeus' },
    n10a:    { ru: 'X — депрессорный нерв (Циона — Людвига)', en: 'X — depressor nerve (Cyon–Ludwig)', la: 'n. vagus' },
    nts:     { ru: 'Ядро одиночного пути', en: 'Nucleus of the solitary tract', la: 'nucleus tractus solitarii' },
    vmc:     { ru: 'Сосудодвигательный центр (прессорный отдел)', en: 'Vasomotor centre (pressor area)', la: '' },
    vagc:    { ru: 'Ядра блуждающего нерва (кардиоингибиторный центр)', en: 'Vagal nuclei (cardioinhibitory centre)', la: 'nucleus ambiguus' },
    symp:    { ru: 'Симпатические нейроны спинного мозга (Th1–L2)', en: 'Spinal sympathetic neurons (T1–L2)', la: '' },
    n10e:    { ru: 'Блуждающий нерв → синусный узел', en: 'Vagus nerve → sinoatrial node', la: 'n. vagus' },
    heart:   { ru: 'Сердце: ЧСС, сократимость', en: 'Heart: rate, contractility', la: '' },
    vessels: { ru: 'Артериолы и вены: ОПСС, венозный тонус', en: 'Arterioles & veins: TPR, venous tone', la: '' },
    n5:      { ru: 'V — глазной нерв (проба Ашнера)', en: 'V — ophthalmic nerve (Aschner test)', la: 'n. trigeminus' },
  },
  // Отделы сосудистого русла (по Гайтону и русским учебникам; ориентировочно).
  // area — суммарная площадь поперечного сечения, см²; rShare — доля общего падения давления (сопротивления).
  // P — давление в начале отдела, мм рт. ст. при норме; sys/dia — пульсовые колебания.
  bed: [
    { id: 'aorta',  ru: 'Аорта',            en: 'Aorta',           area: 2.5,  rShare: 0.03, sys: 120, dia: 80,
      note: 'Давление 120/80, среднее около 95–100 мм рт. ст. Линейная скорость в среднем около 30 см/с, на пике систолы — до 100 см/с.',
      noteEn: 'Pressure 120/80, mean about 95–100 mmHg. Mean linear velocity about 30 cm/s, up to 100 cm/s at peak systole.' },
    { id: 'art',    ru: 'Мелкие артерии',   en: 'Small arteries',        area: 20,   rShare: 0.12, sys: 118, dia: 78,
      note: 'Артерии мышечного типа. Давление падает немного: сопротивление ещё невелико. Линейная скорость в крупных артериях 20–40 см/с, в мелких меньше.',
      noteEn: 'Muscular arteries. Pressure falls only a little: resistance is still low. Linear velocity is 20–40 cm/s in large arteries, less in small ones.' },
    { id: 'artl',   ru: 'Артериолы',        en: 'Arterioles',      area: 40,   rShare: 0.50, sys: 95, dia: 75,
      note: '«Краны» сосудистой системы: здесь наибольшее сопротивление и наибольшее падение давления (с 85 до 30–35). Пульсовые колебания гасятся. Радиус меняется под действием симпатики и местных факторов: R ∝ 1/r⁴.',
      noteEn: 'The "taps" of the circulation: highest resistance and the biggest pressure drop (85 → 30–35). Pulsations are damped. Radius is set by sympathetic tone and local factors: R ∝ 1/r⁴.' },
    { id: 'cap',    ru: 'Капилляры',        en: 'Capillaries',     area: 2500, rShare: 0.20, sys: 35, dia: 35,
      note: 'Наибольшая суммарная площадь сечения → наименьшая линейная скорость (около 0,3–0,5 мм/с): время для обмена 1–2 с. Давление на артериальном конце около 30–35, на венозном около 15 мм рт. ст.',
      noteEn: 'Largest total cross-section → lowest velocity (about 0.3–0.5 mm/s): 1–2 s for exchange. Pressure about 30–35 at the arterial end, about 15 mmHg at the venous end.' },
    { id: 'venl',   ru: 'Венулы',           en: 'Venules',         area: 250,  rShare: 0.05, sys: 15, dia: 15,
      note: 'Давление 15–10 мм рт. ст.; скорость снова растёт, т. к. суммарное сечение уменьшается.',
      noteEn: 'Pressure 15–10 mmHg; velocity rises again as total cross-section decreases.' },
    { id: 'vein',   ru: 'Вены',             en: 'Veins',           area: 80,   rShare: 0.07, sys: 10, dia: 10,
      note: 'Ёмкостные сосуды: в них около 70 % объёма крови. Давление 10–5 мм рт. ст.',
      noteEn: 'Capacitance vessels holding about 70% of blood volume. Pressure 10–5 mmHg.' },
    { id: 'cava',   ru: 'Полые вены',       en: 'Venae cavae',     area: 8,    rShare: 0.03, sys: 4, dia: 4,
      note: 'Давление около 2–4 мм рт. ст., у правого предсердия около 0 (центральное венозное давление). Скорость около 10–20 см/с (в учебниках обычно 20 см/с).',
      noteEn: 'Pressure about 2–4 mmHg, near 0 at the right atrium (central venous pressure). Velocity about 10–20 cm/s (textbooks usually quote 20 cm/s).' },
  ],
  cvp: 2,           // давление у правого предсердия, мм рт. ст.
};

/* =====================================================================
   3. Нефрон и мочеобразование
   ===================================================================== */
export const NEPH = {
  // Эффективное фильтрационное давление (русские учебники): ЭФД = Pгк − (Pонк + Pкапс) = 70 − (30 + 20) = 20 мм рт. ст.
  // (В зарубежных учебниках обычно 60 − (32 + 18) = 10.)
  pgk0: 70, ponk0: 30, pcap0: 20,
  ranges: { pgk: [30, 100], ponk: [15, 45], pcap: [5, 50] },
  gfr0: 125,        // СКФ, мл/мин (≈ 180 л/сут)
  rpf0: 650,        // эффективный почечный плазмоток, мл/мин (клиренс ПАГ, 600–700)
  ht: 0.45,         // гематокрит для перевода плазмотока в кровоток
  filtScen: [
    { id: 'aff',  pgk: 52, ponk: 30, pcap: 20, ru: 'Сужение приносящей артериолы', en: 'Afferent arteriole constriction',
      note: 'Меньше крови входит в клубочек → Pгк падает → СКФ уменьшается.', noteEn: 'Less blood enters the glomerulus → glomerular pressure falls → GFR decreases.' },
    { id: 'eff',  pgk: 82, ponk: 30, pcap: 20, ru: 'Умеренное сужение выносящей артериолы', en: 'Moderate efferent arteriole constriction',
      note: 'Отток из клубочка затруднён → Pгк растёт → СКФ увеличивается (так действует ангиотензин II).', noteEn: 'Outflow is impeded → glomerular pressure rises → GFR increases (an action of angiotensin II).' },
    { id: 'lowprot', pgk: 70, ponk: 20, pcap: 20, ru: 'Гипопротеинемия (голодание, болезни печени)', en: 'Hypoproteinaemia (starvation, liver disease)',
      note: 'Онкотическое давление плазмы снижено → ЭФД и СКФ растут.', noteEn: 'Plasma oncotic pressure is low → filtration pressure and GFR rise.' },
    { id: 'obstr', pgk: 70, ponk: 30, pcap: 38, ru: 'Препятствие оттоку мочи (камень мочеточника)', en: 'Urinary outflow obstruction (ureteric stone)',
      note: 'Давление в капсуле растёт → ЭФД падает, фильтрация почти прекращается.', noteEn: 'Capsular pressure rises → filtration pressure falls, filtration nearly stops.' },
    { id: 'shock', pgk: 45, ponk: 30, pcap: 20, ru: 'Падение системного АД ниже 70–80 мм рт. ст.', en: 'Systemic MAP below 70–80 mmHg',
      note: 'Ауторегуляция (80–180 мм рт. ст.) больше не удерживает Pгк — фильтрация резко падает, вплоть до анурии при ЭФД ≤ 0.', noteEn: 'Autoregulation (80–180 mmHg) no longer holds glomerular pressure — filtration falls sharply, down to anuria when filtration pressure ≤ 0.' },
  ],
  // Отделы нефрона.
  segs: {
    glom: { ru: 'Почечное тельце (клубочек и капсула Шумлянского — Боумена)', en: 'Renal corpuscle (glomerulus and Bowman capsule)', la: 'corpusculum renale' },
    pct:  { ru: 'Проксимальный извитой каналец', en: 'Proximal convoluted tubule', la: 'tubulus contortus proximalis' },
    dtl:  { ru: 'Нисходящая часть петли Генле', en: 'Descending limb of the loop of Henle', la: 'pars descendens ansae' },
    atl:  { ru: 'Тонкая восходящая часть петли Генле', en: 'Thin ascending limb', la: 'pars ascendens tenuis' },
    tal:  { ru: 'Толстая восходящая часть петли Генле', en: 'Thick ascending limb', la: 'pars ascendens crassa' },
    dct:  { ru: 'Дистальный извитой каналец', en: 'Distal convoluted tubule', la: 'tubulus contortus distalis' },
    cd:   { ru: 'Собирательная трубочка', en: 'Collecting duct', la: 'tubulus colligens' },
  },
  // Осмолярность канальцевой жидкости в точках нефрона, мОсм/л (при нормальном уровне АДГ).
  osmPoints: { bowman: 300, pctEnd: 300, loopTip: 1200, talStart: 400, dctStart: 100 },
  // Вещества: что происходит в каждом отделе. kind: 'r' — реабсорбция, 's' — секреция, 'f' — только фильтрация.
  // pct — доля профильтрованного количества (%), примерно. excr — выделяется с мочой (% от профильтрованного).
  subs: [
    { id: 'na', ru: 'Na⁺', en: 'Na⁺', color: '#FFC24A', excr: '< 1',
      steps: [['pct', 'r', 65], ['tal', 'r', 25], ['dct', 'r', 5], ['cd', 'r', 4]],
      note: 'Профильтровывается около 25 000 ммоль/сут, выводится около 100–250 ммоль/сут (< 1 %). Проксимальный каналец — 2/3 (Na⁺/H⁺-обменник, котранспорт с глюкозой и аминокислотами); толстая восходящая часть — Na⁺-K⁺-2Cl⁻-котранспортёр (мишень фуросемида); дистальный каналец — Na⁺-Cl⁻-котранспортёр (тиазиды); собирательные трубочки — каналы ENaC под контролем альдостерона.',
      noteEn: 'About 25,000 mmol/day is filtered, 100–250 mmol/day is excreted (< 1%). Proximal tubule — 2/3 (Na⁺/H⁺ exchanger, co-transport with glucose and amino acids); thick ascending limb — Na⁺-K⁺-2Cl⁻ co-transporter (furosemide target); distal tubule — Na⁺-Cl⁻ co-transporter (thiazides); collecting duct — ENaC channels controlled by aldosterone.' },
    { id: 'water', ru: 'Вода', en: 'Water', color: '#6FB7FF', excr: '≈ 1',
      steps: [['pct', 'r', 65], ['dtl', 'r', 15], ['cd', 'r', 19]],
      note: 'Фильтруется около 180 л/сут, выводится около 1,5 л/сут. Проксимальный каналец — 2/3 (облигатная реабсорбция, изоосмотично, аквапорины-1). Нисходящая часть петли проницаема для воды, восходящая — нет. Дистальный каналец и собирательные трубочки — факультативная реабсорбция под действием АДГ (аквапорины-2).',
      noteEn: 'About 180 l/day is filtered, about 1.5 l/day excreted. Proximal tubule — 2/3 (obligatory, iso-osmotic, aquaporin-1). The descending limb is permeable to water, the ascending limb is not. Distal tubule and collecting ducts — facultative reabsorption controlled by ADH (aquaporin-2).' },
    { id: 'glu', ru: 'Глюкоза', en: 'Glucose', color: '#4FE08A', excr: '0',
      steps: [['pct', 'r', 100]],
      note: 'Полностью реабсорбируется в проксимальном канальце (SGLT2, SGLT1 — вторично-активный транспорт с Na⁺) при концентрации в плазме ниже почечного порога ≈ 10 ммоль/л. Выше порога переносчики насыщаются — появляется глюкозурия.',
      noteEn: 'Completely reabsorbed in the proximal tubule (SGLT2, SGLT1 — secondary active transport with Na⁺) while plasma glucose is below the renal threshold ≈ 10 mmol/l. Above it carriers saturate — glucosuria appears.' },
    { id: 'aa', ru: 'Аминокислоты', en: 'Amino acids', color: '#C49BFF', excr: '< 1',
      steps: [['pct', 'r', 99]],
      note: 'Почти полностью реабсорбируются в проксимальном канальце (котранспорт с Na⁺). Мелкие белки поглощаются эндоцитозом.',
      noteEn: 'Almost completely reabsorbed in the proximal tubule (Na⁺ co-transport). Small proteins are taken up by endocytosis.' },
    { id: 'urea', ru: 'Мочевина', en: 'Urea', color: '#E8E1C8', excr: '40–60',
      steps: [['pct', 'r', 45], ['dtl', 's', 30], ['cd', 'r', 35]],
      note: 'В проксимальном канальце пассивно реабсорбируется около половины. Во внутреннем мозговом веществе мочевина выходит из собирательных трубочек (АДГ открывает переносчики UT-A) и снова входит в тонкие части петли — рециркуляция мочевины создаёт около половины осмолярности мозгового вещества. Выводится 40–60 % профильтрованной.',
      noteEn: 'About half is passively reabsorbed in the proximal tubule. In the inner medulla urea leaves the collecting ducts (ADH opens UT-A transporters) and re-enters the thin limbs — urea recycling supplies about half of medullary osmolality. 40–60% of the filtered urea is excreted.' },
    { id: 'k', ru: 'K⁺', en: 'K⁺', color: '#FF8A5C', excr: '10–20',
      steps: [['pct', 'r', 65], ['tal', 'r', 25], ['cd', 's', 15]],
      note: 'Проксимальный каналец и петля реабсорбируют около 90 %. Выведение регулируется секрецией K⁺ главными клетками дистального канальца и собирательных трубочек (альдостерон, высокий K⁺ плазмы). При дефиците K⁺ вставочные клетки его реабсорбируют.',
      noteEn: 'Proximal tubule and loop reabsorb about 90%. Excretion is regulated by K⁺ secretion by principal cells of the distal tubule and collecting duct (aldosterone, high plasma K⁺). In K⁺ deficiency intercalated cells reabsorb it.' },
    { id: 'h', ru: 'H⁺', en: 'H⁺', color: '#FF5A6A', excr: '—',
      steps: [['pct', 's', 0], ['cd', 's', 0]],
      note: 'Секретируется в проксимальном канальце (Na⁺/H⁺-обменник; обеспечивает реабсорбцию 80–90 % бикарбоната) и вставочными клетками типа А собирательных трубочек (H⁺-АТФаза). Связывается буферами мочи (фосфаты, аммиак). pH мочи 4,5–8,0, обычно 5,5–6,5.',
      noteEn: 'Secreted in the proximal tubule (Na⁺/H⁺ exchanger; drives reabsorption of 80–90% of bicarbonate) and by type A intercalated cells of the collecting duct (H⁺-ATPase). Bound by urinary buffers (phosphate, ammonia). Urine pH 4.5–8.0, usually 5.5–6.5.' },
    { id: 'pah', ru: 'ПАГ', en: 'PAH', color: '#7FE0E0', excr: '≈ 90 от притока',
      steps: [['pct', 's', 0]],
      note: 'Парааминогиппуровая кислота фильтруется (около 20 %) и активно секретируется в проксимальном канальце (переносчики органических анионов). За один проход почка очищает от ПАГ около 90 % плазмы → клиренс ПАГ ≈ эффективный почечный плазмоток (600–700 мл/мин).',
      noteEn: 'Para-aminohippuric acid is filtered (about 20%) and actively secreted in the proximal tubule (organic anion transporters). One pass clears about 90% of plasma → PAH clearance ≈ effective renal plasma flow (600–700 ml/min).' },
    { id: 'inulin', ru: 'Инулин', en: 'Inulin', color: '#D0D7E2', excr: '100',
      steps: [],
      note: 'Полисахарид: свободно фильтруется, не реабсорбируется, не секретируется и не метаболизируется → его клиренс равен СКФ (около 125 мл/мин). В клинике вместо него используют эндогенный креатинин (проба Реберга).',
      noteEn: 'A polysaccharide: freely filtered, not reabsorbed, not secreted, not metabolised → its clearance equals GFR (about 125 ml/min). In clinics endogenous creatinine is used instead (Rehberg test).' },
  ],
  // Гормоны: где действуют и модель мочи. ПРОВЕРИТЬ: модель ориентировочная.
  hormones: {
    adh: { ru: 'АДГ (вазопрессин)', en: 'ADH (vasopressin)', where: ['dct', 'cd'],
      note: 'Гормон гипоталамуса (супраоптическое и паравентрикулярное ядра), выделяется из задней доли гипофиза при росте осмолярности плазмы и падении объёма крови. Через V2-рецепторы встраивает аквапорины-2 в мембрану главных клеток собирательных трубочек → вода уходит в гиперосмотическое мозговое вещество → мочи мало, она концентрированная. Без АДГ (несахарный диабет) — много разведённой мочи.',
      noteEn: 'Hypothalamic hormone (supraoptic and paraventricular nuclei) released from the posterior pituitary when plasma osmolality rises or blood volume falls. Via V2 receptors it inserts aquaporin-2 into principal cells of the collecting duct → water moves into the hyperosmotic medulla → little, concentrated urine. Without ADH (diabetes insipidus) — large volumes of dilute urine.' },
    aldo: { ru: 'Альдостерон', en: 'Aldosterone', where: ['dct', 'cd'],
      note: 'Минералокортикоид коры надпочечников (клубочковая зона); стимулы — ангиотензин II, высокий K⁺ плазмы. В главных клетках позднего дистального канальца и собирательных трубочек усиливает ENaC и Na⁺/K⁺-АТФазу: реабсорбция Na⁺ ↑ (а за ним и воды), секреция K⁺ и H⁺ ↑.',
      noteEn: 'Mineralocorticoid of the adrenal cortex (zona glomerulosa); stimuli — angiotensin II, high plasma K⁺. In principal cells of the late distal tubule and collecting duct it boosts ENaC and Na⁺/K⁺-ATPase: Na⁺ (and water) reabsorption ↑, K⁺ and H⁺ secretion ↑.' },
    anp: { ru: 'Предсердный натрийуретический пептид', en: 'Atrial natriuretic peptide', where: ['glom', 'cd'],
      note: 'Выделяется кардиомиоцитами предсердий при их растяжении (избыток объёма крови). Расширяет приносящую артериолу и суживает выносящую → СКФ ↑; уменьшает реабсорбцию Na⁺ в собирательных трубочках; тормозит выделение ренина, альдостерона и АДГ → натрийурез и диурез.',
      noteEn: 'Released by atrial myocytes when stretched (excess blood volume). Dilates the afferent and constricts the efferent arteriole → GFR ↑; reduces Na⁺ reabsorption in collecting ducts; inhibits renin, aldosterone and ADH → natriuresis and diuresis.' },
  },
  // Модель мочи: V = осмотическая нагрузка / осмолярность мочи.
  urine: {
    osmLoad: 900,                 // мОсм/сут выводимых осмотически активных веществ
    uosm: { none: 80, norm: 600, max: 1200 },   // осмолярность мочи при уровнях АДГ
    naEx: 150, kEx: 70,           // ммоль/сут при норме
    aldo: { na: 0.4, k: 1.6 },    // множители при повышенном альдостероне
    anp: { na: 2.0, gfr: 1.1, uosm: 0.85, aldoBlock: 0.5 },
    minV: 0.4,                    // л/сут, ниже не бывает в модели (облигатный объём ≈ 0,5 л)
  },
  // Глюкоза: почечный порог и титрационная кривая. Пороги отдельных нефронов распределены от thrMin до thrMax
  // (неоднородность нефронов, «splay»): поэтому Tm = СКФ·(thrMin+thrMax)/2.
  glucose: { norm: [3.3, 5.5], thrMin: 10, thrMax: 20, molarMass: 180 },
  // Задачи на клиренс.
  clearance: {
    tolPct: 4,
    inulin: [100, 140], pah: [560, 700], ht: [0.40, 0.48],
  },
};

/* =====================================================================
   4. Тест по разделу
   ===================================================================== */
export const QUIZ = [
  { q: 'Среднее артериальное давление рассчитывают по формуле:', qEn: 'Mean arterial pressure is calculated as:',
    a: ['ДАД + ПД / 3', '(САД + ДАД) / 2', 'САД − ДАД', 'САД + ПД / 3'], aEn: ['DBP + PP / 3', '(SBP + DBP) / 2', 'SBP − DBP', 'SBP + PP / 3'],
    ok: 0, why: 'Диастола длится дольше систолы, поэтому среднее давление ближе к диастолическому.', whyEn: 'Diastole lasts longer than systole, so the mean is closer to diastolic pressure.' },
  { q: 'Систолическое давление по методу Короткова отмечают в момент:', qEn: 'With the Korotkoff method, systolic pressure is read at:',
    a: ['появления первых тонов', 'резкого приглушения тонов', 'исчезновения тонов', 'исчезновения пульса на лучевой артерии при накачивании'],
    aEn: ['the appearance of the first sounds', 'abrupt muffling of the sounds', 'disappearance of the sounds', 'loss of the radial pulse during inflation'],
    ok: 0, why: 'Первый тон (I фаза) — кровь впервые прорывается под манжетой на пике систолы.', whyEn: 'The first sound (phase I) — blood first breaks through under the cuff at peak systole.' },
  { q: 'Рекомендуемая скорость выпускания воздуха из манжеты:', qEn: 'Recommended cuff deflation rate:',
    a: ['2–3 мм рт. ст./с', '0,5 мм рт. ст./с', '5–10 мм рт. ст./с', '20 мм рт. ст./с'], aEn: ['2–3 mmHg/s', '0.5 mmHg/s', '5–10 mmHg/s', '20 mmHg/s'],
    ok: 0, why: 'При быстром спуске между ударами сердца давление успевает упасть на много — САД занижается, ДАД тоже ошибочно.', whyEn: 'If deflation is fast, pressure falls a lot between beats — systolic is underestimated and diastolic is wrong too.' },
  { q: 'Аускультативный провал — это:', qEn: 'The auscultatory gap is:',
    a: ['временное исчезновение тонов между САД и ДАД', 'отсутствие тонов ниже ДАД', 'пропуск пульса при экстрасистолии', 'шумы во II фазе'],
    aEn: ['a temporary loss of sounds between systolic and diastolic', 'absence of sounds below diastolic', 'a missed beat in extrasystole', 'murmurs in phase II'],
    ok: 0, why: 'Чаще у больных АГ. Защита — накачивать манжету на 20–30 мм рт. ст. выше исчезновения пульса на лучевой артерии.', whyEn: 'Commoner in hypertension. Protection: inflate 20–30 mmHg above loss of the radial pulse.' },
  { q: 'Наибольшее падение давления в сосудистом русле происходит в:', qEn: 'The largest pressure drop in the circulation occurs in:',
    a: ['артериолах', 'аорте', 'капиллярах', 'венах'], aEn: ['arterioles', 'the aorta', 'capillaries', 'veins'],
    ok: 0, why: 'Артериолы — резистивные сосуды, около половины ОПСС.', whyEn: 'Arterioles are resistance vessels, about half of total peripheral resistance.' },
  { q: 'Линейная скорость кровотока наименьшая в капиллярах, потому что:', qEn: 'Linear blood velocity is lowest in capillaries because:',
    a: ['у них наибольшая суммарная площадь сечения', 'у них наибольшее сопротивление', 'у них наименьший диаметр каждого сосуда', 'в них самое низкое давление'],
    aEn: ['their total cross-sectional area is the largest', 'their resistance is the highest', 'each vessel is the narrowest', 'their pressure is the lowest'],
    ok: 0, why: 'Объёмная скорость Q одинакова во всех отделах: v = Q / S.', whyEn: 'Volume flow Q is the same in every segment: v = Q / S.' },
  { q: 'Если радиус сосуда уменьшить в 2 раза, его сопротивление (закон Пуазейля):', qEn: 'If vessel radius halves, its resistance (Poiseuille law):',
    a: ['увеличится в 16 раз', 'увеличится в 2 раза', 'увеличится в 4 раза', 'не изменится'], aEn: ['rises 16-fold', 'doubles', 'rises 4-fold', 'does not change'],
    ok: 0, why: 'R = 8ηl / (πr⁴); 2⁴ = 16.', whyEn: 'R = 8ηl / (πr⁴); 2⁴ = 16.' },
  { q: 'Афферентные волокна от барорецепторов каротидного синуса идут в составе:', qEn: 'Afferents from carotid sinus baroreceptors run in:',
    a: ['языкоглоточного нерва (синусный нерв Геринга)', 'блуждающего нерва', 'подъязычного нерва', 'симпатического ствола'],
    aEn: ['the glossopharyngeal nerve (Hering sinus nerve)', 'the vagus nerve', 'the hypoglossal nerve', 'the sympathetic trunk'],
    ok: 0, why: 'От дуги аорты — в составе блуждающего нерва (депрессорный нерв).', whyEn: 'From the aortic arch they run in the vagus (depressor nerve).' },
  { q: 'Нормальная реакция при активной ортостатической пробе:', qEn: 'Normal response in the active orthostatic test:',
    a: ['ЧСС ↑ на 10–20 уд/мин, САД почти не меняется', 'ЧСС ↓ на 10 уд/мин', 'САД падает на 30 мм рт. ст.', 'ЧСС ↑ на 40 уд/мин'],
    aEn: ['HR ↑ by 10–20 bpm, systolic barely changes', 'HR ↓ by 10 bpm', 'systolic falls by 30 mmHg', 'HR ↑ by 40 bpm'],
    ok: 0, why: 'Барорефлекс компенсирует уменьшение венозного возврата.', whyEn: 'The baroreflex compensates the fall in venous return.' },
  { q: 'Проба Ашнера в норме вызывает:', qEn: 'A normal Aschner test causes:',
    a: ['урежение пульса на 4–12 уд/мин', 'учащение пульса на 10 уд/мин', 'урежение на 30 уд/мин', 'подъём АД'], aEn: ['slowing by 4–12 bpm', 'speeding up by 10 bpm', 'slowing by 30 bpm', 'a rise in pressure'],
    ok: 0, why: 'Глазосердечный рефлекс: V пара → ядра вагуса → X пара.', whyEn: 'Oculocardiac reflex: cranial nerve V → vagal nuclei → nerve X.' },
  { q: 'Pгк = 70, Pонк = 30, Pкапс = 20 мм рт. ст. Эффективное фильтрационное давление:', qEn: 'Glomerular P = 70, oncotic 30, capsular 20 mmHg. Net filtration pressure:',
    a: ['20 мм рт. ст.', '120 мм рт. ст.', '40 мм рт. ст.', '60 мм рт. ст.'], aEn: ['20 mmHg', '120 mmHg', '40 mmHg', '60 mmHg'],
    ok: 0, why: 'ЭФД = Pгк − (Pонк + Pкапс) = 70 − 50 = 20.', whyEn: 'NFP = Pgc − (πp + Pbc) = 70 − 50 = 20.' },
  { q: 'Скорость клубочковой фильтрации у взрослого в норме:', qEn: 'Normal adult glomerular filtration rate:',
    a: ['около 125 мл/мин (180 л/сут)', 'около 1,5 л/сут', 'около 650 мл/мин', 'около 5 л/мин'], aEn: ['about 125 ml/min (180 l/day)', 'about 1.5 l/day', 'about 650 ml/min', 'about 5 l/min'],
    ok: 0, why: '1,5 л/сут — диурез, 650 мл/мин — почечный плазмоток.', whyEn: '1.5 l/day is urine output; 650 ml/min is renal plasma flow.' },
  { q: 'Клиренс какого вещества равен СКФ?', qEn: 'Whose clearance equals GFR?',
    a: ['инулина', 'парааминогиппуровой кислоты', 'глюкозы', 'мочевины'], aEn: ['inulin', 'para-aminohippuric acid', 'glucose', 'urea'],
    ok: 0, why: 'Инулин только фильтруется. Клиренс ПАГ — почечный плазмоток, глюкозы — 0, мочевины — меньше СКФ.', whyEn: 'Inulin is only filtered. PAH clearance = renal plasma flow, glucose = 0, urea < GFR.' },
  { q: 'Почечный порог выведения глюкозы:', qEn: 'Renal threshold for glucose:',
    a: ['около 10 ммоль/л', 'около 5 ммоль/л', 'около 3 ммоль/л', 'около 30 ммоль/л'], aEn: ['about 10 mmol/l', 'about 5 mmol/l', 'about 3 mmol/l', 'about 30 mmol/l'],
    ok: 0, why: 'Выше порога появляется глюкозурия (сахарный диабет).', whyEn: 'Above it glucosuria appears (diabetes mellitus).' },
  { q: 'АДГ повышает проницаемость для воды:', qEn: 'ADH increases water permeability of:',
    a: ['собирательных трубочек', 'проксимального канальца', 'толстой восходящей части петли Генле', 'клубочкового фильтра'],
    aEn: ['collecting ducts', 'the proximal tubule', 'the thick ascending limb', 'the glomerular filter'],
    ok: 0, why: 'Через V2-рецепторы и аквапорины-2 главных клеток.', whyEn: 'Via V2 receptors and aquaporin-2 of principal cells.' },
  { q: 'Альдостерон в собирательных трубочках:', qEn: 'Aldosterone in the collecting duct:',
    a: ['усиливает реабсорбцию Na⁺ и секрецию K⁺', 'усиливает реабсорбцию глюкозы', 'уменьшает реабсорбцию Na⁺', 'усиливает реабсорбцию K⁺'],
    aEn: ['increases Na⁺ reabsorption and K⁺ secretion', 'increases glucose reabsorption', 'reduces Na⁺ reabsorption', 'increases K⁺ reabsorption'],
    ok: 0, why: 'ENaC и Na⁺/K⁺-АТФаза главных клеток.', whyEn: 'ENaC and Na⁺/K⁺-ATPase of principal cells.' },
  { q: 'Больше всего Na⁺ и воды реабсорбируется в:', qEn: 'Most Na⁺ and water is reabsorbed in:',
    a: ['проксимальном канальце', 'петле Генле', 'дистальном канальце', 'собирательных трубочках'], aEn: ['the proximal tubule', 'the loop of Henle', 'the distal tubule', 'the collecting ducts'],
    ok: 0, why: 'Около 2/3 профильтрованного.', whyEn: 'About two thirds of the filtered load.' },
  { q: 'Жидкость в начале дистального канальца по отношению к плазме:', qEn: 'Fluid at the start of the distal tubule, relative to plasma, is:',
    a: ['гипотоническая (около 100 мОсм/л)', 'изотоническая', 'гипертоническая (1200 мОсм/л)', 'такая же, как конечная моча'],
    aEn: ['hypotonic (about 100 mOsm/l)', 'isotonic', 'hypertonic (1200 mOsm/l)', 'the same as final urine'],
    ok: 0, why: 'Толстая восходящая часть выводит NaCl, но непроницаема для воды — «разводящий сегмент».', whyEn: 'The thick ascending limb removes NaCl but is water-impermeable — the "diluting segment".' },
  { q: 'Предсердный натрийуретический пептид:', qEn: 'Atrial natriuretic peptide:',
    a: ['увеличивает выведение Na⁺ и воды', 'усиливает выделение альдостерона', 'уменьшает СКФ', 'усиливает реабсорбцию воды'],
    aEn: ['increases Na⁺ and water excretion', 'stimulates aldosterone', 'reduces GFR', 'increases water reabsorption'],
    ok: 0, why: 'Выделяется при растяжении предсердий; антагонист ренин-ангиотензин-альдостероновой системы.', whyEn: 'Released on atrial stretch; antagonises the renin–angiotensin–aldosterone system.' },
  { q: 'АД 120/80. Пульсовое давление:', qEn: 'BP 120/80. Pulse pressure:',
    a: ['40', '93', '100', '200'], aEn: ['40', '93', '100', '200'],
    ok: 0, why: 'ПД = 120 − 80 = 40; среднее = 80 + 40/3 ≈ 93.', whyEn: 'PP = 120 − 80 = 40; mean = 80 + 40/3 ≈ 93.' },
];
