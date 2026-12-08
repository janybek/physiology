// ПРОВЕРИТЬ ПРЕПОДАВАТЕЛЮ.
// Раздел «Дыхание»: нормы, параметры моделей, тексты, задачи и ответы. Всё составил Claude (ИИ).
// Цифры взяты по памяти из русских учебников нормальной физиологии (Судаков, Агаджанян, Ткаченко, Покровский)
// и классических работ (Severinghaus 1979, West «Физиология дыхания»). Кривые — модели, не записи пациентов.
// Файл чистый (без обращения к странице), его можно проверить в Node: модели внизу файла.

// ---------------------------------------------------------------------------
// 1. НОРМЫ И ПАРАМЕТРЫ (правьте здесь)
// ---------------------------------------------------------------------------
export const NORMS = {
  VT: [300, 800],      // ДО, мл (обычно около 500)
  IRV: [1500, 2500],   // РОвд, мл (у мужчин до 3000)
  ERV: [1000, 1500],   // РОвыд, мл
  RV: [1000, 1500],    // ООЛ, мл
  RR: [12, 18],        // ЧД в покое, в минуту (в части учебников 16–20)
  MV: [6000, 8000],    // МОД, мл/мин
  vcPctMin: 80,        // фактическая ЖЕЛ ≥ 80 % должной — норма (в учебниках встречается и «отклонение не более ±15–20 %»)
  tiffMin: 70,         // индекс Тиффно (ОФВ1 / ЖЕЛ) в норме ≥ 70 % (обычно 70–85 %)
};

// Должная ЖЕЛ — формула Болдуина, Курнана и Ричардса (Baldwin, Cournand, Richards, 1948), рост в см, возраст в годах, результат в мл.
//   мужчины: ДЖЕЛ = (27,63 − 0,112 × возраст) × рост
//   женщины: ДЖЕЛ = (21,78 − 0,101 × возраст) × рост
// (В практикумах встречается и формула Людвига с массой тела — здесь не используется.)
export const DUE_VC = { m: [27.63, 0.112], f: [21.78, 0.101] };
export const dueVC = (sex, age, height) => { const [a, b] = DUE_VC[sex]; return (a - b * age) * height; };

// Должный ООЛ для подсказки (спирографом не измеряется): ECSC 1993, рост в м, результат в л.
//   мужчины: ООЛ = 1,31 × рост + 0,022 × возраст − 1,23; женщины: ООЛ = 1,81 × рост + 0,016 × возраст − 2,00
export const dueRV = (sex, age, height) => (sex === 'm' ? 1.31 * height / 100 + 0.022 * age - 1.23 : 1.81 * height / 100 + 0.016 * age - 2.0);

// Допуски при проверке ответов студента
export const TOL = { vol: 100, vc: 150, rr: 1, mvPct: 8, dvcPct: 2, pct: 3, fev1: 120, tiff: 3, sat: 3, content: 0.4, avd: 0.4 };

// Механика дыхания (однокамерная модель лёгких; в модели Дондерса банка жёсткая, грудной стенки нет)
export const MECH = {
  CL: 0.17,       // растяжимость лёгких, л / см вод. ст. (≈ 0,2 по учебникам)
  R: 2.0,         // сопротивление дыхательных путей, см вод. ст. / (л/с)
  Pel0: 5,        // эластическая тяга лёгких на уровне ФОЕ, см вод. ст. → Pпл в конце выдоха −5 см вод. ст. (≈ −3,7 мм рт. ст.)
  quietA: 3.2,    // «усилие мышц» в конце спокойного вдоха, см вод. ст. → Pпл ≈ −8 см вод. ст. (≈ −6 мм рт. ст.)
  deepA: 10,
  Ti: 1.6, Ttot: 4.0,   // вдох 1,6 с, цикл 4 с (15 в минуту)
  PmusMax: 12, PmusMin: -3.5, // пределы «тяги диафрагмы» в ручном режиме
  FRC: 2.5,       // объём «лёгких» на уровне ФОЕ, л (для рисунка шаров)
  Vcollapse: 0.35, // объём спавшихся лёгких при пневмотораксе, л
  cm2mm: 0.7356,  // 1 см вод. ст. = 0,7356 мм рт. ст.
};

// Кривая диссоциации оксигемоглобина: формула Северингхауса (1979) и его поправки на pH, pCO2, температуру.
export const ODC = {
  P50: 26.8,          // мм рт. ст., HbA при pH 7,40, pCO2 40, 37 °C, 2,3-ДФГ ≈ 5 ммоль/л
  P50fetal: 19.5,     // HbF: P50 ≈ 19–20 мм рт. ст.
  dpgNorm: 5.0,       // 2,3-ДФГ в эритроцитах, ммоль/л (≈ 4,5–5)
  dpgK: 0.0796,       // ln-сдвиг P50 на 1 ммоль/л 2,3-ДФГ (подобрано: без ДФГ P50 ≈ 18, при 7 ммоль/л ≈ 31) — ПРИБЛИЖЕНИЕ
  coK: 0.6,           // сдвиг влево оставшегося Hb при HbCO: P50 × (1 − 0,6 × доля HbCO) — ПРИБЛИЖЕНИЕ
  huefner: 1.34,      // мл O2 на 1 г Hb (число Хюфнера в учебниках; теоретически 1,39)
  sol: 0.003,         // растворённый O2: мл O2 на 100 мл крови на 1 мм рт. ст.
};

// Парциальные давления, мм рт. ст., на уровне моря (воздух сухой; альвеолярный — насыщен водяным паром 47 мм рт. ст.)
export const PP = [
  { id: 'air', o2: 159, co2: 0.2, o2t: '159', co2t: '0,2', ru: 'Атмосферный воздух', en: 'Atmospheric air' },
  { id: 'alv', o2: 100, co2: 40, o2t: '100–105', co2t: '40', ru: 'Альвеолярный воздух', en: 'Alveolar air' },
  { id: 'art', o2: 95, co2: 40, o2t: '95–100', co2t: '40', ru: 'Артериальная кровь', en: 'Arterial blood' },
  { id: 'tis', o2: 30, co2: 55, o2t: '20–40', co2t: '46–60', ru: 'Ткани (межклеточная жидкость)', en: 'Tissues (interstitial fluid)' },
  { id: 'ven', o2: 40, co2: 46, o2t: '40', co2t: '46', ru: 'Венозная кровь', en: 'Venous blood' },
  { id: 'exp', o2: 120, co2: 27, o2t: '≈120', co2t: '≈27–32', ru: 'Выдыхаемый воздух', en: 'Expired air' },
];

// Регуляция дыхания: двухкамерная модель (лёгкие + ткани/кровь) с хеморефлексом.
// VE = W + Sc·max(0, PaCO2 − Tc) + Ap/(PaO2 − Pp0)·(1 + kc·(PaCO2 − 40)) + нейрогенная составляющая при нагрузке.
export const REG = {
  W: 2.0, Sc: 1.6, Tc: 37.9, Ap: 120, Pp0: 25, kc: 0.03, // подобрано: покой VE ≈ 6,5 л/мин при PaCO2 40, PaO2 95
  VD: 0.15,             // анатомическое мёртвое пространство, л
  VO2: 250, VCO2: 200,  // мл/мин в покое
  exVO2: 1500, exVCO2: 1350, // умеренная нагрузка (≈ 100 Вт)
  Q: 5,                 // МОК в покое, л/мин
  AaG: 5,               // альвеолярно-артериальная разница по O2, мм рт. ст.
  Hb: 150,              // г/л
  kCO2: 0.0067,         // наклон кривой CO2 крови, мл CO2 / мл крови / мм рт. ст. (подобрано: Pv − Pa ≈ 6)
  Ct: 48,               // ёмкость тканевого депо CO2, мл / мм рт. ст. (подобрано: при задержке дыхания PaCO2 растёт ≈ 4 мм/мин)
  Vv: 3000,             // объём «венозного» депо O2, мл крови
  FRC: 2.5, VLstange: 5.0, VLgenche: 1.8, // объём газа в лёгких при задержке: обычный, после глубокого вдоха, после выдоха, л
  tauVE: 8, Kff: 22,    // постоянная времени хеморефлекса, с; нейрогенный прирост VE на 1 л/мин CO2 при нагрузке
  U0: 20, Ustretch: 0.06, // «точка срыва» задержки: хемо-драйв ≥ U0·(1 + Ustretch·(VL − 2,5)) л/мин
  hyperVE: 25,          // произвольная гипервентиляция, л/мин
  bagL: 20,             // объём мешка в опыте Холдейна, л
  HCO3: 24,             // ммоль/л, для расчёта pH по Гендерсону — Гассельбаху (без почечной компенсации)
};
export const STANGE = { ru: 'Проба Штанге (задержка после глубокого вдоха): у здоровых нетренированных 40–60 с, у тренированных 60–120 с и более.', en: 'Stange test (breath-hold after a deep inspiration): 40–60 s in healthy untrained people, 60–120 s or more in trained people.' };
export const GENCHE = { ru: 'Проба Генча (задержка после выдоха): 20–40 с, у тренированных 40–60 с.', en: 'Genche test (breath-hold after expiration): 20–40 s, 40–60 s in trained people.' };

// ---------------------------------------------------------------------------
// 2. ТЕКСТЫ ИНТЕРФЕЙСА (RU / EN)
// ---------------------------------------------------------------------------
export const RU = {
  rs_tab_spiro: 'Спирометрия', rs_tab_mech: 'Механика дыхания', rs_tab_gas: 'Газообмен и транспорт', rs_tab_reg: 'Регуляция дыхания',
  rs_model: 'Модель, рассчитанная программой.',
  // --- спирометрия
  rs_subject: 'Испытуемый', rs_newSubj: 'Новый испытуемый', rs_male: 'мужчина', rs_female: 'женщина',
  rs_ageH: 'возраст {a}, рост {h} см',
  rs_mLive: 'Живая лента', rs_mRec: 'Запись для измерения', rs_mForced: 'Форсированный выдох',
  rs_inhale: 'Вдох — держать', rs_inhaleKey: '(или пробел)', rs_maxIn: 'Максимальный вдох', rs_maxOut: 'Максимальный выдох', rs_quiet: 'Спокойное дыхание',
  rs_liveTask: 'Вы — испытуемый у спирографа. <b>Держите</b> кнопку «Вдох» или клавишу <b>пробел</b> — идёт вдох; отпустите — пассивный выдох. Сделайте максимальный вдох, а сразу за ним — максимальный выдох: так измеряют ЖЕЛ.',
  rs_axisV: 'Объём, мл', rs_axisT: 'Время, с', rs_axisVexp: 'Выдохнутый объём, мл',
  rs_inhUp: 'вдох ↑', rs_tape: 'Лента: 25 мм/с (условно)',
  rs_now: 'Объём сейчас', rs_phaseIn: 'вдох', rs_phaseOut: 'выдох', rs_phaseHold: 'пауза',
  rs_volTitle: 'Лёгочные объёмы и ёмкости',
  rs_volHtml: `<table class="rs-tbl">
    <tr><th>Показатель</th><th>Что это</th><th>Норма</th></tr>
    <tr><td><b>ДО</b></td><td>дыхательный объём — вдыхается при спокойном вдохе</td><td class="num">300–800 мл (≈500)</td></tr>
    <tr><td><b>РОвд</b></td><td>резервный объём вдоха — можно дополнительно вдохнуть после спокойного вдоха</td><td class="num">1500–2500 мл</td></tr>
    <tr><td><b>РОвыд</b></td><td>резервный объём выдоха — можно дополнительно выдохнуть после спокойного выдоха</td><td class="num">1000–1500 мл</td></tr>
    <tr><td><b>ООЛ</b></td><td>остаточный объём — остаётся в лёгких после максимального выдоха</td><td class="num">1000–1500 мл</td></tr>
    <tr><td><b>ЖЕЛ</b></td><td>жизненная ёмкость = ДО + РОвд + РОвыд</td><td class="num">М 3500–5000, Ж 3000–4000 мл</td></tr>
    <tr><td><b>ЕВд</b></td><td>ёмкость вдоха = ДО + РОвд</td><td></td></tr>
    <tr><td><b>ФОЕ</b></td><td>функциональная остаточная ёмкость = РОвыд + ООЛ</td><td class="num">≈2500 мл</td></tr>
    <tr><td><b>ОЕЛ</b></td><td>общая ёмкость лёгких = ЖЕЛ + ООЛ</td><td class="num">4500–6000 мл</td></tr>
    <tr><td><b>МОД</b></td><td>минутный объём дыхания = ДО × ЧД</td><td class="num">6–8 л/мин</td></tr></table>`,
  rs_recTask: 'Перед вами спирограмма испытуемого: спокойное дыхание, затем максимальный вдох и максимальный выдох. Измерьте объёмы по сетке (щёлкните по записи, чтобы поставить курсоры), рассчитайте МОД и сравните ЖЕЛ с должной.',
  rs_cursorHelp: 'Щёлкните (коснитесь) записи: курсор A, затем B — программа покажет их уровни и разность. Мелкая клетка — 100 мл и 1 с.',
  rs_curA: 'A', rs_curB: 'B', rs_delta: 'B − A', rs_clearCur: 'Убрать курсоры',
  rs_fVT: 'ДО, мл', rs_fIRV: 'РОвд, мл', rs_fERV: 'РОвыд, мл', rs_fVC: 'ЖЕЛ, мл', rs_fRR: 'ЧД, в минуту', rs_fMV: 'МОД, мл/мин',
  rs_fDVC: 'Должная ЖЕЛ, мл', rs_fPct: 'ЖЕЛ, % от должной',
  rs_measure: '1. Измерьте по спирограмме', rs_calc: '2. Рассчитайте', rs_conclude: '3. Заключение',
  rs_dvcFormula: 'Должная ЖЕЛ (формула Болдуина, Курнана и Ричардса), рост в см:<br>мужчины: (27,63 − 0,112 × возраст) × рост;<br>женщины: (21,78 − 0,101 × возраст) × рост.',
  rs_rrHint: 'ЧД: измерьте длительность одного или нескольких циклов спокойного дыхания и пересчитайте на минуту.',
  rs_concNorm: 'ЖЕЛ в пределах нормы (≥ 80 % должной)', rs_concLow: 'ЖЕЛ снижена (< 80 % должной)',
  rs_resOk: 'Всё верно', rs_resBad: 'Есть ошибки',
  rs_line: '{n}: ваш ответ <span class="num">{u}</span>, по модели <span class="num">{v}</span> (допуск ±{tol})',
  rs_empty: '—', rs_fillAll: 'Заполните поля (можно не все — проверятся заполненные).',
  rs_hintVT: 'ДО — размах одного спокойного вдоха: от уровня спокойного выдоха до вершины.',
  rs_hintIRV: 'РОвд отсчитывают от вершины спокойного вдоха до вершины максимального вдоха.',
  rs_hintERV: 'РОвыд отсчитывают от уровня спокойного выдоха вниз до дна максимального выдоха.',
  rs_hintVC: 'ЖЕЛ — от вершины максимального вдоха до дна максимального выдоха (= ДО + РОвд + РОвыд).',
  rs_hintMV: 'МОД = ДО × ЧД.',
  rs_hintPct: 'Процент = фактическая ЖЕЛ / должная ЖЕЛ × 100.',
  rs_rvQ: 'Можно ли по этой спирограмме определить ООЛ, ФОЕ и ОЕЛ?',
  rs_rvA1: 'Да: ООЛ — это нижняя граница записи', rs_rvA2: 'Нет: ООЛ не выдыхается, спирограф его не видит; ФОЕ и ОЕЛ включают ООЛ',
  rs_rvA3: 'Да: ОЕЛ равна ЖЕЛ',
  rs_rvExpl: 'ООЛ остаётся в лёгких даже после максимального выдоха, поэтому спирограф (который измеряет только вдыхаемый и выдыхаемый воздух) его не регистрирует. ООЛ, а значит ФОЕ = РОвыд + ООЛ и ОЕЛ = ЖЕЛ + ООЛ, определяют методом разведения гелия, вымывания азота или бодиплетизмографией. Для этого испытуемого должный ООЛ ≈ {rv} мл (формула ECSC), тогда ФОЕ ≈ {frc} мл, ОЕЛ ≈ {tlc} мл.',
  rs_barTitle: 'Объёмы этого испытуемого (ООЛ — расчётный, штриховка)',
  // форсированный выдох
  rs_fcTask: 'Форсированный выдох: после максимального вдоха испытуемый выдыхает как можно быстрее и полнее. ОФВ₁ — объём, выдохнутый за первую секунду. <b>Индекс Тиффно</b> = ОФВ₁ / ЖЕЛ × 100 % (норма ≥ 70 %).',
  rs_fcNorm: 'Пример 1', rs_fcObs: 'Пример 2', rs_fcNew: 'Другие примеры',
  rs_fcVC: 'ЖЕЛ этого испытуемого (по спокойной спирограмме): <b class="num">{vc}</b> мл',
  rs_fFEV1: 'ОФВ₁, мл', rs_fTiff: 'Индекс Тиффно, %',
  rs_fcC1: 'Норма', rs_fcC2: 'Обструктивный тип (нарушена проходимость бронхов)', rs_fcC3: 'Рестриктивный тип (уменьшена ЖЕЛ)',
  rs_fcExplObs: 'Учебная модель обструкции: бронхи сужены, сопротивление выдоху велико, поэтому за 1 с выдыхается мало воздуха — индекс Тиффно < 70 %. ЖЕЛ может быть близка к норме.',
  rs_fcExplNorm: 'Здоровые лёгкие: за первую секунду выдыхается большая часть ЖЕЛ, индекс Тиффно ≥ 70 %.',
  rs_oneSec: '1 с',
  // --- механика
  rs_mechTask: 'Модель Дондерса: банка — грудная клетка, шары — лёгкие, резиновая плёнка — диафрагма. Тяните плёнку вниз (мышью, пальцем или ползунком) — давление в банке («плевральной полости») падает, шары раздуваются.',
  rs_diaphr: 'Диафрагма (плёнка): вниз — вдох', rs_auto: 'Спокойное дыхание', rs_deep: 'Глубокое дыхание', rs_manual: 'Вручную',
  rs_ptx: 'Пневмоторакс: проколоть банку', rs_ptxFix: 'Отсосать воздух и заклеить', rs_ptxOn: 'Пневмоторакс! В «плевральную полость» вошёл воздух, давление в ней стало атмосферным, эластическая тяга спадает лёгкие — тяга диафрагмы их больше не расправляет.',
  rs_Ppl: 'Плевральное давление', rs_Palv: 'Альвеолярное давление', rs_flow: 'Поток (вдох +)', rs_vol: 'Объём лёгких (от ФОЕ)',
  rs_cm: 'см вод. ст.', rs_mm: 'мм рт. ст.', rs_Ls: 'л/с', rs_L: 'л',
  rs_unitNote: 'Давления — относительно атмосферного. 1 см вод. ст. = 0,74 мм рт. ст. В учебниках: в конце спокойного выдоха ≈ −3…−4 мм рт. ст. (−5 см вод. ст.), в конце спокойного вдоха ≈ −6…−8 мм рт. ст.',
  rs_jJar: 'банка — грудная клетка', rs_jLung: 'шары — лёгкие', rs_jDia: 'плёнка — диафрагма', rs_jTr: 'трахея', rs_jMan: 'манометр', rs_jHole: 'отверстие',
  rs_mechWhy: `<p><b>Почему давление в плевральной щели отрицательное?</b> Лёгкие растянуты и стремятся спадаться (эластическая тяга: эластические волокна + поверхностное натяжение альвеол). Грудная клетка тянет их наружу, плевральная щель герметична — поэтому давление в ней ниже атмосферного.</p>
    <p><b>Вдох.</b> Диафрагма и наружные межрёберные мышцы увеличивают объём грудной полости → плевральное давление падает → лёгкие расширяются → альвеолярное давление становится ниже атмосферного (≈ −1 см вод. ст.) → воздух входит. В конце вдоха поток = 0, альвеолярное давление = атмосферному.</p>
    <p><b>Спокойный выдох пассивный:</b> мышцы расслабляются, эластическая тяга сжимает лёгкие, альвеолярное давление выше атмосферного (≈ +1 см вод. ст.). Плевральное давление при спокойном выдохе остаётся отрицательным.</p>`,
  rs_quiz: 'Вопросы', rs_quizNext: 'Следующий вопрос', rs_quizDone: 'Все вопросы пройдены — можно начать заново.',
  // --- газообмен
  rs_gvCurve: 'Кривая диссоциации', rs_gvPath: 'Путь O₂ и CO₂',
  rs_axisPO2: 'pO₂, мм рт. ст.', rs_axisSat: 'HbO₂, % от всего Hb',
  rs_pH: 'pH', rs_pCO2: 'pCO₂, мм рт. ст.', rs_temp: 'Температура, °C', rs_dpg: '2,3-ДФГ, ммоль/л эритроцитов', rs_coHb: 'HbCO, % (отравление CO)', rs_hb: 'Hb, г/л',
  rs_hbA: 'HbA (взрослый)', rs_hbF: 'HbF (плод)',
  rs_pNorm: 'Норма', rs_pTissue: 'Работающая мышца', rs_pLungs: 'Лёгкие ↔ ткани (Бор)',
  rs_P50: 'P₅₀', rs_P50n: 'норма 26–27',
  rs_ref: 'норма (штрих)', rs_ptA: 'артерия', rs_ptV: 'вена',
  rs_rdA: 'SaO₂ при pO₂ 100', rs_rdV: 'SvO₂ при pO₂ 40', rs_rdCa: 'CaO₂', rs_rdCv: 'CvO₂', rs_rdAV: 'А-В разница', rs_ml100: 'мл/100 мл', rs_rdKEK: 'Кислородная ёмкость',
  rs_gasExpl: `<p><b>Сдвиг вправо</b> (P₅₀ ↑, Hb легче отдаёт O₂): ↓pH, ↑pCO₂ (эффект Бора), ↑температуры, ↑2,3-ДФГ. Так в работающих тканях.</p>
    <p><b>Сдвиг влево</b> (P₅₀ ↓, Hb прочнее держит O₂): ↑pH, ↓pCO₂, ↓температуры, ↓2,3-ДФГ, фетальный Hb, HbCO.</p>
    <p><b>CO</b> не только занимает гем (сродство Hb к CO примерно в 200–250 раз выше, чем к O₂), но и сдвигает кривую оставшегося Hb влево — O₂ хуже отдаётся тканям.</p>`,
  rs_formulaGas: 'Содержание O₂ (мл/100 мл) = 1,34 × Hb (г/100 мл) × SO₂ + 0,003 × pO₂. Hb в г/100 мл = Hb в г/л ÷ 10. Кислородная ёмкость крови = 1,34 × Hb (при 100 % насыщении).',
  rs_tasks: 'Задачи', rs_newTask: 'Новая задача',
  rs_tRead: 'Кривая настроена на условия: <b>{cond}</b>. По графику определите насыщение Hb при pO₂ = <b class="num">{p}</b> мм рт. ст.',
  rs_tReadF: 'Насыщение, %',
  rs_tCont: 'Hb = <b class="num">{hb}</b> г/л. Артериальная кровь: pO₂ = <b class="num">{pa}</b>, SaO₂ = <b class="num">{sa}</b> %. Смешанная венозная кровь: pO₂ = <b class="num">{pv}</b>, SvO₂ = <b class="num">{sv}</b> %. Рассчитайте содержание O₂ (мл/100 мл) и артериовенозную разницу.',
  rs_tKEK: 'Кислородная ёмкость, мл/100 мл', rs_tCa: 'CaO₂, мл/100 мл', rs_tCv: 'CvO₂, мл/100 мл', rs_tAV: 'А-В разница, мл/100 мл',
  rs_tShift: 'Куда сдвинется кривая диссоциации и как изменится P₅₀: <b>{cond}</b>?',
  rs_sR: 'Вправо, P₅₀ увеличится', rs_sL: 'Влево, P₅₀ уменьшится', rs_s0: 'Не сдвинется',
  rs_tryIt: 'Проверьте на модели ползунками.',
  rs_pathTitle: 'Парциальные давления O₂ и CO₂ (мм рт. ст., уровень моря)',
  rs_pathO2: 'pO₂', rs_pathCO2: 'pCO₂',
  rs_pathExpl: 'Газы диффундируют по градиенту парциального давления. В лёгких: O₂ 100 → 40 (градиент ≈ 60), CO₂ 46 → 40 (градиент ≈ 6); CO₂ растворяется в мембране примерно в 20 раз лучше, поэтому малого градиента хватает. В тканях — наоборот.',
  rs_pathAlvCap: 'альвеола ↔ капилляр', rs_pathTisCap: 'капилляр ↔ ткань',
  // --- регуляция
  rs_regTask: 'Выберите вдыхаемую смесь или действие — смотрите, как меняются газы артериальной крови и вентиляция. Время модели можно ускорить.',
  rs_mix: 'Вдыхаемая смесь', rs_mxAir: 'Воздух (21 % O₂)', rs_mx14: '14 % O₂ (≈3000 м)', rs_mx10: '10 % O₂ (≈5500 м)', rs_mxCO2: '5 % CO₂', rs_mxBag: 'Мешок 20 л, без поглотителя CO₂', rs_mxBagAbs: 'Мешок 20 л, с поглотителем CO₂',
  rs_act: 'Действия', rs_hyper: 'Произвольная гипервентиляция', rs_hyperStop: 'Прекратить гипервентиляцию',
  rs_stange: 'Задержка после вдоха (Штанге)', rs_genche: 'Задержка после выдоха (Генча)', rs_holdStop: 'Вдохнуть (прекратить задержку)',
  rs_ex: 'Физическая нагрузка', rs_exStop: 'Прекратить нагрузку', rs_reset: 'Сброс (покой, воздух)',
  rs_speed: 'Скорость', rs_pause: 'Пауза', rs_play: 'Пуск',
  rs_PaO2: 'PaO₂', rs_PaCO2: 'PaCO₂', rs_VE: 'МОД (VE)', rs_RR: 'ЧД', rs_VT: 'ДО', rs_pHa: 'pH', rs_lmin: 'л/мин', rs_permin: '/мин', rs_mlU: 'мл',
  rs_simT: 'время модели', rs_holdT: 'задержка: {s} с',
  rs_break: 'Точка срыва: задержка {s} с ({test}). PaCO₂ {c}, PaO₂ {o} мм рт. ст. Норма: {norm}',
  rs_bagT: 'в мешке: O₂ {o} %, CO₂ {c} %',
  rs_ev_air: 'Покой, воздух: PaO₂ ≈ 95, PaCO₂ ≈ 40 мм рт. ст., МОД ≈ 6–7 л/мин.',
  rs_ev_hypox: 'Гипоксическая смесь: падает PaO₂ → возбуждаются периферические (каротидные и аортальные) хеморецепторы → вентиляция растёт. Но при этом вымывается CO₂ (гипокапния), центральные хеморецепторы тормозят дыхание — поэтому прирост МОД умеренный.',
  rs_ev_co2: 'Гиперкапническая смесь: растёт PaCO₂ и [H⁺] в ликворе → центральные хеморецепторы продолговатого мозга (главный стимул) + периферические → МОД растёт в разы, сначала за счёт ДО, потом и ЧД.',
  rs_ev_bag: 'Опыт Холдейна (дыхание в замкнутый мешок): без поглотителя в мешке накапливается CO₂ — одышка развивается быстро. С поглотителем CO₂ падает только O₂ — вентиляция почти не меняется, пока PaO₂ не станет низким. Вывод: главный стимул дыхания — CO₂.',
  rs_ev_hyper: 'Произвольная гипервентиляция (команда коры): CO₂ «вымывается», PaCO₂ падает (гипокапния, дыхательный алкалоз), PaO₂ растёт мало — кровь и так насыщена O₂ почти на 100 %.',
  rs_ev_post: 'После гипервентиляции стимула (CO₂) не хватает: дыхание урежается и становится поверхностным, PaO₂ снижается. Задержка дыхания после гипервентиляции опасна: PaO₂ может упасть до потери сознания раньше, чем CO₂ вызовет позыв вдохнуть (опасно для ныряльщиков).',
  rs_ev_hold: 'Задержка дыхания: PaCO₂ растёт, PaO₂ падает; когда хеморецепторный стимул становится сильнее произвольного торможения — «точка срыва», вдох.',
  rs_ev_ex: 'Нагрузка: МОД растёт сразу (условно-рефлекторно и от проприорецепторов работающих мышц — нейрогенный компонент), затем медленнее (гуморальный компонент). PaCO₂ и PaO₂ при умеренной нагрузке почти не меняются.',
  rs_ev_exStop: 'Нагрузка прекращена: МОД сразу падает (снимается нейрогенный стимул), затем медленно возвращается к норме — «кислородный долг».',
  rs_schemeTitle: 'Дыхательный центр и рецепторы', rs_schemeHelp: 'Нажмите на элемент схемы, чтобы прочитать о нём. Подсвечиваются звенья, которые сейчас возбуждены.',
  rs_legendNote: 'Подсветка: возбуждены сейчас.',
};

export const EN = {
  rs_tab_spiro: 'Spirometry', rs_tab_mech: 'Mechanics of breathing', rs_tab_gas: 'Gas exchange & transport', rs_tab_reg: 'Control of breathing',
  rs_model: 'Model computed by the program.',
  rs_subject: 'Subject', rs_newSubj: 'New subject', rs_male: 'male', rs_female: 'female',
  rs_ageH: 'age {a}, height {h} cm',
  rs_mLive: 'Live tape', rs_mRec: 'Recording to measure', rs_mForced: 'Forced expiration',
  rs_inhale: 'Inhale — hold', rs_inhaleKey: '(or Space)', rs_maxIn: 'Maximal inspiration', rs_maxOut: 'Maximal expiration', rs_quiet: 'Quiet breathing',
  rs_liveTask: 'You are the subject at the spirograph. <b>Hold</b> the “Inhale” button or the <b>Space</b> key to breathe in; release it for passive expiration. Take a maximal inspiration followed immediately by a maximal expiration — this is how vital capacity is measured.',
  rs_axisV: 'Volume, ml', rs_axisT: 'Time, s', rs_axisVexp: 'Expired volume, ml',
  rs_inhUp: 'inspiration ↑', rs_tape: 'Tape: 25 mm/s (nominal)',
  rs_now: 'Volume now', rs_phaseIn: 'inspiration', rs_phaseOut: 'expiration', rs_phaseHold: 'pause',
  rs_volTitle: 'Lung volumes and capacities',
  rs_volHtml: `<table class="rs-tbl">
    <tr><th>Index</th><th>Meaning</th><th>Normal</th></tr>
    <tr><td><b>TV</b></td><td>tidal volume — inspired in a quiet breath</td><td class="num">300–800 ml (≈500)</td></tr>
    <tr><td><b>IRV</b></td><td>inspiratory reserve volume — can be inspired further after a quiet inspiration</td><td class="num">1500–2500 ml</td></tr>
    <tr><td><b>ERV</b></td><td>expiratory reserve volume — can be expired further after a quiet expiration</td><td class="num">1000–1500 ml</td></tr>
    <tr><td><b>RV</b></td><td>residual volume — remains after a maximal expiration</td><td class="num">1000–1500 ml</td></tr>
    <tr><td><b>VC</b></td><td>vital capacity = TV + IRV + ERV</td><td class="num">M 3500–5000, F 3000–4000 ml</td></tr>
    <tr><td><b>IC</b></td><td>inspiratory capacity = TV + IRV</td><td></td></tr>
    <tr><td><b>FRC</b></td><td>functional residual capacity = ERV + RV</td><td class="num">≈2500 ml</td></tr>
    <tr><td><b>TLC</b></td><td>total lung capacity = VC + RV</td><td class="num">4500–6000 ml</td></tr>
    <tr><td><b>MV</b></td><td>minute ventilation = TV × RR</td><td class="num">6–8 l/min</td></tr></table>`,
  rs_recTask: 'This is the subject’s spirogram: quiet breathing, then a maximal inspiration and a maximal expiration. Measure the volumes on the grid (click the trace to place cursors), calculate minute ventilation and compare VC with the predicted value.',
  rs_cursorHelp: 'Click (tap) the trace: cursor A, then B — the program shows their levels and the difference. Small square — 100 ml and 1 s.',
  rs_curA: 'A', rs_curB: 'B', rs_delta: 'B − A', rs_clearCur: 'Clear cursors',
  rs_fVT: 'TV, ml', rs_fIRV: 'IRV, ml', rs_fERV: 'ERV, ml', rs_fVC: 'VC, ml', rs_fRR: 'RR, per minute', rs_fMV: 'MV, ml/min',
  rs_fDVC: 'Predicted VC, ml', rs_fPct: 'VC, % of predicted',
  rs_measure: '1. Measure on the spirogram', rs_calc: '2. Calculate', rs_conclude: '3. Conclusion',
  rs_dvcFormula: 'Predicted VC (Baldwin, Cournand and Richards formula), height in cm:<br>men: (27.63 − 0.112 × age) × height;<br>women: (21.78 − 0.101 × age) × height.',
  rs_rrHint: 'RR: measure the duration of one or several quiet breaths and convert to a minute.',
  rs_concNorm: 'VC within normal limits (≥ 80 % of predicted)', rs_concLow: 'VC reduced (< 80 % of predicted)',
  rs_resOk: 'All correct', rs_resBad: 'There are mistakes',
  rs_line: '{n}: your answer <span class="num">{u}</span>, model <span class="num">{v}</span> (tolerance ±{tol})',
  rs_empty: '—', rs_fillAll: 'Fill in the fields (not all are required — only filled ones are checked).',
  rs_hintVT: 'TV is the height of one quiet breath: from the end-expiratory level to the peak.',
  rs_hintIRV: 'IRV is measured from the peak of a quiet inspiration to the peak of the maximal inspiration.',
  rs_hintERV: 'ERV is measured from the quiet end-expiratory level down to the bottom of the maximal expiration.',
  rs_hintVC: 'VC: from the peak of the maximal inspiration to the bottom of the maximal expiration (= TV + IRV + ERV).',
  rs_hintMV: 'MV = TV × RR.',
  rs_hintPct: 'Percentage = measured VC / predicted VC × 100.',
  rs_rvQ: 'Can RV, FRC and TLC be determined from this spirogram?',
  rs_rvA1: 'Yes: RV is the lower border of the trace', rs_rvA2: 'No: RV is never expired, the spirograph cannot see it; FRC and TLC include RV',
  rs_rvA3: 'Yes: TLC equals VC',
  rs_rvExpl: 'RV remains in the lungs even after a maximal expiration, so a spirograph (which measures only inspired and expired air) cannot record it. RV, and therefore FRC = ERV + RV and TLC = VC + RV, are measured by helium dilution, nitrogen washout or body plethysmography. For this subject the predicted RV ≈ {rv} ml (ECSC formula), so FRC ≈ {frc} ml, TLC ≈ {tlc} ml.',
  rs_barTitle: 'Volumes of this subject (RV is predicted, hatched)',
  rs_fcTask: 'Forced expiration: after a maximal inspiration the subject breathes out as fast and as fully as possible. FEV₁ is the volume expired in the first second. <b>Tiffeneau index</b> = FEV₁ / VC × 100 % (normal ≥ 70 %).',
  rs_fcNorm: 'Example 1', rs_fcObs: 'Example 2', rs_fcNew: 'Other examples',
  rs_fcVC: 'VC of this subject (from the slow spirogram): <b class="num">{vc}</b> ml',
  rs_fFEV1: 'FEV₁, ml', rs_fTiff: 'Tiffeneau index, %',
  rs_fcC1: 'Normal', rs_fcC2: 'Obstructive pattern (airway narrowing)', rs_fcC3: 'Restrictive pattern (reduced VC)',
  rs_fcExplObs: 'Teaching model of obstruction: airways are narrowed and expiratory resistance is high, so little air leaves in 1 s — Tiffeneau index < 70 %. VC may be close to normal.',
  rs_fcExplNorm: 'Healthy lungs: most of the VC is expired in the first second, Tiffeneau index ≥ 70 %.',
  rs_oneSec: '1 s',
  rs_mechTask: 'Donders’ model: the jar is the chest, the balloons are the lungs, the rubber sheet is the diaphragm. Pull the sheet down (mouse, finger or slider) — pressure in the jar (“pleural space”) falls and the balloons inflate.',
  rs_diaphr: 'Diaphragm (sheet): down — inspiration', rs_auto: 'Quiet breathing', rs_deep: 'Deep breathing', rs_manual: 'Manual',
  rs_ptx: 'Pneumothorax: pierce the jar', rs_ptxFix: 'Aspirate air and seal', rs_ptxOn: 'Pneumothorax! Air has entered the “pleural space”, its pressure became atmospheric, elastic recoil collapses the lungs — the diaphragm can no longer expand them.',
  rs_Ppl: 'Pleural pressure', rs_Palv: 'Alveolar pressure', rs_flow: 'Airflow (inspiration +)', rs_vol: 'Lung volume (above FRC)',
  rs_cm: 'cm H₂O', rs_mm: 'mm Hg', rs_Ls: 'l/s', rs_L: 'l',
  rs_unitNote: 'Pressures are relative to atmospheric. 1 cm H₂O = 0.74 mm Hg. Textbook values: end of quiet expiration ≈ −3…−4 mm Hg (−5 cm H₂O), end of quiet inspiration ≈ −6…−8 mm Hg.',
  rs_jJar: 'jar — chest', rs_jLung: 'balloons — lungs', rs_jDia: 'sheet — diaphragm', rs_jTr: 'trachea', rs_jMan: 'manometer', rs_jHole: 'hole',
  rs_mechWhy: `<p><b>Why is intrapleural pressure negative?</b> The lungs are stretched and tend to collapse (elastic recoil: elastic fibres + alveolar surface tension). The chest wall pulls them outward and the pleural space is sealed, so its pressure is below atmospheric.</p>
    <p><b>Inspiration.</b> The diaphragm and external intercostal muscles enlarge the thoracic cavity → pleural pressure falls → the lungs expand → alveolar pressure becomes subatmospheric (≈ −1 cm H₂O) → air flows in. At the end of inspiration flow = 0 and alveolar pressure = atmospheric.</p>
    <p><b>Quiet expiration is passive:</b> the muscles relax, elastic recoil compresses the lungs, alveolar pressure is above atmospheric (≈ +1 cm H₂O). Pleural pressure stays negative during quiet expiration.</p>`,
  rs_quiz: 'Questions', rs_quizNext: 'Next question', rs_quizDone: 'All questions done — you can start again.',
  rs_gvCurve: 'Dissociation curve', rs_gvPath: 'Path of O₂ and CO₂',
  rs_axisPO2: 'pO₂, mm Hg', rs_axisSat: 'HbO₂, % of total Hb',
  rs_pH: 'pH', rs_pCO2: 'pCO₂, mm Hg', rs_temp: 'Temperature, °C', rs_dpg: '2,3-DPG, mmol/l RBC', rs_coHb: 'HbCO, % (CO poisoning)', rs_hb: 'Hb, g/l',
  rs_hbA: 'HbA (adult)', rs_hbF: 'HbF (fetal)',
  rs_pNorm: 'Normal', rs_pTissue: 'Working muscle', rs_pLungs: 'Lungs ↔ tissues (Bohr)',
  rs_P50: 'P₅₀', rs_P50n: 'normal 26–27',
  rs_ref: 'normal (dashed)', rs_ptA: 'artery', rs_ptV: 'vein',
  rs_rdA: 'SaO₂ at pO₂ 100', rs_rdV: 'SvO₂ at pO₂ 40', rs_rdCa: 'CaO₂', rs_rdCv: 'CvO₂', rs_rdAV: 'A-V difference', rs_ml100: 'ml/100 ml', rs_rdKEK: 'Oxygen capacity',
  rs_gasExpl: `<p><b>Right shift</b> (P₅₀ ↑, Hb releases O₂ more easily): ↓pH, ↑pCO₂ (Bohr effect), ↑temperature, ↑2,3-DPG. This happens in working tissues.</p>
    <p><b>Left shift</b> (P₅₀ ↓, Hb holds O₂ more tightly): ↑pH, ↓pCO₂, ↓temperature, ↓2,3-DPG, fetal Hb, HbCO.</p>
    <p><b>CO</b> not only occupies haem (Hb affinity for CO is about 200–250 times higher than for O₂) but also shifts the curve of the remaining Hb to the left — O₂ is released to tissues less easily.</p>`,
  rs_formulaGas: 'O₂ content (ml/100 ml) = 1.34 × Hb (g/100 ml) × SO₂ + 0.003 × pO₂. Hb in g/100 ml = Hb in g/l ÷ 10. Oxygen capacity of blood = 1.34 × Hb (at 100 % saturation).',
  rs_tasks: 'Problems', rs_newTask: 'New problem',
  rs_tRead: 'The curve is set for: <b>{cond}</b>. Read Hb saturation from the graph at pO₂ = <b class="num">{p}</b> mm Hg.',
  rs_tReadF: 'Saturation, %',
  rs_tCont: 'Hb = <b class="num">{hb}</b> g/l. Arterial blood: pO₂ = <b class="num">{pa}</b>, SaO₂ = <b class="num">{sa}</b> %. Mixed venous blood: pO₂ = <b class="num">{pv}</b>, SvO₂ = <b class="num">{sv}</b> %. Calculate O₂ content (ml/100 ml) and the arteriovenous difference.',
  rs_tKEK: 'Oxygen capacity, ml/100 ml', rs_tCa: 'CaO₂, ml/100 ml', rs_tCv: 'CvO₂, ml/100 ml', rs_tAV: 'A-V difference, ml/100 ml',
  rs_tShift: 'Where will the dissociation curve shift and how will P₅₀ change: <b>{cond}</b>?',
  rs_sR: 'To the right, P₅₀ increases', rs_sL: 'To the left, P₅₀ decreases', rs_s0: 'No shift',
  rs_tryIt: 'Check it on the model with the sliders.',
  rs_pathTitle: 'Partial pressures of O₂ and CO₂ (mm Hg, sea level)',
  rs_pathO2: 'pO₂', rs_pathCO2: 'pCO₂',
  rs_pathExpl: 'Gases diffuse down their partial-pressure gradient. In the lungs: O₂ 100 → 40 (gradient ≈ 60), CO₂ 46 → 40 (gradient ≈ 6); CO₂ is about 20 times more soluble in the membrane, so a small gradient is enough. In the tissues the gradients are reversed.',
  rs_pathAlvCap: 'alveolus ↔ capillary', rs_pathTisCap: 'capillary ↔ tissue',
  rs_regTask: 'Choose an inspired gas mixture or an action and watch arterial blood gases and ventilation change. Model time can be sped up.',
  rs_mix: 'Inspired gas', rs_mxAir: 'Air (21 % O₂)', rs_mx14: '14 % O₂ (≈3000 m)', rs_mx10: '10 % O₂ (≈5500 m)', rs_mxCO2: '5 % CO₂', rs_mxBag: '20 l bag, no CO₂ absorber', rs_mxBagAbs: '20 l bag, with CO₂ absorber',
  rs_act: 'Actions', rs_hyper: 'Voluntary hyperventilation', rs_hyperStop: 'Stop hyperventilation',
  rs_stange: 'Breath-hold after inspiration (Stange)', rs_genche: 'Breath-hold after expiration (Genche)', rs_holdStop: 'Breathe in (end breath-hold)',
  rs_ex: 'Physical exercise', rs_exStop: 'Stop exercise', rs_reset: 'Reset (rest, air)',
  rs_speed: 'Speed', rs_pause: 'Pause', rs_play: 'Run',
  rs_PaO2: 'PaO₂', rs_PaCO2: 'PaCO₂', rs_VE: 'MV (VE)', rs_RR: 'RR', rs_VT: 'TV', rs_pHa: 'pH', rs_lmin: 'l/min', rs_permin: '/min', rs_mlU: 'ml',
  rs_simT: 'model time', rs_holdT: 'breath-hold: {s} s',
  rs_break: 'Breaking point: breath-hold {s} s ({test}). PaCO₂ {c}, PaO₂ {o} mm Hg. Normal: {norm}',
  rs_bagT: 'in the bag: O₂ {o} %, CO₂ {c} %',
  rs_ev_air: 'Rest, air: PaO₂ ≈ 95, PaCO₂ ≈ 40 mm Hg, MV ≈ 6–7 l/min.',
  rs_ev_hypox: 'Hypoxic mixture: PaO₂ falls → peripheral (carotid and aortic) chemoreceptors are stimulated → ventilation rises. But CO₂ is washed out (hypocapnia) and central chemoreceptors inhibit breathing, so the rise in MV is moderate.',
  rs_ev_co2: 'Hypercapnic mixture: PaCO₂ and CSF [H⁺] rise → central chemoreceptors of the medulla (the main stimulus) + peripheral ones → MV rises several-fold, first by TV, then also by RR.',
  rs_ev_bag: 'Haldane’s experiment (rebreathing from a closed bag): without an absorber CO₂ accumulates in the bag and dyspnoea develops quickly. With a CO₂ absorber only O₂ falls, and ventilation hardly changes until PaO₂ is low. Conclusion: CO₂ is the main stimulus of breathing.',
  rs_ev_hyper: 'Voluntary hyperventilation (cortical command): CO₂ is washed out, PaCO₂ falls (hypocapnia, respiratory alkalosis), PaO₂ rises only a little — blood is already almost 100 % saturated.',
  rs_ev_post: 'After hyperventilation the CO₂ stimulus is insufficient: breathing becomes slow and shallow, PaO₂ falls. Breath-holding after hyperventilation is dangerous: PaO₂ may fall to loss of consciousness before CO₂ causes the urge to breathe (a danger for divers).',
  rs_ev_hold: 'Breath-hold: PaCO₂ rises, PaO₂ falls; when the chemoreceptor drive overcomes voluntary inhibition — the “breaking point”, inspiration.',
  rs_ev_ex: 'Exercise: MV rises at once (conditioned reflex and proprioceptors of working muscles — the neurogenic component), then more slowly (humoral component). PaCO₂ and PaO₂ barely change in moderate exercise.',
  rs_ev_exStop: 'Exercise stopped: MV falls at once (neurogenic drive removed), then slowly returns to normal — the “oxygen debt”.',
  rs_schemeTitle: 'Respiratory centre and receptors', rs_schemeHelp: 'Tap an element of the diagram to read about it. Currently active links are highlighted.',
  rs_legendNote: 'Highlight: active now.',
};

// Названия смесей/проб для подстановок
export const TESTS = { stange: { ru: 'проба Штанге', en: 'Stange test' }, genche: { ru: 'проба Генча', en: 'Genche test' } };

// ---------------------------------------------------------------------------
// 3. ВОПРОСЫ
// ---------------------------------------------------------------------------
// Формат: { q, qEn, o: [[ru, en], ...], a: индекс верного, e, eEn — разбор }
export const QUIZ_MECH = [
  { q: 'Почему давление в плевральной щели ниже атмосферного?', qEn: 'Why is intrapleural pressure below atmospheric?',
    o: [['Из-за эластической тяги лёгких при герметичной плевральной щели', 'Because of lung elastic recoil in a sealed pleural space'], ['Из-за отсасывания воздуха плеврой', 'Because the pleura absorbs air'], ['Из-за сокращения бронхиальных мышц', 'Because bronchial muscles contract']],
    a: 0, e: 'Растянутые лёгкие стремятся спадаться (эластические волокна и поверхностное натяжение), грудная клетка — расшириться; в замкнутой щели между ними давление отрицательное.', eEn: 'Stretched lungs tend to collapse (elastic fibres and surface tension) while the chest wall tends to expand; the sealed space between them has a negative pressure.' },
  { q: 'Каково альвеолярное давление в конце спокойного вдоха (поток равен нулю)?', qEn: 'What is alveolar pressure at the end of a quiet inspiration (flow is zero)?',
    o: [['Равно атмосферному', 'Equal to atmospheric'], ['−8 см вод. ст.', '−8 cm H₂O'], ['+5 см вод. ст.', '+5 cm H₂O']],
    a: 0, e: 'Поток идёт только при разнице давлений между атмосферой и альвеолами; нет потока — нет разницы. Посмотрите на графики: в момент, когда поток = 0, альвеолярное давление = 0.', eEn: 'Air flows only when there is a pressure difference between the atmosphere and the alveoli; no flow means no difference. See the graphs: when flow = 0, alveolar pressure = 0.' },
  { q: 'Какое плевральное давление в конце спокойного выдоха?', qEn: 'What is the pleural pressure at the end of a quiet expiration?',
    o: [['Около −5 см вод. ст. (≈ −3…−4 мм рт. ст.)', 'About −5 cm H₂O (≈ −3…−4 mm Hg)'], ['Равно атмосферному', 'Equal to atmospheric'], ['Около +5 см вод. ст.', 'About +5 cm H₂O']],
    a: 0, e: 'При спокойном выдохе плевральное давление остаётся отрицательным; положительным оно становится только при форсированном выдохе.', eEn: 'In quiet expiration pleural pressure remains negative; it becomes positive only in forced expiration.' },
  { q: 'Спокойный выдох у человека происходит…', qEn: 'Quiet expiration in humans is…',
    o: [['Пассивно — за счёт эластической тяги лёгких и грудной клетки', 'Passive — due to elastic recoil of the lungs and chest'], ['Активно — сокращаются внутренние межрёберные мышцы', 'Active — internal intercostal muscles contract'], ['Активно — сокращается диафрагма', 'Active — the diaphragm contracts']],
    a: 0, e: 'Мышцы выдоха (внутренние межрёберные, мышцы живота) включаются при форсированном выдохе.', eEn: 'Expiratory muscles (internal intercostals, abdominal muscles) are recruited only in forced expiration.' },
  { q: 'Что происходит с лёгким при открытом пневмотораксе?', qEn: 'What happens to the lung in an open pneumothorax?',
    o: [['Спадается, потому что давление в плевральной полости становится атмосферным', 'It collapses because pleural pressure becomes atmospheric'], ['Раздувается сильнее', 'It overinflates'], ['Не меняется', 'Nothing changes']],
    a: 0, e: 'Воздух входит в плевральную полость, отрицательное давление исчезает, и эластическая тяга спадает лёгкое (ателектаз). У человека плевральные полости разделены средостением — спадается лёгкое на стороне повреждения. В банке Дондерса полость общая, поэтому спадаются оба шара.', eEn: 'Air enters the pleural space, negative pressure is lost and elastic recoil collapses the lung (atelectasis). In humans the pleural cavities are separated by the mediastinum, so only the lung on the injured side collapses. In Donders’ jar the cavity is shared, so both balloons collapse.' },
  { q: 'Когда поток воздуха на вдохе максимален?', qEn: 'When is inspiratory airflow maximal?',
    o: [['Примерно в середине вдоха, когда альвеолярное давление наиболее отрицательно', 'About mid-inspiration, when alveolar pressure is most negative'], ['В конце вдоха', 'At the end of inspiration'], ['В начале выдоха', 'At the start of expiration']],
    a: 0, e: 'Поток пропорционален разнице давлений «атмосфера − альвеолы» (закон Пуазейля, поток = ΔP / R).', eEn: 'Flow is proportional to the atmosphere-to-alveoli pressure difference (flow = ΔP / R).' },
];

export const QUIZ_REG = [
  { q: 'Где находится главный (основной) генератор дыхательного ритма?', qEn: 'Where is the main respiratory rhythm generator located?',
    o: [['В продолговатом мозге (вентральная дыхательная группа, комплекс пре-Бётцингера)', 'In the medulla oblongata (ventral respiratory group, pre-Bötzinger complex)'], ['В коре больших полушарий', 'In the cerebral cortex'], ['В спинном мозге', 'In the spinal cord']],
    a: 0, e: 'Перерезка выше продолговатого мозга сохраняет дыхание (хотя и меняет его ритм), перерезка между продолговатым и спинным мозгом — останавливает.', eEn: 'Transection above the medulla preserves breathing (though its pattern changes); transection between medulla and spinal cord stops it.' },
  { q: 'Какова роль пневмотаксического центра моста?', qEn: 'What is the role of the pontine pneumotaxic centre?',
    o: [['Ограничивает вдох и способствует смене вдоха выдохом', 'It limits inspiration and helps switch to expiration'], ['Запускает каждый вдох', 'It triggers every inspiration'], ['Воспринимает pO₂ крови', 'It senses blood pO₂']],
    a: 0, e: 'После его разрушения (и перерезки блуждающих нервов) вдохи удлиняются — апнейзис.', eEn: 'After its destruction (plus vagotomy) inspirations become prolonged — apneusis.' },
  { q: 'Главный стимул центральных хеморецепторов —', qEn: 'The main stimulus of the central chemoreceptors is',
    o: [['Рост [H⁺] в ликворе из-за CO₂, проникшего через гематоэнцефалический барьер', 'A rise in CSF [H⁺] caused by CO₂ that crosses the blood-brain barrier'], ['Снижение pO₂ крови', 'A fall in blood pO₂'], ['Растяжение лёгких', 'Lung stretch']],
    a: 0, e: 'CO₂ легко проходит через гематоэнцефалический барьер, в ликворе образует H₂CO₃ → H⁺. На гипоксию центральные хеморецепторы не реагируют.', eEn: 'CO₂ easily crosses the blood-brain barrier and forms H₂CO₃ → H⁺ in the CSF. Central chemoreceptors do not respond to hypoxia.' },
  { q: 'На снижение pO₂ артериальной крови реагируют…', qEn: 'A fall in arterial pO₂ is sensed by…',
    o: [['Периферические хеморецепторы каротидных и аортальных телец', 'Peripheral chemoreceptors of the carotid and aortic bodies'], ['Центральные хеморецепторы продолговатого мозга', 'Central chemoreceptors of the medulla'], ['Рецепторы растяжения лёгких', 'Lung stretch receptors']],
    a: 0, e: 'Каротидные тельца (главные) — через синокаротидный нерв (ветвь языкоглоточного), аортальные — через блуждающий нерв.', eEn: 'Carotid bodies (the main ones) via the carotid sinus nerve (branch of the glossopharyngeal), aortic bodies via the vagus.' },
  { q: 'Рефлекс Геринга — Брейера:', qEn: 'The Hering–Breuer reflex:',
    o: [['Раздувание лёгких тормозит вдох (через рецепторы растяжения и блуждающие нервы)', 'Lung inflation inhibits inspiration (via stretch receptors and the vagus nerves)'], ['Гипоксия усиливает вдох', 'Hypoxia enhances inspiration'], ['Кашель при раздражении трахеи', 'Coughing on tracheal irritation']],
    a: 0, e: 'У человека в покое выражен слабо, проявляется при больших ДО (свыше ≈ 1 л).', eEn: 'In resting humans it is weak; it appears at large tidal volumes (above ≈ 1 l).' },
  { q: 'Почему опасно гипервентилировать перед нырянием?', qEn: 'Why is hyperventilating before diving dangerous?',
    o: [['CO₂ падает, позыв вдохнуть приходит поздно — PaO₂ успевает упасть до потери сознания', 'CO₂ falls, the urge to breathe comes late — PaO₂ can fall to loss of consciousness first'], ['Кровь перенасыщается кислородом', 'Blood becomes oversaturated with oxygen'], ['Повышается pCO₂', 'pCO₂ rises']],
    a: 0, e: 'Попробуйте на симуляторе: гипервентиляция 1 мин, затем задержка после вдоха — задержка станет намного длиннее, а PaO₂ в точке срыва ниже.', eEn: 'Try it in the simulator: 1 min of hyperventilation, then a breath-hold after inspiration — it lasts much longer and PaO₂ at the breaking point is lower.' },
  { q: 'Что показал опыт Холдейна с дыханием в замкнутый мешок?', qEn: 'What did Haldane’s closed-bag rebreathing experiment show?',
    o: [['Главный стимул дыхания — CO₂: без поглотителя одышка наступает быстро, с поглотителем — нет', 'CO₂ is the main stimulus: without an absorber dyspnoea comes quickly, with an absorber it does not'], ['Главный стимул — недостаток O₂', 'The main stimulus is lack of O₂'], ['Дыханием управляет только кора', 'Breathing is controlled only by the cortex']],
    a: 0, e: 'Проверьте на симуляторе обе смеси «мешок».', eEn: 'Check both “bag” mixtures in the simulator.' },
];

// Задачи на сдвиг кривой: [ru, en, направление: 1 вправо, −1 влево]
export const SHIFTS = [
  ['лихорадка (39 °C)', 'fever (39 °C)', 1], ['ацидоз (pH 7,2)', 'acidosis (pH 7.2)', 1], ['гипервентиляция, pCO₂ 25 мм рт. ст.', 'hyperventilation, pCO₂ 25 mm Hg', -1],
  ['кровь плода (HbF)', 'fetal blood (HbF)', -1], ['отравление угарным газом', 'carbon monoxide poisoning', -1], ['подъём на высоту: ↑ 2,3-ДФГ', 'high altitude: ↑ 2,3-DPG', 1],
  ['гипотермия (33 °C)', 'hypothermia (33 °C)', -1], ['кровь в работающей мышце', 'blood in a working muscle', 1], ['консервированная кровь (2,3-ДФГ снижен)', 'stored blood (2,3-DPG depleted)', -1],
];

// Условия для задачи «прочитай насыщение»
export const READ_CONDS = [
  { ru: 'норма (pH 7,40, pCO₂ 40, 37 °C)', en: 'normal (pH 7.40, pCO₂ 40, 37 °C)', p: { pH: 7.4, pCO2: 40, T: 37, dpg: 5, fetal: false, co: 0 } },
  { ru: 'ацидоз: pH 7,20, pCO₂ 60', en: 'acidosis: pH 7.20, pCO₂ 60', p: { pH: 7.2, pCO2: 60, T: 37, dpg: 5, fetal: false, co: 0 } },
  { ru: 'алкалоз: pH 7,60, pCO₂ 25', en: 'alkalosis: pH 7.60, pCO₂ 25', p: { pH: 7.6, pCO2: 25, T: 37, dpg: 5, fetal: false, co: 0 } },
  { ru: 'лихорадка 40 °C', en: 'fever 40 °C', p: { pH: 7.4, pCO2: 40, T: 40, dpg: 5, fetal: false, co: 0 } },
  { ru: 'фетальный гемоглобин', en: 'fetal haemoglobin', p: { pH: 7.4, pCO2: 40, T: 37, dpg: 5, fetal: true, co: 0 } },
];

// Схема дыхательного центра: элементы и описания
export const SCHEME = [
  { id: 'cortex', ru: 'Кора больших полушарий', en: 'Cerebral cortex', d: 'Произвольная регуляция: можно задержать дыхание или гипервентилировать (корково-спинномозговой путь к дыхательным мышцам), речь, пение; условные рефлексы (предстартовое учащение дыхания).', dEn: 'Voluntary control: breath-holding or hyperventilation (corticospinal path to respiratory muscles), speech, singing; conditioned reflexes (pre-start increase in breathing).' },
  { id: 'pnx', ru: 'Пневмотаксический центр (верхняя часть моста)', en: 'Pneumotaxic centre (upper pons)', la: 'pons', d: 'Ограничивает вдох, обеспечивает своевременную смену вдоха выдохом, регулирует частоту. Ниже в мосту описывают апнейстический центр (удлиняет вдох).', dEn: 'Limits inspiration, ensures timely switching to expiration and regulates rate. The apneustic centre (prolongs inspiration) is described lower in the pons.' },
  { id: 'drg', ru: 'Дорсальная дыхательная группа (ядро одиночного пути)', en: 'Dorsal respiratory group (nucleus of the solitary tract)', la: 'medulla oblongata', d: 'В основном инспираторные нейроны; получает афферентацию от блуждающего и языкоглоточного нервов (рецепторы растяжения, периферические хеморецепторы), посылает импульсы к диафрагмальным мотонейронам.', dEn: 'Mainly inspiratory neurons; receives afferents from the vagus and glossopharyngeal nerves (stretch receptors, peripheral chemoreceptors) and projects to phrenic motor neurons.' },
  { id: 'vrg', ru: 'Вентральная дыхательная группа (комплекс пре-Бётцингера)', en: 'Ventral respiratory group (pre-Bötzinger complex)', la: 'medulla oblongata', d: 'Инспираторные и экспираторные нейроны; в комплексе пре-Бётцингера — генератор дыхательного ритма (пейсмекерные нейроны). Экспираторные нейроны активны при форсированном выдохе.', dEn: 'Inspiratory and expiratory neurons; the pre-Bötzinger complex contains the respiratory rhythm generator (pacemaker neurons). Expiratory neurons are active in forced expiration.' },
  { id: 'cchemo', ru: 'Центральные хеморецепторы (вентральная поверхность продолговатого мозга)', en: 'Central chemoreceptors (ventral surface of the medulla)', d: 'Реагируют на H⁺ в ликворе и межклеточной жидкости мозга, который появляется из CO₂. Дают около 2/3 ответа на гиперкапнию. На гипоксию не реагируют.', dEn: 'Respond to H⁺ in CSF and brain interstitial fluid formed from CO₂. Provide about 2/3 of the response to hypercapnia. Do not respond to hypoxia.' },
  { id: 'carotid', ru: 'Каротидное тельце (бифуркация общей сонной артерии)', en: 'Carotid body (bifurcation of the common carotid artery)', la: 'glomus caroticum', d: 'Главные периферические хеморецепторы: реагируют на ↓PaO₂ (особенно ниже ≈ 60 мм рт. ст.), ↑PaCO₂ и ↑H⁺; быстрые. Афферентный путь — синокаротидный нерв (нерв Геринга), ветвь языкоглоточного нерва (n. glossopharyngeus).', dEn: 'Main peripheral chemoreceptors: respond to ↓PaO₂ (especially below ≈ 60 mm Hg), ↑PaCO₂ and ↑H⁺; fast. Afferent path — carotid sinus nerve (Hering’s nerve), a branch of the glossopharyngeal nerve.' },
  { id: 'aortic', ru: 'Аортальные тельца (дуга аорты)', en: 'Aortic bodies (aortic arch)', la: 'glomera aortica', d: 'Периферические хеморецепторы, афферентный путь — блуждающий нерв (n. vagus). Вклад в регуляцию дыхания меньше, чем у каротидных.', dEn: 'Peripheral chemoreceptors with afferents in the vagus nerve. Contribute less to respiratory control than the carotid bodies.' },
  { id: 'stretch', ru: 'Рецепторы растяжения лёгких', en: 'Pulmonary stretch receptors', d: 'В гладких мышцах бронхов; по блуждающему нерву тормозят вдох при раздувании лёгких (рефлекс Геринга — Брейера).', dEn: 'In bronchial smooth muscle; via the vagus nerve they inhibit inspiration when the lungs inflate (Hering–Breuer reflex).' },
  { id: 'prop', ru: 'Проприорецепторы мышц и суставов', en: 'Muscle and joint proprioceptors', d: 'При движениях рефлекторно усиливают дыхание — быстрая (нейрогенная) часть прироста вентиляции при нагрузке.', dEn: 'During movement they reflexly increase breathing — the fast (neurogenic) part of the exercise hyperpnoea.' },
  { id: 'phrenic', ru: 'Диафрагмальный нерв (C3–C5) → диафрагма', en: 'Phrenic nerve (C3–C5) → diaphragm', la: 'n. phrenicus', d: 'Мотонейроны диафрагмального нерва в передних рогах шейных сегментов C3–C5; межрёберные нервы — от грудных сегментов к межрёберным мышцам.', dEn: 'Phrenic motor neurons lie in the anterior horns of cervical segments C3–C5; intercostal nerves come from thoracic segments to the intercostal muscles.' },
];

// ---------------------------------------------------------------------------
// 4. МОДЕЛИ (код; параметры выше)
// ---------------------------------------------------------------------------
const rnd = Math.random;
const ri = (a, b, r = rnd) => Math.round(a + (b - a) * r());
const r10 = (x) => Math.round(x / 10) * 10;

/** Случайный испытуемый с согласованными объёмами (мл). */
export function makeSubject(r = rnd, force = {}) {
  const sex = force.sex ?? (r() < 0.5 ? 'm' : 'f');
  const age = force.age ?? ri(18, 60, r);
  const height = force.height ?? (sex === 'm' ? ri(166, 192, r) : ri(152, 178, r));
  const due = dueVC(sex, age, height);
  const restrict = force.restrict ?? (r() < 0.22);
  const ratio = restrict ? 0.65 + 0.11 * r() : 0.86 + 0.24 * r();
  const VC = r10(due * ratio);
  const VT = r10(Math.min((sex === 'm' ? 430 : 380) + 220 * r(), Math.max(350, VC * 0.2))); // ДО не больше ≈ 20 % ЖЕЛ
  const ERV = r10(VC * (0.24 + 0.07 * r()));
  const IRV = VC - VT - ERV;
  const RR = ri(12, 18, r);
  const RV = r10(Math.max(0.8, dueRV(sex, age, height)) * 1000 * (restrict ? 0.85 : 1));
  return { sex, age, height, VT, IRV, ERV, VC, RR, RV, FRC: ERV + RV, TLC: VC + RV, IC: VT + IRV, dueVC: Math.round(due), pct: VC / due * 100, MV: VT * RR };
}

/** Форма спокойного цикла: 0..1 (вдох 42 % цикла). */
export function quietShape(ph) { const x = ph - Math.floor(ph); const ti = 0.42; return x < ti ? (1 - Math.cos(Math.PI * x / ti)) / 2 : (1 + Math.cos(Math.PI * (x - ti) / (1 - ti))) / 2; }

/** Готовая запись спирограммы: массив объёмов (мл от уровня спокойного выдоха) с шагом dt, 60 с. */
export function spiroRecord(s, dt = 0.02, dur = 60) {
  const T = 60 / s.RR; const out = [];
  const nq1 = Math.max(4, Math.ceil(18 / T)); const t1 = nq1 * T; // спокойное дыхание
  const tIn = 2.2, tHold = 0.5, tOut = 3.6, tHold2 = 0.5, tBack = 1.8;
  const t2 = t1 + tIn + tHold + tOut + tHold2 + tBack;
  const smooth = (x) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, x)))) / 2;
  for (let t = 0; t <= dur + 1e-9; t += dt) {
    let v;
    if (t < t1) v = s.VT * quietShape(t / T);
    else if (t < t2) {
      let u = t - t1;
      if (u < tIn) v = s.IC * smooth(u / tIn);
      else if ((u -= tIn) < tHold) v = s.IC;
      else if ((u -= tHold) < tOut) { const x = u / tOut; v = s.IC - (s.IC + s.ERV) * (1 - Math.pow(1 - x, 2.2)); }
      else if ((u -= tOut) < tHold2) v = -s.ERV;
      else { u -= tHold2; v = -s.ERV * (1 - smooth(u / tBack)); }
    } else v = s.VT * quietShape((t - t2) / T);
    out.push(v);
  }
  return { dt, v: out, t1, t2, T };
}

/** Форсированный выдох: V(t) = ФЖЕЛ·(1 − e^(−t/τ))·(1 − e^(−t/0,06)). Возвращает параметры и функцию. */
export function forcedCurve(vc, obstructive, r = rnd) {
  const fvc = vc * (obstructive ? 0.84 + 0.06 * r() : 0.96 + 0.03 * r());
  const target = obstructive ? 0.46 + 0.14 * r() : 0.76 + 0.08 * r(); // ОФВ1 / ЖЕЛ
  const f = (tau, t) => fvc * (1 - Math.exp(-t / tau)) * (1 - Math.exp(-t / 0.06));
  let lo = 0.05, hi = 10;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m, 1) / vc > target) lo = m; else hi = m; }
  const tau = (lo + hi) / 2;
  const fev1 = f(tau, 1);
  return { fvc, tau, fev1, tiff: fev1 / vc * 100, V: (t) => (t <= 0 ? 0 : f(tau, t)), obstructive };
}

// --- кривая диссоциации
export const sevS = (p) => { p = Math.max(p, 0.01); return 1 / (23400 / (p * p * p + 150 * p) + 1); };
/** P50 при заданных условиях. c = { pH, pCO2, T, dpg, fetal, co (доля 0..1) } */
export function p50(c) {
  const base = c.fetal ? ODC.P50fetal : ODC.P50;
  const shift = Math.pow(10, 0.024 * (37 - c.T) + 0.40 * (c.pH - 7.40) + 0.06 * Math.log10(40 / c.pCO2)); // Северингхаус: множитель «виртуального» pO2
  return base / shift * Math.exp(ODC.dpgK * (c.dpg - ODC.dpgNorm)) * (1 - ODC.coK * (c.co || 0));
}
/** Доля HbO2 от всего Hb (0..1); при HbCO плато = 1 − HbCO. */
export function sat(pO2, c) { return (1 - (c.co || 0)) * sevS(pO2 * ODC.P50 / p50(c)); }
/** P50, при котором насыщено 50 % оставшегося (не связанного с CO) Hb — точно по нарисованной кривой. */
export function p50exact(c) { const k = ODC.P50 / p50(c); let lo = 1, hi = 100; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (sevS(m * k) < 0.5) lo = m; else hi = m; } return (lo + hi) / 2; }
/** Содержание O2, мл/100 мл: Hb в г/л, S — доля. */
export const o2content = (hbGL, S, pO2) => ODC.huefner * hbGL / 10 * S + ODC.sol * pO2;

// --- механика: однокамерная модель. Pmus — «тяга» диафрагмы (см вод. ст.).
// Pпл = −Pel0 − Pmus;  Pальв = ΔV/CL − Pmus;  поток = −Pальв / R;  dΔV/dt = поток.
export function mechStep(s, Pmus, dt, ptx) {
  const M = MECH;
  if (ptx) { // пневмоторакс: Pпл = 0 (атмосферное), тяга диафрагмы на лёгкие не действует, лёгкие спадаются к Vcollapse
    const Vmin = M.Vcollapse - M.FRC;
    s.Ppl = 0; s.Palv = Math.max(0, M.Pel0 * (s.dV - Vmin) / -Vmin + Math.max(0, s.dV) / M.CL); s.flow = -s.Palv / M.R;
  } else {
    s.Ppl = -M.Pel0 - Pmus; s.Palv = s.dV / M.CL - Pmus; s.flow = -s.Palv / M.R;
  }
  s.dV += s.flow * dt;
  return s;
}
export function mechPmus(t, mode) {
  const M = MECH; const A = mode === 'deep' ? M.deepA : M.quietA; const Ti = mode === 'deep' ? 2.2 : M.Ti; const Tt = mode === 'deep' ? 5.5 : M.Ttot;
  const x = t % Tt;
  return x < Ti ? A * (1 - Math.cos(Math.PI * x / Ti)) / 2 : A * Math.exp(-(x - Ti) / 0.35);
}

// --- регуляция дыхания
export const caO2 = (p, hb = REG.Hb) => 1.34 * hb / 1000 * sevS(p) + 0.00003 * p; // мл O2 / мл крови
export function invCa(c, hb = REG.Hb) { let lo = 0.1, hi = 800; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (caO2(m, hb) < c) lo = m; else hi = m; } return (lo + hi) / 2; }
export function regInit() {
  return { PA_O2: 100, PA_CO2: 40, Pt: 46, Cv: caO2(95) - 0.05, VE: 6.5, ff: 0, VO2: REG.VO2, VCO2: REG.VCO2, t: 0, D: 6.5, VT: 0.46, f: 14, VA: 4.4, bagO2: 0.2093, bagCO2: 0.0003 };
}
export function regDrive(s) {
  const P = REG; const pa = s.PA_O2 - P.AaG, pc = s.PA_CO2;
  return P.W + P.Sc * Math.max(0, pc - P.Tc) + P.Ap / Math.max(pa - P.Pp0, 3) * Math.max(0, 1 + P.kc * (pc - 40));
}
export function regSplit(VE) { let VT = 0.46 * Math.pow(Math.max(VE, 0.01) / 6.5, 0.65); VT = Math.min(VT, 3); let f = VE / VT; if (f < 6) { f = 6; VT = VE / 6; } if (f > 45) { f = 45; VT = VE / 45; } return { VT, f }; }
/** Шаг модели. inp: { mix: 'air'|'o14'|'o10'|'co2'|'bag'|'bagAbs', mode: 'auto'|'hyper'|'hold', VL, ex } */
export function regStep(s, dt, inp) {
  const P = REG;
  const exVO2 = inp.ex ? P.exVO2 : P.VO2, exVCO2 = inp.ex ? P.exVCO2 : P.VCO2;
  s.VO2 += (exVO2 - s.VO2) * dt / 30; s.VCO2 += (exVCO2 - s.VCO2) * dt / 40;
  const Q = P.Q + 5 * (s.VO2 - P.VO2) / 1000;
  const ffT = P.Kff * (0.35 * (exVCO2 - P.VCO2) + 0.65 * (s.VCO2 - P.VCO2)) / 1000;
  s.ff += (ffT - s.ff) * dt / 4;
  s.D = regDrive(s) + s.ff;
  let VEt = s.D; if (inp.mode === 'hyper') VEt = P.hyperVE; if (inp.mode === 'hold') VEt = 0;
  s.VE += (VEt - s.VE) * Math.min(1, dt / (inp.mode === 'auto' ? P.tauVE : 1.5));
  if (inp.mode === 'hold') s.VE = 0;
  const sp = regSplit(s.VE); s.VT = inp.mode === 'hold' ? 0 : sp.VT; s.f = inp.mode === 'hold' ? 0 : sp.f;
  const VA = inp.mode === 'hold' ? 0 : Math.max(0, s.VE - sp.f * P.VD); s.VA = VA;
  let FiO2 = 0.2093, FiCO2 = 0.0003;
  if (inp.mix === 'o14') FiO2 = 0.14; else if (inp.mix === 'o10') FiO2 = 0.10; else if (inp.mix === 'co2') FiCO2 = 0.05;
  else if (inp.mix === 'bag' || inp.mix === 'bagAbs') { FiO2 = s.bagO2; FiCO2 = s.bagCO2; }
  const VL = inp.VL ?? P.FRC; const CL = VL * 1000 / 863;
  const PI_O2 = FiO2 * 713, PI_CO2 = FiCO2 * 713;
  const pa = Math.max(1, s.PA_O2 - P.AaG);
  const upt = Q * 1000 * (caO2(pa) - s.Cv);
  const flux = Q * 1000 * P.kCO2 * (s.Pt - s.PA_CO2);
  const m = dt / 60;
  const o2In = VA * (PI_O2 - s.PA_O2) / 0.863, co2Out = VA * (s.PA_CO2 - PI_CO2) / 0.863; // мл/мин
  s.PA_O2 = Math.max(5, s.PA_O2 + m * (o2In - upt) / CL);
  s.PA_CO2 = Math.max(5, s.PA_CO2 + m * (flux - co2Out) / (CL + 3));
  s.Pt += m * (s.VCO2 - flux) / P.Ct;
  s.Cv = Math.max(0.005, s.Cv + m * (upt - s.VO2) / P.Vv);
  if (inp.mix === 'bag' || inp.mix === 'bagAbs') { // мешок: убыль O2, накопление CO2 (или поглощение)
    s.bagO2 = Math.max(0.02, s.bagO2 - m * o2In / 1000 / P.bagL);
    s.bagCO2 = inp.mix === 'bagAbs' ? 0.0003 : Math.min(0.2, s.bagCO2 + m * co2Out / 1000 / P.bagL);
  }
  s.t += dt;
  return s;
}
export const regPaO2 = (s) => Math.max(1, s.PA_O2 - REG.AaG);
export const regPH = (s) => 6.1 + Math.log10(REG.HCO3 / (0.03 * s.PA_CO2));
export const breakLimit = (VL) => REG.U0 * (1 + REG.Ustretch * (VL - REG.FRC));

// Короткие подписи на схеме дыхательного центра
export const SCHEME_SHORT = {
  cortex: ['Кора', 'Cortex'], pnx: ['Пневмотаксический центр', 'Pneumotaxic centre'], drg: ['ДДГ', 'DRG'], vrg: ['ВДГ', 'VRG'],
  cchemo: ['Центр. хеморецепторы', 'Central chemoreceptors'], carotid: ['Каротидное тельце', 'Carotid body'], aortic: ['Аортальные тельца', 'Aortic bodies'],
  stretch: ['Рецепторы растяжения', 'Stretch receptors'], prop: ['Проприорецепторы', 'Proprioceptors'], phrenic: ['Диафрагма', 'Diaphragm'],
  pons: ['Мост', 'Pons'], medulla: ['Продолговатый мозг', 'Medulla'], spinal: ['Спинной мозг', 'Spinal cord'],
};
// Сокращения лёгочных объёмов
export const ABBR = { RV: ['ООЛ', 'RV'], ERV: ['РОвыд', 'ERV'], VT: ['ДО', 'TV'], IRV: ['РОвд', 'IRV'], VC: ['ЖЕЛ', 'VC'], FRC: ['ФОЕ', 'FRC'], TLC: ['ОЕЛ', 'TLC'], IC: ['ЕВд', 'IC'] };
