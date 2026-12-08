// ПРОВЕРИТЬ ПРЕПОДАВАТЕЛЮ.
// Раздел «Возбудимые ткани»: нормы, параметры моделей, тексты, задачи и ответы составил Claude (ИИ).
// Ориентиры — русские учебники нормальной физиологии (Судаков, Агаджанян, Ткаченко, Покровский) и классические
// работы (Hodgkin, Huxley 1952; Gordon, Huxley, Julian 1966; Erlanger, Gasser 1937). Править можно прямо здесь.

/* ===================== 1. Потенциал покоя ===================== */
// Концентрации, ммоль/л — условная «типичная» клетка млекопитающего (нейрон и скелетная мышца немного отличаются).
export const IONS = {
  K: { in: 140, out: 4, z: 1 },
  Na: { in: 12, out: 145, z: 1 },
  Cl: { in: 7, out: 120, z: -1 },
};
// Относительные проницаемости в покое PK : PNa : PCl (классическое соотношение 1 : 0,04 : 0,45).
export const PERM = { K: 1, Na: 0.04, Cl: 0.45 };
export const TEMP_C = 37;
export const ION_RANGE = {
  K: { in: [20, 200], out: [1, 40] },
  Na: { in: [1, 120], out: [0, 200] },
  Cl: { in: [2, 120], out: [5, 160] },
};
export const PERM_RANGE = { K: [0.05, 3], Na: [0, 2], Cl: [0, 2] };
// Насос Na⁺/K⁺-АТФазы электрогенен (3 Na⁺ наружу на 2 K⁺ внутрь) и добавляет к ПП несколько мВ гиперполяризации.
export const PUMP_MV = -5;
// Состояния для кнопок-экспериментов. Каждое — набор изменений от нормы.
export const EXPERIMENTS = [
  { id: 'norm', ru: 'Норма', en: 'Normal', set: {} },
  { id: 'hyperK', ru: 'Гиперкалиемия (K⁺ снаружи 8)', en: 'Hyperkalaemia (K⁺ out 8)', set: { K_out: 8 },
    ru_txt: 'Калий плазмы вырос с 4 до 8 ммоль/л. Градиент K⁺ уменьшился, равновесный потенциал K⁺ сдвинулся к нулю — мембрана деполяризовалась. Клетка сначала становится возбудимее (порог ближе), затем Na⁺-каналы инактивируются и возбудимость падает: опасно для сердца.',
    en_txt: 'Plasma potassium rose from 4 to 8 mmol/L. The K⁺ gradient is smaller, E(K) shifts towards zero — the membrane depolarises. At first excitability rises (threshold is nearer), then Na⁺ channels inactivate and excitability falls: dangerous for the heart.' },
  { id: 'pump', ru: 'Насос Na⁺/K⁺ остановлен', en: 'Na⁺/K⁺ pump stopped', set: { pump: 0, Na_in: 60, K_in: 85 },
    ru_txt: 'Без работы насоса (например, при действии сердечных гликозидов или при гипоксии) исчезает его прямой электрогенный вклад, а затем медленно рассеиваются градиенты: Na⁺ внутри растёт, K⁺ внутри падает. ПП постепенно уменьшается по модулю — клетка деполяризуется.',
    en_txt: 'Without the pump (for example under cardiac glycosides or in hypoxia) its direct electrogenic contribution disappears, and then the gradients slowly run down: internal Na⁺ rises, internal K⁺ falls. The resting potential gradually becomes smaller — the cell depolarises.' },
  { id: 'noNa', ru: 'Убрать Na⁺ снаружи', en: 'Remove external Na⁺', set: { Na_out: 0 },
    ru_txt: 'Наружный Na⁺ заменён непроникающим катионом. Входящая «утечка» Na⁺ исчезает, и ПП становится ближе к равновесному потенциалу K⁺ — мембрана слегка гиперполяризуется. ПД при этом невозможен: нечему входить в клетку.',
    en_txt: 'External Na⁺ is replaced by an impermeant cation. The inward Na⁺ leak disappears and the resting potential moves closer to E(K) — the membrane hyperpolarises slightly. No action potential is possible: there is nothing left to flow inward.' },
];
export const REST_NORM = { ru: 'Норма ПП: нейрон −60…−70 мВ, скелетная мышца −85…−90 мВ, кардиомиоцит желудочка −85…−90 мВ.',
  en: 'Normal resting potential: neurone −60…−70 mV, skeletal muscle −85…−90 mV, ventricular cardiomyocyte −85…−90 mV.' };

export const REST_Q = [
  { ru: 'Какой ион вносит главный вклад в потенциал покоя?', en: 'Which ion contributes most to the resting potential?',
    opts: [{ ru: 'K⁺', en: 'K⁺', ok: true }, { ru: 'Na⁺', en: 'Na⁺' }, { ru: 'Ca²⁺', en: 'Ca²⁺' }, { ru: 'Mg²⁺', en: 'Mg²⁺' }],
    why: 'В покое проницаемость для K⁺ примерно в 25 раз выше, чем для Na⁺, поэтому ПП лежит близко к равновесному потенциалу K⁺ (но не совпадает с ним из-за утечки Na⁺).',
    whyEn: 'At rest the membrane is about 25 times more permeable to K⁺ than to Na⁺, so the resting potential lies close to E(K) — though not equal to it, because of the Na⁺ leak.' },
  { ru: 'Калий плазмы поднялся с 4 до 8 ммоль/л. Что будет с потенциалом покоя?', en: 'Plasma potassium rises from 4 to 8 mmol/L. What happens to the resting potential?',
    opts: [{ ru: 'Уменьшится по модулю (деполяризация)', en: 'It becomes smaller in magnitude (depolarisation)', ok: true },
      { ru: 'Увеличится по модулю (гиперполяризация)', en: 'It becomes larger in magnitude (hyperpolarisation)' },
      { ru: 'Не изменится', en: 'It does not change' }, { ru: 'Станет положительным', en: 'It becomes positive' }],
    why: 'Равновесный потенциал K⁺ по Нернсту: E = 61,5 · lg([K⁺]нар/[K⁺]вн). При удвоении наружного K⁺ он сдвигается примерно на +18 мВ, за ним следует и ПП.',
    whyEn: 'Nernst for potassium: E = 61.5 · log([K⁺]out/[K⁺]in). Doubling external K⁺ shifts it by about +18 mV, and the resting potential follows.' },
  { ru: 'Из наружного раствора полностью убрали Na⁺. Потенциал покоя:', en: 'External Na⁺ is completely removed. The resting potential:',
    opts: [{ ru: 'Слегка гиперполяризуется, приближаясь к E(K⁺)', en: 'Hyperpolarises slightly, approaching E(K⁺)', ok: true },
      { ru: 'Резко деполяризуется до нуля', en: 'Depolarises sharply to zero' },
      { ru: 'Не изменится совсем', en: 'Does not change at all' }],
    why: 'Входящий ток утечки Na⁺ как раз и «портит» ПП, делая его менее отрицательным, чем E(K⁺). Без наружного Na⁺ этот вклад исчезает. Зато ПД становится невозможным.',
    whyEn: 'The inward Na⁺ leak is exactly what makes the resting potential less negative than E(K⁺). Without external Na⁺ this contribution disappears — but the action potential becomes impossible.' },
  { ru: 'Чем уравнение Гольдмана–Ходжкина–Каца отличается от уравнения Нернста?', en: 'How does the Goldman–Hodgkin–Katz equation differ from the Nernst equation?',
    opts: [{ ru: 'Учитывает сразу несколько ионов и их проницаемости', en: 'It takes several ions and their permeabilities into account at once', ok: true },
      { ru: 'Учитывает температуру, а Нернст — нет', en: 'It includes temperature, while Nernst does not' },
      { ru: 'Применимо только к анионам', en: 'It applies only to anions' },
      { ru: 'Даёт равновесный потенциал одного иона', en: 'It gives the equilibrium potential of a single ion' }],
    why: 'Нернст даёт равновесный потенциал одного иона (ток этого иона равен нулю). ГХК даёт мембранный потенциал, при котором равен нулю суммарный ток нескольких ионов, взвешенных по проницаемостям.',
    whyEn: 'Nernst gives the equilibrium potential of one ion (zero current for that ion). GHK gives the membrane potential at which the sum of several ion currents, weighted by permeability, is zero.' },
];

/* ===================== 2. Потенциал действия (Ходжкин–Хаксли) ===================== */
// Классические параметры гигантского аксона кальмара (Hodgkin & Huxley 1952) в современной записи, покой −65 мВ.
// g — мСм/см², E — мВ, Cm — мкФ/см², ток стимула — мкА/см², время — мс.
export const HH = { gNa: 120, gK: 36, gL: 0.3, ENa: 50, EK: -77, EL: -54.387, Cm: 1, V0: -65, dt: 0.01 };
// Блокаторы каналов: доля оставшейся проводимости.
export const BLOCKERS = [
  { id: 'none', ru: 'Без блокаторов', en: 'No blocker', fNa: 1, fK: 1,
    ru_txt: 'Нормальный ПД: быстрая деполяризация за счёт gNa, затем реполяризация за счёт gK и следовая гиперполяризация.',
    en_txt: 'Normal action potential: fast depolarisation through gNa, then repolarisation through gK and an after-hyperpolarisation.' },
  { id: 'ttx', ru: 'Тетродотоксин (блок Na⁺-каналов)', en: 'Tetrodotoxin (Na⁺ channel block)', fNa: 0, fK: 1,
    ru_txt: 'Избирательно закрывает потенциал-зависимые Na⁺-каналы. ПД не возникает совсем, как бы силён ни был стимул: видна только пассивная (электротоническая) деполяризация. Потенциал покоя почти не меняется.',
    en_txt: 'Selectively blocks voltage-gated Na⁺ channels. No action potential arises however strong the stimulus: only passive (electrotonic) depolarisation is seen. The resting potential hardly changes.' },
  { id: 'tea', ru: 'Тетраэтиламмоний (блок K⁺-каналов, 90 %)', en: 'Tetraethylammonium (K⁺ channel block, 90 %)', fNa: 1, fK: 0.1,
    ru_txt: 'Закрывает потенциал-зависимые K⁺-каналы. Фаза восхождения сохранна, но реполяризация резко замедляется: ПД сильно удлиняется, следовая гиперполяризация исчезает. Так доказали, что за реполяризацию отвечает выходящий ток K⁺.',
    en_txt: 'Blocks voltage-gated K⁺ channels. The rising phase is intact, but repolarisation is strongly slowed: the action potential is much longer and the after-hyperpolarisation disappears. This is how the outward K⁺ current was shown to cause repolarisation.' },
];
export const AP_LIMITS = { amp: [0, 200], dur: [0.05, 20], iv: [1.5, 40], ivDefault: 10 };
export const RAMP_TIMES = [1, 5, 20, 100]; // мс — время нарастания тока (для аккомодации)
export const AP_FACTS = {
  ru: 'Ориентиры модели: порог при стимуле 0,5 мс ≈ 13 мкА/см²; амплитуда ПД ≈ 100–105 мВ (от −65 до +39 мВ); длительность ПД аксона 1–2 мс; реобаза ≈ 2,2 мкА/см², хронаксия ≈ 1,7 мс. Абсолютная рефрактерность модели ≈ 3,5 мс, относительная — до 15–20 мс. Модель — аксон кальмара при 6,3 °C, у теплокровных всё в несколько раз быстрее.',
  en: 'Model landmarks: threshold for a 0.5 ms pulse ≈ 13 µA/cm²; AP amplitude ≈ 100–105 mV (from −65 to +39 mV); axonal AP duration 1–2 ms; rheobase ≈ 2.2 µA/cm², chronaxie ≈ 1.7 ms. In this model the absolute refractory period is ≈ 3.5 ms and the relative one lasts up to 15–20 ms. The model is the squid axon at 6.3 °C; in warm-blooded animals everything is several times faster.',
};
export const AP_Q = [
  { ru: 'Стимул увеличили в 3 раза выше порогового. Что будет с амплитудой ПД одиночного волокна?', en: 'The stimulus is raised to three times threshold. What happens to the AP amplitude of a single fibre?',
    opts: [{ ru: 'Не изменится — закон «всё или ничего»', en: 'It does not change — the all-or-none law', ok: true },
      { ru: 'Вырастет втрое', en: 'It triples' }, { ru: 'Вырастет, но меньше чем втрое', en: 'It rises, but less than threefold' },
      { ru: 'Уменьшится', en: 'It falls' }],
    why: 'Амплитуда ПД определяется градиентами ионов и свойствами каналов, а не силой стимула. Сверхпороговый стимул лишь укорачивает латентный период. Градуальный ответ целого нерва объясняется вовлечением разного числа волокон.',
    whyEn: 'AP amplitude is set by the ion gradients and channel properties, not by stimulus strength. A suprathreshold stimulus only shortens the latency. The graded response of a whole nerve is due to recruitment of different numbers of fibres.' },
  { ru: 'Второй стимул через 2 мс после первого не даёт ответа даже при очень большой силе. Это:', en: 'A second stimulus 2 ms after the first gives no response even when very strong. This is:',
    opts: [{ ru: 'Абсолютная рефрактерность', en: 'The absolute refractory period', ok: true },
      { ru: 'Относительная рефрактерность', en: 'The relative refractory period' },
      { ru: 'Фаза экзальтации', en: 'The supernormal (exaltation) phase' }, { ru: 'Аккомодация', en: 'Accommodation' }],
    why: 'В абсолютную рефрактерную фазу (длится примерно столько же, сколько пик ПД) почти все Na⁺-каналы инактивированы: инактивационные ворота h закрыты, и открыть их никакой силой стимула нельзя — нужно время на реполяризацию.',
    whyEn: 'During the absolute refractory period (roughly as long as the AP spike) almost all Na⁺ channels are inactivated: the h gates are shut and no stimulus strength can open them — repolarisation must happen first.' },
  { ru: 'Ток нарастает очень медленно и возбуждения не вызывает, хотя конечная сила втрое выше реобазы. Как называется явление?', en: 'A very slowly rising current causes no excitation although its final strength is three times rheobase. What is this?',
    opts: [{ ru: 'Аккомодация', en: 'Accommodation', ok: true }, { ru: 'Рефрактерность', en: 'Refractoriness' },
      { ru: 'Катодическая депрессия Вериго', en: 'Verigo cathodic depression' }, { ru: 'Суммация', en: 'Summation' }],
    why: 'При медленном нарастании тока успевает развиться инактивация Na⁺-каналов (h падает) и активация K⁺-каналов (n растёт), поэтому порог «уезжает» вверх быстрее, чем нарастает стимул. Поэтому важна крутизна фронта раздражителя.',
    whyEn: 'With a slowly rising current Na⁺ channel inactivation (falling h) and K⁺ activation (rising n) develop in time, so the threshold runs away faster than the stimulus rises. This is why the steepness of the stimulus front matters.' },
  { ru: 'Что такое хронаксия?', en: 'What is chronaxie?',
    opts: [{ ru: 'Наименьшее время действия тока силой в две реобазы', en: 'The shortest duration of a current of twice rheobase strength', ok: true },
      { ru: 'Наименьшая сила тока при неограниченно долгом действии', en: 'The smallest current strength acting for an unlimited time' },
      { ru: 'Время абсолютной рефрактерности', en: 'The duration of the absolute refractory period' },
      { ru: 'Скорость проведения возбуждения', en: 'The conduction velocity' }],
    why: 'Реобаза — минимальная сила тока, вызывающая возбуждение при очень большой длительности. Хронаксия — минимальное время, нужное току силой в две реобазы. Это мера возбудимости: чем она меньше, тем ткань возбудимее.',
    whyEn: 'Rheobase is the minimum current strength that excites when applied for a very long time. Chronaxie is the minimum time needed by a current of twice rheobase. It measures excitability: the shorter, the more excitable the tissue.' },
  { ru: 'После блока потенциал-зависимых K⁺-каналов (тетраэтиламмоний) ПД:', en: 'After block of voltage-gated K⁺ channels (tetraethylammonium) the action potential:',
    opts: [{ ru: 'Сильно удлиняется, реполяризация замедлена', en: 'Is much longer, repolarisation is slowed', ok: true },
      { ru: 'Исчезает совсем', en: 'Disappears completely' }, { ru: 'Уменьшается по амплитуде вдвое', en: 'Halves in amplitude' },
      { ru: 'Не меняется', en: 'Does not change' }],
    why: 'Восхождение ПД обеспечивает входящий ток Na⁺ — он сохранён. Реполяризацию обеспечивает выходящий ток K⁺, поэтому при его блоке мембрана долго остаётся деполяризованной, а следовая гиперполяризация пропадает.',
    whyEn: 'The rising phase is carried by the inward Na⁺ current, which is intact. Repolarisation is carried by the outward K⁺ current, so when it is blocked the membrane stays depolarised for a long time and the after-hyperpolarisation is lost.' },
];
/* ===================== 3. Синапс и проведение ===================== */
export const SYN_STEPS = [
  { ru: 'ПД по аксону мотонейрона приходит в пресинаптическую терминаль и деполяризует её мембрану.',
    en: 'The action potential travels along the motor axon into the presynaptic terminal and depolarises its membrane.' },
  { ru: 'Открываются потенциал-зависимые Ca²⁺-каналы активных зон; Ca²⁺ входит в терминаль по градиенту.',
    en: 'Voltage-gated Ca²⁺ channels of the active zones open; Ca²⁺ enters the terminal down its gradient.' },
  { ru: 'Ca²⁺ запускает экзоцитоз: везикулы с ацетилхолином сливаются с мембраной (белки SNARE), медиатор выделяется квантами.',
    en: 'Ca²⁺ triggers exocytosis: vesicles with acetylcholine fuse with the membrane (SNARE proteins); transmitter is released in quanta.' },
  { ru: 'Ацетилхолин диффундирует через синаптическую щель к н-холинорецепторам (никотиновым, мышечного типа) концевой пластинки.',
    en: 'Acetylcholine diffuses across the cleft to the nicotinic (muscle-type) receptors of the end plate.' },
  { ru: 'Рецептор сам является ионным каналом: входит Na⁺ (выходит меньше K⁺) — возникает потенциал концевой пластинки (ПКП), местный и градуальный.',
    en: 'The receptor is itself an ion channel: Na⁺ flows in (less K⁺ flows out) — an end-plate potential (EPP) arises, local and graded.' },
  { ru: 'ПКП деполяризует соседнюю мембрану до критического уровня: открываются Na⁺-каналы, и ПД мышечного волокна бежит в обе стороны.',
    en: 'The EPP depolarises the adjacent membrane to the critical level: Na⁺ channels open and the muscle-fibre AP runs in both directions.' },
  { ru: 'Ацетилхолинэстераза щели расщепляет медиатор за миллисекунды, холин возвращается в терминаль — синапс готов к следующему ПД.',
    en: 'Acetylcholinesterase in the cleft splits the transmitter within milliseconds, choline returns to the terminal — the synapse is ready for the next AP.' },
];
// Модель влияния веществ. release — доля выделенного медиатора, recept — доля доступных рецепторов,
// ache — активность ацетилхолинэстеразы, epp — амплитуда ПКП в мВ (расчёт в модуле), порог ПКП ≈ 25 мВ от покоя.
export const EPP_THRESHOLD = 25; // мВ деполяризации концевой пластинки, нужной для ПД волокна (модель)
export const EPP_MAX = 50; // мВ — нормальный ПКП, «фактор надёжности» синапса около 2–3
export const DRUGS = [
  { id: 'none', ru: 'Норма (без веществ)', en: 'Normal (no agent)', release: 1, recept: 1, ache: 1, depol: false,
    ru_txt: 'ПКП ≈ 50 мВ — вдвое выше порога. Этот запас называют фактором надёжности нервно-мышечного синапса.',
    en_txt: 'The EPP is about 50 mV — twice threshold. This reserve is called the safety factor of the neuromuscular junction.' },
  { id: 'curare', ru: 'Кураре (тубокурарин)', en: 'Curare (tubocurarine)', release: 1, recept: 0.25, ache: 1, depol: false,
    ru_txt: 'Конкурентный (недеполяризующий) блокатор н-холинорецепторов: медиатор выделяется нормально, но связаться почти не с чем. ПКП мал, ниже порога — ПД мышцы не возникает, развивается вялый паралич. Классический объект курса: именно так показали роль рецепторов концевой пластинки.',
    en_txt: 'A competitive (non-depolarising) blocker of nicotinic receptors: transmitter is released normally but has almost nothing to bind. The EPP is small and subthreshold — no muscle AP, flaccid paralysis. A classic teaching object: this is how the role of end-plate receptors was shown.' },
  { id: 'sux', ru: 'Сукцинилхолин', en: 'Suxamethonium', release: 1, recept: 1, ache: 0.1, depol: true,
    ru_txt: 'Деполяризующий блокатор: сам возбуждает н-холинорецепторы, но ацетилхолинэстеразой почти не расщепляется. Концевая пластинка остаётся стойко деполяризованной, Na⁺-каналы соседней мембраны инактивируются — после короткого периода мышечных подёргиваний проведение прекращается.',
    en_txt: 'A depolarising blocker: it excites the nicotinic receptors itself but is hardly split by acetylcholinesterase. The end plate stays persistently depolarised, Na⁺ channels of the adjacent membrane inactivate — after a short period of twitching, transmission stops.' },
  { id: 'neo', ru: 'Ингибитор холинэстеразы (прозерин)', en: 'Cholinesterase inhibitor (neostigmine)', release: 1, recept: 1, ache: 0.15, depol: false,
    ru_txt: 'Фермент щели заторможен, медиатор задерживается у рецепторов: ПКП выше и длиннее, возможны повторные ПД волокна. Поэтому такие средства снимают действие конкурентных блокаторов и применяются при миастении.',
    en_txt: 'The cleft enzyme is inhibited and the transmitter lingers at the receptors: the EPP is larger and longer, and repetitive muscle APs are possible. This is why such agents reverse competitive blockers and are used in myasthenia.' },
  { id: 'botox', ru: 'Ботулинический токсин', en: 'Botulinum toxin', release: 0.05, recept: 1, ache: 1, depol: false,
    ru_txt: 'Расщепляет белки SNARE и тем самым блокирует сам экзоцитоз: ПД в терминаль приходит, Ca²⁺ входит, но везикулы не сливаются с мембраной. Медиатора в щели почти нет — ПКП крошечный, паралич вялый и очень длительный (до отрастания новых терминалей).',
    en_txt: 'It cleaves SNARE proteins and thereby blocks exocytosis itself: the AP reaches the terminal and Ca²⁺ enters, but the vesicles do not fuse. Almost no transmitter is in the cleft — a tiny EPP, flaccid and very long-lasting paralysis (until new terminals sprout).' },
  { id: 'lowCa', ru: 'Снижение Ca²⁺ снаружи', en: 'Low external Ca²⁺', release: 0.2, recept: 1, ache: 1, depol: false,
    ru_txt: 'Вход Ca²⁺ в терминаль — обязательное звено между ПД и секрецией. При мало́м наружном Ca²⁺ (или при избытке Mg²⁺, который с ним конкурирует) число выделившихся квантов резко падает, ПКП уменьшается и может не достичь порога.',
    en_txt: 'Ca²⁺ entry into the terminal is the obligatory link between the AP and secretion. With low external Ca²⁺ (or excess Mg²⁺, which competes with it) the number of released quanta falls sharply, the EPP shrinks and may not reach threshold.' },
];
// Проведение возбуждения по волокну
export const FIBER_DEMO = { unmyel: 1, myel: 50 }; // м/с: безмиелиновое C-волокно и толстое миелиновое Aα
export const NODE_GAP = 1.2; // мм — межузловое расстояние (условно; 1–2 мм у толстых волокон)
export const CONDUCT_TXT = {
  ru: 'В безмиелиновом волокне ток идёт между соседними участками мембраны, и ПД заново возникает в каждой точке — медленно. В миелиновом волокне миелин повышает сопротивление и снижает ёмкость мембраны, Na⁺-каналы сосредоточены в перехватах Ранвье, и ПД «перепрыгивает» с перехвата на перехват (сальтаторное проведение) — быстро и экономно по ионам.',
  en: 'In an unmyelinated fibre current flows between neighbouring membrane patches and the AP is regenerated at every point — slowly. In a myelinated fibre myelin raises membrane resistance and lowers its capacitance, Na⁺ channels are concentrated at the nodes of Ranvier, and the AP jumps from node to node (saltatory conduction) — fast and economical in ions.',
};
// Классификация волокон Эрлангера–Гассера (диаметр, мкм; скорость, м/с).
export const FIBERS = [
  { id: 'Aa', name: 'Aα', d: '12–20', v: '70–120', myel: 'миелиновое', myelEn: 'myelinated',
    ru: 'Двигательные волокна к скелетным мышцам, афферентные от мышечных веретён и сухожильных органов (проприоцепция).',
    en: 'Motor fibres to skeletal muscle; afferents from muscle spindles and tendon organs (proprioception).' },
  { id: 'Ab', name: 'Aβ', d: '5–12', v: '30–70', myel: 'миелиновое', myelEn: 'myelinated',
    ru: 'Афферентные от рецепторов прикосновения и давления кожи.', en: 'Afferents from cutaneous touch and pressure receptors.' },
  { id: 'Ag', name: 'Aγ', d: '3–6', v: '15–30', myel: 'миелиновое', myelEn: 'myelinated',
    ru: 'Двигательные к интрафузальным волокнам мышечных веретён (γ-мотонейроны).', en: 'Motor fibres to the intrafusal fibres of muscle spindles (γ-motoneurones).' },
  { id: 'Ad', name: 'Aδ', d: '2–5', v: '12–30', myel: 'миелиновое', myelEn: 'myelinated',
    ru: 'Быстрая («первая») боль, холод, часть тактильной чувствительности.', en: 'Fast ("first") pain, cold, part of touch.' },
  { id: 'B', name: 'B', d: '1–3', v: '3–15', myel: 'тонко миелиновое', myelEn: 'thinly myelinated',
    ru: 'Преганглионарные волокна вегетативной нервной системы.', en: 'Preganglionic autonomic fibres.' },
  { id: 'C', name: 'C', d: '0,3–1,3', v: '0,5–2', myel: 'безмиелиновое', myelEn: 'unmyelinated',
    ru: 'Медленная («вторая») боль, тепло, постганглионарные симпатические волокна.', en: 'Slow ("second") pain, warmth, postganglionic sympathetic fibres.' },
];
export const SYN_Q = [
  { ru: 'Из наружного раствора почти убрали Ca²⁺. Что произойдёт в нервно-мышечном синапсе?', en: 'External Ca²⁺ is almost removed. What happens at the neuromuscular junction?',
    opts: [{ ru: 'ПД в терминали есть, но медиатор почти не выделяется', en: 'The terminal AP occurs, but almost no transmitter is released', ok: true },
      { ru: 'Медиатор выделяется, но рецепторы его не связывают', en: 'Transmitter is released but receptors do not bind it' },
      { ru: 'Ацетилхолинэстераза перестаёт работать', en: 'Acetylcholinesterase stops working' },
      { ru: 'ПКП становится больше нормы', en: 'The EPP becomes larger than normal' }],
    why: 'Вход Ca²⁺ — обязательное звено электросекреторного сопряжения: без него везикулы не сливаются с пресинаптической мембраной. Ионы Mg²⁺ конкурируют с Ca²⁺ и действуют в ту же сторону.',
    whyEn: 'Ca²⁺ entry is the obligatory step of electro-secretory coupling: without it the vesicles do not fuse with the presynaptic membrane. Mg²⁺ competes with Ca²⁺ and acts in the same direction.' },
  { ru: 'Чем потенциал концевой пластинки отличается от ПД мышечного волокна?', en: 'How does the end-plate potential differ from the muscle-fibre action potential?',
    opts: [{ ru: 'ПКП градуальный, местный, не подчиняется закону «всё или ничего»', en: 'The EPP is graded, local and does not obey the all-or-none law', ok: true },
      { ru: 'ПКП распространяется без затухания', en: 'The EPP spreads without decrement' },
      { ru: 'ПКП имеет рефрактерный период', en: 'The EPP has a refractory period' },
      { ru: 'ПКП возникает только при сверхпороговом стимуле', en: 'The EPP appears only with a suprathreshold stimulus' }],
    why: 'ПКП — локальный ответ: его амплитуда пропорциональна количеству медиатора, он затухает с расстоянием и способен к суммации. Достигнув критического уровня, он запускает уже «всё или ничего» — ПД волокна.',
    whyEn: 'The EPP is a local response: its amplitude is proportional to the amount of transmitter, it decays with distance and can summate. On reaching the critical level it triggers the all-or-none muscle AP.' },
  { ru: 'Почему миелиновое волокно проводит возбуждение быстрее безмиелинового того же диаметра?', en: 'Why does a myelinated fibre conduct faster than an unmyelinated one of the same diameter?',
    opts: [{ ru: 'ПД возникает заново только в перехватах Ранвье (сальтаторное проведение)', en: 'The AP is regenerated only at the nodes of Ranvier (saltatory conduction)', ok: true },
      { ru: 'В миелине больше Na⁺-каналов', en: 'There are more Na⁺ channels in the myelin' },
      { ru: 'Миелин повышает ёмкость мембраны', en: 'Myelin increases membrane capacitance' },
      { ru: 'В миелиновом волокне выше потенциал покоя', en: 'The resting potential is higher in a myelinated fibre' }],
    why: 'Миелин — изолятор: он повышает поперечное сопротивление и уменьшает ёмкость, поэтому локальные токи «добивают» сразу до следующего перехвата. Регенерация ПД в каждой точке не нужна, и тратится меньше ионов.',
    whyEn: 'Myelin is an insulator: it raises transverse resistance and lowers capacitance, so local currents reach the next node directly. The AP need not be regenerated at every point, and fewer ions are spent.' },
  { ru: 'Какие волокна проводят медленную («вторую») боль?', en: 'Which fibres conduct slow ("second") pain?',
    opts: [{ ru: 'C', en: 'C', ok: true }, { ru: 'Aα', en: 'Aα' }, { ru: 'Aβ', en: 'Aβ' }, { ru: 'B', en: 'B' }],
    why: 'Быструю боль несут тонкие миелиновые Aδ (12–30 м/с), медленную, тупую — безмиелиновые C (0,5–2 м/с). Поэтому после укола боль ощущается дважды.',
    whyEn: 'Fast pain is carried by thin myelinated Aδ fibres (12–30 m/s), slow dull pain by unmyelinated C fibres (0.5–2 m/s). This is why a prick is felt twice.' },
];
/* ===================== 4. Сокращение мышцы ===================== */
// Параметры модели миограммы (подобраны так, чтобы одиночное сокращение лягушачьей m. gastrocnemius при 18–20 °C
// длилось около 0,1 с: латентный период ~10 мс, подъём ~50 мс, расслабление ~60 мс; слияние в гладкий тетанус к 30–40 Гц).
export const MUS = { lat: 10, plateau: 25, tauCa: 15, tauUp: 100, tauDown: 15, dt: 0.5 };
export const FREQ_RANGE = [1, 60];
export const FREQ_MODES = [
  { max: 7, ru: 'Одиночные сокращения', en: 'Single twitches',
    ru_txt: 'Каждый стимул даёт отдельное сокращение: мышца успевает полностью расслабиться до следующего.',
    en_txt: 'Each stimulus gives a separate twitch: the muscle relaxes completely before the next one.' },
  { max: 12, ru: 'Суммация сокращений', en: 'Summation of twitches',
    ru_txt: 'Следующий стимул падает на фазу расслабления: сокращения складываются, миограмма «ползёт» вверх.',
    en_txt: 'The next stimulus falls in the relaxation phase: twitches add up and the myogram creeps upwards.' },
  { max: 25, ru: 'Зубчатый тетанус', en: 'Incomplete (clonic) tetanus',
    ru_txt: 'Стимулы приходят в фазу расслабления — на вершине видны зубцы. Сила уже выше одиночного сокращения.',
    en_txt: 'Stimuli arrive during relaxation — the plateau is notched. Force is already above a single twitch.' },
  { max: 60, ru: 'Гладкий тетанус', en: 'Smooth (fused) tetanus',
    ru_txt: 'Стимулы приходят в фазу укорочения, расслабиться мышца не успевает: кривая гладкая, сила максимальная (в 2–4 раза выше одиночного сокращения).',
    en_txt: 'Stimuli arrive during shortening and the muscle cannot relax: the curve is smooth and force is maximal (2–4 times a single twitch).' },
];
export const OPTIMUM_TXT = {
  ru: 'Оптимум и пессимум частоты (Н. Е. Введенский). Оптимум — частота, при которой каждый следующий стимул падает в фазу экзальтации (повышенной возбудимости после ПД): тетанус максимальный. При дальнейшем росте частоты стимулы начинают попадать в рефрактерную фазу, и ответ падает — пессимум. ВНИМАНИЕ: в этой модели пессимум задан условно (упрощённая кривая «частота — сила» без явного учёта рефрактерности каждого волокна), а в классическом опыте он показан на нервно-мышечном препарате при раздражении нерва.',
  en: 'Optimum and pessimum of frequency (Vvedensky). The optimum is the frequency at which each next stimulus falls into the supernormal phase after an AP: tetanus is maximal. With a further rise in frequency the stimuli begin to fall into the refractory phase and the response drops — the pessimum. NOTE: in this model the pessimum is set conventionally (a simplified force–frequency curve without explicit per-fibre refractoriness); in the classical experiment it is shown on a nerve–muscle preparation while stimulating the nerve.',
};
export const PESSIMUM = { optimum: 40, drop: 0.45 }; // Гц и доля падения силы на 60 Гц (условная модель)
// Вовлечение двигательных единиц: пороги в % от максимальной силы стимула и вклад каждой ДЕ.
export const MOTOR_UNITS = [
  { thr: 18, w: 0.10 }, { thr: 26, w: 0.12 }, { thr: 34, w: 0.13 }, { thr: 44, w: 0.15 },
  { thr: 55, w: 0.16 }, { thr: 68, w: 0.17 }, { thr: 82, w: 0.17 },
];
export const RECRUIT_TXT = {
  ru: 'Целая мышца отвечает градуально: с ростом силы стимула вовлекаются всё новые двигательные единицы — ступеньками, до максимума. Отдельное же волокно подчиняется закону «всё или ничего».',
  en: 'A whole muscle responds in a graded way: as stimulus strength rises, more and more motor units are recruited — in steps, up to a maximum. A single fibre, however, obeys the all-or-none law.',
};
export const FATIGUE = { tau: 6000, floor: 0.25 }; // мс и остаточная доля силы при длительной стимуляции
export const FATIGUE_TXT = {
  ru: 'Утомление при длительной ритмической стимуляции: сила падает, расслабление замедляется, растёт остаточное напряжение (контрактура). Причины — исчерпание запасов креатинфосфата и гликогена, накопление неорганического фосфата и H⁺, нарушение выхода Ca²⁺ из саркоплазматической сети. В изолированной мышце синапс утомляется раньше самого волокна.',
  en: 'Fatigue during prolonged rhythmic stimulation: force falls, relaxation slows, residual tension (contracture) grows. The causes are depletion of creatine phosphate and glycogen, accumulation of inorganic phosphate and H⁺, and impaired Ca²⁺ release from the sarcoplasmic reticulum. In an isolated preparation the synapse fatigues before the fibre itself.',
};
export const SLIDE_STEPS = [
  { ru: 'Покой: тропомиозин лежит на актиновых участках связывания, головки миозина с актином не соединены. Кальций — в саркоплазматической сети.',
    en: 'Rest: tropomyosin covers the binding sites on actin, myosin heads are not attached. Calcium is inside the sarcoplasmic reticulum.' },
  { ru: 'ПД мышечного волокна идёт по T-трубочкам, рианодиновые каналы саркоплазматической сети открываются — Ca²⁺ выходит в саркоплазму.',
    en: 'The muscle AP travels along the T tubules, the ryanodine channels of the sarcoplasmic reticulum open — Ca²⁺ floods the sarcoplasm.' },
  { ru: 'Ca²⁺ связывается с тропонином C; тропонин-тропомиозиновый комплекс смещается и открывает участки связывания на актине.',
    en: 'Ca²⁺ binds troponin C; the troponin–tropomyosin complex shifts and uncovers the binding sites on actin.' },
  { ru: 'Головка миозина (уже «заряженная» энергией гидролиза АТФ) прикрепляется к актину — образуется поперечный мостик.',
    en: 'The myosin head (already charged by ATP hydrolysis) attaches to actin — a cross-bridge forms.' },
  { ru: 'Гребковое движение: головка поворачивается и протягивает актиновую нить к центру саркомера; освобождаются АДФ и фосфат.',
    en: 'The power stroke: the head tilts and pulls the actin filament towards the centre of the sarcomere; ADP and phosphate are released.' },
  { ru: 'Новая молекула АТФ связывается с головкой — мостик отсоединяется; при высоком Ca²⁺ цикл повторяется, и нити скользят дальше.',
    en: 'A new ATP molecule binds the head — the bridge detaches; while Ca²⁺ remains high the cycle repeats and the filaments slide further.' },
  { ru: 'Расслабление: Ca²⁺-АТФаза закачивает кальций обратно в саркоплазматическую сеть, тропомиозин снова закрывает актин. Без АТФ расслабления не будет (трупное окоченение).',
    en: 'Relaxation: the Ca²⁺-ATPase pumps calcium back into the sarcoplasmic reticulum and tropomyosin covers actin again. Without ATP there is no relaxation (rigor mortis).' },
];
// Зависимость «длина — сила» (Gordon, Huxley, Julian 1966): длина саркомера в мкм → относительная сила.
export const LENGTH_FORCE = [[1.3, 0], [1.67, 0.5], [1.9, 0.85], [2.0, 1.0], [2.2, 1.0], [2.9, 0.5], [3.65, 0]];
export const LENGTH_TXT = {
  ru: 'Плато (длина саркомера 2,0–2,2 мкм) — оптимум: перекрытие актина и миозина максимально, работает наибольшее число мостиков. При укорочении нити актина наезжают друг на друга и упираются в Z-диски, при растяжении перекрытие уменьшается — сила падает в обе стороны. Такова же природа закона Франка–Старлинга в сердце.',
  en: 'The plateau (sarcomere length 2.0–2.2 µm) is the optimum: actin–myosin overlap is maximal and the greatest number of cross-bridges works. On shortening, the actin filaments collide and abut the Z discs; on stretching, overlap falls — force drops on both sides. The Frank–Starling law of the heart has the same basis.',
};
export const MUS_Q = [
  { ru: 'Частоту раздражения подняли с 5 до 35 Гц. Что увидим на миограмме?', en: 'Stimulation frequency is raised from 5 to 35 Hz. What appears on the myogram?',
    opts: [{ ru: 'Гладкий тетанус, сила выше одиночного сокращения', en: 'Smooth tetanus, force above a single twitch', ok: true },
      { ru: 'Отдельные одиночные сокращения', en: 'Separate single twitches' },
      { ru: 'Зубчатый тетанус с падением силы', en: 'Incomplete tetanus with falling force' },
      { ru: 'Полное расслабление мышцы', en: 'Complete relaxation of the muscle' }],
    why: 'Если интервал между стимулами короче времени одиночного сокращения, новое сокращение накладывается на фазу укорочения предыдущего: кривые сливаются. Так достигается сила в 2–4 раза выше одиночного сокращения, потому что Ca²⁺ в саркоплазме не успевает убраться.',
    whyEn: 'If the interval between stimuli is shorter than the twitch duration, each new contraction is added during the shortening phase of the previous one and the curves fuse. Force becomes 2–4 times a single twitch, because sarcoplasmic Ca²⁺ has no time to be removed.' },
  { ru: 'Почему целая мышца отвечает на усиление стимула ступенчатым ростом силы, а одиночное волокно — нет?', en: 'Why does a whole muscle answer a stronger stimulus with a stepwise rise in force, while a single fibre does not?',
    opts: [{ ru: 'У двигательных единиц разные пороги, и они вовлекаются по очереди', en: 'Motor units have different thresholds and are recruited one after another', ok: true },
      { ru: 'В целой мышце амплитуда ПД растёт со стимулом', en: 'In a whole muscle the AP amplitude grows with the stimulus' },
      { ru: 'Волокна целой мышцы не подчиняются закону «всё или ничего»', en: 'Fibres of a whole muscle do not obey the all-or-none law' },
      { ru: 'Сила зависит только от частоты', en: 'Force depends on frequency only' }],
    why: 'Закон «всё или ничего» верен для одиночного волокна. Целая мышца — набор двигательных единиц с разными порогами: сначала отвечают низкопороговые (мелкие, медленные), затем высокопороговые. Когда вовлечены все, рост силы прекращается — это максимальный стимул.',
    whyEn: 'The all-or-none law holds for a single fibre. A whole muscle is a set of motor units with different thresholds: the low-threshold (small, slow) ones respond first, then the high-threshold ones. When all are recruited the force stops rising — that is the maximal stimulus.' },
  { ru: 'Мышцу растянули так, что длина саркомера стала 3,4 мкм. Сила сокращения:', en: 'A muscle is stretched so that sarcomere length becomes 3.4 µm. Contraction force:',
    opts: [{ ru: 'Резко уменьшится: перекрытие нитей мало', en: 'Falls sharply: filament overlap is small', ok: true },
      { ru: 'Станет максимальной', en: 'Becomes maximal' }, { ru: 'Не изменится', en: 'Does not change' },
      { ru: 'Удвоится за счёт упругости', en: 'Doubles because of elasticity' }],
    why: 'Сила пропорциональна числу поперечных мостиков, то есть зоне перекрытия актина и миозина. Оптимум — 2,0–2,2 мкм; при 3,65 мкм перекрытия нет совсем и активная сила равна нулю.',
    whyEn: 'Force is proportional to the number of cross-bridges, that is, to the actin–myosin overlap. The optimum is 2.0–2.2 µm; at 3.65 µm there is no overlap at all and active force is zero.' },
  { ru: 'Какую роль играет АТФ в цикле поперечного мостика?', en: 'What is the role of ATP in the cross-bridge cycle?',
    opts: [{ ru: 'Даёт энергию гребка и нужна для отсоединения головки от актина', en: 'It provides the energy of the power stroke and is needed to detach the head from actin', ok: true },
      { ru: 'Только открывает участки связывания на актине', en: 'It merely uncovers the binding sites on actin' },
      { ru: 'Переносит Ca²⁺ в саркоплазму', en: 'It carries Ca²⁺ into the sarcoplasm' },
      { ru: 'Нужна только для расслабления', en: 'It is needed only for relaxation' }],
    why: 'АТФ нужна дважды: её гидролиз «заряжает» головку перед гребком, а связывание новой молекулы АТФ разрывает мостик. Кроме того, АТФ питает Ca²⁺-насос сети и Na⁺/K⁺-АТФазу. Без АТФ мостики остаются сцепленными — отсюда окоченение.',
    whyEn: 'ATP is needed twice: its hydrolysis charges the head before the stroke, and binding of a new ATP molecule breaks the bridge. ATP also fuels the reticular Ca²⁺ pump and the Na⁺/K⁺-ATPase. Without ATP the bridges stay attached — hence rigor.' },
  { ru: 'При длительной ритмической стимуляции сила падает, а расслабление замедляется. Главная причина в изолированной мышце:', en: 'During prolonged rhythmic stimulation force falls and relaxation slows. The main cause in an isolated muscle:',
    opts: [{ ru: 'Истощение энергетических запасов и накопление метаболитов', en: 'Depletion of energy stores and accumulation of metabolites', ok: true },
      { ru: 'Разрушение миофибрилл', en: 'Destruction of the myofibrils' },
      { ru: 'Исчезновение потенциала покоя', en: 'Disappearance of the resting potential' },
      { ru: 'Увеличение числа двигательных единиц', en: 'An increase in the number of motor units' }],
    why: 'Исчерпываются креатинфосфат и гликоген, накапливаются неорганический фосфат и H⁺, хуже работает выброс и обратный захват Ca²⁺. В целом организме к этому добавляется центральное (нервное) утомление, а в нервно-мышечном препарате первым утомляется синапс.',
    whyEn: 'Creatine phosphate and glycogen are used up, inorganic phosphate and H⁺ accumulate, Ca²⁺ release and re-uptake worsen. In the whole organism central (nervous) fatigue is added, and in a nerve–muscle preparation the synapse fatigues first.' },
];

