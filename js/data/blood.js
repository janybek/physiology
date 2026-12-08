// Раздел «Кровь»: все нормы, методики, описания клеток, задачи и ответы.
// ПРОВЕРИТЬ ПРЕПОДАВАТЕЛЮ. Тексты и цифры составил Claude (ИИ) по памяти о русских учебниках
// нормальной физиологии (Судаков, Агаджанян, Ткаченко, Покровский) и инструкциям к цоликлонам.
// Всё, что надо поправить, правится здесь; код раздела (js/sec/blood.js) содержание не хранит.

/* ===================== НОРМЫ (единицы СИ) ===================== */
export const NORMS = {
  rbc: { m: [4.0, 5.0], f: [3.7, 4.7], unit: '×10¹²/л', unitEn: '×10¹²/L' },     // эритроциты
  wbc: { all: [4.0, 9.0], unit: '×10⁹/л', unitEn: '×10⁹/L' },                       // лейкоциты
  plt: { all: [180, 320], unit: '×10⁹/л', unitEn: '×10⁹/L' },                       // тромбоциты
  hb: { m: [130, 160], f: [120, 140], unit: 'г/л', unitEn: 'g/L' },                  // гемоглобин
  esr: { m: [1, 10], f: [2, 15], unit: 'мм/ч', unitEn: 'mm/h' },                     // СОЭ по Панченкову
  hct: { m: [40, 48], f: [36, 42], unit: '%', unitEn: '%' },                         // гематокрит
  // Лейкоцитарная формула, % (нижняя и верхняя граница нормы)
  formula: {
    band: [1, 6], seg: [47, 72], eos: [0.5, 5], baso: [0, 1], lym: [19, 37], mono: [3, 11],
  },
  // Осмотическая резистентность эритроцитов (концентрация NaCl, %)
  osmo: { minRes: [0.46, 0.48], maxRes: [0.32, 0.34] },
};

/* ===================== 1. ГРУППЫ КРОВИ ===================== */
// Частоты групп у населения европейской части России (примерно; ПРОВЕРИТЬ)
export const GROUP_FREQ = { O: 0.34, A: 0.38, B: 0.21, AB: 0.07 };
export const RH_POS_FREQ = 0.85;
export const GROUPS = [
  { id: 'O', ru: 'O (I)', en: 'O (I)', ag: [], ab: ['α', 'β'] },
  { id: 'A', ru: 'A (II)', en: 'A (II)', ag: ['A'], ab: ['β'] },
  { id: 'B', ru: 'B (III)', en: 'B (III)', ag: ['B'], ab: ['α'] },
  { id: 'AB', ru: 'AB (IV)', en: 'AB (IV)', ag: ['A', 'B'], ab: [] },
];

// Реактивы на планшетке. color — цвет реактива (цоликлон анти-A окрашен в красный/розовый, анти-B — в синий,
// анти-D и анти-AB бесцветны). readSec — время наблюдения по инструкции (с).
export const REAGENTS = [
  { id: 'antiA', ru: 'Цоликлон анти-A', en: 'Anti-A monoclonal', short: 'анти-A', shortEn: 'anti-A', color: '#F4A3B4', readSec: 150, target: 'A' },
  { id: 'antiB', ru: 'Цоликлон анти-B', en: 'Anti-B monoclonal', short: 'анти-B', shortEn: 'anti-B', color: '#9CC3EE', readSec: 150, target: 'B' },
  { id: 'antiD', ru: 'Цоликлон анти-D супер', en: 'Anti-D (super) monoclonal', short: 'анти-D', shortEn: 'anti-D', color: '#EEF0F2', readSec: 180, target: 'D' },
  { id: 'nacl', ru: 'Изотонический раствор NaCl 0,9 % (контроль)', en: 'Isotonic NaCl 0.9 % (control)', short: 'NaCl 0,9 %', shortEn: 'NaCl 0.9 %', color: '#EEF3F6', readSec: 150, target: null },
];
// Объёмы капель (мл): реактив — большая капля, кровь — в 10 раз меньше
export const DROP = { reagent: 0.1, blood: 0.01, bloodBig: 0.1 };
// Ускорение времени в симуляции (1 с реального времени = 10 с опыта)
export const TIME_SPEEDUP = 10;

export const GROUP_METHOD = {
  ru: `<ol>
    <li>На белую планшетку (плитку) нанести по одной <b>большой капле</b> (≈0,1 мл) цоликлонов анти-A и анти-B (и анти-D супер для резуса) под соответствующими надписями.</li>
    <li>Рядом с каждой каплей реактива нанести <b>малую каплю крови</b> (≈0,01 мл) — в 10 раз меньше капли реактива.</li>
    <li>Смешать кровь с реактивом <b>отдельной чистой палочкой</b> для каждой капли.</li>
    <li>Наблюдать при лёгком покачивании планшетки: AB0 — <b>2,5 мин</b>, анти-D супер — <b>3 мин</b>. Агглютинация с цоликлонами обычно видна уже через 3–5 с, но читать результат — по истечении времени.</li>
    <li>Агглютинация — красные хлопья (зёрна) на фоне просветлевшей жидкости; её нет — капля остаётся равномерно розово-красной.</li>
    <li>Если агглютинация есть с анти-A <b>и</b> с анти-B — поставить <b>контроль</b>: каплю крови смешать с изотоническим раствором NaCl (или с цоликлоном анти-AB / стандартной сывороткой AB(IV)). Агглютинации в контроле быть не должно — тогда кровь AB(IV).</li>
  </ol>`,
  en: `<ol>
    <li>Place one <b>large drop</b> (≈0.1 mL) each of anti-A and anti-B monoclonal reagents (and anti-D super for Rh) on a white tile under the labels.</li>
    <li>Next to each reagent drop place a <b>small drop of blood</b> (≈0.01 mL) — ten times smaller than the reagent drop.</li>
    <li>Mix each drop with <b>its own clean stick</b>.</li>
    <li>Observe while gently rocking the tile: ABO — <b>2.5 min</b>, anti-D super — <b>3 min</b>. Agglutination with monoclonals is usually visible within 3–5 s, but the result is read when the time is up.</li>
    <li>Agglutination — red flakes (grains) in a cleared fluid; no agglutination — the drop stays evenly pinkish-red.</li>
    <li>If both anti-A <b>and</b> anti-B agglutinate, set up a <b>control</b>: mix a drop of blood with isotonic NaCl (or anti-AB / standard AB(IV) serum). The control must show no agglutination — then the blood is AB(IV).</li>
  </ol>`,
};

// Таблица совместимости (правило Оттенберга): эритроциты донора не должны агглютинироваться плазмой реципиента.
// compat[donor][recipient]
export const COMPAT_RULE = {
  ru: '<b>Правило Оттенберга</b> (историческое): учитывают агглютиногены <b>эритроцитов донора</b> и агглютинины <b>плазмы реципиента</b>; агглютинины переливаемой плазмы донора при малом объёме разводятся в крови реципиента. Поэтому O(I) называли «универсальным донором», AB(IV) — «универсальным реципиентом».',
  en: '<b>Ottenberg\'s rule</b> (historical): what matters are the agglutinogens of the <b>donor\'s red cells</b> and the agglutinins of the <b>recipient\'s plasma</b>; donor agglutinins in a small volume are diluted in the recipient\'s blood. Hence O(I) was called the "universal donor" and AB(IV) the "universal recipient".',
};
export const COMPAT_NOW = {
  ru: `<p><b>Почему сейчас переливают только одногруппную кровь.</b> По действующим правилам (порядок МЗ РФ о трансфузии донорской крови и её компонентов) переливают компоненты крови, совместимые по AB0 и резусу, — как правило, <b>одногруппные</b>, и перед каждой трансфузией делают пробы на индивидуальную совместимость и биологическую пробу. Причины:</p>
    <ul><li>при больших объёмах агглютинины донора (α, β) не успевают развестись и вызывают гемолиз эритроцитов реципиента;</li>
    <li>агглютинины у некоторых людей O(I) в высоком титре («опасный универсальный донор»), есть иммунные антитела;</li>
    <li>кроме AB0 и Rh(D) есть другие антигены (C, c, E, e, Kell и др.), к которым возможна сенсибилизация.</li></ul>
    <p>Переливание эритроцитов O(I) «чужой» группы допускается лишь в экстренных случаях по особым правилам — решает врач-трансфузиолог.</p>`,
  en: `<p><b>Why only same-group blood is transfused today.</b> Current regulations require blood components compatible for ABO and Rh — as a rule, <b>of the same group</b> — with cross-match (individual compatibility) tests and a biological test before each transfusion. Reasons:</p>
    <ul><li>with large volumes, donor agglutinins (α, β) are not diluted enough and lyse the recipient's red cells;</li>
    <li>some group O(I) people have high-titre agglutinins ("dangerous universal donor") and immune antibodies;</li>
    <li>besides ABO and Rh(D) there are other antigens (C, c, E, e, Kell etc.) that can cause sensitisation.</li></ul>
    <p>Group O(I) red cells for a recipient of another group are allowed only in emergencies under special rules — the transfusion physician decides.</p>`,
};

export const RH_TEXT = {
  ru: `<p><b>Резус-фактор</b> — антиген D на эритроцитах; есть примерно у 85 % людей (Rh+). Врождённых анти-D антител нет: они образуются только после <b>иммунизации</b> — переливания Rh+ крови Rh− человеку или при беременности Rh− женщины Rh+ плодом.</p>
    <p><b>Резус-конфликт:</b> мать Rh−, плод Rh+ (резус-фактор от отца). Эритроциты плода попадают в кровь матери в основном в родах — образуются анти-D антитела (IgG). При <b>следующей</b> беременности Rh+ плодом IgG проходят через плаценту и разрушают эритроциты плода — <b>гемолитическая болезнь плода и новорождённого</b> (анемия, желтуха, отёки). Профилактика — введение матери анти-D иммуноглобулина (в 28 недель и в первые 72 ч после родов Rh+ ребёнком, после аборта, выкидыша).</p>`,
  en: `<p><b>The Rh factor</b> is the D antigen on red cells; about 85 % of people have it (Rh+). There are no natural anti-D antibodies: they appear only after <b>immunisation</b> — Rh+ blood given to an Rh− person, or pregnancy of an Rh− woman with an Rh+ fetus.</p>
    <p><b>Rh incompatibility:</b> mother Rh−, fetus Rh+ (inherited from the father). Fetal red cells enter the mother's blood mainly at delivery — anti-D antibodies (IgG) form. In the <b>next</b> pregnancy with an Rh+ fetus the IgG cross the placenta and destroy fetal red cells — <b>haemolytic disease of the fetus and newborn</b> (anaemia, jaundice, oedema). Prevention: anti-D immunoglobulin for the mother (at 28 weeks and within 72 h after delivering an Rh+ baby, after abortion or miscarriage).</p>`,
};

// Задачи к теме «Группы крови» (одна правильная — ok)
export const GROUP_QUIZ = [
  { q: 'Агглютинация с цоликлоном анти-A есть, с анти-B — нет. Группа крови?', qEn: 'Agglutination with anti-A, none with anti-B. Blood group?',
    opts: ['O (I)', 'A (II)', 'B (III)', 'AB (IV)'], ok: 1,
    why: 'На эритроцитах есть агглютиноген A и нет B — группа A(II); в плазме агглютинин β.', whyEn: 'Red cells carry agglutinogen A but not B — group A(II); plasma contains agglutinin β.' },
  { q: 'Нет агглютинации ни с анти-A, ни с анти-B. Группа крови?', qEn: 'No agglutination with either anti-A or anti-B. Blood group?',
    opts: ['O (I)', 'A (II)', 'B (III)', 'AB (IV)'], ok: 0,
    why: 'Агглютиногенов A и B нет — O(I); в плазме оба агглютинина α и β.', whyEn: 'No A or B agglutinogens — O(I); plasma contains both α and β.' },
  { q: 'Агглютинация с анти-A и с анти-B. Что обязательно сделать перед заключением «AB(IV)»?', qEn: 'Agglutination with both anti-A and anti-B. What must be done before concluding "AB(IV)"?',
    opts: ['Ничего, это AB(IV)', 'Поставить контроль: кровь + изотонический NaCl (или анти-AB / сыворотка AB(IV)) — агглютинации быть не должно', 'Повторить с большой каплей крови', 'Подогреть планшетку до 60 °C'],
    optsEn: ['Nothing, it is AB(IV)', 'Run a control: blood + isotonic NaCl (or anti-AB / AB(IV) serum) — there must be no agglutination', 'Repeat with a large blood drop', 'Warm the tile to 60 °C'], ok: 1,
    why: 'Контроль исключает неспецифическую (спонтанную) агглютинацию; только при отрицательном контроле кровь считают AB(IV).', whyEn: 'The control rules out non-specific (spontaneous) agglutination; only if it is negative is the blood AB(IV).' },
  { q: 'Какие агглютинины в плазме человека с группой B(III)?', qEn: 'Which agglutinins are in the plasma of a B(III) person?',
    opts: ['α', 'β', 'α и β', 'нет'], optsEn: ['α', 'β', 'α and β', 'none'], ok: 0,
    why: 'Агглютинин не может сочетаться с одноимённым агглютиногеном: при B на эритроцитах в плазме α.', whyEn: 'An agglutinin never coexists with the matching agglutinogen: with B on red cells the plasma has α.' },
  { q: 'Резус-отрицательной женщине при первой беременности резус-положительным плодом чаще всего…', qEn: 'An Rh− woman in her first pregnancy with an Rh+ fetus most often…',
    opts: ['ребёнок рождается здоровым, но мать может сенсибилизироваться в родах', 'развивается тяжёлая гемолитическая болезнь плода', 'у матери врождённые анти-D антитела', 'резус-фактор не наследуется'],
    optsEn: ['has a healthy baby, but she may become sensitised at delivery', 'the fetus develops severe haemolytic disease', 'she has natural anti-D antibodies', 'the Rh factor is not inherited'], ok: 0,
    why: 'Анти-D антитела образуются после попадания Rh+ эритроцитов плода в кровь матери (обычно в родах); опасна следующая беременность. Профилактика — анти-D иммуноглобулин.', whyEn: 'Anti-D antibodies form after fetal Rh+ cells enter the mother\'s blood (usually at delivery); the next pregnancy is at risk. Prevention — anti-D immunoglobulin.' },
  { q: 'Отец Rh+, мать Rh−. Когда возможен резус-конфликт?', qEn: 'Father Rh+, mother Rh−. When is Rh incompatibility possible?',
    opts: ['Если плод Rh+ и мать уже сенсибилизирована', 'Если плод Rh−', 'Всегда при первой беременности', 'Никогда'],
    optsEn: ['If the fetus is Rh+ and the mother is already sensitised', 'If the fetus is Rh−', 'Always in the first pregnancy', 'Never'], ok: 0,
    why: 'Конфликт развивается, когда анти-D IgG матери встречают D-антиген на эритроцитах плода.', whyEn: 'The conflict occurs when maternal anti-D IgG meet D antigen on fetal red cells.' },
  { q: 'Резус-отрицательному реципиенту, которому раньше переливали Rh+ кровь, снова перелили Rh+ кровь. Что опасно?', qEn: 'An Rh− recipient previously given Rh+ blood receives Rh+ blood again. What is the danger?',
    opts: ['Гемолитическая трансфузионная реакция из-за анти-D антител', 'Ничего: врождённых анти-D нет', 'Тромбоцитоз', 'Сдвиг формулы вправо'],
    optsEn: ['Haemolytic transfusion reaction due to anti-D antibodies', 'Nothing: there are no natural anti-D', 'Thrombocytosis', 'Right shift of the differential'], ok: 0,
    why: 'Первое переливание иммунизировало реципиента; при повторном анти-D разрушают перелитые эритроциты.', whyEn: 'The first transfusion immunised the recipient; on the second one anti-D destroy the transfused red cells.' },
];

/* ===================== 2. КАМЕРА ГОРЯЕВА ===================== */
// Сетка: 15×15 = 225 больших квадратов со стороной 1/5 мм; 25 разделены на 16 малых (сторона 1/20 мм),
// 100 — разделены на полоски, 100 — пустые. Глубина камеры 0,1 мм. Объём над малым квадратом 1/4000 мм³.
// В модели «разделённые» строки и столбцы — каждый третий (1, 4, 7, 10, 13). ПРОВЕРИТЬ по реальной камере.
export const GORYAEV = { big: 200, small: 50, n: 15, depthMm: 0.1, divEvery: 3, divOffset: 1 };

export const COUNT_MODES = {
  rbc: {
    ru: 'Эритроциты', en: 'Red blood cells', dilution: 200, smallSquares: 80, bigSquares: 5,
    fluid: '3 % NaCl (или 0,9 %) — разведение 1:200 в смесителе для эритроцитов', fluidEn: '3 % NaCl (or 0.9 %) — 1:200 dilution in the red-cell mixer',
    formula: 'X = A × 4000 × 200 / 80', // результат в 1 мкл; ×10⁶ мкл в 1 л → ×10¹²/л после деления на 10⁶
    where: 'Считать в 5 больших квадратах (80 малых), расположенных по диагонали.', whereEn: 'Count in 5 large squares (80 small ones) along the diagonal.',
    // сценарии концентрации (×10¹²/л)
    scenarios: [
      { id: 'norm', w: 5, ru: 'норма', en: 'normal' },
      { id: 'low', w: 2, ru: 'эритропения (анемия)', en: 'erythropenia (anaemia)', range: [2.5, 3.4] },
      { id: 'high', w: 1, ru: 'эритроцитоз', en: 'erythrocytosis', range: [5.4, 6.4] },
    ],
  },
  wbc: {
    ru: 'Лейкоциты', en: 'White blood cells', dilution: 20, smallSquares: 1600, bigSquares: 100,
    fluid: '3–5 % уксусная кислота, подкрашенная метиленовым синим (жидкость Тюрка), — разведение 1:20; эритроциты гемолизируются', fluidEn: '3–5 % acetic acid tinted with methylene blue (Türk\'s fluid), 1:20 dilution; red cells are lysed',
    formula: 'X = A × 4000 × 20 / 1600',
    where: 'Считать в 100 больших квадратах (1600 малых) — неразделённых, по всей сетке.', whereEn: 'Count in 100 large squares (1600 small ones) — the undivided squares across the grid.',
    scenarios: [
      { id: 'norm', w: 5, ru: 'норма', en: 'normal' },
      { id: 'low', w: 2, ru: 'лейкопения', en: 'leukopenia', range: [2.2, 3.4] },
      { id: 'high', w: 2, ru: 'лейкоцитоз', en: 'leukocytosis', range: [11, 16] },
    ],
  },
};
// Допуск при проверке: подсчёт A — ±8 % (не меньше ±3 клеток); расчёт X по своему A — ±1 %
export const COUNT_TOL = { countRel: 0.08, countAbs: 3, calcRel: 0.01 };
export const EGOROV_RULE = {
  ru: '<b>Правило Егорова</b>: клетки внутри квадрата и лежащие на его <b>левой и верхней</b> границах считают; лежащие на <b>правой и нижней</b> — не считают (они относятся к соседним квадратам). Так ни одна клетка не будет посчитана дважды.',
  en: '<b>Egorov\'s rule</b>: count cells inside the square and those lying on its <b>left and upper</b> borders; do not count those on the <b>right and lower</b> borders (they belong to the neighbouring squares). Thus no cell is counted twice.',
};

/* ===================== 3. МАЗОК, ЛЕЙКОЦИТАРНАЯ ФОРМУЛА ===================== */
// size — диаметр, мкм; draw-параметры в коде раздела. Описания по русским учебникам (ПРОВЕРИТЬ).
export const CELLS = [
  { id: 'rbc', ru: 'Эритроцит', en: 'Erythrocyte', la: 'erythrocytus', size: '7–8 мкм', sizeEn: '7–8 µm',
    look: 'Безъядерный двояковогнутый диск, розово-оранжевый (оксифильный), с просветлением в центре.', lookEn: 'Anucleate biconcave disc, pinkish-orange (oxyphilic), with central pallor.',
    fn: 'Перенос O₂ и CO₂ (гемоглобин), буферная функция; живёт около 120 сут.', fnEn: 'Carries O₂ and CO₂ (haemoglobin), buffering; lives about 120 days.' },
  { id: 'plt', ru: 'Тромбоцит (кровяная пластинка)', en: 'Platelet', la: 'thrombocytus', size: '2–4 мкм', sizeEn: '2–4 µm',
    look: 'Мелкие безъядерные фрагменты цитоплазмы мегакариоцита: светлая голубоватая периферия и фиолетовая зернистость в центре; часто лежат кучками.', lookEn: 'Small anucleate fragments of megakaryocyte cytoplasm: pale bluish rim and violet granules in the centre; often in clumps.',
    fn: 'Сосудисто-тромбоцитарный гемостаз (адгезия, агрегация), выделение факторов свёртывания, ретракция сгустка; ангиотрофическая функция. Живут 7–10 сут.', fnEn: 'Primary haemostasis (adhesion, aggregation), release of clotting factors, clot retraction; angiotrophic role. Live 7–10 days.' },
  { id: 'band', ru: 'Палочкоядерный нейтрофил', en: 'Band neutrophil', la: 'neutrophilus bacillonuclearis', size: '10–12 мкм', sizeEn: '10–12 µm',
    look: 'Ядро в виде изогнутой палочки или подковы (буквы S, C), не разделено на сегменты; цитоплазма розово-сиреневая с мелкой пылевидной зернистостью.', lookEn: 'Nucleus a curved rod or horseshoe (S or C shape), not segmented; pinkish-lilac cytoplasm with fine dust-like granules.',
    fn: 'Молодая форма нейтрофила. Рост доли палочкоядерных — «сдвиг формулы влево» (острое бактериальное воспаление).', fnEn: 'Young neutrophil. An increase is a "left shift" (acute bacterial inflammation).' },
  { id: 'seg', ru: 'Сегментоядерный нейтрофил', en: 'Segmented neutrophil', la: 'neutrophilus segmentonuclearis', size: '10–12 мкм', sizeEn: '10–12 µm',
    look: 'Ядро из 3–5 сегментов, соединённых тонкими перемычками; цитоплазма бледно-розовая с мелкой нейтрофильной зернистостью.', lookEn: 'Nucleus of 3–5 lobes joined by thin strands; pale pink cytoplasm with fine neutrophilic granules.',
    fn: 'Фагоцитоз бактерий («микрофаги»), первая линия неспецифической защиты; самая многочисленная группа лейкоцитов.', fnEn: 'Phagocytosis of bacteria ("microphages"), first line of innate defence; the most numerous white cells.' },
  { id: 'eos', ru: 'Эозинофил', en: 'Eosinophil', la: 'eosinophilus', size: '12–14 мкм', sizeEn: '12–14 µm',
    look: 'Ядро чаще из 2 сегментов («очки»); цитоплазма заполнена крупной, равномерной, ярко-оранжево-красной зернистостью.', lookEn: 'Nucleus usually bilobed ("spectacles"); cytoplasm packed with large, uniform, bright orange-red granules.',
    fn: 'Противопаразитарная (гельминты) и противоаллергическая защита: инактивируют гистамин, участвуют в аллергических реакциях.', fnEn: 'Defence against parasites (helminths) and in allergy: inactivate histamine, take part in allergic reactions.' },
  { id: 'baso', ru: 'Базофил', en: 'Basophil', la: 'basophilus', size: '8–10 мкм', sizeEn: '8–10 µm',
    look: 'Крупная тёмно-фиолетовая (метахроматическая) зернистость разного размера, часто прикрывает ядро; ядро слабо сегментировано.', lookEn: 'Coarse dark purple (metachromatic) granules of varying size, often covering the nucleus; nucleus weakly lobed.',
    fn: 'Содержат гистамин и гепарин; участвуют в аллергических реакциях немедленного типа, регулируют свёртывание и проницаемость сосудов.', fnEn: 'Contain histamine and heparin; involved in immediate allergic reactions, regulate clotting and vascular permeability.' },
  { id: 'lym', ru: 'Лимфоцит', en: 'Lymphocyte', la: 'lymphocytus', size: '7–10 мкм (малые), до 12 мкм', sizeEn: '7–10 µm (small), up to 12 µm',
    look: 'Крупное круглое плотное тёмно-фиолетовое ядро занимает почти всю клетку; узкий ободок базофильной (голубой) цитоплазмы.', lookEn: 'Large round dense dark-violet nucleus filling most of the cell; a narrow rim of basophilic (blue) cytoplasm.',
    fn: 'Специфический иммунитет: B-лимфоциты (антитела, гуморальный), T-лимфоциты (клеточный иммунитет, регуляция), NK-клетки.', fnEn: 'Adaptive immunity: B cells (antibodies, humoral), T cells (cellular immunity, regulation), NK cells.' },
  { id: 'mono', ru: 'Моноцит', en: 'Monocyte', la: 'monocytus', size: '14–20 мкм', sizeEn: '14–20 µm',
    look: 'Самая крупная клетка мазка; ядро бобовидное или подковообразное, рыхлое; обильная серо-голубая («дымчатая») цитоплазма.', lookEn: 'The largest cell in the smear; bean- or horseshoe-shaped loose nucleus; abundant grey-blue ("smoky") cytoplasm.',
    fn: 'Фагоцитоз («макрофаги»), в тканях превращаются в макрофаги; представление антигена лимфоцитам.', fnEn: 'Phagocytosis ("macrophages"); become tissue macrophages; present antigen to lymphocytes.' },
];
export const WBC_TYPES = ['band', 'seg', 'eos', 'baso', 'lym', 'mono'];

// Сценарии мазка для подсчёта формулы (доли, %; сумма 100). note — что должен увидеть студент.
export const SMEAR_CASES = [
  { id: 'norm', ru: 'норма', en: 'normal', f: { band: 3, seg: 60, eos: 2.5, baso: 0.5, lym: 28, mono: 6 } },
  { id: 'left', ru: 'нейтрофилёз со сдвигом влево (острое бактериальное воспаление)', en: 'neutrophilia with left shift (acute bacterial inflammation)', f: { band: 14, seg: 68, eos: 1, baso: 0, lym: 12, mono: 5 } },
  { id: 'eos', ru: 'эозинофилия (аллергия, гельминтоз)', en: 'eosinophilia (allergy, helminths)', f: { band: 3, seg: 52, eos: 14, baso: 1, lym: 24, mono: 6 } },
  { id: 'lym', ru: 'лимфоцитоз (вирусная инфекция)', en: 'lymphocytosis (viral infection)', f: { band: 2, seg: 38, eos: 2, baso: 0, lym: 50, mono: 8 } },
  { id: 'mono', ru: 'моноцитоз (инфекционный мононуклеоз, хронические инфекции)', en: 'monocytosis (infectious mononucleosis, chronic infections)', f: { band: 2, seg: 46, eos: 2, baso: 0, lym: 32, mono: 18 } },
];
export const FORMULA_TOL = 5; // допуск расхождения с истинной формулой, процентных пунктов

export const SMEAR_METHOD = {
  ru: `<ol><li>Мазок окрашен по Романовскому–Гимзе; смотрят с иммерсией (×100).</li>
    <li>Поля просматривают по краю мазка зигзагом («меандром»), не возвращаясь к уже просмотренным.</li>
    <li>Каждый лейкоцит определяют и отмечают на счётчике; считают 100 (лучше 200) клеток.</li>
    <li>Число клеток каждого вида на 100 — это их процент (лейкоцитарная формула).</li></ol>`,
  en: `<ol><li>The smear is stained by Romanowsky–Giemsa and viewed under oil immersion (×100).</li>
    <li>Fields are scanned along the edge in a zigzag ("meander") without returning to fields already seen.</li>
    <li>Each white cell is identified and registered on the counter; count 100 (better 200) cells.</li>
    <li>The number of each type per 100 is its percentage (the differential count).</li></ol>`,
};

export const SMEAR_QUIZ = [
  { q: 'Палочкоядерных 14 %, есть юные формы, лейкоцитоз. Как называется изменение формулы?', qEn: 'Bands 14 %, metamyelocytes present, leukocytosis. What is this change called?',
    opts: ['Сдвиг влево', 'Сдвиг вправо', 'Эозинофилия', 'Лимфоцитоз'], optsEn: ['Left shift', 'Right shift', 'Eosinophilia', 'Lymphocytosis'], ok: 0,
    why: 'Увеличение молодых форм нейтрофилов (палочкоядерных, юных) — сдвиг влево (в таблице формулы молодые формы слева); типично для острой бактериальной инфекции.', whyEn: 'More young neutrophils (bands, metamyelocytes) is a left shift (young forms are on the left of the differential table); typical of acute bacterial infection.' },
  { q: 'Эозинофилов 15 %. Наиболее вероятная причина?', qEn: 'Eosinophils 15 %. Most likely cause?',
    opts: ['Аллергия или глистная инвазия', 'Острая бактериальная инфекция', 'Кровопотеря', 'Физическая нагрузка'], optsEn: ['Allergy or helminth infection', 'Acute bacterial infection', 'Blood loss', 'Physical exercise'], ok: 0,
    why: 'Эозинофилы участвуют в противопаразитарной защите и аллергических реакциях.', whyEn: 'Eosinophils act against parasites and in allergic reactions.' },
  { q: 'Преобладают сегментоядерные нейтрофилы с 5–6 сегментами, палочкоядерных мало. Это…', qEn: 'Mostly segmented neutrophils with 5–6 lobes, few bands. This is…',
    opts: ['Сдвиг вправо (гиперсегментация)', 'Сдвиг влево', 'Норма для новорождённого', 'Базофилия'], optsEn: ['Right shift (hypersegmentation)', 'Left shift', 'Normal for a newborn', 'Basophilia'], ok: 0,
    why: 'Преобладание старых, гиперсегментированных форм — сдвиг вправо (например, B₁₂-дефицитная анемия).', whyEn: 'Prevalence of old hypersegmented forms is a right shift (e.g. B₁₂ deficiency).' },
  { q: 'Самая крупная клетка в нормальном мазке крови:', qEn: 'The largest cell in a normal blood smear:',
    opts: ['Моноцит', 'Лимфоцит', 'Эритроцит', 'Базофил'], optsEn: ['Monocyte', 'Lymphocyte', 'Erythrocyte', 'Basophil'], ok: 0,
    why: 'Моноцит 14–20 мкм.', whyEn: 'Monocyte, 14–20 µm.' },
  { q: 'Лимфоцитов 52 % при нормальном общем числе лейкоцитов. Это…', qEn: 'Lymphocytes 52 % with a normal total WBC count. This is…',
    opts: ['Относительный лимфоцитоз', 'Абсолютный нейтрофилёз', 'Эозинофилия', 'Норма'], optsEn: ['Relative lymphocytosis', 'Absolute neutrophilia', 'Eosinophilia', 'Normal'], ok: 0,
    why: 'Процент выше нормы (19–37 %), но абсолютное число надо считать: доля × общее число лейкоцитов.', whyEn: 'The percentage is above normal (19–37 %), but the absolute number must be calculated: fraction × total WBC.' },
];

/* ===================== 4. ГЕМОСТАЗ И СОЭ ===================== */
// Каскад свёртывания: слоты схемы и фишки факторов. Номера — римские, как в учебниках.
export const FACTORS = [
  { id: 'XII', ru: 'XII — фактор Хагемана', en: 'XII — Hageman factor' },
  { id: 'XI', ru: 'XI — предшественник плазменного тромбопластина', en: 'XI — plasma thromboplastin antecedent' },
  { id: 'IX', ru: 'IX — фактор Кристмаса (антигемофильный глобулин B)', en: 'IX — Christmas factor (antihaemophilic factor B)' },
  { id: 'VIII', ru: 'VIII — антигемофильный глобулин A', en: 'VIII — antihaemophilic factor A' },
  { id: 'III', ru: 'III — тканевый фактор (тромбопластин)', en: 'III — tissue factor (thromboplastin)' },
  { id: 'VII', ru: 'VII — проконвертин', en: 'VII — proconvertin' },
  { id: 'X', ru: 'X — фактор Стюарта–Прауэра', en: 'X — Stuart–Prower factor' },
  { id: 'V', ru: 'V — проакцелерин', en: 'V — proaccelerin' },
  { id: 'II', ru: 'II — протромбин', en: 'II — prothrombin' },
  { id: 'I', ru: 'I — фибриноген', en: 'I — fibrinogen' },
  { id: 'XIII', ru: 'XIII — фибринстабилизирующий фактор', en: 'XIII — fibrin-stabilising factor' },
];
// Фазы коагуляционного гемостаза (по русским учебникам)
export const PHASES = [
  { ru: '1-я фаза: образование протромбиназы (внешний и внутренний пути)', en: 'Phase 1: formation of prothrombinase (extrinsic and intrinsic pathways)' },
  { ru: '2-я фаза: образование тромбина из протромбина', en: 'Phase 2: thrombin formation from prothrombin' },
  { ru: '3-я фаза: образование фибрина и его стабилизация', en: 'Phase 3: fibrin formation and stabilisation' },
];
// Сосудисто-тромбоцитарный гемостаз: правильный порядок этапов
export const PLATELET_STEPS = [
  { ru: 'Рефлекторный спазм повреждённых сосудов', en: 'Reflex spasm of injured vessels' },
  { ru: 'Адгезия тромбоцитов к коллагену (через фактор Виллебранда)', en: 'Platelet adhesion to collagen (via von Willebrand factor)' },
  { ru: 'Обратимая агрегация (АДФ, тромбоксан A₂)', en: 'Reversible aggregation (ADP, thromboxane A₂)' },
  { ru: 'Необратимая агрегация (тромбин)', en: 'Irreversible aggregation (thrombin)' },
  { ru: 'Ретракция тромбоцитарного тромба (тромбостенин)', en: 'Retraction of the platelet plug (thrombosthenin)' },
];
export const HEMO_QUIZ = [
  { q: 'Гемофилия A — дефицит фактора VIII. Какой путь свёртывания нарушен и какой тест удлинён?', qEn: 'Haemophilia A is factor VIII deficiency. Which pathway is impaired and which test is prolonged?',
    opts: ['Внутренний; АЧТВ (время свёртывания) удлинено, протромбиновое время в норме', 'Внешний; протромбиновое время удлинено', 'Сосудисто-тромбоцитарный; удлинено время кровотечения', 'Фибринолиз; ускорен'],
    optsEn: ['Intrinsic; aPTT (clotting time) prolonged, prothrombin time normal', 'Extrinsic; prothrombin time prolonged', 'Platelet; bleeding time prolonged', 'Fibrinolysis; accelerated'], ok: 0,
    why: 'VIIIa — кофактор IXa в теназном комплексе внутреннего пути; внешний путь (VII + тканевый фактор) не страдает, тромбоциты в норме — время кровотечения нормальное.', whyEn: 'VIIIa is the cofactor of IXa in the intrinsic tenase; the extrinsic path (VII + tissue factor) is intact and platelets are normal — bleeding time is normal.' },
  { q: 'Как действует варфарин (непрямой антикоагулянт)?', qEn: 'How does warfarin (an indirect anticoagulant) act?',
    opts: ['Антагонист витамина K: в печени снижается синтез факторов II, VII, IX, X', 'Активирует антитромбин III', 'Блокирует циклооксигеназу тромбоцитов', 'Растворяет фибрин'],
    optsEn: ['Vitamin K antagonist: the liver makes less factors II, VII, IX, X', 'Activates antithrombin III', 'Blocks platelet cyclo-oxygenase', 'Dissolves fibrin'], ok: 0,
    why: 'Витамин K нужен для γ-карбоксилирования факторов II, VII, IX, X (и белков C, S). Действие развивается за несколько суток, контроль — МНО (протромбиновое время).', whyEn: 'Vitamin K is needed for γ-carboxylation of II, VII, IX, X (and proteins C, S). The effect takes days; monitored by INR (prothrombin time).' },
  { q: 'Как действует гепарин (прямой антикоагулянт)?', qEn: 'How does heparin (a direct anticoagulant) act?',
    opts: ['Усиливает действие антитромбина III — инактивируются тромбин и фактор Xa', 'Снижает синтез протромбина в печени', 'Связывает ионы кальция', 'Усиливает агрегацию тромбоцитов'],
    optsEn: ['Potentiates antithrombin III — thrombin and Xa are inactivated', 'Reduces liver synthesis of prothrombin', 'Binds calcium ions', 'Enhances platelet aggregation'], ok: 0,
    why: 'Гепарин действует сразу, в том числе в пробирке; антидот — протамина сульфат; контроль — АЧТВ.', whyEn: 'Heparin acts immediately, also in vitro; antidote — protamine sulfate; monitored by aPTT.' },
  { q: 'Цитрат натрия в пробирке препятствует свёртыванию, потому что…', qEn: 'Sodium citrate prevents clotting in a tube because it…',
    opts: ['связывает ионы Ca²⁺ (фактор IV)', 'разрушает тромбоциты', 'активирует плазмин', 'блокирует витамин K'], optsEn: ['binds Ca²⁺ ions (factor IV)', 'destroys platelets', 'activates plasmin', 'blocks vitamin K'], ok: 0,
    why: 'Ca²⁺ нужен почти на всех этапах каскада. На этом основано взятие крови для СОЭ по Панченкову (5 % цитрат натрия).', whyEn: 'Ca²⁺ is needed at almost every step. This is why 5 % sodium citrate is used for Panchenkov\'s ESR.' },
  { q: 'Аспирин удлиняет время кровотечения, потому что…', qEn: 'Aspirin prolongs bleeding time because it…',
    opts: ['необратимо блокирует циклооксигеназу тромбоцитов — меньше тромбоксана A₂, слабее агрегация', 'снижает синтез фибриногена', 'является антагонистом витамина K', 'активирует антитромбин III'],
    optsEn: ['irreversibly blocks platelet cyclo-oxygenase — less thromboxane A₂, weaker aggregation', 'reduces fibrinogen synthesis', 'antagonises vitamin K', 'activates antithrombin III'], ok: 0,
    why: 'Сосудисто-тромбоцитарный гемостаз ослаблен на время жизни тромбоцитов (7–10 сут).', whyEn: 'Primary haemostasis is weakened for the platelet lifespan (7–10 days).' },
  { q: 'Тромбоцитов 40 ×10⁹/л. Какой показатель изменится в первую очередь?', qEn: 'Platelets 40 ×10⁹/L. Which index changes first?',
    opts: ['Удлинится время кровотечения (по Дюке)', 'Удлинится протромбиновое время', 'Снизится фибриноген', 'Ускорится СОЭ'], optsEn: ['Bleeding time (Duke) is prolonged', 'Prothrombin time is prolonged', 'Fibrinogen falls', 'ESR rises'], ok: 0,
    why: 'Время кровотечения отражает сосудисто-тромбоцитарный гемостаз.', whyEn: 'Bleeding time reflects primary (platelet) haemostasis.' },
];

// СОЭ по Панченкову: капилляр 100 мм; кровь с 5 % цитратом натрия в соотношении 4:1; читают через 1 ч.
export const ESR_METHOD = {
  ru: 'Капилляр Панченкова промывают 5 % раствором цитрата натрия, набирают цитрат до метки «Р» (50), выдувают в пробирку, затем дважды набирают кровь до метки «К» (0) — соотношение цитрата и крови 1:4. Смесь набирают до «0», ставят капилляр строго вертикально в штатив. Через 1 ч измеряют высоту столбика прозрачной плазмы над эритроцитами (мм).',
  en: 'Panchenkov\'s capillary is rinsed with 5 % sodium citrate, citrate is drawn to the "P" (50) mark and blown into a tube, then blood is drawn twice to the "K" (0) mark — citrate to blood 1:4. The mixture is drawn to "0" and the capillary is set strictly vertical. After 1 h the height of the clear plasma column above the red cells is measured (mm).',
};
export const ESR_CASES = [
  { id: 'norm', w: 4, ru: 'здоров', en: 'healthy' },
  { id: 'infl', w: 2, ru: 'острое воспаление (↑ фибриноген, ↑ глобулины)', en: 'acute inflammation (↑ fibrinogen, ↑ globulins)', range: [25, 45] },
  { id: 'preg', w: 1, sex: 'f', ru: 'беременность (II–III триместр)', en: 'pregnancy (2nd–3rd trimester)', range: [20, 40] },
  { id: 'poly', w: 1, ru: 'эритроцитоз (СОЭ замедлена)', en: 'erythrocytosis (ESR slowed)', range: [0, 1] },
];
export const ESR_QUIZ = [
  { q: 'Что ускоряет СОЭ?', qEn: 'What increases ESR?',
    opts: ['Рост фибриногена и глобулинов в плазме (образование «монетных столбиков»)', 'Рост альбуминов', 'Увеличение числа эритроцитов', 'Повышение вязкости крови'],
    optsEn: ['More fibrinogen and globulins in plasma (rouleaux formation)', 'More albumin', 'More red cells', 'Higher blood viscosity'], ok: 0,
    why: 'Крупные белки снижают заряд (ζ-потенциал) эритроцитов, те склеиваются в столбики и оседают быстрее. Альбумины и эритроцитоз замедляют СОЭ.', whyEn: 'Large proteins reduce the red cells\' surface charge (zeta potential); cells form rouleaux and settle faster. Albumin and erythrocytosis slow ESR.' },
  { q: 'Почему норма СОЭ у женщин выше, чем у мужчин?', qEn: 'Why is the normal ESR higher in women than in men?',
    opts: ['Меньше эритроцитов и больше фибриногена в плазме', 'Больше эритроцитов', 'Больше альбуминов', 'Из-за более высокой температуры тела'],
    optsEn: ['Fewer red cells and more fibrinogen in plasma', 'More red cells', 'More albumin', 'Higher body temperature'], ok: 0,
    why: 'При меньшем гематокрите эритроциты оседают свободнее.', whyEn: 'With a lower haematocrit red cells settle more freely.' },
];
// Гематокрит: центрифугирование гепаринизированной крови, доля форменных элементов (%)
export const HCT_TEXT = {
  ru: 'Гематокрит — доля объёма крови, приходящаяся на форменные элементы (в основном эритроциты). Кровь с антикоагулянтом центрифугируют в градуированном капилляре (гематокритной трубке); эритроциты оседают вниз, над ними тонкий беловатый слой лейкоцитов и тромбоцитов, сверху плазма.',
  en: 'Haematocrit is the fraction of blood volume occupied by formed elements (mostly red cells). Anticoagulated blood is centrifuged in a graduated capillary (haematocrit tube); red cells settle at the bottom, above them a thin whitish layer of white cells and platelets ("buffy coat"), plasma on top.',
};

// Осмотическая резистентность: пробирки с NaCl, %. Модель гемолиза — плавный переход между
// началом (minRes) и полным гемолизом (maxRes) для выбранного типа эритроцитов.
export const OSMO_TUBES = [0.9, 0.7, 0.6, 0.5, 0.46, 0.42, 0.38, 0.34, 0.3, 0];
// start — концентрация, ниже которой начинается гемолиз; full — при ней и ниже гемолиз полный (модель)
export const OSMO_PATIENTS = [
  { id: 'norm', ru: 'Здоровый человек', en: 'Healthy person', start: 0.47, full: 0.34, res: 'norm' },
  { id: 'sphero', ru: 'Наследственный микросфероцитоз', en: 'Hereditary spherocytosis', start: 0.66, full: 0.46, res: 'low' },
  { id: 'target', ru: 'Талассемия (мишеневидные эритроциты)', en: 'Thalassaemia (target cells)', start: 0.40, full: 0.30, res: 'high' },
];

// Нарушения гемостаза для схемы каскада: какие звенья выпадают и какие пробы меняются.
// tests: aptt — АЧТВ (внутренний путь), pt — протромбиновое время / МНО (внешний путь), bt — время кровотечения (тромбоциты).
// Значения: 0 — норма, 1 — удлинено, 2 — резко удлинено.
export const DEFICITS = [
  { id: 'none', ru: 'Норма', en: 'Normal', blocked: [], tests: { aptt: 0, pt: 0, bt: 0 },
    note: 'Все звенья работают.', noteEn: 'All steps work.' },
  { id: 'VIII', ru: 'Гемофилия A (дефицит VIII)', en: 'Haemophilia A (factor VIII deficiency)', blocked: ['VIII'], tests: { aptt: 2, pt: 0, bt: 0 },
    note: 'Выпадает кофактор IXa во внутреннем пути: мало Xa по этому пути. Кровоизлияния в суставы и мышцы. Наследование сцеплено с X-хромосомой.', noteEn: 'The cofactor of IXa in the intrinsic path is missing: little Xa via this path. Bleeding into joints and muscles. X-linked inheritance.' },
  { id: 'IX', ru: 'Гемофилия B (дефицит IX)', en: 'Haemophilia B (factor IX deficiency)', blocked: ['IX'], tests: { aptt: 2, pt: 0, bt: 0 },
    note: 'Внутренний путь прерван на факторе IX; картина как при гемофилии A.', noteEn: 'The intrinsic path stops at factor IX; the picture is like haemophilia A.' },
  { id: 'VII', ru: 'Дефицит VII', en: 'Factor VII deficiency', blocked: ['VII'], tests: { aptt: 0, pt: 2, bt: 0 },
    note: 'Нарушен внешний путь: удлинено протромбиновое время при нормальном АЧТВ.', noteEn: 'The extrinsic path is impaired: prolonged prothrombin time with normal aPTT.' },
  { id: 'warf', ru: 'Варфарин (антагонист витамина K)', en: 'Warfarin (vitamin K antagonist)', blocked: ['II', 'VII', 'IX', 'X'], tests: { aptt: 1, pt: 2, bt: 0 },
    note: 'В печени синтезируются неактивные (некарбоксилированные) факторы II, VII, IX, X. Первым снижается VII (самый короткий период полужизни) — поэтому контроль по протромбиновому времени / МНО.', noteEn: 'The liver makes inactive (non-carboxylated) II, VII, IX, X. VII falls first (shortest half-life) — hence monitoring by prothrombin time / INR.' },
  { id: 'hep', ru: 'Гепарин (через антитромбин III)', en: 'Heparin (via antithrombin III)', blocked: ['X', 'II'], tests: { aptt: 2, pt: 1, bt: 0 },
    note: 'Комплекс гепарин–антитромбин III инактивирует тромбин (IIa) и Xa (а также IXa, XIa, XIIa). Контроль — АЧТВ.', noteEn: 'The heparin–antithrombin III complex inactivates thrombin (IIa) and Xa (also IXa, XIa, XIIa). Monitored by aPTT.' },
  { id: 'plt', ru: 'Тромбоцитопения', en: 'Thrombocytopenia', blocked: [], platelets: true, tests: { aptt: 0, pt: 0, bt: 2 },
    note: 'Страдает сосудисто-тромбоцитарный гемостаз: удлинено время кровотечения, нарушена ретракция сгустка; плазменные пробы в норме.', noteEn: 'Primary haemostasis is impaired: prolonged bleeding time, poor clot retraction; plasma tests are normal.' },
];
export const OSMO_TEXT = {
  ru: '<b>Осмотическая резистентность</b> — устойчивость эритроцитов к гипотоническим растворам. В изотоническом растворе (0,9 % NaCl) эритроциты не меняются; в гипотоническом вода входит в клетку, она набухает до шара и при растяжении мембраны гемолизируется. <b>Минимальная резистентность</b> — концентрация, при которой начинается гемолиз (норма 0,46–0,48 % NaCl), <b>максимальная</b> — при которой гемолизируются все эритроциты (0,32–0,34 %). Полный гемолиз даёт прозрачную красную «лаковую кровь»; без гемолиза эритроциты оседают, а надосадочная жидкость бесцветна.',
  en: '<b>Osmotic resistance</b> is the ability of red cells to withstand hypotonic solutions. In isotonic saline (0.9 % NaCl) red cells do not change; in hypotonic saline water enters, the cell swells into a sphere and lyses when the membrane is overstretched. <b>Minimal resistance</b> is the concentration at which haemolysis begins (normal 0.46–0.48 % NaCl); <b>maximal resistance</b> — at which all red cells lyse (0.32–0.34 %). Complete haemolysis gives clear red "lacquer blood"; without haemolysis the cells settle and the supernatant is colourless.',
};
