// ПРОВЕРИТЬ ПРЕПОДАВАТЕЛЮ.
// Раздел «Нервная система»: всё содержание (звенья дуги, опыты, уровни замыкания рефлексов, задачи, эффекты
// вегетативной нервной системы и препаратов, параметры моделей) составлено Claude (ИИ) по русским учебникам
// нормальной физиологии (Судаков, Агаджанян, Ткаченко, Покровский) и неврологии (Гусев) — по памяти.
// Числа в моделях (время по Тюрку, амплитуды ВПСП, ЧСС, диаметр зрачка и т. д.) — учебные, НЕ результаты измерений.
// Поправить легко: меняйте значения ниже, код раздела (js/sec/neuro.js) их просто читает.

// ---------- 1. Рефлекторная дуга ----------

/** Звенья полисинаптической (сгибательной) дуги — порядок важен (режим «Собери дугу»). */
export const ARC_LINKS = [
  { id: 'rec', ru: 'Рецептор (кожа)', en: 'Receptor (skin)',
    desc: 'Свободные нервные окончания и рецепторы кожи: преобразуют энергию раздражителя (кислота) в нервный импульс.',
    descEn: 'Free nerve endings and skin receptors transduce the stimulus (acid) into nerve impulses.' },
  { id: 'aff', ru: 'Афферентный (чувствительный) нейрон', en: 'Afferent (sensory) neuron',
    desc: 'Псевдоуниполярный нейрон: тело лежит в спинномозговом ганглии, центральный отросток входит в спинной мозг через задний корешок.',
    descEn: 'Pseudounipolar neuron: its cell body lies in the spinal (dorsal root) ganglion; the central process enters the cord through the dorsal root.' },
  { id: 'int', ru: 'Вставочный нейрон', en: 'Interneuron',
    desc: 'Лежит в сером веществе (задний рог, промежуточная зона). Переключает возбуждение на мотонейрон; в сгибательной дуге таких нейронов несколько.',
    descEn: 'Lies in the grey matter (dorsal horn, intermediate zone) and relays excitation to the motor neuron; the flexor arc contains several of them.' },
  { id: 'mn', ru: 'Мотонейрон переднего рога', en: 'Anterior horn motor neuron',
    desc: 'α-мотонейрон переднего рога — эфферентный нейрон дуги; «общий конечный путь» (Шеррингтон).',
    descEn: 'The α-motor neuron of the anterior (ventral) horn is the efferent neuron of the arc — the "final common path" (Sherrington).' },
  { id: 'vr', ru: 'Передний корешок (двигательное волокно)', en: 'Ventral root (motor fibre)',
    desc: 'Аксоны мотонейронов выходят из спинного мозга в составе переднего корешка и идут к мышце в спинномозговом нерве.',
    descEn: 'Motor neuron axons leave the cord in the ventral root and run to the muscle in the spinal nerve.' },
  { id: 'eff', ru: 'Эффектор (скелетная мышца)', en: 'Effector (skeletal muscle)',
    desc: 'Мышца-сгибатель сокращается — лапка отдёргивается.',
    descEn: 'The flexor muscle contracts and the limb is withdrawn.' },
];

/** Звенья моносинаптической (коленной) дуги — для режима «Схема». Вставочного нейрона нет. */
export const ARC_MONO = [
  { id: 'rec', ru: 'Рецептор: мышечное веретено', en: 'Receptor: muscle spindle',
    desc: 'Рецептор растяжения внутри самой мышцы. Удар молоточком по сухожилию растягивает мышцу и её веретёна.',
    descEn: 'A stretch receptor inside the muscle itself. A hammer tap on the tendon stretches the muscle and its spindles.' },
  { id: 'aff', ru: 'Афферентный нейрон (волокно Ia)', en: 'Afferent neuron (Ia fibre)',
    desc: 'Тело — в спинномозговом ганглии. Толстое миелиновое волокно Ia (70–120 м/с) входит через задний корешок и образует синапс прямо на мотонейроне.',
    descEn: 'Cell body in the spinal ganglion. The thick myelinated Ia fibre (70–120 m/s) enters through the dorsal root and synapses directly on the motor neuron.' },
  { id: 'mn', ru: 'α-мотонейрон переднего рога', en: 'Anterior horn α-motor neuron',
    desc: 'Единственный центральный синапс — поэтому дуга моносинаптическая и центральное время рефлекса минимально (одна синаптическая задержка).',
    descEn: 'The only central synapse — hence a monosynaptic arc with the shortest central reflex time (one synaptic delay).' },
  { id: 'vr', ru: 'Передний корешок (двигательное волокно)', en: 'Ventral root (motor fibre)',
    desc: 'Аксоны α-мотонейронов идут к той же мышце.', descEn: 'α-motor neuron axons run back to the same muscle.' },
  { id: 'eff', ru: 'Эффектор: та же мышца', en: 'Effector: the same muscle',
    desc: 'Сокращается мышца, в которой раздражены веретёна (при коленном рефлексе — четырёхглавая мышца бедра): голень разгибается.',
    descEn: 'The muscle whose spindles were stretched contracts (in the knee jerk, the quadriceps): the leg extends.' },
];

/** Пять звеньев рефлекторной дуги (классическое деление). */
export const ARC_FIVE = {
  ru: 'Классически выделяют 5 звеньев: рецептор → афферентное звено → центральное звено (вставочные нейроны) → эфферентное звено → эффектор. Шестое звено — обратная афферентация от эффектора (рефлекторное кольцо, П. К. Анохин).',
  en: 'Classically the arc has 5 links: receptor → afferent link → central link (interneurons) → efferent link → effector. A sixth link is feedback from the effector (the reflex ring, P. K. Anokhin).',
};

/** Опыты на спинальной лягушке (рефлекс по Тюрку). block — где прерывается проведение. */
export const EXPERIMENTS = [
  { id: 'novo', block: 'receptor', ru: 'Новокаин на кожу лапки', en: 'Novocaine on the skin of the foot',
    expl: 'Новокаин (местный анестетик) блокирует натриевые каналы в рецепторах и окончаниях кожи: возбуждение не возникает, рефлекса нет. Если раздражать другую лапку — рефлекс есть.',
    explEn: 'Novocaine (a local anaesthetic) blocks sodium channels in the skin receptors and nerve endings: no impulses arise, no reflex. Stimulating the other foot still evokes the reflex.' },
  { id: 'dorsal', block: 'dorsal', ru: 'Перерезать задний корешок', en: 'Cut the dorsal root',
    expl: 'Прервано афферентное звено: импульсы от рецепторов не доходят до спинного мозга — рефлекса нет, чувствительность конечности утрачена. Мышца при этом способна сокращаться (проверьте раздражением переднего корешка).',
    explEn: 'The afferent link is interrupted: impulses from the receptors do not reach the cord — no reflex, the limb loses sensation. The muscle can still contract (check by stimulating the ventral root).' },
  { id: 'ventral', block: 'ventral', ru: 'Перерезать передний корешок', en: 'Cut the ventral root',
    expl: 'Прервано эфферентное звено: импульс доходит до спинного мозга и мотонейрона, но не доходит до мышцы — рефлекса нет (двигательный паралич). Раздражение периферического отрезка переднего корешка вызывает сокращение мышцы.',
    explEn: 'The efferent link is interrupted: the impulse reaches the cord and the motor neuron but not the muscle — no reflex (motor paralysis). Stimulating the peripheral stump of the ventral root makes the muscle contract.' },
  { id: 'cord', block: 'center', ru: 'Разрушить спинной мозг (зондом)', en: 'Destroy the spinal cord (probe)',
    expl: 'Разрушено центральное звено (вставочные нейроны и мотонейроны): все спинальные рефлексы исчезают. Рецепторы, нервы и мышцы сохранны.',
    explEn: 'The central link (interneurons and motor neurons) is destroyed: all spinal reflexes disappear. Receptors, nerves and muscles are intact.' },
  { id: 'strych', block: null, ru: 'Стрихнин (в лимфатический мешок)', en: 'Strychnine (into the lymph sac)',
    expl: 'Стрихнин блокирует глициновые рецепторы тормозных синапсов (постсинаптическое торможение, в т. ч. клетки Реншоу). Торможение выключено: возбуждение иррадиирует по спинному мозгу — на слабое раздражение возникают генерализованные судороги, время рефлекса укорачивается.',
    explEn: 'Strychnine blocks glycine receptors at inhibitory synapses (postsynaptic inhibition, including Renshaw cells). With inhibition switched off, excitation irradiates through the cord: a weak stimulus evokes generalized convulsions and the reflex time shortens.' },
];

/** Время рефлекса по Тюрку (лапку погружают в 0,5% раствор серной кислоты), секунды — учебная модель. */
export const TURCK = {
  acid: { ru: '0,5% раствор серной кислоты (H₂SO₄)', en: '0.5% sulfuric acid (H₂SO₄)' },
  normal: 6,       // с — норма модели (в практикуме обычно несколько секунд)
  strychnine: 1.5, // с — стрихнин: укорочение
  wait: 30,        // с — столько ждём, если ответа нет
};

/** Время рефлекса у человека — модель: проведение + синаптические задержки. Длины для роста 175 см. */
export const REFLEX_TIME = {
  synDelay: 0.5,   // мс — задержка в одном центральном синапсе (учебники: 0,2–0,5 мс; округлено)
  nmjDelay: 0.5,   // мс — нервно-мышечная задержка (модель)
  refHeight: 175,  // см — рост, для которого заданы длины путей
  mono: { ru: 'Коленный (моносинаптический)', en: 'Knee jerk (monosynaptic)',
    affLen: 0.65, affV: 75, affFibre: { ru: 'Ia (Aα), 70–120 м/с', en: 'Ia (Aα), 70–120 m/s' },
    effLen: 0.65, effV: 65, synapses: 1 },
  poly: { ru: 'Сгибательный (защитный, полисинаптический)', en: 'Flexor withdrawal (polysynaptic)',
    affLen: 1.0, affV: 15, affFibre: { ru: 'Aδ (болевые), 12–30 м/с', en: 'Aδ (pain), 12–30 m/s' },
    effLen: 0.9, effV: 65, synapses: 3 },
  note: { ru: 'Сравните: главный вклад в разницу — медленные болевые волокна и более длинный путь; каждый лишний синапс добавляет ≈0,5 мс. Время рефлекса у лягушки по Тюрку измеряется секундами: большая часть его — время, пока слабое химическое раздражение «суммируется» в рецепторах и центре.',
    en: 'Compare: most of the difference comes from slow pain fibres and the longer path; each extra synapse adds ≈0.5 ms. Turck\'s reflex time in the frog is measured in seconds: most of it is the time a weak chemical stimulus needs to summate in the receptors and the centre.' },
};

// ---------- 2. Рефлексы человека ----------

/** Сегменты спинного мозга по порядку (для «линейки» сегментов). */
export const SEGMENTS = [
  ...Array.from({ length: 8 }, (_, i) => `C${i + 1}`),
  ...Array.from({ length: 12 }, (_, i) => `Th${i + 1}`),
  ...Array.from({ length: 5 }, (_, i) => `L${i + 1}`),
  ...Array.from({ length: 5 }, (_, i) => `S${i + 1}`),
];

/**
 * Рефлексы. seg — [первый, последний] сегмент; brain — замыкание в стволе мозга.
 * Где учебники расходятся — поле alt.
 */
export const REFLEXES = [
  { id: 'knee', type: 'mono', seg: ['L2', 'L4'],
    ru: 'Коленный', en: 'Knee (patellar) jerk',
    segRu: 'L2–L4', alt: 'Во многих учебниках физиологии — L3–L4 (или L2–L4); в неврологии (Гусев) — L2–L4.',
    altEn: 'Many physiology textbooks give L3–L4 (or L2–L4); Russian neurology texts (Gusev) give L2–L4.',
    stim: 'Удар молоточком по сухожилию четырёхглавой мышцы ниже надколенника', stimEn: 'A tap with the hammer on the quadriceps tendon below the patella',
    rec: 'Мышечные веретёна четырёхглавой мышцы бедра', recEn: 'Muscle spindles of the quadriceps',
    nerve: 'Бедренный нерв (n. femoralis)', nerveEn: 'Femoral nerve (n. femoralis)',
    resp: 'Разгибание голени', respEn: 'Extension of the leg at the knee' },
  { id: 'ankle', type: 'mono', seg: ['S1', 'S2'],
    ru: 'Ахиллов (пяточный)', en: 'Ankle (Achilles) jerk',
    segRu: 'S1–S2', alt: 'Иногда указывают L5–S2.', altEn: 'Sometimes given as L5–S2.',
    stim: 'Удар молоточком по пяточному (ахиллову) сухожилию', stimEn: 'A tap on the Achilles (calcaneal) tendon',
    rec: 'Мышечные веретёна трёхглавой мышцы голени', recEn: 'Muscle spindles of the triceps surae',
    nerve: 'Большеберцовый нерв (ветвь седалищного)', nerveEn: 'Tibial nerve (branch of the sciatic)',
    resp: 'Подошвенное сгибание стопы', respEn: 'Plantar flexion of the foot' },
  { id: 'biceps', type: 'mono', seg: ['C5', 'C6'],
    ru: 'С двуглавой мышцы плеча (сгибательно-локтевой)', en: 'Biceps jerk (flexor elbow reflex)',
    segRu: 'C5–C6', alt: '', altEn: '',
    stim: 'Удар по сухожилию двуглавой мышцы в локтевом сгибе', stimEn: 'A tap on the biceps tendon in the elbow fold',
    rec: 'Мышечные веретёна двуглавой мышцы плеча', recEn: 'Muscle spindles of the biceps brachii',
    nerve: 'Мышечно-кожный нерв', nerveEn: 'Musculocutaneous nerve',
    resp: 'Сгибание предплечья в локтевом суставе', respEn: 'Flexion of the forearm at the elbow' },
  { id: 'triceps', type: 'mono', seg: ['C7', 'C8'],
    ru: 'С трёхглавой мышцы плеча (разгибательно-локтевой)', en: 'Triceps jerk (extensor elbow reflex)',
    segRu: 'C7–C8', alt: 'В англоязычных руководствах чаще C6–C7 (C7).', altEn: 'English-language texts often give C6–C7 (C7).',
    stim: 'Удар по сухожилию трёхглавой мышцы над локтевым отростком', stimEn: 'A tap on the triceps tendon above the olecranon',
    rec: 'Мышечные веретёна трёхглавой мышцы плеча', recEn: 'Muscle spindles of the triceps brachii',
    nerve: 'Лучевой нерв', nerveEn: 'Radial nerve',
    resp: 'Разгибание предплечья', respEn: 'Extension of the forearm' },
  { id: 'abdU', type: 'poly', seg: ['Th7', 'Th8'],
    ru: 'Брюшной верхний', en: 'Upper abdominal reflex',
    segRu: 'Th7–Th8', alt: '', altEn: '',
    stim: 'Штриховое раздражение кожи живота вдоль рёберной дуги', stimEn: 'Stroking the abdominal skin along the costal margin',
    rec: 'Рецепторы кожи живота', recEn: 'Skin receptors of the abdomen',
    nerve: 'Межрёберные нервы', nerveEn: 'Intercostal nerves',
    resp: 'Сокращение мышц живота на стороне раздражения (пупок смещается в сторону штриха)', respEn: 'Contraction of the abdominal muscles on the stimulated side (the navel moves toward the stroke)' },
  { id: 'abdM', type: 'poly', seg: ['Th9', 'Th10'],
    ru: 'Брюшной средний', en: 'Middle abdominal reflex',
    segRu: 'Th9–Th10', alt: '', altEn: '',
    stim: 'Штриховое раздражение кожи живота на уровне пупка', stimEn: 'Stroking the abdominal skin at the level of the navel',
    rec: 'Рецепторы кожи живота', recEn: 'Skin receptors of the abdomen',
    nerve: 'Межрёберные нервы', nerveEn: 'Intercostal nerves',
    resp: 'Сокращение мышц живота на стороне раздражения', respEn: 'Contraction of the abdominal muscles on the stimulated side' },
  { id: 'abdL', type: 'poly', seg: ['Th11', 'Th12'],
    ru: 'Брюшной нижний', en: 'Lower abdominal reflex',
    segRu: 'Th11–Th12', alt: '', altEn: '',
    stim: 'Штриховое раздражение кожи параллельно паховой складке', stimEn: 'Stroking the skin parallel to the inguinal fold',
    rec: 'Рецепторы кожи живота', recEn: 'Skin receptors of the abdomen',
    nerve: 'Межрёберные, подвздошно-подчревный и подвздошно-паховый нервы', nerveEn: 'Intercostal, iliohypogastric and ilioinguinal nerves',
    resp: 'Сокращение мышц живота на стороне раздражения', respEn: 'Contraction of the abdominal muscles on the stimulated side' },
  { id: 'plantar', type: 'poly', seg: ['L5', 'S1'],
    ru: 'Подошвенный', en: 'Plantar reflex',
    segRu: 'L5–S1', alt: 'Иногда указывают S1–S2. Патологический ответ (разгибание большого пальца) — симптом Бабинского.',
    altEn: 'Sometimes given as S1–S2. The pathological response (extension of the big toe) is the Babinski sign.',
    stim: 'Штриховое раздражение наружного края подошвы', stimEn: 'Stroking the lateral edge of the sole',
    rec: 'Рецепторы кожи подошвы', recEn: 'Skin receptors of the sole',
    nerve: 'Большеберцовый нерв', nerveEn: 'Tibial nerve',
    resp: 'Подошвенное сгибание пальцев стопы', respEn: 'Plantar flexion of the toes' },
  { id: 'pupil', type: 'poly', brain: true, seg: null,
    ru: 'Зрачковый (на свет)', en: 'Pupillary light reflex',
    segRu: 'Средний мозг', segEn: 'Midbrain',
    alt: 'Центр: претектальные ядра и добавочное ядро глазодвигательного нерва (Якубовича — Эдингера — Вестфаля). Есть прямая и содружественная реакции.',
    altEn: 'Centre: pretectal nuclei and the accessory oculomotor nucleus (Yakubovich–Edinger–Westphal). Both direct and consensual responses occur.',
    stim: 'Освещение глаза', stimEn: 'Shining light into the eye',
    rec: 'Фоторецепторы сетчатки', recEn: 'Retinal photoreceptors',
    nerve: 'Афферент — зрительный нерв (II); эфферент — глазодвигательный (III), парасимпатические волокна через ресничный ганглий',
    nerveEn: 'Afferent — optic nerve (II); efferent — oculomotor nerve (III), parasympathetic fibres via the ciliary ganglion',
    resp: 'Сужение зрачка (сокращение m. sphincter pupillae) обоих глаз', respEn: 'Constriction of both pupils (m. sphincter pupillae)' },
  { id: 'cornea', type: 'poly', brain: true, seg: null,
    ru: 'Корнеальный (роговичный)', en: 'Corneal reflex',
    segRu: 'Мост (ствол мозга)', segEn: 'Pons (brainstem)',
    alt: 'Центр: ядра тройничного и лицевого нервов в мосту.', altEn: 'Centre: trigeminal and facial nuclei in the pons.',
    stim: 'Лёгкое прикосновение ватой к роговице', stimEn: 'Lightly touching the cornea with cotton wool',
    rec: 'Свободные нервные окончания роговицы', recEn: 'Free nerve endings of the cornea',
    nerve: 'Афферент — тройничный нерв (V, глазная ветвь); эфферент — лицевой нерв (VII)',
    nerveEn: 'Afferent — trigeminal nerve (V, ophthalmic division); efferent — facial nerve (VII)',
    resp: 'Смыкание век обоих глаз (m. orbicularis oculi)', respEn: 'Closure of both eyelids (m. orbicularis oculi)' },
];

/** Задачи «Найди уровень поражения». answer — индекс верного варианта (варианты перемешиваются в коде). */
export const LEVEL_TASKS = [
  { q: 'Ахиллов рефлекс снижен с обеих сторон, коленный — норма, брюшные — норма. Где замыкается дуга пострадавшего рефлекса?',
    qEn: 'The ankle jerk is reduced on both sides; the knee jerk and abdominal reflexes are normal. Where does the arc of the affected reflex close?',
    opts: ['S1–S2', 'L2–L4', 'Th11–Th12', 'C5–C6'], answer: 0,
    expl: 'Ахиллов рефлекс замыкается в S1–S2. Коленный (L2–L4) сохранён — значит, поражение ниже поясничных сегментов.',
    explEn: 'The ankle jerk closes at S1–S2. The knee jerk (L2–L4) is preserved, so the lesion is below the lumbar segments.' },
  { q: 'Справа коленный рефлекс отсутствует, ахиллов и подошвенный — норма. Какие сегменты (или какой нерв) поражены?',
    qEn: 'On the right the knee jerk is absent; the ankle jerk and plantar reflex are normal. Which segments (or nerve) are affected?',
    opts: ['L2–L4 / бедренный нерв', 'S1–S2 / большеберцовый нерв', 'C7–C8 / лучевой нерв', 'Th9–Th10 / межрёберные нервы'],
    optsEn: ['L2–L4 / femoral nerve', 'S1–S2 / tibial nerve', 'C7–C8 / radial nerve', 'Th9–Th10 / intercostal nerves'], answer: 0,
    expl: 'Дуга коленного рефлекса: бедренный нерв, сегменты L2–L4 (по ряду учебников L3–L4).',
    explEn: 'The knee-jerk arc: femoral nerve, segments L2–L4 (L3–L4 in some textbooks).' },
  { q: 'Рефлекс с двуглавой мышцы плеча снижен, с трёхглавой — норма.',
    qEn: 'The biceps jerk is reduced; the triceps jerk is normal.',
    opts: ['C5–C6', 'C7–C8', 'Th1–Th2', 'L5–S1'], answer: 0,
    expl: 'Сгибательно-локтевой рефлекс замыкается в C5–C6 (мышечно-кожный нерв). C7–C8 (рефлекс с трёхглавой) сохранены.',
    explEn: 'The biceps jerk closes at C5–C6 (musculocutaneous nerve). C7–C8 (triceps jerk) are intact.' },
  { q: 'Рефлекс с трёхглавой мышцы плеча отсутствует, с двуглавой — норма.',
    qEn: 'The triceps jerk is absent; the biceps jerk is normal.',
    opts: ['C7–C8', 'C5–C6', 'C3–C4', 'Th7–Th8'], answer: 0,
    expl: 'Разгибательно-локтевой рефлекс: лучевой нерв, C7–C8 (в англоязычных руководствах — C6–C7).',
    explEn: 'The triceps jerk: radial nerve, C7–C8 (C6–C7 in English-language texts).' },
  { q: 'Нижний брюшной рефлекс отсутствует, верхний и средний сохранены.',
    qEn: 'The lower abdominal reflex is absent; the upper and middle ones are preserved.',
    opts: ['Th11–Th12', 'Th7–Th8', 'Th9–Th10', 'L2–L4'], answer: 0,
    expl: 'Брюшные рефлексы: верхний — Th7–Th8, средний — Th9–Th10, нижний — Th11–Th12.',
    explEn: 'Abdominal reflexes: upper — Th7–Th8, middle — Th9–Th10, lower — Th11–Th12.' },
  { q: 'Средний брюшной рефлекс отсутствует, верхний и нижний сохранены.',
    qEn: 'The middle abdominal reflex is absent; the upper and lower ones are preserved.',
    opts: ['Th9–Th10', 'Th7–Th8', 'Th11–Th12', 'C7–C8'], answer: 0,
    expl: 'Средний брюшной рефлекс замыкается в Th9–Th10.',
    explEn: 'The middle abdominal reflex closes at Th9–Th10.' },
  { q: 'Подошвенный и ахиллов рефлексы снижены справа, коленный — норма.',
    qEn: 'The plantar and ankle reflexes are reduced on the right; the knee jerk is normal.',
    opts: ['L5–S2 (крестцовые сегменты)', 'L2–L4', 'Th11–Th12', 'C5–C6'],
    optsEn: ['L5–S2 (sacral segments)', 'L2–L4', 'Th11–Th12', 'C5–C6'], answer: 0,
    expl: 'Подошвенный рефлекс — L5–S1, ахиллов — S1–S2; общий уровень — L5–S2 (большеберцовый нерв). Коленный (L2–L4) сохранён.',
    explEn: 'The plantar reflex is L5–S1, the ankle jerk S1–S2; the common level is L5–S2 (tibial nerve). The knee jerk (L2–L4) is preserved.' },
  { q: 'При освещении правого глаза не сужается ни один зрачок. При освещении левого глаза сужаются оба. Где поражение?',
    qEn: 'When the right eye is lit, neither pupil constricts. When the left eye is lit, both constrict. Where is the lesion?',
    opts: ['Правый зрительный нерв (афферентное звено)', 'Правый глазодвигательный нерв (эфферентное звено)', 'Средний мозг (центр)', 'Левый зрительный нерв'],
    optsEn: ['Right optic nerve (afferent link)', 'Right oculomotor nerve (efferent link)', 'Midbrain (centre)', 'Left optic nerve'], answer: 0,
    expl: 'Через левый глаз центр и оба эфферентных пути работают (оба зрачка сужаются). Значит, нарушен вход сигнала от правого глаза — правый зрительный нерв.',
    explEn: 'Via the left eye the centre and both efferent paths work (both pupils constrict). So the input from the right eye is lost — the right optic nerve.' },
  { q: 'Какой глаз ни освещай, правый зрачок не сужается, а левый сужается (прямо и содружественно). Где поражение?',
    qEn: 'Whichever eye is lit, the right pupil does not constrict and the left one does (direct and consensual). Where is the lesion?',
    opts: ['Правый глазодвигательный нерв (эфферентное звено)', 'Правый зрительный нерв (афферентное звено)', 'Левый глазодвигательный нерв', 'Мост'],
    optsEn: ['Right oculomotor nerve (efferent link)', 'Right optic nerve (afferent link)', 'Left oculomotor nerve', 'Pons'], answer: 0,
    expl: 'Свет с любого глаза доходит до центра (левый зрачок отвечает всегда) — афферентные пути целы. Не работает выход к правому зрачку: парасимпатические волокна правого глазодвигательного нерва.',
    explEn: 'Light from either eye reaches the centre (the left pupil always responds), so the afferent paths are intact. The output to the right pupil fails: parasympathetic fibres of the right oculomotor nerve.' },
  { q: 'При прикосновении к правой роговице не мигает ни один глаз; при прикосновении к левой — мигают оба.',
    qEn: 'Touching the right cornea makes neither eye blink; touching the left cornea makes both blink.',
    opts: ['Правый тройничный нерв (афферентное звено)', 'Правый лицевой нерв (эфферентное звено)', 'Средний мозг', 'Правый зрительный нерв'],
    optsEn: ['Right trigeminal nerve (afferent link)', 'Right facial nerve (efferent link)', 'Midbrain', 'Right optic nerve'], answer: 0,
    expl: 'Эфферентные пути к обоим векам работают (при касании левой роговицы мигают оба). Нет входа справа — поражён правый тройничный нерв.',
    explEn: 'The efferent paths to both lids work (touching the left cornea makes both blink). The input on the right is lost — the right trigeminal nerve.' },
];

// ---------- 3. Вегетативная регуляция ----------

/** Рецепторы (для заданий и сопоставления). */
export const RECEPTORS = [
  { id: 'M', ru: 'М-холинорецептор', en: 'M-cholinoceptor', short: 'M' },
  { id: 'Nn', ru: 'Н-холинорецептор нейронального типа (ганглии)', en: 'N-cholinoceptor, neuronal (ganglia)', short: 'Nн', shortEn: 'Nn' },
  { id: 'Nm', ru: 'Н-холинорецептор мышечного типа', en: 'N-cholinoceptor, muscle type', short: 'Nм', shortEn: 'Nm' },
  { id: 'a1', ru: 'α₁-адренорецептор', en: 'α₁-adrenoceptor', short: 'α₁' },
  { id: 'a2', ru: 'α₂-адренорецептор', en: 'α₂-adrenoceptor', short: 'α₂' },
  { id: 'b1', ru: 'β₁-адренорецептор', en: 'β₁-adrenoceptor', short: 'β₁' },
  { id: 'b2', ru: 'β₂-адренорецептор', en: 'β₂-adrenoceptor', short: 'β₂' },
];

/**
 * Органы на силуэте. rest — покой, symp — сильное преобладание симпатики, para — парасимпатики.
 * Значения — учебная модель (не нормы). up/down/none — подписи направления изменения.
 */
export const ORGANS = [
  { id: 'pupil', ru: 'Зрачок', en: 'Pupil', unit: 'мм', unitEn: 'mm', rest: 3.5, symp: 7, para: 2, dec: 1,
    up: 'расширится (мидриаз)', upEn: 'dilates (mydriasis)', down: 'сузится (миоз)', downEn: 'constricts (miosis)',
    sympNote: 'm. dilatator pupillae сокращается — α₁', sympNoteEn: 'm. dilatator pupillae contracts — α₁',
    paraNote: 'm. sphincter pupillae сокращается — М', paraNoteEn: 'm. sphincter pupillae contracts — M' },
  { id: 'hr', ru: 'ЧСС', en: 'Heart rate', unit: 'в мин', unitEn: '/min', rest: 70, symp: 130, para: 50, dec: 0,
    up: 'увеличится (тахикардия)', upEn: 'rises (tachycardia)', down: 'уменьшится (брадикардия)', downEn: 'falls (bradycardia)',
    sympNote: 'β₁ синусного узла', sympNoteEn: 'β₁ of the sinoatrial node', paraNote: 'М (М₂), блуждающий нерв', paraNoteEn: 'M (M₂), vagus nerve' },
  { id: 'bronchi', ru: 'Просвет бронхов', en: 'Bronchial lumen', unit: '%', unitEn: '%', rest: 100, symp: 130, para: 70, dec: 0,
    up: 'расширятся', upEn: 'dilate', down: 'сузятся (бронхоспазм)', downEn: 'constrict (bronchospasm)',
    sympNote: 'расслабление гладких мышц — β₂ (главным образом адреналин крови)', sympNoteEn: 'smooth muscle relaxes — β₂ (mainly circulating adrenaline)',
    paraNote: 'сокращение гладких мышц — М (М₃), секреция слизи ↑', paraNoteEn: 'smooth muscle contracts — M (M₃), mucus secretion ↑' },
  { id: 'gut', ru: 'Моторика ЖКТ', en: 'GI motility', unit: '%', unitEn: '%', rest: 100, symp: 35, para: 180, dec: 0,
    up: 'усилится', upEn: 'increases', down: 'ослабеет', downEn: 'decreases',
    sympNote: 'торможение — α и β₂; сфинктеры сокращаются (α₁)', sympNoteEn: 'inhibited — α and β₂; sphincters contract (α₁)',
    paraNote: 'усиление перистальтики — М, сфинктеры расслабляются', paraNoteEn: 'peristalsis increases — M, sphincters relax' },
  { id: 'gsec', ru: 'Секреция желёз ЖКТ', en: 'GI gland secretion', unit: '%', unitEn: '%', rest: 100, symp: 60, para: 180, dec: 0,
    up: 'усилится', upEn: 'increases', down: 'уменьшится', downEn: 'decreases',
    sympNote: 'уменьшение (α)', sympNoteEn: 'decreases (α)', paraNote: 'усиление — М', paraNoteEn: 'increases — M' },
  { id: 'saliva', ru: 'Слюноотделение', en: 'Salivation', unit: '%', unitEn: '%', rest: 100, symp: 40, para: 300, dec: 0,
    up: 'усилится (много жидкой слюны)', upEn: 'increases (much watery saliva)', down: 'уменьшится (сухость во рту)', downEn: 'decreases (dry mouth)',
    sympNote: 'мало густой слюны, богатой белком — α₁, β', sympNoteEn: 'small amount of thick, protein-rich saliva — α₁, β',
    paraNote: 'много жидкой слюны — М', paraNoteEn: 'abundant watery saliva — M' },
  { id: 'skin', ru: 'Сосуды кожи: просвет', en: 'Skin vessels: lumen', unit: '%', unitEn: '%', rest: 100, symp: 60, para: 100, dec: 0,
    up: 'расширятся', upEn: 'dilate', down: 'сузятся (бледность)', downEn: 'constrict (pallor)',
    sympNote: 'сужение — α₁', sympNoteEn: 'constriction — α₁', paraNote: 'парасимпатической иннервации нет', paraNoteEn: 'no parasympathetic innervation' },
  { id: 'muscle', ru: 'Сосуды мышц: просвет', en: 'Muscle vessels: lumen', unit: '%', unitEn: '%', rest: 100, symp: 80, para: 100, dec: 0,
    up: 'расширятся', upEn: 'dilate', down: 'сузятся', downEn: 'constrict',
    sympNote: 'норадреналин нервов — сужение (α₁); адреналин крови в малых дозах — расширение (β₂)', sympNoteEn: 'noradrenaline of nerves — constriction (α₁); circulating adrenaline in low doses — dilation (β₂)',
    paraNote: 'парасимпатической иннервации нет', paraNoteEn: 'no parasympathetic innervation' },
  { id: 'bladder', ru: 'Тонус детрузора', en: 'Detrusor tone', unit: '%', unitEn: '%', rest: 100, symp: 50, para: 200, dec: 0,
    up: 'повысится (мочеиспускание)', upEn: 'rises (micturition)', down: 'снизится (задержка мочи)', downEn: 'falls (urine retention)',
    sympNote: 'детрузор расслабляется (β), внутренний сфинктер сокращается (α₁) — накопление мочи', sympNoteEn: 'detrusor relaxes (β), internal sphincter contracts (α₁) — storage',
    paraNote: 'детрузор сокращается (М), сфинктер расслабляется — опорожнение', paraNoteEn: 'detrusor contracts (M), sphincter relaxes — emptying' },
  { id: 'sweat', ru: 'Потоотделение', en: 'Sweating', unit: '%', unitEn: '%', rest: 100, symp: 300, para: 100, dec: 0,
    up: 'усилится', upEn: 'increases', down: 'уменьшится (сухая кожа)', downEn: 'decreases (dry skin)',
    sympNote: 'симпатические холинергические волокна: ацетилхолин — М', sympNoteEn: 'sympathetic cholinergic fibres: acetylcholine — M',
    paraNote: 'парасимпатической иннервации нет', paraNoteEn: 'no parasympathetic innervation' },
];

/** Препараты. effect — значения органов при действии (модель); пропущенный орган = как в покое. */
export const DRUGS = [
  { id: 'atropine', ru: 'Атропин', en: 'Atropine', cls: 'М-холиноблокатор', clsEn: 'M-cholinoceptor blocker',
    effect: { pupil: 6.5, hr: 100, bronchi: 115, gut: 40, gsec: 45, saliva: 20, bladder: 60, sweat: 25 } },
  { id: 'propranolol', ru: 'Пропранолол', en: 'Propranolol', cls: 'Неселективный β-адреноблокатор (β₁ + β₂)', clsEn: 'Non-selective β-blocker (β₁ + β₂)',
    effect: { hr: 55, bronchi: 80, muscle: 90 } },
  { id: 'adrenaline', ru: 'Адреналин', en: 'Adrenaline', cls: 'α- и β-адреномиметик', clsEn: 'α- and β-adrenoceptor agonist',
    effect: { pupil: 5.5, hr: 115, bronchi: 130, gut: 50, gsec: 70, saliva: 50, skin: 60, muscle: 130, bladder: 70 } },
  { id: 'pilocarpine', ru: 'Пилокарпин', en: 'Pilocarpine', cls: 'М-холиномиметик', clsEn: 'M-cholinoceptor agonist',
    effect: { pupil: 2, hr: 55, bronchi: 75, gut: 170, gsec: 180, saliva: 350, bladder: 170, sweat: 300 } },
];

/** Задачи «Какой эффект даст препарат». dir: up / down / none; rec — через какой рецептор. */
export const DRUG_TASKS = [
  { drug: 'atropine', organ: 'pupil', dir: 'up', rec: 'M',
    expl: 'Атропин блокирует М-холинорецепторы m. sphincter pupillae: сфинктер расслабляется, тонус m. dilatator (α₁) преобладает — мидриаз (и паралич аккомодации).',
    explEn: 'Atropine blocks M-receptors of m. sphincter pupillae: the sphincter relaxes and the dilator tone (α₁) prevails — mydriasis (and paralysis of accommodation).' },
  { drug: 'atropine', organ: 'hr', dir: 'up', rec: 'M',
    expl: 'Снимается тоническое влияние блуждающего нерва на синусный узел (М₂) — тахикардия.',
    explEn: 'The tonic vagal influence on the SA node (M₂) is removed — tachycardia.' },
  { drug: 'atropine', organ: 'saliva', dir: 'down', rec: 'M',
    expl: 'Слюнные железы стимулируются через М-рецепторы; их блокада — сухость во рту.',
    explEn: 'Salivary glands are driven through M-receptors; blocking them causes a dry mouth.' },
  { drug: 'atropine', organ: 'sweat', dir: 'down', rec: 'M',
    expl: 'Потовые железы иннервируются симпатическими, но холинергическими волокнами (АХ → М). Атропин уменьшает потоотделение — кожа сухая и горячая.',
    explEn: 'Sweat glands receive sympathetic but cholinergic fibres (ACh → M). Atropine reduces sweating — the skin is dry and hot.' },
  { drug: 'atropine', organ: 'gut', dir: 'down', rec: 'M',
    expl: 'Блокада М-рецепторов гладких мышц ЖКТ — моторика ослабевает (спазмолитическое действие).',
    explEn: 'Blocking M-receptors of GI smooth muscle weakens motility (antispasmodic action).' },
  { drug: 'propranolol', organ: 'hr', dir: 'down', rec: 'b1',
    expl: 'Блокада β₁-рецепторов сердца: ЧСС и сила сокращений уменьшаются.',
    explEn: 'Blocking cardiac β₁-receptors lowers heart rate and contractility.' },
  { drug: 'propranolol', organ: 'bronchi', dir: 'down', rec: 'b2',
    expl: 'Неселективный блокатор выключает β₂-рецепторы бронхов: возможен бронхоспазм (опасно при бронхиальной астме).',
    explEn: 'A non-selective blocker switches off bronchial β₂-receptors: bronchospasm may occur (dangerous in asthma).' },
  { drug: 'propranolol', organ: 'pupil', dir: 'none', rec: 'a1',
    expl: 'Зрачок расширяет m. dilatator через α₁-рецепторы, а β-блокатор их не затрагивает — диаметр зрачка не меняется.',
    explEn: 'The pupil is dilated by m. dilatator via α₁-receptors, which a β-blocker does not affect — pupil size is unchanged.' },
  { drug: 'adrenaline', organ: 'hr', dir: 'up', rec: 'b1',
    expl: 'Стимуляция β₁-рецепторов синусного узла — тахикардия (положительный хронотропный эффект).',
    explEn: 'Stimulation of β₁-receptors of the SA node — tachycardia (positive chronotropic effect).' },
  { drug: 'adrenaline', organ: 'bronchi', dir: 'up', rec: 'b2',
    expl: 'β₂-рецепторы гладких мышц бронхов — расслабление, бронхи расширяются.',
    explEn: 'β₂-receptors of bronchial smooth muscle — relaxation, the bronchi dilate.' },
  { drug: 'adrenaline', organ: 'skin', dir: 'down', rec: 'a1',
    expl: 'В сосудах кожи преобладают α₁-рецепторы — сужение, бледность.',
    explEn: 'Skin vessels are dominated by α₁-receptors — constriction, pallor.' },
  { drug: 'adrenaline', organ: 'pupil', dir: 'up', rec: 'a1',
    expl: 'α₁-рецепторы m. dilatator pupillae — мидриаз.',
    explEn: 'α₁-receptors of m. dilatator pupillae — mydriasis.' },
  { drug: 'adrenaline', organ: 'muscle', dir: 'up', rec: 'b2',
    expl: 'В сосудах скелетных мышц есть β₂-рецепторы: адреналин в физиологических (малых) дозах их расширяет; в больших дозах преобладает сужение через α₁.',
    explEn: 'Skeletal-muscle vessels carry β₂-receptors: adrenaline in physiological (low) doses dilates them; at high doses α₁-constriction prevails.' },
  { drug: 'pilocarpine', organ: 'pupil', dir: 'down', rec: 'M',
    expl: 'Стимуляция М-рецепторов m. sphincter pupillae — миоз (применяют при глаукоме).',
    explEn: 'Stimulation of M-receptors of m. sphincter pupillae — miosis (used in glaucoma).' },
  { drug: 'pilocarpine', organ: 'saliva', dir: 'up', rec: 'M',
    expl: 'М-холиномиметик резко усиливает секрецию слюнных желёз.',
    explEn: 'An M-agonist sharply increases salivary secretion.' },
  { drug: 'pilocarpine', organ: 'sweat', dir: 'up', rec: 'M',
    expl: 'Потовые железы имеют М-рецепторы (симпатические холинергические волокна) — пилокарпин усиливает потоотделение.',
    explEn: 'Sweat glands have M-receptors (sympathetic cholinergic fibres) — pilocarpine increases sweating.' },
  { drug: 'pilocarpine', organ: 'hr', dir: 'down', rec: 'M',
    expl: 'Как и блуждающий нерв, через М₂-рецепторы урежает ритм сердца.',
    explEn: 'Like the vagus nerve, it slows the heart via M₂-receptors.' },
  { drug: 'pilocarpine', organ: 'bronchi', dir: 'down', rec: 'M',
    expl: 'М₃-рецепторы гладких мышц бронхов — сокращение, бронхи сужаются.',
    explEn: 'M₃-receptors of bronchial smooth muscle — contraction, the bronchi constrict.' },
];

/** Сопоставление «эффект → рецептор». */
export const MATCH_ITEMS = [
  { ru: 'Расширение зрачка (m. dilatator pupillae)', en: 'Pupil dilation (m. dilatator pupillae)', rec: 'a1' },
  { ru: 'Сужение зрачка (m. sphincter pupillae)', en: 'Pupil constriction (m. sphincter pupillae)', rec: 'M' },
  { ru: 'Учащение сердечных сокращений', en: 'Increase in heart rate', rec: 'b1' },
  { ru: 'Урежение сердечных сокращений (блуждающий нерв)', en: 'Decrease in heart rate (vagus nerve)', rec: 'M' },
  { ru: 'Расширение бронхов', en: 'Bronchodilation', rec: 'b2' },
  { ru: 'Сужение сосудов кожи', en: 'Constriction of skin vessels', rec: 'a1' },
  { ru: 'Потоотделение', en: 'Sweating', rec: 'M' },
  { ru: 'Передача возбуждения в вегетативном ганглии', en: 'Transmission in an autonomic ganglion', rec: 'Nn' },
  { ru: 'Выброс адреналина из мозгового вещества надпочечников', en: 'Release of adrenaline from the adrenal medulla', rec: 'Nn' },
  { ru: 'Сокращение скелетной мышцы', en: 'Contraction of skeletal muscle', rec: 'Nm' },
  { ru: 'Торможение выделения норадреналина из окончаний (пресинаптическое)', en: 'Inhibition of noradrenaline release from nerve endings (presynaptic)', rec: 'a2' },
  { ru: 'Секреция ренина юкстагломерулярными клетками', en: 'Renin secretion by juxtaglomerular cells', rec: 'b1' },
];

/** Строки схемы путей ВНС: центр, медиаторы и рецепторы в ганглии и на органе. */
export const ANS_PATHS = [
  { id: 'para', kind: 'para', ru: 'Парасимпатический', en: 'Parasympathetic',
    center: 'Ствол (III, VII, IX, X) и S2–S4', centerEn: 'Brainstem (III, VII, IX, X) and S2–S4',
    pre: 'длинное', preEn: 'long', post: 'короткое', postEn: 'short',
    gang: 'Около органа или в его стенке (интрамуральный)', gangEn: 'Near or within the organ wall (intramural)',
    med1: 'ACh', rec1: 'Nn', med2: 'ACh', rec2: 'M', target: 'Гладкие мышцы, железы, сердце', targetEn: 'Smooth muscle, glands, heart' },
  { id: 'symp', kind: 'symp', ru: 'Симпатический', en: 'Sympathetic',
    center: 'Боковые рога Th1–L2 (L3)', centerEn: 'Lateral horns Th1–L2 (L3)',
    pre: 'короткое', preEn: 'short', post: 'длинное', postEn: 'long',
    gang: 'Пара- и превертебральные ганглии', gangEn: 'Para- and prevertebral ganglia',
    med1: 'ACh', rec1: 'Nn', med2: 'NA', rec2: 'a1,a2,b1,b2', target: 'Большинство органов', targetEn: 'Most organs' },
  { id: 'sweat', kind: 'symp', ru: 'Симпатический к потовым железам', en: 'Sympathetic to sweat glands',
    center: 'Боковые рога Th1–L2', centerEn: 'Lateral horns Th1–L2',
    pre: 'короткое', preEn: 'short', post: 'длинное, холинергическое', postEn: 'long, cholinergic',
    gang: 'Паравертебральные ганглии', gangEn: 'Paravertebral ganglia',
    med1: 'ACh', rec1: 'Nn', med2: 'ACh', rec2: 'M', target: 'Потовые железы', targetEn: 'Sweat glands' },
  { id: 'adrenal', kind: 'symp', ru: 'Мозговое вещество надпочечников', en: 'Adrenal medulla',
    center: 'Боковые рога Th (чревные нервы)', centerEn: 'Lateral horns, thoracic (splanchnic nerves)',
    pre: 'преганглионарное волокно идёт прямо к хромаффинным клеткам', preEn: 'the preganglionic fibre goes straight to chromaffin cells',
    post: 'гормон в кровь: адреналин ≈80%, норадреналин ≈20%', postEn: 'hormone into blood: adrenaline ≈80%, noradrenaline ≈20%',
    gang: 'Хромаффинные клетки — видоизменённый ганглий', gangEn: 'Chromaffin cells — a modified ganglion',
    med1: 'ACh', rec1: 'Nn', med2: 'A', rec2: 'a1,a2,b1,b2', target: 'Органы через кровь', targetEn: 'Organs via the blood' },
  { id: 'soma', kind: 'soma', ru: 'Соматический (для сравнения)', en: 'Somatic (for comparison)',
    center: 'Мотонейроны передних рогов', centerEn: 'Anterior horn motor neurons',
    pre: 'без ганглия, миелиновое волокно Aα', preEn: 'no ganglion, myelinated Aα fibre', post: '', postEn: '',
    gang: 'Нет ганглия', gangEn: 'No ganglion',
    med1: '', rec1: '', med2: 'ACh', rec2: 'Nm', target: 'Скелетные мышцы', targetEn: 'Skeletal muscles' },
];

// ---------- 4. Торможение и свойства нервных центров ----------

/** Модель мотонейрона для суммации. Амплитуды ВПСП увеличены для наглядности (реально ≈0,5–1 мВ от одного синапса). */
export const NEURON = {
  rest: -70,      // мВ
  threshold: -60, // мВ — критический уровень начального сегмента аксона (модель)
  epsp: 6,        // мВ — амплитуда одного ВПСП (модель)
  ipsp: -4,       // мВ — амплитуда ТПСП (модель)
  tauRise: 1.5,   // мс
  tauDecay: 12,   // мс
  spikePeak: 30,  // мВ
  refractory: 6,  // мс
  window: 200,    // мс — ширина окна осциллографа
  slow: 10,       // во сколько раз замедлено время на экране
};

/** Опыт Сеченова (1862): время рефлекса по Тюрку, с — модель. */
export const SECHENOV = {
  stages: [
    { id: 'before', ru: 'Таламическая лягушка, до соли', en: 'Thalamic frog, before salt', time: 6 },
    { id: 'salt', ru: 'Кристаллик NaCl на зрительные бугры', en: 'NaCl crystal on the optic thalami', time: 15 },
    { id: 'wash', ru: 'Соль смыта физраствором', en: 'Salt washed off with saline', time: 7 },
  ],
  expl: 'И. М. Сеченов (1862) удалил у лягушки большие полушария и положил кристаллик поваренной соли на разрез в области зрительных бугров (промежуточный мозг). Время сгибательного рефлекса по Тюрку резко увеличивалось, после смывания соли — восстанавливалось. Вывод: в ЦНС есть торможение — возбуждение одних центров (здесь — головного мозга) тормозит спинальные рефлексы. Это открытие центрального торможения («сеченовское торможение»).',
  explEn: 'I. M. Sechenov (1862) removed the frog\'s cerebral hemispheres and placed a crystal of table salt on the cut at the level of the optic thalami (diencephalon). Turck\'s flexion reflex time increased sharply and recovered after the salt was washed off. Conclusion: the CNS contains inhibition — excitation of some centres (here, of the brain) inhibits spinal reflexes. This was the discovery of central inhibition ("Sechenov inhibition").',
};

/** Иррадиация (законы Пфлюгера, упрощённо): сила раздражения → какие конечности отвечают. */
export const IRRADIATION = [
  { level: 1, limbs: ['rh'], ru: 'Слабое раздражение: отвечает только раздражаемая конечность (на той же стороне).', en: 'Weak stimulus: only the stimulated limb responds (same side).' },
  { level: 2, limbs: ['rh', 'lh'], ru: 'Сильнее: возбуждение переходит на противоположную сторону того же сегмента — отвечает и симметричная конечность.', en: 'Stronger: excitation crosses to the opposite side of the same segment — the symmetrical limb responds too.' },
  { level: 3, limbs: ['rh', 'lh', 'rf'], ru: 'Ещё сильнее: возбуждение распространяется вверх по спинному мозгу — отвечает передняя конечность той же стороны.', en: 'Stronger still: excitation spreads up the cord — the forelimb of the same side responds.' },
  { level: 4, limbs: ['rh', 'lh', 'rf', 'lf'], ru: 'Очень сильное: генерализованная реакция — отвечают все конечности.', en: 'Very strong: a generalized response — all limbs respond.' },
];
export const IRRADIATION_NOTE = {
  ru: 'Иррадиация — распространение возбуждения по ЦНС. Её ограничивает торможение. При отравлении стрихнином (торможение выключено) уже слабое раздражение вызывает судороги всего тела.',
  en: 'Irradiation is the spread of excitation through the CNS. Inhibition limits it. In strychnine poisoning (inhibition switched off) even a weak stimulus causes whole-body convulsions.',
};

/** Реципрокное торможение. */
export const RECIPROCAL = {
  normal: 'Удар по сухожилию растягивает разгибатель. Афференты Ia от его веретён возбуждают мотонейроны разгибателя (моносинаптически) и через тормозный вставочный нейрон (медиатор глицин) тормозят мотонейроны сгибателя-антагониста. Разгибатель сокращается, сгибатель расслабляется — движение не встречает сопротивления.',
  normalEn: 'A tendon tap stretches the extensor. Ia afferents from its spindles excite extensor motor neurons (monosynaptically) and, through an inhibitory interneuron (transmitter glycine), inhibit motor neurons of the antagonist flexor. The extensor contracts, the flexor relaxes — the movement meets no resistance.',
  strych: 'Стрихнин блокирует глициновые рецепторы: тормозный вставочный нейрон не может затормозить мотонейрон сгибателя. Сокращаются оба антагониста — скованность, судороги.',
  strychEn: 'Strychnine blocks glycine receptors: the inhibitory interneuron can no longer inhibit the flexor motor neuron. Both antagonists contract — rigidity, convulsions.',
};
