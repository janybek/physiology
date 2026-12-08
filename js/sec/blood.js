// Раздел «Кровь»: группы крови (лабораторная на планшетке), подсчёт в камере Горяева,
// мазок и лейкоцитарная формула, гемостаз / СОЭ / гематокрит / осмотическая резистентность.
// Всё содержание (нормы, тексты, задачи) — в js/data/blood.js (ПРОВЕРИТЬ ПРЕПОДАВАТЕЛЮ).
import { t, tr, addStrings, onLang, lang, shuffle, esc } from '../i18n.js';
import { subTabs, h, scoreText } from '../ui.js';
import { createScope } from '../microscope.js';
import * as D from '../data/blood.js';

addStrings({
  bl_tab_groups: 'Группа крови', bl_tab_count: 'Подсчёт в камере Горяева', bl_tab_smear: 'Мазок и формула', bl_tab_hemo: 'Гемостаз и СОЭ',
  bl_g_lab: 'Лабораторная работа', bl_g_tasks: 'Совместимость и резус',
  bl_subject: 'Испытуемый № {n}', bl_subjNote: 'Капиллярная кровь из пальца. Группа и резус неизвестны — определите их.',
  bl_newSubject: 'Новый испытуемый', bl_steps: 'Ход работы', bl_method: 'Методика (по инструкции к цоликлонам)',
  bl_st1: 'Нанести большие капли анти-A, анти-B, анти-D', bl_st2: 'Добавить рядом малые капли крови', bl_st3: 'Перемешать — новой палочкой для каждой капли',
  bl_st4: 'Покачивать и выждать время (AB0 — 2,5 мин, анти-D — 3 мин)', bl_st5: 'Если агглютинация с анти-A и анти-B — контроль с NaCl 0,9 %', bl_st6: 'Прочитать результат и дать заключение',
  bl_gTask: 'Выберите инструмент, затем щёлкните лунку планшетки. Надписи на планшетке — какой реактив куда.',
  bl_tool_blood: 'Капля крови (малая)', bl_tool_bloodBig: 'Капля крови (большая)', bl_tool_stick: 'Перемешать палочкой',
  bl_newStick: 'Взять новую палочку', bl_stickClean: 'Палочка № {n}: чистая', bl_stickUsed: 'Палочка № {n}: использована',
  bl_timerBtn: 'Покачивать планшетку и засечь время', bl_timerRun: 'Покачивание… идёт отсчёт', bl_timerNote: 'время в опыте ускорено ×{k}',
  bl_control: 'контроль',
  bl_log_reag: 'Нанесена капля: {r}.', bl_log_wrongWell: 'Под надписью «{w}» должен быть {w}, а не {r}.', bl_log_hasReag: 'В этой лунке реактив уже есть.',
  bl_log_blood: 'Рядом с каплей {w} нанесена малая капля крови.', bl_log_bloodBig: 'Капля крови у {w} слишком большая — должна быть в 10 раз меньше капли реактива.',
  bl_log_bloodFirst: 'Кровь нанесена раньше реактива — по методике сначала реактив.', bl_log_hasBlood: 'Кровь здесь уже есть.',
  bl_log_nothing: 'Перемешивать нечего: нужны и реактив, и кровь.', bl_log_mixed: 'Перемешано палочкой № {n}: {w}.', bl_log_already: 'Уже перемешано.',
  bl_log_dirty: 'Ошибка: палочка № {n} уже была в другой капле — реактив перенесён!', bl_log_newStick: 'Взята новая палочка № {n}.',
  bl_log_noMix: 'Сначала перемешайте хотя бы одну каплю.', bl_log_timeUp: 'Время вышло: можно читать результат.', bl_log_done: 'Заключение уже дано. Возьмите нового испытуемого.',
  bl_log_emptyWell: 'Сначала выберите инструмент.',
  bl_answer: 'Заключение', bl_groupLeg: 'Группа крови (система AB0)', bl_rhLeg: 'Резус-принадлежность', bl_rhPos: 'Rh+ (резус-положительная)', bl_rhNeg: 'Rh− (резус-отрицательная)',
  bl_nextSubject: 'Следующий испытуемый', bl_okButErr: 'Группа определена верно, но есть ошибки методики', bl_chooseBoth: 'Выберите группу и резус.',
  bl_truth: 'У испытуемого: <b>{g}</b>, <b>{rh}</b>.', bl_yours: 'Ваш ответ: {g}, {rh}.',
  bl_e_missAB: 'Не поставлены (или не перемешаны) реакции с анти-A и анти-B.', bl_e_early: 'Результат прочитан раньше срока (AB0 — 2,5 мин, анти-D — 3 мин).',
  bl_e_stick: 'Одна палочка в нескольких каплях: реактив переносится в соседнюю каплю — возможна ложная агглютинация.',
  bl_e_big: 'Слишком большая капля крови: избыток эритроцитов — агглютинация слабее и может быть пропущена.',
  bl_e_order: 'Кровь нанесена раньше реактива (замечание).', bl_e_noControl: 'Агглютинация с анти-A и анти-B, но не поставлен контроль с изотоническим NaCl — заключение «AB(IV)» нельзя давать без него.',
  bl_e_noD: 'Резус не определяли (нет реакции с анти-D).',
  bl_wellsH: 'Что показали капли', bl_agglYes: 'агглютинация', bl_agglNo: 'нет агглютинации', bl_meanYes: 'антиген {a} есть', bl_meanNo: 'антигена {a} нет',
  bl_meanCtlOk: 'контроль отрицательный — агглютинация специфическая', bl_meanCtlBad: 'контроль положительный — неспецифическая агглютинация',
  bl_contam: ' (в капле есть занесённый палочкой реактив!)', bl_notDone: 'не поставлено',
  bl_compatH: 'Таблица совместимости (правило Оттенберга)', bl_compatTask: 'Отметьте клетки, где переливание <b>совместимо</b> по правилу Оттенберга: строки — донор (эритроциты), столбцы — реципиент (плазма).',
  bl_donor: 'Донор ↓ / реципиент →', bl_compatOk: 'Таблица заполнена верно.', bl_compatBad: 'Есть ошибки: {n}. Красным — неверно отмеченные или пропущенные клетки.',
  bl_rhH: 'Резус-фактор и резус-конфликт', bl_quizH: 'Задачи',
  // камера Горяева
  bl_c_mode: 'Что считаем', bl_c_new: 'Новая проба', bl_c_patient: 'Проба: {sex}', bl_male: 'мужчина', bl_female: 'женщина',
  bl_c_fluid: 'Разведение', bl_c_where: 'Где считать', bl_c_rule: 'Клетки на границах', bl_c_formula: 'Расчёт',
  bl_c_task: 'Считайте клетки в подсвеченных квадратах. ×10 — обзор сетки (лейкоциты считают на малом увеличении), ×40 — подсчёт эритроцитов.',
  bl_c_show: 'Подсветить квадраты для счёта', bl_c_marked: 'Отмечено клеток: {n}', bl_c_clear: 'Снять все отметки',
  bl_c_hint: 'Щёлкните клетку — она отмечается кружком (повторный щелчок снимает). Отмечайте только клетки, которые нужно считать по правилу.',
  bl_c_A: 'Сосчитано клеток (A)', bl_c_X: 'Результат X, {u}', bl_c_concl: 'Заключение', bl_low: 'ниже нормы', bl_norm: 'норма', bl_high: 'выше нормы',
  bl_c_fill: 'Введите A и X.', bl_c_trueA: 'По правилу Егорова в квадратах для счёта <b class="num">{a}</b> клеток; у вас A = <b class="num">{u}</b>.',
  bl_c_marksSum: 'Ваши отметки: верно <b>{ok}</b>; на правой/нижней границе (не считаются) <b>{b}</b>; вне квадратов для счёта <b>{o}</b>; пропущено <b>{m}</b>.',
  bl_c_calc: 'По вашему A: X = <b class="num">{x}</b> {u}.', bl_c_real: 'Истинное значение в пробе ≈ <b class="num">{x}</b> {u}; норма ({sex}) {lo}–{hi} {u}.',
  bl_c_countOk: 'Подсчёт A в пределах допуска.', bl_c_countBad: 'Подсчёт A расходится больше допуска (±{tol}).', bl_c_calcBad: 'Расчёт X по формуле неверен.',
  bl_c_conclBad: 'Заключение неверно.', bl_c_legend: 'На препарате: зелёный — верно отмечены, красный — отмечены зря, жёлтый — пропущены.',
  bl_c_explain4000: '4000 — пересчёт на 1 мкл: объём над малым квадратом 1/20 × 1/20 × 1/10 = 1/4000 мм³ (мкл).',
  // мазок
  bl_s_atlas: 'Атлас', bl_s_formula: 'Лейкоцитарная формула', bl_s_tasks: 'Задачи',
  bl_s_atlasTask: 'Щёлкните любую клетку мазка — справа появится описание. Окраска по Романовскому–Гимзе (схема).',
  bl_s_find: 'Показать в поле зрения', bl_s_pick: 'Щёлкните клетку на препарате.', bl_s_size: 'Размер', bl_s_look: 'Как выглядит', bl_s_fn: 'Функция',
  bl_s_formTask: 'Двигайте препарат, щёлкните лейкоцит, затем нажмите кнопку его типа на счётчике. Посчитайте 100 лейкоцитов.',
  bl_s_counted: 'Учтено: {n} / 100', bl_s_undo: 'Отменить последнюю', bl_s_newSmear: 'Новый мазок', bl_s_selectFirst: 'Сначала щёлкните лейкоцит на препарате.',
  bl_s_already: 'Эта клетка уже учтена.', bl_s_selected: 'Клетка выбрана — нажмите кнопку её типа.', bl_s_notWbc: 'Это не лейкоцит — его в формулу не считают.',
  bl_s_full: '100 клеток учтено. Сравните формулу с нормой и дайте заключение.',
  bl_s_tType: 'Клетки', bl_s_tYours: 'Ваша, %', bl_s_tTrue: 'Верно, %', bl_s_tNorm: 'Норма, %',
  bl_s_concl: 'Заключение по формуле', bl_s_misclass: 'Определено верно {ok} из {n} клеток.', bl_s_conf: '{a} принят(ы) за {b}: {n}',
  bl_s_case: 'Мазок: {c}.', bl_s_conclOk: 'Заключение верное.', bl_s_conclBad: 'Заключение неверное.',
  bl_s_method: 'Методика подсчёта',
  // гемостаз
  bl_h_coag: 'Свёртывание (каскад)', bl_h_plt: 'Тромбоцитарный гемостаз', bl_h_esr: 'СОЭ и гематокрит', bl_h_osmo: 'Гемолиз (резистентность)', bl_h_quiz: 'Вопросы',
  bl_h_coagTask: 'Расставьте факторы по местам схемы: выберите фишку внизу, затем щёлкните пустое место «?». Щелчок по занятому месту возвращает фишку.',
  bl_h_intr: 'Внутренний путь', bl_h_intrTrig: 'контакт крови с коллагеном / чужеродной поверхностью',
  bl_h_extr: 'Внешний путь', bl_h_extrTrig: 'повреждение тканей',
  bl_h_prothr: 'протромбиназа', bl_h_thrombin: 'тромбин (IIa)', bl_h_fm: 'фибрин-мономер', bl_h_fp: 'фибрин-полимер (растворимый)', bl_h_fs: 'стабилизированный фибрин (нерастворимый)',
  bl_h_pl: 'фосфолипиды (тромбоцитарный фактор 3)', bl_h_activates: 'активирует', bl_h_pool: 'Фишки факторов', bl_h_showAns: 'Показать ответ', bl_h_reset: 'Сбросить',
  bl_h_coagOk: 'Схема собрана верно!', bl_h_coagBad: 'Неверно: {n}. Красные места — переставьте.', bl_h_coagEmpty: 'Заполнены не все места.',
  bl_h_defH: 'Что будет, если… (модель)', bl_h_tests: 'Пробы', bl_h_aptt: 'АЧТВ (внутренний путь)', bl_h_pt: 'Протромбиновое время / МНО (внешний путь)', bl_h_bt: 'Время кровотечения (тромбоциты)',
  bl_h_t0: 'норма', bl_h_t1: 'удлинено', bl_h_t2: 'резко удлинено', bl_h_pltBlocked: 'Тромбоцитарный гемостаз нарушен',
  bl_h_pltTask: 'Расположите этапы сосудисто-тромбоцитарного гемостаза по порядку: щёлкайте их в нужной последовательности.',
  bl_h_pltOk: 'Порядок верный.', bl_h_pltBad: 'Порядок неверный. Правильно:',
  bl_h_esrH: 'СОЭ по Панченкову', bl_h_esrStart: 'Поставить капилляр в штатив', bl_h_esrRun: 'Идёт оседание…', bl_h_esrTime: 'Прошло: {m} мин', bl_h_esrNote: '1 ч опыта ≈ {s} с',
  bl_h_esrRead: 'Высота столбика плазмы, мм', bl_h_esrSlow: 'замедлена', bl_h_esrNorm: 'в норме', bl_h_esrFast: 'ускорена',
  bl_h_esrPatient: 'Пациент: {sex}, {age} лет.', bl_h_esrEarly: 'СОЭ читают ровно через 1 ч — дождитесь.', bl_h_esrRes: 'СОЭ = <b class="num">{v}</b> мм/ч; норма ({sex}) {lo}–{hi} мм/ч. Причина: {c}.',
  bl_h_esrReadBad: 'Отсчёт по шкале неточен (допуск ±1 мм).', bl_h_newPatient: 'Новый пациент', bl_h_lens: 'лупа',
  bl_h_hctH: 'Гематокрит', bl_h_hctRead: 'Гематокрит по шкале, %', bl_h_hctRes: 'Гематокрит = <b class="num">{v}</b> %; норма ({sex}) {lo}–{hi} %.', bl_h_hctReadBad: 'Отсчёт по шкале неточен (допуск ±1 %).',
  bl_h_plasma: 'плазма', bl_h_buffy: 'лейкоциты и тромбоциты', bl_h_rbcCol: 'эритроциты',
  bl_h_osmoTask: 'Внесите по капле крови в пробирки с NaCl разной концентрации, выждите и найдите начало и конец гемолиза. Щёлкните пробирку — увидите эритроциты (схема).',
  bl_h_osmoAdd: 'Внести кровь', bl_h_osmoWait: 'Выждать 1 ч (оседание)', bl_h_water: 'H₂O', bl_h_osmoMin: 'Начало гемолиза (минимальная резистентность), % NaCl',
  bl_h_osmoMax: 'Полный гемолиз (максимальная резистентность), % NaCl', bl_h_osmoRes: 'Резистентность эритроцитов', bl_h_resLow: 'снижена', bl_h_resNorm: 'в норме', bl_h_resHigh: 'повышена',
  bl_h_osmoNeed: 'Сначала внесите кровь и дождитесь оседания.', bl_h_osmoAns: 'Начало гемолиза — {a} % NaCl, полный гемолиз — {b} % NaCl. Норма: начало 0,46–0,48 %, полный 0,32–0,34 %.',
  bl_h_choose: '— выберите —', bl_h_tubeNone: 'нет гемолиза: эритроциты целы и оседают, жидкость над ними бесцветная', bl_h_tubePart: 'частичный гемолиз: часть эритроцитов разрушена, жидкость розовая, осадок меньше',
  bl_h_tubeFull: 'полный гемолиз: «лаковая кровь» — прозрачная красная, осадка нет', bl_h_tubeIso: 'изотонический раствор', bl_h_microH: 'Пробирка {c}: эритроциты (схема)',
  bl_h_patient: 'Чья кровь', bl_h_settling: 'Оседание…',
  bl_schematicModel: 'Модель, рассчитанная программой. Рисунок схематичный.',
}, {
  bl_tab_groups: 'Blood groups', bl_tab_count: 'Goryaev chamber count', bl_tab_smear: 'Smear & differential', bl_tab_hemo: 'Haemostasis & ESR',
  bl_g_lab: 'Lab work', bl_g_tasks: 'Compatibility & Rh',
  bl_subject: 'Subject No. {n}', bl_subjNote: 'Capillary blood from a finger. Group and Rh are unknown — determine them.',
  bl_newSubject: 'New subject', bl_steps: 'Procedure', bl_method: 'Method (per the monoclonal reagent instructions)',
  bl_st1: 'Place large drops of anti-A, anti-B, anti-D', bl_st2: 'Add small drops of blood next to them', bl_st3: 'Mix — a new stick for each drop',
  bl_st4: 'Rock and wait (ABO — 2.5 min, anti-D — 3 min)', bl_st5: 'If anti-A and anti-B both agglutinate — control with NaCl 0.9 %', bl_st6: 'Read the result and conclude',
  bl_gTask: 'Choose a tool, then click a well on the tile. The labels on the tile show which reagent goes where.',
  bl_tool_blood: 'Blood drop (small)', bl_tool_bloodBig: 'Blood drop (large)', bl_tool_stick: 'Mix with a stick',
  bl_newStick: 'Take a new stick', bl_stickClean: 'Stick No. {n}: clean', bl_stickUsed: 'Stick No. {n}: used',
  bl_timerBtn: 'Rock the tile and start the timer', bl_timerRun: 'Rocking… timing', bl_timerNote: 'experiment time is sped up ×{k}',
  bl_control: 'control',
  bl_log_reag: 'Drop placed: {r}.', bl_log_wrongWell: 'Under the label "{w}" there must be {w}, not {r}.', bl_log_hasReag: 'This well already has a reagent.',
  bl_log_blood: 'A small blood drop placed next to {w}.', bl_log_bloodBig: 'The blood drop at {w} is too large — it must be 10 times smaller than the reagent drop.',
  bl_log_bloodFirst: 'Blood placed before the reagent — the method says reagent first.', bl_log_hasBlood: 'There is already blood here.',
  bl_log_nothing: 'Nothing to mix: both reagent and blood are needed.', bl_log_mixed: 'Mixed with stick No. {n}: {w}.', bl_log_already: 'Already mixed.',
  bl_log_dirty: 'Error: stick No. {n} has been in another drop — reagent carried over!', bl_log_newStick: 'New stick No. {n} taken.',
  bl_log_noMix: 'Mix at least one drop first.', bl_log_timeUp: 'Time is up: the result can be read.', bl_log_done: 'Conclusion already given. Take a new subject.',
  bl_log_emptyWell: 'Choose a tool first.',
  bl_answer: 'Conclusion', bl_groupLeg: 'Blood group (ABO system)', bl_rhLeg: 'Rh status', bl_rhPos: 'Rh+ (positive)', bl_rhNeg: 'Rh− (negative)',
  bl_nextSubject: 'Next subject', bl_okButErr: 'Group correct, but there are method errors', bl_chooseBoth: 'Choose the group and Rh.',
  bl_truth: 'The subject has <b>{g}</b>, <b>{rh}</b>.', bl_yours: 'Your answer: {g}, {rh}.',
  bl_e_missAB: 'Reactions with anti-A and anti-B were not set up (or not mixed).', bl_e_early: 'Result read too early (ABO — 2.5 min, anti-D — 3 min).',
  bl_e_stick: 'One stick in several drops: reagent is carried into the next drop — false agglutination is possible.',
  bl_e_big: 'Blood drop too large: excess red cells — agglutination is weaker and may be missed.',
  bl_e_order: 'Blood was placed before the reagent (remark).', bl_e_noControl: 'Agglutination with anti-A and anti-B, but no control with isotonic NaCl — "AB(IV)" cannot be concluded without it.',
  bl_e_noD: 'Rh was not determined (no anti-D reaction).',
  bl_wellsH: 'What the drops showed', bl_agglYes: 'agglutination', bl_agglNo: 'no agglutination', bl_meanYes: 'antigen {a} present', bl_meanNo: 'antigen {a} absent',
  bl_meanCtlOk: 'control negative — agglutination is specific', bl_meanCtlBad: 'control positive — non-specific agglutination',
  bl_contam: ' (reagent carried over by the stick is in this drop!)', bl_notDone: 'not done',
  bl_compatH: 'Compatibility table (Ottenberg\'s rule)', bl_compatTask: 'Mark the cells where transfusion is <b>compatible</b> by Ottenberg\'s rule: rows — donor (red cells), columns — recipient (plasma).',
  bl_donor: 'Donor ↓ / recipient →', bl_compatOk: 'The table is correct.', bl_compatBad: 'Errors: {n}. Red cells are wrongly marked or missed.',
  bl_rhH: 'Rh factor and Rh incompatibility', bl_quizH: 'Problems',
  bl_c_mode: 'What to count', bl_c_new: 'New sample', bl_c_patient: 'Sample: {sex}', bl_male: 'male', bl_female: 'female',
  bl_c_fluid: 'Dilution', bl_c_where: 'Where to count', bl_c_rule: 'Cells on borders', bl_c_formula: 'Calculation',
  bl_c_task: 'Count cells in the highlighted squares. ×10 — grid overview (white cells are counted at low power), ×40 — red cell count.',
  bl_c_show: 'Highlight squares to count', bl_c_marked: 'Cells marked: {n}', bl_c_clear: 'Clear all marks',
  bl_c_hint: 'Click a cell to mark it with a circle (click again to unmark). Mark only cells that must be counted by the rule.',
  bl_c_A: 'Cells counted (A)', bl_c_X: 'Result X, {u}', bl_c_concl: 'Conclusion', bl_low: 'below normal', bl_norm: 'normal', bl_high: 'above normal',
  bl_c_fill: 'Enter A and X.', bl_c_trueA: 'By Egorov\'s rule the counting squares hold <b class="num">{a}</b> cells; your A = <b class="num">{u}</b>.',
  bl_c_marksSum: 'Your marks: correct <b>{ok}</b>; on the right/lower border (not counted) <b>{b}</b>; outside the counting squares <b>{o}</b>; missed <b>{m}</b>.',
  bl_c_calc: 'From your A: X = <b class="num">{x}</b> {u}.', bl_c_real: 'True value in the sample ≈ <b class="num">{x}</b> {u}; normal ({sex}) {lo}–{hi} {u}.',
  bl_c_countOk: 'The count A is within tolerance.', bl_c_countBad: 'The count A differs by more than the tolerance (±{tol}).', bl_c_calcBad: 'The calculation of X is wrong.',
  bl_c_conclBad: 'The conclusion is wrong.', bl_c_legend: 'On the slide: green — correctly marked, red — marked wrongly, yellow — missed.',
  bl_c_explain4000: '4000 converts to 1 µL: the volume above a small square is 1/20 × 1/20 × 1/10 = 1/4000 mm³ (µL).',
  bl_s_atlas: 'Atlas', bl_s_formula: 'Differential count', bl_s_tasks: 'Problems',
  bl_s_atlasTask: 'Click any cell in the smear — its description appears on the right. Romanowsky–Giemsa stain (schematic).',
  bl_s_find: 'Show in the field', bl_s_pick: 'Click a cell on the slide.', bl_s_size: 'Size', bl_s_look: 'Appearance', bl_s_fn: 'Function',
  bl_s_formTask: 'Move the slide, click a white cell, then press its type on the counter. Count 100 white cells.',
  bl_s_counted: 'Counted: {n} / 100', bl_s_undo: 'Undo last', bl_s_newSmear: 'New smear', bl_s_selectFirst: 'First click a white cell on the slide.',
  bl_s_already: 'This cell has already been counted.', bl_s_selected: 'Cell selected — press its type.', bl_s_notWbc: 'This is not a white cell — it is not counted in the differential.',
  bl_s_full: '100 cells counted. Compare the differential with the norm and conclude.',
  bl_s_tType: 'Cells', bl_s_tYours: 'Yours, %', bl_s_tTrue: 'Correct, %', bl_s_tNorm: 'Normal, %',
  bl_s_concl: 'Conclusion from the differential', bl_s_misclass: 'Identified correctly: {ok} of {n} cells.', bl_s_conf: '{a} taken for {b}: {n}',
  bl_s_case: 'Smear: {c}.', bl_s_conclOk: 'The conclusion is correct.', bl_s_conclBad: 'The conclusion is wrong.',
  bl_s_method: 'Counting method',
  bl_h_coag: 'Coagulation (cascade)', bl_h_plt: 'Platelet haemostasis', bl_h_esr: 'ESR & haematocrit', bl_h_osmo: 'Haemolysis (resistance)', bl_h_quiz: 'Questions',
  bl_h_coagTask: 'Put the factors in their places: choose a chip below, then click an empty "?" slot. Clicking a filled slot returns the chip.',
  bl_h_intr: 'Intrinsic pathway', bl_h_intrTrig: 'blood contact with collagen / a foreign surface',
  bl_h_extr: 'Extrinsic pathway', bl_h_extrTrig: 'tissue injury',
  bl_h_prothr: 'prothrombinase', bl_h_thrombin: 'thrombin (IIa)', bl_h_fm: 'fibrin monomer', bl_h_fp: 'fibrin polymer (soluble)', bl_h_fs: 'stabilised fibrin (insoluble)',
  bl_h_pl: 'phospholipids (platelet factor 3)', bl_h_activates: 'activates', bl_h_pool: 'Factor chips', bl_h_showAns: 'Show answer', bl_h_reset: 'Reset',
  bl_h_coagOk: 'The scheme is correct!', bl_h_coagBad: 'Wrong: {n}. Move the red slots.', bl_h_coagEmpty: 'Not all slots are filled.',
  bl_h_defH: 'What if… (model)', bl_h_tests: 'Tests', bl_h_aptt: 'aPTT (intrinsic path)', bl_h_pt: 'Prothrombin time / INR (extrinsic path)', bl_h_bt: 'Bleeding time (platelets)',
  bl_h_t0: 'normal', bl_h_t1: 'prolonged', bl_h_t2: 'markedly prolonged', bl_h_pltBlocked: 'Platelet haemostasis impaired',
  bl_h_pltTask: 'Put the stages of platelet (primary) haemostasis in order: click them in sequence.',
  bl_h_pltOk: 'The order is correct.', bl_h_pltBad: 'The order is wrong. Correct:',
  bl_h_esrH: 'ESR by Panchenkov', bl_h_esrStart: 'Set the capillary in the stand', bl_h_esrRun: 'Settling…', bl_h_esrTime: 'Elapsed: {m} min', bl_h_esrNote: '1 h of experiment ≈ {s} s',
  bl_h_esrRead: 'Height of the plasma column, mm', bl_h_esrSlow: 'slowed', bl_h_esrNorm: 'normal', bl_h_esrFast: 'raised',
  bl_h_esrPatient: 'Patient: {sex}, {age} years.', bl_h_esrEarly: 'ESR is read exactly after 1 h — wait.', bl_h_esrRes: 'ESR = <b class="num">{v}</b> mm/h; normal ({sex}) {lo}–{hi} mm/h. Cause: {c}.',
  bl_h_esrReadBad: 'The scale reading is inaccurate (tolerance ±1 mm).', bl_h_newPatient: 'New patient', bl_h_lens: 'magnifier',
  bl_h_hctH: 'Haematocrit', bl_h_hctRead: 'Haematocrit from the scale, %', bl_h_hctRes: 'Haematocrit = <b class="num">{v}</b> %; normal ({sex}) {lo}–{hi} %.', bl_h_hctReadBad: 'The scale reading is inaccurate (tolerance ±1 %).',
  bl_h_plasma: 'plasma', bl_h_buffy: 'white cells and platelets', bl_h_rbcCol: 'red cells',
  bl_h_osmoTask: 'Add a drop of blood to tubes with NaCl of different concentrations, wait and find where haemolysis begins and where it is complete. Click a tube to see its red cells (schematic).',
  bl_h_osmoAdd: 'Add blood', bl_h_osmoWait: 'Wait 1 h (settling)', bl_h_water: 'H₂O', bl_h_osmoMin: 'Haemolysis begins (minimal resistance), % NaCl',
  bl_h_osmoMax: 'Complete haemolysis (maximal resistance), % NaCl', bl_h_osmoRes: 'Red cell resistance', bl_h_resLow: 'decreased', bl_h_resNorm: 'normal', bl_h_resHigh: 'increased',
  bl_h_osmoNeed: 'First add blood and wait for settling.', bl_h_osmoAns: 'Haemolysis begins at {a} % NaCl, complete at {b} % NaCl. Normal: begins 0.46–0.48 %, complete 0.32–0.34 %.',
  bl_h_choose: '— choose —', bl_h_tubeNone: 'no haemolysis: cells are intact and settle, the fluid above is colourless', bl_h_tubePart: 'partial haemolysis: some cells are destroyed, the fluid is pink, less sediment',
  bl_h_tubeFull: 'complete haemolysis: "lacquer blood" — clear red, no sediment', bl_h_tubeIso: 'isotonic solution', bl_h_microH: 'Tube {c}: red cells (schematic)',
  bl_h_patient: 'Whose blood', bl_h_settling: 'Settling…',
  bl_schematicModel: 'Model computed by the program. Schematic drawing.',
});

/* ===================== Общие помощники ===================== */
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
function weighted(list) { const s = list.reduce((a, x) => a + x.w, 0); let r = Math.random() * s; for (const x of list) { r -= x.w; if (r <= 0) return x; } return list[list.length - 1]; }
function fmt(x, d = 1) { const s = Number(x).toFixed(d); return lang === 'ru' ? s.replace('.', ',') : s; }
function parseNum(s) { const v = parseFloat(String(s ?? '').replace(',', '.').replace(/\s/g, '')); return Number.isFinite(v) ? v : NaN; }
const unit = (n) => (lang === 'en' ? n.unitEn : n.unit);
const sexName = (s) => t(s === 'm' ? 'bl_male' : 'bl_female');
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function fitCanvas(c) {
  const dpr = devicePixelRatio || 1, cw = c.clientWidth, ch = c.clientHeight;
  if (cw < 20 || ch < 20) return null;
  const w = Math.round(cw * dpr), hh = Math.round(ch * dpr);
  if (c.width !== w || c.height !== hh) { c.width = w; c.height = hh; }
  const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: cw, h: ch };
}
const hex2rgb = (hx) => [1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16));
const rgbMix = (a, b, k) => a.map((v, i) => Math.round(lerp(v, b[i], k)));
const rgbStr = (c, al = 1) => `rgba(${c[0]},${c[1]},${c[2]},${al})`;

/** Сегментный переключатель режимов внутри подвкладки. */
function segBar(items, onSel) {
  const el = h('<div class="bl-seg" role="tablist"></div>');
  for (const it of items) {
    const b = document.createElement('button');
    b.dataset.id = it.id; b.dataset.key = it.key; b.setAttribute('role', 'tab');
    b.addEventListener('click', () => sel(it.id));
    el.append(b);
  }
  let cur = null;
  const relabel = () => el.querySelectorAll('button').forEach((b) => { b.textContent = t(b.dataset.key); });
  function sel(id) { cur = id; el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.id === id))); onSel(id); }
  onLang(relabel); relabel();
  return { el, sel, get cur() { return cur; } };
}

/** Набор вопросов с одним верным ответом (поля q/qEn, opts/optsEn, ok, why/whyEn). */
function quiz(container, items) {
  const st = items.map((q) => ({ order: shuffle(q.opts.map((_, i) => i)), chosen: null }));
  function render() {
    const ok = st.filter((s, i) => s.chosen === items[i].ok).length;
    const done = st.filter((s) => s.chosen !== null).length;
    container.innerHTML = `<div class="q-score">${scoreText(ok, done)} · ${items.length}</div>` + items.map((q, i) => {
      const s = st[i]; const opts = lang === 'en' && q.optsEn ? q.optsEn : q.opts;
      const btn = (j) => `<button data-q="${i}" data-o="${j}" ${s.chosen !== null ? 'disabled' : ''} class="${s.chosen === null ? '' : j === q.ok ? 'right' : j === s.chosen ? 'wrong' : ''}">${esc(opts[j])}</button>`;
      return `<div class="card bl-q"><p class="bl-qt"><b>${i + 1}.</b> ${esc(tr(q, 'q'))}</p><div class="opts">${s.order.map(btn).join('')}</div>
        ${s.chosen !== null ? `<div class="result ${s.chosen === q.ok ? 'ok' : 'bad'}"><h3>${t(s.chosen === q.ok ? 'right' : 'wrong')}</h3><p>${esc(tr(q, 'why'))}</p></div>` : ''}</div>`;
    }).join('') + `<button class="ghost-btn" data-qreset>${t('again')}</button>`;
  }
  container.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.qreset !== undefined) { st.forEach((s) => { s.chosen = null; s.order = shuffle(s.order); }); render(); return; }
    if (b.dataset.o !== undefined) { const s = st[+b.dataset.q]; if (s.chosen === null) { s.chosen = +b.dataset.o; render(); } }
  });
  onLang(render); render();
  return { answerAll(right = true) { st.forEach((s, i) => { s.chosen = right ? items[i].ok : (items[i].ok + 1) % items[i].opts.length; }); render(); }, score: () => st.filter((s, i) => s.chosen === items[i].ok).length };
}

const hooks = {};

/* =====================================================================
   1. ГРУППЫ КРОВИ
   ===================================================================== */
const REAG = Object.fromEntries(D.REAGENTS.map((r) => [r.id, r]));
const rShort = (id) => (lang === 'en' ? REAG[id].shortEn : REAG[id].short);
const gName = (id) => tr(D.GROUPS.find((g) => g.id === id));
const rhName = (v) => (v ? 'Rh+' : 'Rh−');
const WELLS = ['antiA', 'antiB', 'antiD', 'nacl'];
const BLOOD_RGB = hex2rgb('#8E0E1C');

function buildGroups(view) {
  const bar = segBar([{ id: 'lab', key: 'bl_g_lab' }, { id: 'tasks', key: 'bl_g_tasks' }], (id) => {
    lab.hidden = id !== 'lab'; tasks.hidden = id !== 'tasks';
    if (id === 'lab') { requestAnimationFrame(draw); if (timer) startLoop(); }
  });
  const lab = h(`<div class="layout-3 bl-lab">
    <aside class="panel" data-left></aside>
    <section class="bench">
      <p class="task" data-task></p>
      <div class="bl-tools" data-tools></div>
      <div class="bl-plate"><canvas aria-hidden="true"></canvas></div>
      <div class="bl-timer" data-timerrow></div>
      <ol class="bl-log" data-log aria-live="polite"></ol>
    </section>
    <aside class="panel" data-right></aside></div>`);
  const tasks = h('<div class="layout-1"><div class="sheet bl-sheet" data-sheet></div></div>');
  view.append(bar.el, lab, tasks);
  const $ = (s) => lab.querySelector(s);
  const canvas = $('canvas');

  let subj, wells, stick, clock, timer, log, errs, sel, tool, result, subjNo = 0, loopOn = false, lastTs = 0;
  const score = { ok: 0, n: 0 };
  const antigens = () => new Set([...D.GROUPS.find((g) => g.id === subj.g).ag, ...(subj.rh ? ['D'] : [])]);
  const done = (w) => w.reagent && w.blood && w.mixed;
  const elapsed = (w) => (w.mixed ? clock - w.mixAt : 0);
  const timeOk = (w) => done(w) && elapsed(w) >= REAG[w.reagent].readSec - 1e-6;
  function positive(w) {
    if (!done(w)) return false;
    const ags = antigens();
    const targets = [REAG[w.reagent].target, ...w.contam].filter(Boolean);
    return targets.some((a) => ags.has(a));
  }
  function progress(w) {
    if (!positive(w)) return 0;
    const k = clamp((elapsed(w) - 2) / 22, 0, 1);
    return (1 - (1 - k) ** 2) * (w.blood === 'big' ? 0.55 : 1);
  }

  function newSubject(g, rh) {
    subjNo++;
    const gg = g ?? weighted(D.GROUPS.map((x) => ({ ...x, w: D.GROUP_FREQ[x.id] }))).id;
    subj = { g: gg, rh: rh ?? Math.random() < D.RH_POS_FREQ };
    wells = WELLS.map((id) => ({ label: id, reagent: null, blood: null, mixed: false, mixAt: 0, contam: new Set(), seed: (Math.random() * 1e9) | 0, parts: null }));
    stick = { n: 1, used: null }; clock = 0; timer = null; log = []; errs = new Set(); sel = { g: null, rh: null }; tool = 'antiA'; result = null;
    renderAll(); draw();
  }
  const addLog = (k, v = {}, cls = '') => { log.push({ k, v, cls }); renderLog(); };

  function act(tl, wi) {
    const w = wells[wi];
    if (result) return addLog('bl_log_done', {}, 'warn');
    if (!tl) return addLog('bl_log_emptyWell', {}, 'warn');
    if (REAG[tl]) {
      if (w.label !== tl) return addLog('bl_log_wrongWell', { r: tl, w: w.label }, 'warn');
      if (w.reagent) return addLog('bl_log_hasReag', {}, 'warn');
      w.reagent = tl; addLog('bl_log_reag', { r: tl });
    } else if (tl === 'blood' || tl === 'bloodBig') {
      if (w.blood) return addLog('bl_log_hasBlood', {}, 'warn');
      if (!w.reagent) { errs.add('order'); addLog('bl_log_bloodFirst', {}, 'warn'); }
      w.blood = tl === 'blood' ? 'small' : 'big';
      if (w.blood === 'big') { errs.add('big'); addLog('bl_log_bloodBig', { w: w.label }, 'bad'); } else addLog('bl_log_blood', { w: w.label });
    } else if (tl === 'stick') {
      if (!w.reagent || !w.blood) return addLog('bl_log_nothing', {}, 'warn');
      if (w.mixed) return addLog('bl_log_already', {}, 'warn');
      if (stick.used !== null && stick.used !== wi) {
        errs.add('stick');
        const src = wells[stick.used];
        if (src.reagent && REAG[src.reagent].target) w.contam.add(REAG[src.reagent].target);
        src.contam.forEach((a) => w.contam.add(a));
        addLog('bl_log_dirty', { n: stick.n }, 'bad');
      }
      stick.used = wi; w.mixed = true; w.mixAt = clock; genParticles(w);
      addLog('bl_log_mixed', { n: stick.n, w: w.label });
    }
    renderAll(); draw();
  }
  function genParticles(w) {
    const r = rng(w.seed), C = [], P = [];
    for (let i = 0; i < 17; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.6; C.push([Math.cos(a) * d, Math.sin(a) * d, 0.5 + r()]); }
    for (let i = 0; i < 420; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 0.84, x = Math.cos(a) * d, y = Math.sin(a) * d;
      let best = C[0], bd = 9; for (const c of C) { const dd = (c[0] - x) ** 2 + (c[1] - y) ** 2 + r() * 0.05; if (dd < bd) { bd = dd; best = c; } }
      const ja = r() * 6.283, jd = Math.sqrt(r()) * 0.075 * best[2];
      P.push({ x, y, tx: best[0] + Math.cos(ja) * jd, ty: best[1] + Math.sin(ja) * jd, s: 0.6 + r() * 0.8 });
    }
    w.wob = Array.from({ length: 28 }, () => 0.95 + r() * 0.09);
    w.parts = { C, P };
  }
  function startTimer() {
    if (result) return addLog('bl_log_done', {}, 'warn');
    const mixed = wells.filter(done);
    if (!mixed.length) return addLog('bl_log_noMix', {}, 'warn');
    const end = Math.max(...mixed.map((w) => w.mixAt + REAG[w.reagent].readSec));
    if (end <= clock) return addLog('bl_log_timeUp');
    timer = { start: clock, end }; renderTimer(); startLoop();
  }
  function advance(sec) {
    clock += sec;
    if (timer && clock >= timer.end) { clock = timer.end; timer = null; addLog('bl_log_timeUp'); renderAll(); }
  }
  function startLoop() { if (loopOn) return; loopOn = true; lastTs = performance.now(); requestAnimationFrame(loop); }
  function loop(ts) {
    if (!timer || lab.hidden || view.hidden) { loopOn = false; draw(); return; }
    const dt = Math.min(0.1, (ts - lastTs) / 1000); lastTs = ts;
    advance(dt * D.TIME_SPEEDUP);
    renderClock(); draw(ts);
    requestAnimationFrame(loop);
  }

  /* --- рисование планшетки --- */
  function geom(w, hh) {
    const cols = w >= 560 ? 4 : 2, rows = 4 / cols, pad = 10;
    const pw = w - pad * 2, ph = hh - pad * 2, cw = pw / cols, ch = ph / rows;
    const R = Math.min(cw * 0.4, ch * 0.33);
    return { cols, pad, pw, ph, R, cells: WELLS.map((_, i) => ({ cx: pad + cw * ((i % cols) + 0.5), cy: pad + ch * (Math.floor(i / cols) + 0.44) })), ch };
  }
  function draw(ts = performance.now()) {
    const f = fitCanvas(canvas); if (!f) return;
    const { ctx, w, h: hh } = f, g = geom(w, hh);
    ctx.clearRect(0, 0, w, hh);
    // планшетка
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#FBFCFC'; roundRect(ctx, g.pad, g.pad, g.pw, g.ph, 16); ctx.fill(); ctx.restore();
    const rock = timer ? Math.sin(ts / 260) * g.R * 0.05 : 0;
    wells.forEach((wl, i) => {
      const { cx, cy } = g.cells[i], R = g.R;
      const grd = ctx.createRadialGradient(cx, cy - R * 0.2, R * 0.2, cx, cy, R);
      grd.addColorStop(0, '#F7F8F8'); grd.addColorStop(1, '#E6EAEC');
      ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#C8D0D5'; ctx.lineWidth = 1.5; ctx.stroke();
      // надпись
      ctx.fillStyle = '#3A4654'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.font = `600 ${Math.round(clamp(R * 0.3, 12, 16))}px "Segoe UI", sans-serif`;
      ctx.fillText(rShort(wl.label), cx, cy + R + 7);
      if (wl.label === 'nacl') { ctx.font = `${Math.round(clamp(R * 0.24, 11, 13))}px "Segoe UI", sans-serif`; ctx.fillStyle = '#6A7581'; ctx.fillText(`(${t('bl_control')})`, cx, cy + R + 7 + clamp(R * 0.32, 14, 18)); }
      drawDrops(ctx, wl, cx + rock, cy, R);
    });
  }
  function drawDrops(ctx, wl, cx, cy, R) {
    const rc = wl.reagent ? hex2rgb(REAG[wl.reagent].color) : null;
    if (!wl.mixed) {
      if (rc) {
        ctx.fillStyle = rgbStr(rgbMix(rc, [210, 215, 220], 0.1), 0.95);
        ctx.beginPath(); ctx.ellipse(cx - R * 0.12, cy - R * 0.05, R * 0.58, R * 0.5, 0, 0, 6.283); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 1; ctx.stroke();
        gloss(ctx, cx - R * 0.3, cy - R * 0.28, R * 0.16);
      }
      if (wl.blood) {
        const br = wl.blood === 'big' ? R * 0.4 : R * 0.15, bx = cx + R * (wl.blood === 'big' ? 0.42 : 0.6), by = cy + R * 0.42;
        ctx.fillStyle = '#8E0E1C'; ctx.beginPath(); ctx.arc(bx, by, br, 0, 6.283); ctx.fill();
        gloss(ctx, bx - br * 0.35, by - br * 0.35, br * 0.3);
      }
      return;
    }
    const k = progress(wl), big = wl.blood === 'big', pos = positive(wl);
    const base = rgbMix(rc, BLOOD_RGB, big ? 0.9 : 0.62);
    const cleared = rgbMix(rc, [244, 214, 218], 0.35);
    const col = rgbMix(base, cleared, k * 0.85);
    const Rb = R * 0.74;
    ctx.save();
    ctx.beginPath();
    wl.wob.forEach((m, i) => { const a = (i / wl.wob.length) * 6.283, x = cx + Math.cos(a) * Rb * m, y = cy + Math.sin(a) * Rb * m * 0.94; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.closePath(); ctx.fillStyle = rgbStr(col); ctx.fill(); ctx.clip();
    for (const p of wl.parts.P) {
      const x = cx + lerp(p.x, p.tx, k) * Rb, y = cy + lerp(p.y, p.ty, k) * Rb;
      if (pos && k > 0) {
        ctx.fillStyle = `rgba(${110 + 30 * p.s | 0},8,22,${0.3 + 0.65 * k})`;
        ctx.beginPath(); ctx.arc(x, y, Rb * (0.012 + 0.03 * k * p.s), 0, 6.283); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(120,10,25,0.13)';
        ctx.beginPath(); ctx.arc(x, y, Rb * 0.012, 0, 6.283); ctx.fill();
      }
    }
    if (pos && k > 0.4) {
      ctx.fillStyle = `rgba(255,220,220,${(k - 0.4) * 0.5})`;
      for (const c of wl.parts.C) { ctx.beginPath(); ctx.arc(cx + c[0] * Rb - Rb * 0.02, cy + c[1] * Rb - Rb * 0.02, Rb * 0.018 * c[2], 0, 6.283); ctx.fill(); }
    }
    ctx.restore();
    gloss(ctx, cx - Rb * 0.45, cy - Rb * 0.45, Rb * 0.14);
  }
  function gloss(ctx, x, y, r) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, -0.6, 0, 6.283); ctx.fill(); }
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
    const g = geom(rect.width, rect.height);
    g.cells.forEach((c, i) => { if (Math.hypot(x - c.cx, y - c.cy) < g.R * 1.2) act(tool, i); });
  });
  new ResizeObserver(() => draw()).observe(canvas);

  /* --- панели --- */
  function renderLeft() {
    const st = [
      wells.slice(0, 3).every((w) => w.reagent), wells.slice(0, 3).every((w) => w.blood), wells.slice(0, 3).every((w) => w.mixed),
      wells.slice(0, 3).every(timeOk), wells.slice(0, 2).every((w) => progress(w) > 0.5) ? timeOk(wells[3]) : null, !!result,
    ];
    $('[data-left]').innerHTML = `<div class="h">${t('bl_subject', { n: subjNo })}</div>
      <p class="muted">${t('bl_subjNote')}</p>
      <button class="ghost-btn wide" data-new>${t('bl_newSubject')}</button>
      <div class="h" style="margin-top:16px">${t('bl_steps')}</div>
      <ol class="bl-steps">${st.map((s, i) => `<li class="${s === true ? 'done' : ''}">${t(`bl_st${i + 1}`)}</li>`).join('')}</ol>
      <details class="method"><summary>${t('bl_method')}</summary>${tr(D.GROUP_METHOD)}</details>`;
  }
  function renderTools() {
    $('[data-task]').textContent = t('bl_gTask');
    const tools = [...D.REAGENTS.map((r) => ({ id: r.id, label: tr(r), sw: r.color })), { id: 'blood', label: t('bl_tool_blood'), sw: '#8E0E1C', small: true },
      { id: 'bloodBig', label: t('bl_tool_bloodBig'), sw: '#8E0E1C' }, { id: 'stick', label: t('bl_tool_stick'), stick: true }];
    $('[data-tools]').innerHTML = tools.map((x) => `<button class="bl-tool" data-tool="${x.id}" aria-pressed="${tool === x.id}">
      ${x.stick ? '<span class="bl-stick"></span>' : `<span class="bl-sw${x.small ? ' small' : ''}" style="background:${x.sw}"></span>`}${esc(x.label)}</button>`).join('')
      + `<span class="bl-stickst">${t(stick.used === null ? 'bl_stickClean' : 'bl_stickUsed', { n: stick.n })}</span><button class="ghost-btn" data-newstick>${t('bl_newStick')}</button>`;
  }
  function renderTimer() {
    $('[data-timerrow]').innerHTML = `<button class="primary" data-timer ${timer ? 'disabled' : ''}>${t(timer ? 'bl_timerRun' : 'bl_timerBtn')}</button>
      <span class="bl-clock num" data-clock></span><span class="bl-note">${t('bl_timerNote', { k: D.TIME_SPEEDUP })}</span>`;
    renderClock();
  }
  function renderClock() {
    const c = $('[data-clock]'); if (!c) return;
    c.textContent = timer ? `${mmss(clock - timer.start)} / ${mmss(timer.end - timer.start)}` : mmss(clock);
  }
  function renderLog() {
    const el = $('[data-log]');
    const map = (v) => ({ ...v, r: v.r ? rShort(v.r) : '', w: v.w ? rShort(v.w) : '' });
    el.innerHTML = log.slice(-7).map((e) => `<li class="${e.cls}">${esc(t(e.k, map(e.v)))}</li>`).join('');
  }
  function renderRight() {
    const chip = (name, val, label, cur) => `<label class="${result ? (val === (name === 'blg' ? subj.g : String(subj.rh)) ? 'right' : cur === val ? 'wrong' : '') : ''}"><input type="radio" name="${name}" value="${val}" ${cur === val ? 'checked' : ''} ${result ? 'disabled' : ''}>${label}</label>`;
    $('[data-right]').innerHTML = `<div class="h">${t('bl_answer')}</div>
      <fieldset class="chips"><legend>${t('bl_groupLeg')}</legend>${D.GROUPS.map((g) => chip('blg', g.id, tr(g), sel.g)).join('')}</fieldset>
      <fieldset class="chips"><legend>${t('bl_rhLeg')}</legend>${chip('blrh', 'true', t('bl_rhPos'), sel.rh === null ? null : String(sel.rh))}${chip('blrh', 'false', t('bl_rhNeg'), sel.rh === null ? null : String(sel.rh))}</fieldset>
      ${result ? '' : `<button class="primary wide" data-check>${t('check')}</button>`}
      <div data-res>${result ? renderResult() : ''}</div>
      ${result ? `<button class="primary wide" data-new style="margin-top:12px">${t('bl_nextSubject')}</button>` : ''}
      <div class="q-score" style="margin-top:12px">${scoreText(score.ok, score.n)}</div>`;
  }
  function renderResult() {
    const r = result;
    const rows = wells.map((w) => {
      if (!done(w)) return w.label === 'nacl' && !w.reagent ? '' : `<li>${esc(rShort(w.label))}: ${t('bl_notDone')}</li>`;
      const pos = positive(w), tgt = REAG[w.reagent].target;
      const mean = w.label === 'nacl' ? t(pos ? 'bl_meanCtlBad' : 'bl_meanCtlOk') : t(pos ? 'bl_meanYes' : 'bl_meanNo', { a: tgt });
      return `<li><b>${esc(rShort(w.label))}</b>: ${t(pos ? 'bl_agglYes' : 'bl_agglNo')} → ${mean}${w.contam.size ? esc(t('bl_contam')) : ''}</li>`;
    }).join('');
    const head = r.ok ? t('right') : r.g === subj.g && r.rh === subj.rh ? t('bl_okButErr') : t('wrong');
    return `<div class="result ${r.ok ? 'ok' : 'bad'}"><h3>${head}</h3>
      <p>${t('bl_truth', { g: gName(subj.g), rh: rhName(subj.rh) })}<br>${esc(t('bl_yours', { g: gName(r.g), rh: rhName(r.rh) }))}</p>
      ${r.errors.length ? `<ul>${r.errors.map((k) => `<li>${t(k)}</li>`).join('')}</ul>` : ''}
      <div class="h" style="margin-top:10px">${t('bl_wellsH')}</div><ul>${rows}</ul></div>`;
  }
  function renderAll() { renderLeft(); renderTools(); renderTimer(); renderLog(); renderRight(); }

  function check() {
    if (!sel.g || sel.rh === null) { $('[data-res]').innerHTML = `<p class="muted">${t('bl_chooseBoth')}</p>`; return; }
    const [wA, wB, wD, wC] = wells, errors = [];
    if (!done(wA) || !done(wB)) errors.push('bl_e_missAB');
    if (wells.some((w) => done(w) && !timeOk(w))) errors.push('bl_e_early');
    if (errs.has('stick')) errors.push('bl_e_stick');
    if (errs.has('big')) errors.push('bl_e_big');
    if ((positive(wA) && positive(wB)) && !timeOk(wC)) errors.push('bl_e_noControl');
    if (!done(wD)) errors.push('bl_e_noD');
    const ok = sel.g === subj.g && sel.rh === subj.rh && !errors.length;
    if (errs.has('order')) errors.push('bl_e_order');
    result = { ok, g: sel.g, rh: sel.rh, errors };
    score.n++; if (ok) score.ok++;
    timer = null; renderAll(); draw();
  }

  lab.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tool) { tool = b.dataset.tool; renderTools(); }
    else if (b.dataset.newstick !== undefined) { stick = { n: stick.n + 1, used: null }; addLog('bl_log_newStick', { n: stick.n }); renderTools(); }
    else if (b.dataset.timer !== undefined) startTimer();
    else if (b.dataset.new !== undefined) newSubject();
    else if (b.dataset.check !== undefined) check();
  });
  lab.addEventListener('change', (e) => {
    const i = e.target; if (i.name === 'blg') sel.g = i.value; if (i.name === 'blrh') sel.rh = i.value === 'true';
  });

  /* --- задачи: совместимость и резус --- */
  const sheet = tasks.querySelector('[data-sheet]');
  sheet.innerHTML = `<section class="card bl-block"><h2 class="bl-h2" data-k="bl_compatH"></h2><p data-kh="bl_compatTask"></p><div data-compat></div>
      <div class="bl-text" data-rule></div><div class="bl-text" data-now></div></section>
    <section class="card bl-block"><h2 class="bl-h2" data-k="bl_rhH"></h2><div class="bl-text" data-rh></div></section>
    <section class="bl-block"><h2 class="bl-h2" data-k="bl_quizH"></h2><div data-quiz></div></section>`;
  const cmp = { marks: new Set(), checked: false };
  const compatible = (d, r) => D.GROUPS.find((g) => g.id === d).ag.every((a) => D.GROUPS.find((g) => g.id === r).ag.includes(a));
  function renderCompat() {
    sheet.querySelectorAll('[data-k]').forEach((x) => { x.textContent = t(x.dataset.k); });
    sheet.querySelectorAll('[data-kh]').forEach((x) => { x.innerHTML = t(x.dataset.kh); });
    let wrong = 0;
    const cell = (d, r) => {
      const key = `${d}>${r}`, on = cmp.marks.has(key), truth = compatible(d, r);
      let cls = on ? 'on' : '';
      if (cmp.checked) { if (on !== truth) { cls += ' bad'; wrong++; } else if (truth) cls += ' good'; }
      return `<td><button class="bl-cc ${cls}" data-cc="${key}" aria-pressed="${on}" aria-label="${d} → ${r}">${on ? '✓' : ''}</button></td>`;
    };
    const tbl = `<div class="bl-scroll"><table class="bl-compat"><thead><tr><th>${t('bl_donor')}</th>${D.GROUPS.map((g) => `<th>${tr(g)}<br><small>${g.ab.join(', ') || '0'}</small></th>`).join('')}</tr></thead>
      <tbody>${D.GROUPS.map((d) => `<tr><th>${tr(d)}<br><small>${d.ag.join(', ') || '0'}</small></th>${D.GROUPS.map((r) => cell(d.id, r.id)).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="row" style="margin-top:10px"><button class="primary" data-ccheck>${t('check')}</button><button class="ghost-btn" data-creset>${t('again')}</button></div>
      ${cmp.checked ? `<div class="result ${wrong ? 'bad' : 'ok'}"><h3>${t(wrong ? 'wrong' : 'right')}</h3><p>${wrong ? t('bl_compatBad', { n: wrong }) : t('bl_compatOk')}</p></div>` : ''}`;
    sheet.querySelector('[data-compat]').innerHTML = tbl;
    sheet.querySelector('[data-rule]').innerHTML = cmp.checked ? tr(D.COMPAT_RULE) : '';
    sheet.querySelector('[data-now]').innerHTML = cmp.checked ? tr(D.COMPAT_NOW) : '';
    sheet.querySelector('[data-rh]').innerHTML = tr(D.RH_TEXT);
  }
  sheet.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.cc) { cmp.checked = false; cmp.marks.has(b.dataset.cc) ? cmp.marks.delete(b.dataset.cc) : cmp.marks.add(b.dataset.cc); renderCompat(); }
    else if (b.dataset.ccheck !== undefined) { cmp.checked = true; renderCompat(); }
    else if (b.dataset.creset !== undefined) { cmp.checked = false; cmp.marks.clear(); renderCompat(); }
  });
  const gq = quiz(sheet.querySelector('[data-quiz]'), D.GROUP_QUIZ);

  onLang(() => { renderAll(); draw(); renderCompat(); });
  view.addEventListener('bl-show', () => { requestAnimationFrame(() => draw()); if (timer) startLoop(); });
  newSubject(); renderCompat();
  bar.sel('lab');

  hooks.groups = {
    subject: () => ({ ...subj }), setSubject: (g, rh) => newSubject(g, rh), act: (tl, wi) => act(tl, wi), newStick: () => lab.querySelector('[data-newstick]').click(),
    timer: () => startTimer(), ff: (s) => { advance(s); renderAll(); draw(); }, positive: (i) => positive(wells[i]), progress: (i) => progress(wells[i]),
    answer: (g, rh) => { sel = { g, rh }; check(); return result; }, mode: (m) => bar.sel(m),
    compatFill: (right = true) => { cmp.marks.clear(); D.GROUPS.forEach((d) => D.GROUPS.forEach((r) => { if (compatible(d.id, r.id) === right) cmp.marks.add(`${d.id}>${r.id}`); })); cmp.checked = true; renderCompat(); return sheet.querySelector('[data-compat] .result')?.className; },
    quiz: gq,
  };
}
function roundRect(ctx, x, y, w, hh, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

/* =====================================================================
   2. КАМЕРА ГОРЯЕВА
   ===================================================================== */
function buildCount(view) {
  const G = D.GORYAEV, B = G.big, HALF = (G.n * B) / 2, TILE = B, T0 = -HALF - B, NT = G.n + 2;
  const isDiv = (i) => i % G.divEvery === G.divOffset;
  const lay = h(`<div class="layout-3">
    <aside class="panel" data-left></aside>
    <section class="bench"><p class="task" data-task></p><div data-scope class="bl-scopebox"></div><p class="bl-schem" data-schem></p></section>
    <aside class="panel" data-right></aside></div>`);
  view.append(lay);
  const $ = (s) => lay.querySelector(s);
  const { scope } = createScope($('[data-scope]'), { objectives: [10, 40], onPick: (item, p) => pickCell(p) });

  let mode = 'rbc', sex = 'm', cells = [], hash = new Map(), marks = new Set(), showSq = true, checked = null, inp = { A: '', X: '', c: null }, truth = null;
  const tiles = new Map(), hiKeys = [];
  const score = { ok: 0, n: 0 };
  const squares = () => (mode === 'rbc' ? [0, 1, 2, 3, 4].map((k) => [G.divOffset + k * G.divEvery, G.divOffset + k * G.divEvery])
    : (() => { const a = []; for (let j = 0; j < G.n; j++) for (let i = 0; i < G.n; i++) if (!isDiv(i) && !isDiv(j)) a.push([i, j]); return a; })());
  const sqBox = ([i, j]) => ({ x0: -HALF + i * B, y0: -HALF + j * B, x1: -HALF + (i + 1) * B, y1: -HALF + (j + 1) * B });
  const M = () => D.COUNT_MODES[mode];
  const norm = () => (mode === 'rbc' ? D.NORMS.rbc[sex] : D.NORMS.wbc.all);
  const nUnit = () => unit(mode === 'rbc' ? D.NORMS.rbc : D.NORMS.wbc);
  const factor = () => (mode === 'rbc' ? 4000 * M().dilution / M().smallSquares / 1e6 : 4000 * M().dilution / M().smallSquares / 1e3); // X (в единицах СИ) = A × factor

  function newSample(m = mode) {
    mode = m; sex = Math.random() < 0.5 ? 'm' : 'f';
    const sc = weighted(M().scenarios), [lo, hi] = sc.range ?? norm();
    const value = sc.range ? lerp(lo, hi, Math.random()) : lerp(lo + (hi - lo) * 0.15, hi - (hi - lo) * 0.15, Math.random());
    const perUl = mode === 'rbc' ? value * 1e6 : value * 1e3;
    const perUm2 = perUl / M().dilution / 4000 / (G.small * G.small);
    const ext = HALF + 160, area = (2 * ext) ** 2, n = Math.round(perUm2 * area);
    cells = []; hash = new Map();
    const minD = mode === 'rbc' ? 6.6 : 14;
    let tries = 0;
    while (cells.length < n && tries < n * 6) {
      tries++;
      const x = (Math.random() * 2 - 1) * ext, y = (Math.random() * 2 - 1) * ext;
      if (near(x, y, minD)) continue;
      const c = mode === 'rbc' ? { x, y, r: 3.5 + Math.random() * 0.5, a: Math.random() * 6.28 } : { x, y, r: 4.8 + Math.random() * 1.6, kind: Math.random() < 0.65 ? 0 : Math.random() < 0.8 ? 1 : 2, a: Math.random() * 6.28 };
      c.id = cells.length; cells.push(c); addHash(c);
    }
    // истинный подсчёт по правилу Егорова: правый и нижний края клетки — внутри квадрата
    const sq = squares().map(sqBox);
    let A = 0;
    for (const c of cells) {
      c.cnt = sq.some((s) => c.x + c.r > s.x0 && c.x + c.r < s.x1 && c.y + c.r > s.y0 && c.y + c.r < s.y1);
      c.touch = sq.some((s) => c.x + c.r > s.x0 && c.x - c.r < s.x1 && c.y + c.r > s.y0 && c.y - c.r < s.y1);
      if (c.cnt) A++;
    }
    truth = { A, X: A * factor(), sc };
    marks.clear(); checked = null; inp = { A: '', X: '', c: null }; tiles.clear(); hiKeys.length = 0;
    const first = mode === 'rbc' ? sqBox(squares()[0]) : { x0: -B, x1: B, y0: -B, y1: B };
    const items = [];
    for (let l = 0; l < NT; l++) for (let k = 0; k < NT; k++) items.push({ x: T0 + (k + 0.5) * TILE, y: T0 + (l + 0.5) * TILE, ext: TILE * 0.55, k, l });
    scope.setSample({ items, draw: drawTile, bg: mode === 'rbc' ? '#E7ECE6' : '#E4EBF1', world: HALF + 60, field: { 10: 520, 40: 140 }, defaultObj: mode === 'rbc' ? 40 : 10,
      start: { x: (first.x0 + first.x1) / 2, y: (first.y0 + first.y1) / 2 } });
    updMarks(); renderAll();
  }
  const hk = (x, y) => `${Math.floor(x / 25)},${Math.floor(y / 25)}`;
  function addHash(c) { const k = hk(c.x, c.y); if (!hash.has(k)) hash.set(k, []); hash.get(k).push(c); }
  function around(x, y, rad, fn) {
    const n = Math.ceil(rad / 25), cx = Math.floor(x / 25), cy = Math.floor(y / 25);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const a = hash.get(`${cx + i},${cy + j}`); if (a) a.forEach(fn); }
  }
  function near(x, y, d) { let f = false; around(x, y, d, (c) => { if (!f && Math.hypot(c.x - x, c.y - y) < d) f = true; }); return f; }

  function tileCanvas(k, l, res) {
    const key = `${k},${l},${res}`;
    if (tiles.has(key)) { const c = tiles.get(key); tiles.delete(key); tiles.set(key, c); return c; }
    const BL = 2, px = Math.round((TILE + 2 * BL) * res), c = document.createElement('canvas'); c.width = c.height = px;
    const ctx = c.getContext('2d'), x0 = T0 + k * TILE, y0 = T0 + l * TILE;
    ctx.scale(res, res); ctx.translate(-x0 + BL, -y0 + BL);
    ctx.fillStyle = mode === 'rbc' ? '#E7ECE6' : '#E4EBF1'; ctx.fillRect(x0 - BL, y0 - BL, TILE + 2 * BL, TILE + 2 * BL);
    // подсветка квадратов для счёта
    if (showSq) {
      for (const s of squares().map(sqBox)) {
        if (s.x1 < x0 || s.x0 > x0 + TILE || s.y1 < y0 || s.y0 > y0 + TILE) continue;
        ctx.fillStyle = 'rgba(255,196,74,0.13)'; ctx.fillRect(s.x0, s.y0, B, B);
      }
    }
    // сетка Горяева
    const lw = Math.max(0.5, 1.1 / res), lws = Math.max(0.3, 0.8 / res);
    ctx.strokeStyle = 'rgba(40,50,60,0.75)'; ctx.lineWidth = lw; ctx.beginPath();
    for (let i = 0; i <= G.n; i++) { const p = -HALF + i * B; ctx.moveTo(p, -HALF); ctx.lineTo(p, HALF); ctx.moveTo(-HALF, p); ctx.lineTo(HALF, p); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(40,50,60,0.5)'; ctx.lineWidth = lws; ctx.beginPath();
    for (let i = 0; i < G.n; i++) {
      if (!isDiv(i)) continue;
      for (let m = 1; m < B / G.small; m++) { const p = -HALF + i * B + m * G.small; ctx.moveTo(p, -HALF); ctx.lineTo(p, HALF); ctx.moveTo(-HALF, p); ctx.lineTo(HALF, p); }
    }
    ctx.stroke();
    // клетки
    const pad = 12;
    for (let yy = y0 - pad; yy < y0 + TILE + pad + 25; yy += 25) for (let xx = x0 - pad; xx < x0 + TILE + pad + 25; xx += 25) {
      const a = hash.get(hk(Math.min(xx, x0 + TILE + pad), Math.min(yy, y0 + TILE + pad))); if (!a) continue;
      for (const c of a) { if (c._drawn === key) continue; c._drawn = key; drawCountCell(ctx, c); }
    }
    tiles.set(key, c);
    hiKeys.push(key); while (hiKeys.length > 90) tiles.delete(hiKeys.shift());
    return c;
  }
  function drawCountCell(ctx, c) {
    if (mode === 'rbc') {
      ctx.fillStyle = '#D9BC8C'; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#9C7A4C'; ctx.lineWidth = 0.55; ctx.stroke();
      ctx.fillStyle = '#EADBB8'; ctx.beginPath(); ctx.arc(c.x + 0.3, c.y - 0.2, c.r * 0.45, 0, 6.283); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(196,208,232,0.85)'; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#6E83AE'; ctx.lineWidth = 0.6; ctx.stroke();
      ctx.fillStyle = '#3F4F94';
      if (c.kind === 0) for (let i = 0; i < 3; i++) { const a = c.a + i * 1.9; ctx.beginPath(); ctx.ellipse(c.x + Math.cos(a) * c.r * 0.38, c.y + Math.sin(a) * c.r * 0.38, c.r * 0.3, c.r * 0.24, a, 0, 6.283); ctx.fill(); }
      else if (c.kind === 1) { ctx.beginPath(); ctx.arc(c.x + 0.4, c.y, c.r * 0.72, 0, 6.283); ctx.fill(); }
      else { ctx.beginPath(); ctx.ellipse(c.x, c.y, c.r * 0.62, c.r * 0.45, c.a, 0, 6.283); ctx.fill(); }
    }
  }
  function drawTile(ctx, it, s) {
    const res = s < 1.1 ? 1.2 : s < 2.6 ? 2.6 : 4;
    ctx.drawImage(tileCanvas(it.k, it.l, res), -TILE / 2 - 2, -TILE / 2 - 2, TILE + 4, TILE + 4);
  }
  function scaleCss() { const c = scope.canvas; return (Math.min(c.clientWidth, c.clientHeight) / 2 - 4) / scope.field[scope.obj]; }
  function pickCell(p) {
    if (!p) return;
    const tol = 5 / scaleCss();
    let best = null, bd = Infinity;
    around(p.x, p.y, 10 + tol, (c) => { const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < c.r + tol && d < bd) { bd = d; best = c; } });
    if (!best) return;
    marks.has(best.id) ? marks.delete(best.id) : marks.add(best.id);
    checked = null; updMarks(); renderRight();
  }
  function updMarks() {
    const out = [];
    for (const id of marks) {
      const c = cells[id];
      const col = !checked ? '#E0662B' : c.cnt ? '#1E9E50' : '#D62D3A';
      out.push({ x: c.x, y: c.y, r: c.r + 1.6, color: col });
    }
    if (checked) for (const c of cells) if (c.cnt && !marks.has(c.id)) out.push({ x: c.x, y: c.y, r: c.r + 1.6, color: '#F2B705' });
    scope.marks = out; scope.invalidate();
  }

  function renderLeft() {
    $('[data-left]').innerHTML = `<fieldset class="chips"><legend>${t('bl_c_mode')}</legend>
        ${['rbc', 'wbc'].map((m) => `<label><input type="radio" name="blcm" value="${m}" ${m === mode ? 'checked' : ''}>${tr(D.COUNT_MODES[m])}</label>`).join('')}</fieldset>
      <p><b>${t('bl_c_patient', { sex: sexName(sex) })}</b></p>
      <button class="ghost-btn wide" data-new>${t('bl_c_new')}</button>
      <label class="bl-check"><input type="checkbox" data-show ${showSq ? 'checked' : ''}> ${t('bl_c_show')}</label>
      <div class="h">${t('bl_c_fluid')}</div><p class="muted">${esc(tr(M(), 'fluid'))}</p>
      <div class="h">${t('bl_c_where')}</div><p class="muted">${esc(tr(M(), 'where'))}</p>
      <div class="h">${t('bl_c_rule')}</div><p class="muted">${tr(D.EGOROV_RULE)}</p>
      <div class="h">${t('bl_c_formula')}</div><p class="bl-formula num">${M().formula}</p>
      <p class="muted">${t('bl_c_explain4000')} ${mode === 'rbc' ? (lang === 'en' ? 'Per litre: X = A × 0.01 ×10¹²/L.' : 'В литре: X = A × 0,01 ×10¹²/л.') : (lang === 'en' ? 'Per litre: X = A × 0.05 ×10⁹/L.' : 'В литре: X = A × 0,05 ×10⁹/л.')}</p>`;
  }
  function renderRight() {
    const u = nUnit();
    const chips = ['low', 'norm', 'high'].map((c) => `<label class="${checked ? (c === checked.conclTrue ? 'right' : c === inp.c ? 'wrong' : '') : ''}"><input type="radio" name="blcc" value="${c}" ${inp.c === c ? 'checked' : ''}>${t(`bl_${c}`)}</label>`).join('');
    $('[data-right]').innerHTML = `<div class="bl-counter"><span>${t('bl_c_marked', { n: `<b class="num">${marks.size}</b>` })}</span><button class="ghost-btn" data-clear>${t('bl_c_clear')}</button></div>
      <p class="muted">${t('bl_c_hint')}</p>
      <label class="bl-field">${t('bl_c_A')}<input inputmode="numeric" data-in="A" value="${esc(inp.A)}" placeholder="${marks.size}"></label>
      <label class="bl-field">${t('bl_c_X', { u })}<input inputmode="decimal" data-in="X" value="${esc(inp.X)}"></label>
      <fieldset class="chips"><legend>${t('bl_c_concl')}</legend>${chips}</fieldset>
      <button class="primary wide" data-check>${t('check')}</button>
      <div data-res>${checked ? renderResult() : ''}</div>
      <div class="q-score" style="margin-top:12px">${scoreText(score.ok, score.n)}</div>`;
  }
  function renderResult() {
    const r = checked, u = nUnit(), [lo, hi] = norm(), dX = mode === 'rbc' ? 2 : 2;
    return `<div class="result ${r.ok ? 'ok' : 'bad'}"><h3>${t(r.ok ? 'right' : 'wrong')}</h3>
      <p>${t('bl_c_trueA', { a: truth.A, u: r.A })}</p>
      <p>${t('bl_c_marksSum', r.m)}</p>
      <p>${t('bl_c_calc', { x: fmt(r.A * factor(), dX), u })}</p>
      <p>${t('bl_c_real', { x: fmt(truth.X, dX), u, sex: sexName(sex), lo: fmt(lo, 1), hi: fmt(hi, 1) })} <i class="bl-sc">${esc(tr(truth.sc))}</i></p>
      ${r.errors.length ? `<ul>${r.errors.map((e) => `<li>${t(e.k, e.v)}</li>`).join('')}</ul>` : ''}
      <p class="muted">${t('bl_c_legend')}</p></div>`;
  }
  function renderAll() {
    $('[data-task]').textContent = t('bl_c_task');
    $('[data-schem]').textContent = t('schematic');
    renderLeft(); renderRight();
  }
  function check() {
    const A = parseNum(inp.A === '' ? marks.size : inp.A), X = parseNum(inp.X);
    if (!Number.isFinite(A) || !Number.isFinite(X)) { $('[data-res]').innerHTML = `<p class="muted">${t('bl_c_fill')}</p>`; return; }
    const m = { ok: 0, b: 0, o: 0, m: 0 };
    for (const id of marks) { const c = cells[id]; if (c.cnt) m.ok++; else if (c.touch) m.b++; else m.o++; }
    m.m = cells.filter((c) => c.cnt && !marks.has(c.id)).length;
    const tol = Math.max(D.COUNT_TOL.countAbs, Math.round(truth.A * D.COUNT_TOL.countRel));
    const [lo, hi] = norm();
    const conclTrue = truth.X < lo ? 'low' : truth.X > hi ? 'high' : 'norm';
    const errors = [];
    const countOk = Math.abs(A - truth.A) <= tol;
    if (!countOk) errors.push({ k: 'bl_c_countBad', v: { tol } });
    const xr = A * factor(), calcOk = Math.abs(X - xr) <= Math.max(D.COUNT_TOL.calcRel * xr, mode === 'rbc' ? 0.011 : 0.051);
    if (!calcOk) errors.push({ k: 'bl_c_calcBad', v: {} });
    if (inp.c !== conclTrue) errors.push({ k: 'bl_c_conclBad', v: {} });
    checked = { ok: !errors.length, A, m, errors, conclTrue };
    score.n++; if (checked.ok) score.ok++;
    updMarks(); renderRight();
  }
  lay.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.new !== undefined) newSample();
    else if (b.dataset.clear !== undefined) { marks.clear(); checked = null; updMarks(); renderRight(); }
    else if (b.dataset.check !== undefined) check();
  });
  lay.addEventListener('change', (e) => {
    const i = e.target;
    if (i.name === 'blcm') newSample(i.value);
    else if (i.name === 'blcc') inp.c = i.value;
    else if (i.dataset.show !== undefined) { showSq = i.checked; tiles.clear(); hiKeys.length = 0; scope.invalidate(); }
  });
  lay.addEventListener('input', (e) => { const k = e.target.dataset.in; if (k) inp[k] = e.target.value; });
  onLang(renderAll);
  newSample('rbc');

  hooks.count = {
    state: () => ({ mode, sex, n: cells.length, trueA: truth.A, trueX: truth.X, factor: factor(), marks: marks.size, squares: squares().length }),
    newSample: (m) => newSample(m),
    markTrue: (extraBorder = 0) => { marks.clear(); cells.forEach((c) => { if (c.cnt) marks.add(c.id); }); let e = extraBorder; for (const c of cells) { if (!e) break; if (!c.cnt && c.touch) { marks.add(c.id); e--; } } checked = null; updMarks(); renderRight(); return marks.size; },
    answer: (A, X, c) => { inp = { A: String(A), X: String(X), c }; check(); return checked; },
    click: (x, y) => pickCell({ x, y }),
    screenOfNearest: () => { let best = null, bd = Infinity; around(scope.panX, scope.panY, 60, (c) => { const d = Math.hypot(c.x - scope.panX, c.y - scope.panY); if (d < bd) { bd = d; best = c; } }); const r = scope.canvas.getBoundingClientRect(), k = scaleCss(); return best && { x: r.left + r.width / 2 + (best.x - scope.panX) * k, y: r.top + r.height / 2 + (best.y - scope.panY) * k }; },
    gridCounts: () => { let d = 0, s = 0, e = 0; for (let j = 0; j < G.n; j++) for (let i = 0; i < G.n; i++) { const a = isDiv(i), b = isDiv(j); if (a && b) d++; else if (a || b) s++; else e++; } return { d, s, e }; },
    scope,
  };
}

/* =====================================================================
   3. МАЗОК КРОВИ
   ===================================================================== */
const CELL = Object.fromEntries(D.CELLS.map((c) => [c.id, c]));
const WBC_RAD = { band: [5, 5.8], seg: [5, 5.8], eos: [6, 6.8], baso: [4.5, 5.2], lym: [3.9, 5], mono: [7.5, 9] };
const NUC = '#4B2270';

function drawWBC(ctx, c) {
  const r = rng(c.seed), R = c.rad;
  const blob = (rad, fill, stroke) => {
    ctx.beginPath();
    const n = 24; for (let i = 0; i <= n; i++) { const a = (i / n) * 6.283, m = 1 + Math.sin(a * 3 + c.seed) * 0.025 + Math.sin(a * 5 + c.seed * 2) * 0.02; const x = Math.cos(a) * rad * m, y = Math.sin(a) * rad * m; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 0.3; ctx.stroke(); }
  };
  const dots = (n, rad, colors, rmin, rmax, inside = 0.92) => {
    for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R * inside; ctx.fillStyle = colors[(r() * colors.length) | 0]; ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, rmin + r() * (rmax - rmin), 0, 6.283); ctx.fill(); }
  };
  const nucGrad = (x, y, rr, c1 = '#6A3A90', c2 = NUC) => { const g = ctx.createRadialGradient(x - rr * 0.3, y - rr * 0.3, rr * 0.1, x, y, rr * 1.2); g.addColorStop(0, c1); g.addColorStop(1, c2); return g; };
  const a0 = r() * 6.283;
  ctx.save(); ctx.rotate(a0);
  switch (c.type) {
    case 'seg': case 'band': {
      blob(R, '#ECD3DF', '#D8B3C7');
      dots(160, R, ['rgba(176,112,152,.45)', 'rgba(150,96,140,.35)'], 0.1, 0.2);
      ctx.strokeStyle = nucGrad(0, 0, R * 0.6); ctx.fillStyle = nucGrad(0, 0, R * 0.6);
      if (c.type === 'band') {
        ctx.lineCap = 'round'; ctx.lineWidth = R * 0.34; ctx.beginPath();
        if (c.seed % 2) ctx.arc(0, 0, R * 0.45, 0.5, 0.5 + 3.9);
        else ctx.ellipse(0, 0, R * 0.5, R * 0.36, 0.3, 0.9, 0.9 + 3.6);
        ctx.stroke();
      } else {
        const n = 3 + ((r() * 2.2) | 0), pts = [];
        for (let i = 0; i < n; i++) { const a = -1.9 + (i / (n - 1)) * 3.8 + (r() - 0.5) * 0.4; pts.push([Math.cos(a) * R * 0.46, Math.sin(a) * R * 0.46 * 0.85]); }
        ctx.lineWidth = R * 0.07; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
        for (const p of pts) { ctx.beginPath(); ctx.ellipse(p[0], p[1], R * 0.27, R * 0.21, r() * 3, 0, 6.283); ctx.fill(); }
      }
      break;
    }
    case 'eos': {
      blob(R, '#F3D2C4', '#E0B09C');
      ctx.fillStyle = nucGrad(0, 0, R * 0.5, '#6E4290', '#4D2672');
      ctx.beginPath(); ctx.ellipse(-R * 0.36, -R * 0.08, R * 0.32, R * 0.27, 0.3, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.ellipse(R * 0.36, R * 0.06, R * 0.32, R * 0.27, -0.3, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#4D2672'; ctx.lineWidth = R * 0.07; ctx.beginPath(); ctx.moveTo(-R * 0.1, 0); ctx.lineTo(R * 0.1, 0); ctx.stroke();
      for (let i = 0; i < 190; i++) {
        const a = r() * 6.283, d = Math.sqrt(r()) * R * 0.9, x = Math.cos(a) * d, y = Math.sin(a) * d;
        const onNuc = ((x + R * 0.36) ** 2 / (R * 0.3) ** 2 + (y + R * 0.08) ** 2 / (R * 0.25) ** 2 < 1) || ((x - R * 0.36) ** 2 / (R * 0.3) ** 2 + (y - R * 0.06) ** 2 / (R * 0.25) ** 2 < 1);
        if (onNuc && r() < 0.8) continue;
        ctx.fillStyle = ['#E5603A', '#EF7A47', '#D4502F', '#F08B55'][(r() * 4) | 0]; ctx.beginPath(); ctx.arc(x, y, 0.38 + r() * 0.12, 0, 6.283); ctx.fill();
      }
      break;
    }
    case 'baso': {
      blob(R, '#E4D2EA', '#CDB3D8');
      ctx.fillStyle = '#8D67AA'; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.55, R * 0.45, 0.4, 0, 6.283); ctx.fill();
      dots(55, R, ['#2A0F45', '#3B1863', '#24113F', '#4A2378'], 0.32, 0.75, 0.85);
      break;
    }
    case 'lym': {
      blob(R, '#97BDE6', '#7AA2D4');
      ctx.fillStyle = nucGrad(R * 0.05, 0, R * 0.78, '#56317E', '#341853');
      ctx.beginPath(); ctx.arc(R * 0.08, 0, R * 0.79, 0, 6.283); ctx.fill();
      dots(30, R * 0.75, ['rgba(30,10,50,.35)', 'rgba(120,90,160,.25)'], 0.25, 0.6, 0.9);
      ctx.fillStyle = '#97BDE6'; ctx.beginPath(); ctx.arc(R * 0.86, -R * 0.1, R * 0.16, 0, 6.283); ctx.fill();
      break;
    }
    case 'mono': {
      blob(R, '#C3CADD', '#A8B1CA');
      dots(70, R, ['rgba(140,120,170,.25)'], 0.1, 0.2);
      for (let i = 0; i < 4; i++) { const a = r() * 6.283, d = R * (0.55 + r() * 0.3); ctx.fillStyle = 'rgba(240,244,250,.55)'; ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 0.5 + r() * 0.5, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = nucGrad(-R * 0.1, 0, R * 0.55, '#8C6AB0', '#6A4A92');
      ctx.beginPath(); ctx.ellipse(-R * 0.1, 0, R * 0.55, R * 0.45, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#C3CADD'; ctx.beginPath(); ctx.arc(R * 0.42, R * 0.05, R * 0.24, 0, 6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(200,180,230,.35)'; ctx.lineWidth = 0.25;
      for (let i = 0; i < 9; i++) { ctx.beginPath(); const y = -R * 0.38 + i * R * 0.095; ctx.moveTo(-R * 0.6, y); ctx.quadraticCurveTo(-R * 0.1, y + (r() - 0.5) * 1.5, R * 0.3, y); ctx.stroke(); }
      break;
    }
    default: break;
  }
  ctx.restore();
}
function wbcSprite(c) {
  if (c.sprite) return c.sprite;
  const res = 8, size = Math.ceil((c.rad + 1) * 2 * res), cv = document.createElement('canvas'); cv.width = cv.height = size;
  const ctx = cv.getContext('2d'); ctx.translate(size / 2, size / 2); ctx.scale(res, res); drawWBC(ctx, c);
  c.sprite = cv; return cv;
}

function makeSmear({ world, wbc, seed }) {
  const T = 100, NT = Math.ceil((2 * world) / T), tiles = new Map(), lru = [];
  const wbcHash = new Map(); for (const c of wbc) { const k = `${Math.floor(c.x / T)},${Math.floor(c.y / T)}`; if (!wbcHash.has(k)) wbcHash.set(k, []); wbcHash.get(k).push(c); }
  const tileKey = (k, l) => `${k},${l}`;
  function gen(k, l) {
    const key = tileKey(k, l); if (tiles.has(key)) return tiles.get(key);
    const r = rng(seed * 7919 + (k + 50) * 104729 + (l + 50) * 1299709), x0 = -world + k * T, y0 = -world + l * T, list = [];
    const nearW = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = wbcHash.get(`${Math.floor((x0 + T / 2) / T) + i},${Math.floor((y0 + T / 2) / T) + j}`); if (a) nearW.push(...a); }
    const ok = (x, y, d) => list.every((c) => (c.x - x) ** 2 + (c.y - y) ** 2 > d * d) && nearW.every((w) => Math.hypot(w.x - x, w.y - y) > w.rad + 2.5);
    for (let i = 0; i < 260 && list.length < 150; i++) {
      const x = x0 + r() * T, y = y0 + r() * T;
      if (ok(x, y, 6.9)) list.push({ x, y, r: 3.5 + r() * 0.45, e: 0.9 + r() * 0.1, a: r() * 3.14, type: 'rbc' });
    }
    const nPlt = 3 + ((r() * 5) | 0);
    for (let i = 0; i < nPlt; i++) {
      const x = x0 + r() * T, y = y0 + r() * T, n = r() < 0.3 ? 2 + ((r() * 3) | 0) : 1;
      for (let j = 0; j < n; j++) { const px = x + (r() - 0.5) * 4, py = y + (r() - 0.5) * 4; if (nearW.every((w) => Math.hypot(w.x - px, w.y - py) > w.rad + 2)) list.push({ x: px, y: py, r: 0.9 + r() * 0.7, type: 'plt', s: (r() * 1e6) | 0 }); }
    }
    const tile = { list, canv: new Map() }; tiles.set(key, tile); return tile;
  }
  function render(k, l, res) {
    const tile = gen(k, l);
    if (tile.canv.has(res)) return tile.canv.get(res);
    const BL = 2, px = Math.round((T + 2 * BL) * res), cv = document.createElement('canvas'); cv.width = cv.height = px;
    const ctx = cv.getContext('2d'), x0 = -world + k * T - BL, y0 = -world + l * T - BL;
    ctx.scale(res, res); ctx.translate(-x0, -y0);
    ctx.fillStyle = '#F4EEF1'; ctx.fillRect(x0, y0, T + 2 * BL, T + 2 * BL);
    const all = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (k + i >= 0 && l + j >= 0 && k + i < NT && l + j < NT) all.push(...gen(k + i, l + j).list);
    for (const c of all) {
      if (c.x + 5 < x0 || c.x - 5 > x0 + T + 2 * BL || c.y + 5 < y0 || c.y - 5 > y0 + T + 2 * BL) continue;
      if (c.type === 'rbc') {
        const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
        g.addColorStop(0, '#F6DCD5'); g.addColorStop(0.42, '#F1C4B9'); g.addColorStop(0.8, '#E39C8F'); g.addColorStop(1, '#D8897B');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(c.x, c.y, c.r, c.r * c.e, c.a, 0, 6.283); ctx.fill();
      } else {
        const rr = rng(c.s);
        ctx.fillStyle = '#CDB9DE'; ctx.beginPath();
        for (let i = 0; i <= 8; i++) { const a = (i / 8) * 6.283, m = 0.75 + rr() * 0.4; const x = c.x + Math.cos(a) * c.r * m, y = c.y + Math.sin(a) * c.r * m; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.fill();
        ctx.fillStyle = '#6A3592'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(c.x + (rr() - 0.5) * c.r, c.y + (rr() - 0.5) * c.r, 0.18 + rr() * 0.12, 0, 6.283); ctx.fill(); }
      }
    }
    tile.canv.set(res, cv);
    // ограничим память: храним не больше 40 буферов, старые удаляем
    lru.push([tile, res]); while (lru.length > 40) { const [tt, rr] = lru.shift(); tt.canv.delete(rr); }
    return cv;
  }
  const items = [];
  for (let l = 0; l < NT; l++) for (let k = 0; k < NT; k++) items.push({ kind: 'tile', k, l, x: -world + (k + 0.5) * T, y: -world + (l + 0.5) * T, ext: T * 0.55 });
  for (const c of wbc) items.push(Object.assign(c, { kind: 'wbc', r: c.rad + 1, ext: c.rad + 2 }));
  const draw = (ctx, it, s) => {
    if (it.kind === 'tile') { const res = s < 2 ? 2 : s < 4.5 ? 4.5 : 8; ctx.drawImage(render(it.k, it.l, res), -T / 2 - 2, -T / 2 - 2, T + 4, T + 4); }
    else { const sp = wbcSprite(it), d = (it.rad + 1) * 2; ctx.drawImage(sp, -d / 2, -d / 2, d, d); }
  };
  function pickSmall(p) {
    const k = Math.floor((p.x + world) / T), l = Math.floor((p.y + world) / T);
    let best = null, bd = Infinity;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      if (k + i < 0 || l + j < 0 || k + i >= NT || l + j >= NT) continue;
      for (const c of gen(k + i, l + j).list) { const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < c.r + (c.type === 'plt' ? 1.5 : 0.3) && d < bd) { bd = d; best = c; } }
    }
    return best;
  }
  return { items, draw, pickSmall, world };
}

function buildSmear(view) {
  const bar = segBar([{ id: 'atlas', key: 'bl_s_atlas' }, { id: 'formula', key: 'bl_s_formula' }, { id: 'tasks', key: 'bl_s_tasks' }], (id) => setMode(id));
  const lay = h(`<div class="layout-3">
    <aside class="panel" data-left></aside>
    <section class="bench"><p class="task" data-task></p><div data-scope class="bl-scopebox"></div><p class="bl-schem" data-schem></p></section>
    <aside class="panel" data-right></aside></div>`);
  const tasks = h('<div class="layout-1"><div class="sheet bl-sheet"><div data-quiz></div></div></div>');
  view.append(bar.el, lay, tasks);
  const $ = (s) => lay.querySelector(s);
  const { scope } = createScope($('[data-scope]'), { objectives: [40, 100], oil: false, onPick: (item, p) => onPick(item, p) });
  let mode = null, smear = null, atlasSmear = null, picked = null, fcase = null, counted = [], selected = null, msg = '', fconcl = null, fchecked = null;
  const score = { ok: 0, n: 0 };
  const field = { 40: 110, 100: 45 };

  function makeAtlas() {
    const types = ['seg', 'band', 'eos', 'lym', 'mono', 'baso', 'seg', 'lym', 'eos', 'band', 'mono', 'seg', 'lym', 'baso', 'seg', 'lym'];
    const wbc = types.map((type, i) => {
      const gx = i % 4, gy = Math.floor(i / 4), [a, b] = WBC_RAD[type];
      return { type, x: -96 + gx * 64 + (Math.random() - 0.5) * 16, y: -96 + gy * 64 + (Math.random() - 0.5) * 16, rad: lerp(a, b, Math.random()), seed: (Math.random() * 1e6) | 0 };
    });
    return makeSmear({ world: 150, wbc, seed: 11 });
  }
  function makeFormula(caseId) {
    fcase = caseId ? D.SMEAR_CASES.find((c) => c.id === caseId) : D.SMEAR_CASES[(Math.random() * D.SMEAR_CASES.length) | 0];
    const N = 150, world = 560;
    // число клеток каждого типа — по долям сценария (метод наибольшего остатка)
    const raw = D.WBC_TYPES.map((tp) => ({ tp, v: (fcase.f[tp] / 100) * N }));
    raw.forEach((x) => { x.n = Math.floor(x.v); });
    let rest = N - raw.reduce((a, x) => a + x.n, 0);
    [...raw].sort((a, b) => (b.v - b.n) - (a.v - a.n)).forEach((x) => { if (rest > 0) { x.n++; rest--; } });
    const types = shuffle(raw.flatMap((x) => Array(x.n).fill(x.tp)));
    const wbc = [];
    for (const type of types) {
      for (let k = 0; k < 400; k++) {
        const x = (Math.random() * 2 - 1) * (world - 30), y = (Math.random() * 2 - 1) * (world - 30);
        if (wbc.every((c) => Math.hypot(c.x - x, c.y - y) > 34)) { const [a, b] = WBC_RAD[type]; wbc.push({ type, x, y, rad: lerp(a, b, Math.random()), seed: (Math.random() * 1e6) | 0 }); break; }
      }
    }
    smear = makeSmear({ world, wbc, seed: (Math.random() * 1e5) | 0 });
    counted = []; selected = null; msg = ''; fconcl = null; fchecked = null;
  }
  function setMode(id) {
    mode = id; lay.hidden = id === 'tasks'; tasks.hidden = id !== 'tasks';
    if (id === 'atlas') { if (!atlasSmear) atlasSmear = makeAtlas(); load(atlasSmear, { x: -96, y: -96 }); }
    if (id === 'formula') { if (!smear) makeFormula(); load(smear, smear.items.find((i) => i.kind === 'wbc')); }
    renderAll();
  }
  function load(sm, start) {
    scope.setSample({ items: sm.items, draw: sm.draw, bg: '#F4EEF1', world: sm.world - 20, field, defaultObj: scope.obj || 40, start: { x: start.x, y: start.y } });
    updMarks();
  }
  function onPick(item, p) {
    if (mode === 'atlas') {
      const c = item?.kind === 'wbc' ? item : atlasSmear.pickSmall(p);
      picked = c ? { type: c.type, x: c.x, y: c.y, r: c.rad ?? c.r } : null; updMarks(); renderRight(); return;
    }
    if (mode !== 'formula' || counted.length >= 100) return;
    if (!item || item.kind !== 'wbc') { msg = smear.pickSmall(p) ? 'bl_s_notWbc' : ''; selected = null; }
    else if (counted.some((x) => x.cell === item)) { msg = 'bl_s_already'; selected = null; }
    else { selected = item; msg = 'bl_s_selected'; }
    updMarks(); renderRight();
  }
  function press(type) {
    if (counted.length >= 100) return;
    if (!selected) { msg = 'bl_s_selectFirst'; renderRight(); return; }
    counted.push({ cell: selected, type }); selected = null; msg = '';
    beep(520 + D.WBC_TYPES.indexOf(type) * 60);
    updMarks(); renderRight();
  }
  let audio = null;
  function beep(f) {
    try {
      audio ??= new AudioContext();
      const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; o.type = 'square';
      g.gain.setValueAtTime(0.04, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.08);
      o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.09);
    } catch { /* без звука */ }
  }
  function updMarks() {
    const m = [];
    if (mode === 'atlas' && picked) m.push({ x: picked.x, y: picked.y, r: picked.r + 1.8, color: '#E0A93B' });
    if (mode === 'formula') {
      for (const x of counted) m.push({ x: x.cell.x, y: x.cell.y, r: x.cell.rad + 1.5, color: fchecked ? (x.type === x.cell.type ? '#1E9E50' : '#D62D3A') : '#2F6FD6' });
      if (selected) m.push({ x: selected.x, y: selected.y, r: selected.rad + 2.2, color: '#E0A93B' });
    }
    scope.marks = m; scope.invalidate();
  }
  const cname = (id) => tr(CELL[id]);
  function renderLeft() {
    const L = $('[data-left]');
    if (mode === 'atlas') {
      L.innerHTML = `<div class="h">${t('bl_s_find')}</div><div class="bl-celllist">${D.CELLS.map((c) => `<button class="ghost-btn" data-find="${c.id}">${esc(tr(c))}</button>`).join('')}</div>`;
    } else {
      L.innerHTML = `<button class="ghost-btn wide" data-newsmear>${t('bl_s_newSmear')}</button>
        <div class="h" style="margin-top:14px">${t('bl_s_tNorm')}</div>
        <table class="bl-tbl">${D.WBC_TYPES.map((tp) => `<tr><td>${esc(cname(tp))}</td><td class="num">${fmt(D.NORMS.formula[tp][0], D.NORMS.formula[tp][0] % 1 ? 1 : 0)}–${fmt(D.NORMS.formula[tp][1], 0)}</td></tr>`).join('')}</table>
        <details class="method"><summary>${t('bl_s_method')}</summary>${tr(D.SMEAR_METHOD)}</details>`;
    }
  }
  function renderRight() {
    const R = $('[data-right]');
    if (mode === 'atlas') {
      if (!picked) { R.innerHTML = `<p class="muted">${t('bl_s_pick')}</p>`; return; }
      const c = CELL[picked.type];
      R.innerHTML = `<div class="card bl-cellcard"><h3>${esc(tr(c))}</h3><p class="la">${esc(c.la)}</p>
        <canvas class="bl-cellpic" width="160" height="160" data-pic></canvas>
        <p><b>${t('bl_s_size')}:</b> <span class="num">${esc(tr(c, 'size'))}</span></p><p><b>${t('bl_s_look')}:</b> ${esc(tr(c, 'look'))}</p><p><b>${t('bl_s_fn')}:</b> ${esc(tr(c, 'fn'))}</p></div>`;
      drawPic(R.querySelector('[data-pic]'), picked);
      return;
    }
    const cnt = Object.fromEntries(D.WBC_TYPES.map((tp) => [tp, counted.filter((x) => x.type === tp).length]));
    const full = counted.length >= 100;
    let html = `<div class="bl-counter"><span>${t('bl_s_counted', { n: `<b class="num">${counted.length}</b>` })}</span><button class="ghost-btn" data-undo ${counted.length && !fchecked ? '' : 'disabled'}>${t('bl_s_undo')}</button></div>
      <div class="bl-keys">${D.WBC_TYPES.map((tp) => `<button class="bl-key" data-type="${tp}" ${full ? 'disabled' : ''}><span>${esc(cname(tp))}</span><b class="num">${cnt[tp]}</b></button>`).join('')}</div>
      <p class="bl-msg ${msg === 'bl_s_selected' ? '' : 'warn'}">${msg ? t(msg) : ''}</p>`;
    if (full) {
      const trueCnt = Object.fromEntries(D.WBC_TYPES.map((tp) => [tp, counted.filter((x) => x.cell.type === tp).length]));
      const flag = (tp, v) => { const [lo, hi] = D.NORMS.formula[tp]; return v > hi ? ' ↑' : v < lo ? ' ↓' : ''; };
      html += `<p class="muted">${t('bl_s_full')}</p><table class="bl-tbl bl-formula-t"><tr><th>${t('bl_s_tType')}</th><th>${t('bl_s_tYours')}</th>${fchecked ? `<th>${t('bl_s_tTrue')}</th>` : ''}<th>${t('bl_s_tNorm')}</th></tr>
        ${D.WBC_TYPES.map((tp) => `<tr><td>${esc(cname(tp))}</td><td class="num">${cnt[tp]}${flag(tp, cnt[tp])}</td>${fchecked ? `<td class="num">${trueCnt[tp]}${flag(tp, trueCnt[tp])}</td>` : ''}<td class="num">${fmt(D.NORMS.formula[tp][0], D.NORMS.formula[tp][0] % 1 ? 1 : 0)}–${D.NORMS.formula[tp][1]}</td></tr>`).join('')}</table>
        <fieldset class="chips stack"><legend>${t('bl_s_concl')}</legend>${D.SMEAR_CASES.map((c) => `<label class="${fchecked ? (c.id === fcase.id ? 'right' : c.id === fconcl ? 'wrong' : '') : ''}"><input type="radio" name="blsc" value="${c.id}" ${fconcl === c.id ? 'checked' : ''} ${fchecked ? 'disabled' : ''}>${esc(tr(c))}</label>`).join('')}</fieldset>
        ${fchecked ? '' : `<button class="primary wide" data-fcheck>${t('check')}</button>`}`;
      if (fchecked) {
        const okN = counted.filter((x) => x.type === x.cell.type).length, conf = new Map();
        counted.forEach((x) => { if (x.type !== x.cell.type) { const k = `${x.cell.type}>${x.type}`; conf.set(k, (conf.get(k) ?? 0) + 1); } });
        html += `<div class="result ${fchecked.ok ? 'ok' : 'bad'}"><h3>${t(fchecked.ok ? 'right' : 'wrong')}</h3>
          <p>${t('bl_s_case', { c: esc(tr(fcase)) })} ${t(fchecked.conclOk ? 'bl_s_conclOk' : 'bl_s_conclBad')}</p><p>${t('bl_s_misclass', { ok: okN, n: counted.length })}</p>
          ${conf.size ? `<ul>${[...conf].map(([k, n]) => { const [a, b] = k.split('>'); return `<li>${esc(t('bl_s_conf', { a: cname(a), b: cname(b).toLowerCase(), n }))}</li>`; }).join('')}</ul>` : ''}</div>
          <button class="primary wide" data-newsmear style="margin-top:10px">${t('bl_s_newSmear')}</button>`;
      }
    }
    html += `<div class="q-score" style="margin-top:12px">${scoreText(score.ok, score.n)}</div>`;
    R.innerHTML = html;
  }
  function drawPic(cv, p) {
    const ctx = cv.getContext('2d'), S = 160; ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = '#F4EEF1'; ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2, 0, 6.283); ctx.fill();
    const sc = (S * 0.4) / 10; // 10 мкм на 40 % ширины — единый масштаб для сравнения размеров
    ctx.save(); ctx.translate(S / 2, S / 2); ctx.scale(sc, sc);
    if (p.type === 'rbc') { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 3.7); g.addColorStop(0, '#F6DCD5'); g.addColorStop(0.42, '#F1C4B9'); g.addColorStop(0.8, '#E39C8F'); g.addColorStop(1, '#D8897B'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 3.7, 0, 6.283); ctx.fill(); }
    else if (p.type === 'plt') { ctx.fillStyle = '#CDB9DE'; ctx.beginPath(); ctx.arc(0, 0, 1.4, 0, 6.283); ctx.fill(); ctx.fillStyle = '#6A3592'; [[0.3, 0.2], [-0.4, -0.1], [0.1, -0.5], [-0.1, 0.5]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 0.25, 0, 6.283); ctx.fill(); }); }
    else { const c = { type: p.type, rad: p.r - 1, seed: 4242 }; drawWBC(ctx, c); }
    ctx.restore();
    ctx.fillStyle = '#56606E'; ctx.font = '11px Consolas, monospace'; ctx.fillRect(10, S - 14, sc * 5, 2); ctx.fillText(lang === 'en' ? '5 µm' : '5 мкм', 10, S - 18);
  }
  function renderAll() {
    $('[data-task]').textContent = t(mode === 'atlas' ? 'bl_s_atlasTask' : 'bl_s_formTask');
    $('[data-schem]').textContent = t('schematic');
    renderLeft(); renderRight();
  }
  lay.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.find) {
      const sm = atlasSmear, c = sm.items.find((i) => i.kind === 'wbc' && i.type === b.dataset.find);
      let target = c;
      if (!target) { for (let y = -40; y <= 40 && !target; y += 8) for (let x = -40; x <= 40 && !target; x += 8) { const s = sm.pickSmall({ x, y }); if (s && s.type === b.dataset.find) target = s; } }
      if (target) { scope.panX = target.x; scope.panY = target.y; picked = { type: target.type, x: target.x, y: target.y, r: target.rad ?? target.r }; updMarks(); renderRight(); }
    } else if (b.dataset.type) press(b.dataset.type);
    else if (b.dataset.undo !== undefined) { counted.pop(); msg = ''; updMarks(); renderRight(); }
    else if (b.dataset.newsmear !== undefined) { makeFormula(); load(smear, smear.items.find((i) => i.kind === 'wbc')); renderAll(); }
    else if (b.dataset.fcheck !== undefined) {
      if (!fconcl) return;
      const conclOk = fconcl === fcase.id, okN = counted.filter((x) => x.type === x.cell.type).length;
      fchecked = { conclOk, ok: conclOk && okN >= 100 - D.FORMULA_TOL };
      score.n++; if (fchecked.ok) score.ok++;
      updMarks(); renderRight();
    }
  });
  lay.addEventListener('change', (e) => { if (e.target.name === 'blsc') fconcl = e.target.value; });
  const sq = quiz(tasks.querySelector('[data-quiz]'), D.SMEAR_QUIZ);
  onLang(() => { if (mode !== 'tasks') renderAll(); });
  bar.sel('atlas');

  hooks.smear = {
    mode: (m) => bar.sel(m), scope,
    wbcs: () => (smear ? smear.items.filter((i) => i.kind === 'wbc').map((c) => ({ type: c.type, x: c.x, y: c.y })) : []),
    pickAt: (x, y) => { const items = (mode === 'atlas' ? atlasSmear : smear).items.filter((i) => i.kind === 'wbc'); const c = items.find((i) => Math.hypot(i.x - x, i.y - y) < i.r); onPick(c ?? null, { x, y }); return picked ?? (selected ? { type: selected.type } : null); },
    countAll: (errors = 0) => { const list = smear.items.filter((i) => i.kind === 'wbc'); for (const c of list) { if (counted.length >= 100) break; selected = c; const wrong = errors-- > 0; press(wrong ? (c.type === 'lym' ? 'mono' : 'lym') : c.type); } return counted.length; },
    newSmear: (id) => { makeFormula(id); load(smear, smear.items.find((i) => i.kind === 'wbc')); renderAll(); },
    conclude: (id) => { fconcl = id; lay.querySelector('[data-fcheck]')?.click(); return fchecked; },
    caseId: () => fcase?.id, quiz: sq,
    screenOfWbc: (type) => { const sm = mode === 'atlas' ? atlasSmear : smear; const c = sm.items.find((i) => i.kind === 'wbc' && i.type === type); scope.panX = c.x + 5; scope.panY = c.y - 4; scope.invalidate(); const r = scope.canvas.getBoundingClientRect(), k = (Math.min(r.width, r.height) / 2 - 4) / scope.field[scope.obj]; return { x: r.left + r.width / 2 - 5 * k, y: r.top + r.height / 2 + 4 * k }; },
  };
}

/* =====================================================================
   4. ГЕМОСТАЗ, СОЭ, ГЕМАТОКРИТ, ОСМОТИЧЕСКАЯ РЕЗИСТЕНТНОСТЬ
   ===================================================================== */
function buildHemo(view) {
  const bar = segBar([{ id: 'coag', key: 'bl_h_coag' }, { id: 'plt', key: 'bl_h_plt' }, { id: 'esr', key: 'bl_h_esr' }, { id: 'osmo', key: 'bl_h_osmo' }, { id: 'quiz', key: 'bl_h_quiz' }], (id) => {
    Object.entries(parts).forEach(([k, el]) => { el.hidden = k !== id; });
    if (id === 'esr') { esrDraw(); hctDraw(); if (esr.run) esrLoop(); }
    if (id === 'osmo') osmoDraw();
  });
  const wrap = h('<div class="layout-1"><div class="sheet bl-sheet bl-hemo"></div></div>');
  view.append(bar.el, wrap);
  const sheet = wrap.firstElementChild;
  const parts = {};
  for (const id of ['coag', 'plt', 'esr', 'osmo', 'quiz']) { parts[id] = h(`<div data-part="${id}"></div>`); sheet.append(parts[id]); }

  /* ---------- каскад ---------- */
  const coag = { slots: Object.fromEntries(D.FACTORS.map((f) => [f.id, null])), chip: null, checked: false, def: 'none' };
  const F = Object.fromEntries(D.FACTORS.map((f) => [f.id, f]));
  function slot(id) {
    const v = coag.slots[id], def = D.DEFICITS.find((d) => d.id === coag.def);
    let cls = v ? 'filled' : '';
    if (coag.checked && v) cls += v === id ? ' good' : ' bad';
    if (def.blocked.includes(id)) cls += ' blocked';
    return `<button class="bl-slot ${cls}" data-slot="${id}" title="${v ? esc(tr(F[v])) : '?'}">${v ? `${v}<small>${v === 'III' || v === 'I' || v === 'II' ? '' : 'a'}</small>` : '?'}</button>`;
  }
  const arr = '<span class="bl-arr">→</span>';
  function renderCoag() {
    const def = D.DEFICITS.find((d) => d.id === coag.def);
    const placed = new Set(Object.values(coag.slots).filter(Boolean));
    const wrong = Object.entries(coag.slots).filter(([k, v]) => v && v !== k).length;
    const empty = Object.values(coag.slots).filter((v) => !v).length;
    const tv = (v) => `<span class="bl-tv t${v}">${t(`bl_h_t${v}`)}</span>`;
    parts.coag.innerHTML = `<p class="task">${t('bl_h_coagTask')}</p>
      <div class="bl-casc">
        <section class="bl-phase"><h3>${esc(tr(D.PHASES[0]))}</h3>
          <div class="bl-path"><span class="bl-ph">${t('bl_h_intr')}</span><div class="bl-flow"><span class="bl-trig">${t('bl_h_intrTrig')}</span>${arr}${slot('XII')}${arr}${slot('XI')}${arr}${slot('IX')}<span>+</span>${slot('VIII')}<span class="bl-co">Ca²⁺, ${t('bl_h_pl')}</span>${arr}<span class="bl-trig">${t('bl_h_activates')} X</span></div></div>
          <div class="bl-path"><span class="bl-ph">${t('bl_h_extr')}</span><div class="bl-flow"><span class="bl-trig">${t('bl_h_extrTrig')}</span>${arr}${slot('III')}<span>+</span>${slot('VII')}<span class="bl-co">Ca²⁺</span>${arr}<span class="bl-trig">${t('bl_h_activates')} X</span></div></div>
          <div class="bl-path bl-common"><div class="bl-flow">${slot('X')}<span>+</span>${slot('V')}<span class="bl-co">+ Ca²⁺ + ${t('bl_h_pl')}</span>${arr}<b class="bl-prod">${t('bl_h_prothr')}</b></div></div>
        </section>
        <section class="bl-phase"><h3>${esc(tr(D.PHASES[1]))}</h3><div class="bl-flow">${slot('II')}${arr}<b class="bl-prod">${t('bl_h_thrombin')}</b></div></section>
        <section class="bl-phase"><h3>${esc(tr(D.PHASES[2]))}</h3><div class="bl-flow">${slot('I')}${arr}<span class="bl-trig">${t('bl_h_fm')}</span>${arr}<span class="bl-trig">${t('bl_h_fp')}</span>${arr}${slot('XIII')}${arr}<b class="bl-prod">${t('bl_h_fs')}</b></div></section>
      </div>
      <div class="h">${t('bl_h_pool')}</div>
      <div class="bl-pool">${D.FACTORS.filter((f) => !placed.has(f.id)).map((f) => `<button class="bl-chip" data-chip="${f.id}" aria-pressed="${coag.chip === f.id}"><b>${f.id}</b> ${esc(tr(f).replace(/^[IVX]+ — /, ''))}</button>`).join('') || '—'}</div>
      <div class="row" style="margin:10px 0"><button class="primary" data-ccheck>${t('check')}</button><button class="ghost-btn" data-cans>${t('bl_h_showAns')}</button><button class="ghost-btn" data-creset>${t('bl_h_reset')}</button></div>
      ${coag.checked ? `<div class="result ${!wrong && !empty ? 'ok' : 'bad'}"><h3>${t(!wrong && !empty ? 'right' : 'wrong')}</h3><p>${!wrong && !empty ? t('bl_h_coagOk') : wrong ? t('bl_h_coagBad', { n: wrong }) : t('bl_h_coagEmpty')}</p></div>` : ''}
      <section class="card bl-block"><h2 class="bl-h2">${t('bl_h_defH')}</h2>
        <fieldset class="chips">${D.DEFICITS.map((d) => `<label><input type="radio" name="bldef" value="${d.id}" ${coag.def === d.id ? 'checked' : ''}>${esc(tr(d))}</label>`).join('')}</fieldset>
        <table class="bl-tbl"><tr><td>${t('bl_h_aptt')}</td><td>${tv(def.tests.aptt)}</td></tr><tr><td>${t('bl_h_pt')}</td><td>${tv(def.tests.pt)}</td></tr><tr><td>${t('bl_h_bt')}</td><td>${tv(def.tests.bt)}</td></tr></table>
        <p>${def.platelets ? `<b>${t('bl_h_pltBlocked')}.</b> ` : ''}${esc(tr(def, 'note'))}</p>
        <p class="muted">${t('schematic')} ${lang === 'en' ? 'Red slots are the steps that drop out.' : 'Красным обведены выпадающие звенья.'}</p></section>`;
  }
  parts.coag.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.chip) coag.chip = coag.chip === b.dataset.chip ? null : b.dataset.chip;
    else if (b.dataset.slot) {
      const s = b.dataset.slot;
      if (coag.slots[s]) coag.slots[s] = null; else if (coag.chip) { coag.slots[s] = coag.chip; coag.chip = null; }
      coag.checked = false;
    } else if (b.dataset.ccheck !== undefined) coag.checked = true;
    else if (b.dataset.cans !== undefined) { Object.keys(coag.slots).forEach((k) => { coag.slots[k] = k; }); coag.checked = true; }
    else if (b.dataset.creset !== undefined) { Object.keys(coag.slots).forEach((k) => { coag.slots[k] = null; }); coag.checked = false; coag.chip = null; }
    else return;
    renderCoag();
  });
  parts.coag.addEventListener('change', (e) => { if (e.target.name === 'bldef') { coag.def = e.target.value; renderCoag(); } });

  /* ---------- тромбоцитарный гемостаз: порядок этапов ---------- */
  const plt = { order: shuffle(D.PLATELET_STEPS.map((_, i) => i)), seq: [] };
  function renderPlt() {
    const done = plt.seq.length === D.PLATELET_STEPS.length, ok = done && plt.seq.every((v, i) => v === i);
    parts.plt.innerHTML = `<p class="task">${t('bl_h_pltTask')}</p>
      <div class="opts bl-steps-opts">${plt.order.map((i) => { const pos = plt.seq.indexOf(i); return `<button data-step="${i}" ${pos >= 0 ? 'disabled' : ''} class="${done ? (pos === i ? 'right' : 'wrong') : ''}">${pos >= 0 ? `<b class="num">${pos + 1}.</b> ` : ''}${esc(tr(D.PLATELET_STEPS[i]))}</button>`; }).join('')}</div>
      <div class="row" style="margin-top:10px"><button class="ghost-btn" data-preset>${t('bl_h_reset')}</button></div>
      ${done ? `<div class="result ${ok ? 'ok' : 'bad'}"><h3>${t(ok ? 'right' : 'wrong')}</h3><p>${t(ok ? 'bl_h_pltOk' : 'bl_h_pltBad')}</p>${ok ? '' : `<ol>${D.PLATELET_STEPS.map((s) => `<li>${esc(tr(s))}</li>`).join('')}</ol>`}</div>` : ''}
      <div class="card bl-block bl-pltpic"><canvas data-pltc></canvas><p class="muted">${t('schematic')}</p></div>`;
    pltDraw();
  }
  function pltDraw() {
    const c = parts.plt.querySelector('[data-pltc]'); if (!c) return;
    const f = fitCanvas(c); if (!f) return;
    const { ctx, w, h: hh } = f, n = plt.seq.length;
    ctx.clearRect(0, 0, w, hh);
    // сосуд: стенка с разрывом, тромбоциты накапливаются в зависимости от пройденных этапов
    const wall = hh * 0.62, gap = [w * 0.42, w * 0.58];
    const narrow = plt.seq.includes(0) ? 0.18 : 0;
    ctx.fillStyle = '#F7E3E6'; ctx.fillRect(0, hh * (0.12 + narrow * 0.3), w, wall - hh * (0.12 + narrow * 0.3));
    ctx.fillStyle = '#E8B4A6'; ctx.fillRect(0, wall, gap[0], hh * 0.12); ctx.fillRect(gap[1], wall, w - gap[1], hh * 0.12);
    ctx.fillStyle = '#C9A27A'; ctx.fillRect(gap[0], wall + hh * 0.06, gap[1] - gap[0], hh * 0.2); // коллаген
    ctx.fillStyle = '#56606E'; ctx.font = '12px "Segoe UI", sans-serif';
    ctx.fillText(lang === 'en' ? 'collagen' : 'коллаген', gap[0], wall + hh * 0.34);
    const r = rng(7), pl = [];
    const k = plt.seq.filter((v, i) => v === i).length; // сколько этапов подряд верно
    const N = [0, 0, 6, 16, 26, 26][k];
    for (let i = 0; i < N; i++) { const cx = lerp(gap[0], gap[1], r()), dy = (r() * (k >= 3 ? 0.18 : 0.06)) * hh * (k === 5 ? 0.7 : 1); pl.push([cx, wall - dy]); }
    for (const [x, y] of pl) { ctx.fillStyle = k >= 3 ? '#9B6BC0' : '#C3A9DD'; ctx.beginPath(); ctx.ellipse(x, y, 7, 4.5, 0, 0, 6.283); ctx.fill(); if (k >= 3) { ctx.strokeStyle = '#7A4AA5'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.stroke(); } }
    for (let i = 0; i < 10; i++) { ctx.fillStyle = '#D8897B'; ctx.beginPath(); ctx.ellipse((i * 0.1 + 0.03) * w, hh * 0.35 + (i % 3) * hh * 0.07, 10, 4, 0, 0, 6.283); ctx.fill(); }
  }
  parts.plt.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.step !== undefined) { plt.seq.push(+b.dataset.step); renderPlt(); }
    else if (b.dataset.preset !== undefined) { plt.seq = []; plt.order = shuffle(plt.order); renderPlt(); }
  });

  /* ---------- СОЭ и гематокрит ---------- */
  parts.esr.innerHTML = `<div class="bl-esrgrid">
    <section class="card bl-block"><h2 class="bl-h2" data-k="bl_h_esrH"></h2><p class="muted" data-esrinfo></p>
      <div class="bl-esrwrap"><canvas data-esrc></canvas></div>
      <div class="row" data-esrbtns></div><div data-esrform></div></section>
    <section class="card bl-block"><h2 class="bl-h2" data-k="bl_h_hctH"></h2><p class="muted" data-hctinfo></p>
      <div class="bl-hctwrap"><canvas data-hctc></canvas></div><div data-hctform></div></section></div>
    <div data-esrquiz></div>`;
  const esrC = parts.esr.querySelector('[data-esrc]'), hctC = parts.esr.querySelector('[data-hctc]');
  const esr = { run: false, t: 0, last: 0 }, hct = {};
  const ESR_SEC = 12; // реальных секунд на 1 ч опыта
  function newEsr() {
    const sc = weighted(D.ESR_CASES);
    const sex = sc.sex ?? (Math.random() < 0.5 ? 'm' : 'f');
    const [lo, hi] = sc.range ?? D.NORMS.esr[sex];
    Object.assign(esr, { sc, sex, age: 19 + ((Math.random() * 40) | 0), v: Math.round(lerp(lo, hi, Math.random())), run: false, t: 0, read: '', concl: null, res: null });
    renderEsr(); esrDraw();
  }
  const esrH = (tm) => { const x = tm / 60; return esr.v * (x <= 1 ? x ** 1.6 : 1 + (x - 1) * 0.25); };
  function esrDraw() {
    const f = fitCanvas(esrC); if (!f) return;
    const { ctx, w, h: hh } = f;
    ctx.clearRect(0, 0, w, hh);
    const top = 22, bot = hh - 16, tx = Math.min(w * 0.3, 90), tw = 14, mm = (bot - top) / 100;
    // штатив
    ctx.fillStyle = '#D9DEE4'; ctx.fillRect(tx - 30, bot + 2, 80, 8); ctx.fillRect(tx - 30, top - 14, 80, 6);
    // шкала
    ctx.strokeStyle = '#3A4654'; ctx.fillStyle = '#3A4654'; ctx.font = '11px Consolas, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let i = 0; i <= 100; i++) { const y = top + i * mm, L = i % 10 === 0 ? 10 : i % 5 === 0 ? 7 : 4; ctx.lineWidth = i % 10 ? 0.6 : 1; ctx.beginPath(); ctx.moveTo(tx - 4, y); ctx.lineTo(tx - 4 - L, y); ctx.stroke(); if (i % 10 === 0) ctx.fillText(String(i), tx - 16, y); }
    ctx.textAlign = 'left'; ctx.fillText('K', tx + tw + 6, top); ctx.fillText('P', tx + tw + 6, top + 50 * mm);
    // капилляр
    const hp = esr.t > 0 ? clamp(esrH(esr.t), 0, 98) : 0;
    ctx.fillStyle = '#F3E7AE'; ctx.fillRect(tx, top, tw, hp * mm);
    const g = ctx.createLinearGradient(0, top + hp * mm, 0, top + hp * mm + 6); g.addColorStop(0, 'rgba(160,30,40,.35)'); g.addColorStop(1, '#8E1622');
    ctx.fillStyle = g; ctx.fillRect(tx, top + hp * mm, tw, (100 - hp) * mm);
    ctx.strokeStyle = 'rgba(60,80,100,.7)'; ctx.lineWidth = 1.5; ctx.strokeRect(tx, top - 8, tw, 100 * mm + 8);
    // лупа
    const lx = tx + tw + 40, lw = Math.min(w - lx - 10, 170);
    if (lw > 80) {
      const cy = top + hp * mm, z = 7, ly = clamp(cy - 70, top - 10, bot - 140), lh = 140;
      ctx.save(); ctx.beginPath(); roundRect(ctx, lx, ly, lw, lh, 10); ctx.fillStyle = '#FBFCFD'; ctx.fill(); ctx.strokeStyle = '#B8C2CC'; ctx.stroke(); ctx.clip();
      const c0 = hp; // мм в центре лупы
      const ytm = (m) => ly + lh / 2 + (m - c0) * mm * z;
      const ttx = lx + 54, ttw = 26;
      ctx.fillStyle = '#F3E7AE'; ctx.fillRect(ttx, ytm(c0 - 20), ttw, Math.max(0, ytm(hp) - ytm(c0 - 20)));
      ctx.fillStyle = '#8E1622'; ctx.fillRect(ttx, ytm(hp), ttw, lh);
      ctx.fillStyle = '#3A4654'; ctx.strokeStyle = '#3A4654'; ctx.textAlign = 'right'; ctx.font = '12px Consolas, monospace';
      for (let m = Math.floor(c0 - 12); m <= c0 + 12; m++) { if (m < 0 || m > 100) continue; const y = ytm(m), L = m % 5 === 0 ? 14 : 8; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ttx - 2, y); ctx.lineTo(ttx - 2 - L, y); ctx.stroke(); if (m % 5 === 0) ctx.fillText(String(m), ttx - 19, y); }
      ctx.restore();
      ctx.fillStyle = '#6A7581'; ctx.textAlign = 'left'; ctx.font = '11px "Segoe UI", sans-serif'; ctx.fillText(t('bl_h_lens') + ' ×7', lx + 4, ly - 6);
    }
  }
  function esrLoop() {
    if (!esr.run || esr.looping) return;
    esr.looping = true;
    esr.last = performance.now();
    const step = (ts) => {
      if (!esr.run || parts.esr.hidden || view.hidden) { esr.looping = false; return; }
      const dt = Math.min(0.1, (ts - esr.last) / 1000); esr.last = ts;
      esr.t = Math.min(60, esr.t + (dt * 60) / ESR_SEC);
      if (esr.t >= 60) { esr.run = false; renderEsr(); }
      updEsrTime(); esrDraw();
      if (esr.run) requestAnimationFrame(step); else esr.looping = false;
    };
    requestAnimationFrame(step);
  }
  function updEsrTime() { const el = parts.esr.querySelector('[data-esrtime]'); if (el) el.textContent = t('bl_h_esrTime', { m: Math.floor(esr.t) }); }
  function renderEsr() {
    parts.esr.querySelectorAll('[data-k]').forEach((x) => { x.textContent = t(x.dataset.k); });
    parts.esr.querySelector('[data-esrinfo]').innerHTML = `${t('bl_h_esrPatient', { sex: sexName(esr.sex), age: esr.age })}<br>${esc(tr(D.ESR_METHOD))}`;
    parts.esr.querySelector('[data-esrbtns]').innerHTML = `<button class="primary" data-esrgo ${esr.run || esr.t > 0 ? 'disabled' : ''}>${t(esr.run ? 'bl_h_esrRun' : 'bl_h_esrStart')}</button>
      <span class="num" data-esrtime>${t('bl_h_esrTime', { m: Math.floor(esr.t) })}</span><span class="bl-note">${t('bl_h_esrNote', { s: ESR_SEC })}</span><button class="ghost-btn" data-esrnew>${t('bl_h_newPatient')}</button>`;
    const [lo, hi] = D.NORMS.esr[esr.sex];
    const truth = esr.v < lo ? 'slow' : esr.v > hi ? 'fast' : 'norm';
    const chips = ['slow', 'norm', 'fast'].map((c) => `<label class="${esr.res ? (c === truth ? 'right' : c === esr.concl ? 'wrong' : '') : ''}"><input type="radio" name="blesr" value="${c}" ${esr.concl === c ? 'checked' : ''}>${t(`bl_h_esr${c[0].toUpperCase() + c.slice(1)}`)}</label>`).join('');
    parts.esr.querySelector('[data-esrform]').innerHTML = `<label class="bl-field">${t('bl_h_esrRead')}<input inputmode="numeric" data-esrread value="${esc(esr.read)}"></label>
      <fieldset class="chips">${chips}</fieldset><button class="primary" data-esrcheck>${t('check')}</button>
      ${esr.res ? `<div class="result ${esr.res.ok ? 'ok' : 'bad'}"><h3>${t(esr.res.ok ? 'right' : 'wrong')}</h3>${esr.res.early ? `<p>${t('bl_h_esrEarly')}</p>` : `<p>${t('bl_h_esrRes', { v: esr.v, sex: sexName(esr.sex), lo, hi, c: esc(tr(esr.sc)) })}</p>${esr.res.readOk ? '' : `<p>${t('bl_h_esrReadBad')}</p>`}`}</div>` : ''}`;
  }
  function esrCheck() {
    if (esr.t < 60) { esr.res = { ok: false, early: true }; renderEsr(); return; }
    const [lo, hi] = D.NORMS.esr[esr.sex], truth = esr.v < lo ? 'slow' : esr.v > hi ? 'fast' : 'norm';
    const readOk = Math.abs(parseNum(esr.read) - esr.v) <= 1;
    esr.res = { ok: readOk && esr.concl === truth, readOk };
    renderEsr();
  }
  parts.esr.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.esrgo !== undefined) { esr.run = true; renderEsr(); esrLoop(); }
    else if (b.dataset.esrnew !== undefined) newEsr();
    else if (b.dataset.esrcheck !== undefined) esrCheck();
    else if (b.dataset.hctcheck !== undefined) hctCheck();
    else if (b.dataset.hctnew !== undefined) newHct();
  });
  parts.esr.addEventListener('input', (e) => { if (e.target.dataset.esrread !== undefined) esr.read = e.target.value; if (e.target.dataset.hctread !== undefined) hct.read = e.target.value; });
  parts.esr.addEventListener('change', (e) => { if (e.target.name === 'blesr') esr.concl = e.target.value; if (e.target.name === 'blhct') hct.concl = e.target.value; });

  function newHct() {
    const sex = Math.random() < 0.5 ? 'm' : 'f', [lo, hi] = D.NORMS.hct[sex], r = Math.random();
    const v = Math.round(r < 0.55 ? lerp(lo, hi, Math.random()) : r < 0.8 ? lerp(26, lo - 3, Math.random()) : lerp(hi + 3, 58, Math.random()));
    Object.assign(hct, { sex, v, read: '', concl: null, res: null }); renderHct(); hctDraw();
  }
  function hctDraw() {
    const f = fitCanvas(hctC); if (!f) return;
    const { ctx, w, h: hh } = f, top = 16, bot = hh - 14, tx = w / 2 - 12, tw = 24, u = (bot - top) / 100;
    ctx.clearRect(0, 0, w, hh);
    const yv = (p) => bot - p * u;
    ctx.fillStyle = '#F3E7AE'; ctx.fillRect(tx, yv(100), tw, (100 - hct.v - 1) * u);
    ctx.fillStyle = '#F4F1EA'; ctx.fillRect(tx, yv(hct.v + 1), tw, u);
    ctx.fillStyle = '#8E1622'; ctx.fillRect(tx, yv(hct.v), tw, hct.v * u);
    ctx.strokeStyle = 'rgba(60,80,100,.7)'; ctx.lineWidth = 1.5; ctx.strokeRect(tx, top, tw, bot - top);
    ctx.fillStyle = '#3A4654'; ctx.strokeStyle = '#3A4654'; ctx.font = '11px Consolas, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let i = 0; i <= 100; i++) { const y = yv(i), L = i % 10 === 0 ? 10 : i % 5 === 0 ? 7 : 3; ctx.lineWidth = i % 10 ? 0.5 : 1; ctx.beginPath(); ctx.moveTo(tx - 3, y); ctx.lineTo(tx - 3 - L, y); ctx.stroke(); if (i % 10 === 0) ctx.fillText(String(i), tx - 15, y); }
    ctx.textAlign = 'left'; ctx.font = '12px "Segoe UI", sans-serif';
    ctx.fillText(t('bl_h_plasma'), tx + tw + 8, yv((100 + hct.v) / 2)); ctx.fillText(t('bl_h_buffy'), tx + tw + 8, yv(hct.v + 1)); ctx.fillText(t('bl_h_rbcCol'), tx + tw + 8, yv(hct.v / 2));
  }
  function renderHct() {
    parts.esr.querySelector('[data-hctinfo]').innerHTML = `${esc(tr(D.HCT_TEXT))}<br><b>${t('bl_c_patient', { sex: sexName(hct.sex) })}</b>`;
    const [lo, hi] = D.NORMS.hct[hct.sex], truth = hct.v < lo ? 'low' : hct.v > hi ? 'high' : 'norm';
    const chips = ['low', 'norm', 'high'].map((c) => `<label class="${hct.res ? (c === truth ? 'right' : c === hct.concl ? 'wrong' : '') : ''}"><input type="radio" name="blhct" value="${c}" ${hct.concl === c ? 'checked' : ''}>${t(`bl_${c}`)}</label>`).join('');
    parts.esr.querySelector('[data-hctform]').innerHTML = `<label class="bl-field">${t('bl_h_hctRead')}<input inputmode="numeric" data-hctread value="${esc(hct.read)}"></label>
      <fieldset class="chips">${chips}</fieldset><div class="row"><button class="primary" data-hctcheck>${t('check')}</button><button class="ghost-btn" data-hctnew>${t('bl_h_newPatient')}</button></div>
      ${hct.res ? `<div class="result ${hct.res.ok ? 'ok' : 'bad'}"><h3>${t(hct.res.ok ? 'right' : 'wrong')}</h3><p>${t('bl_h_hctRes', { v: hct.v, sex: sexName(hct.sex), lo, hi })}</p>${hct.res.readOk ? '' : `<p>${t('bl_h_hctReadBad')}</p>`}</div>` : ''}`;
  }
  function hctCheck() {
    const [lo, hi] = D.NORMS.hct[hct.sex], truth = hct.v < lo ? 'low' : hct.v > hi ? 'high' : 'norm';
    const readOk = Math.abs(parseNum(hct.read) - hct.v) <= 1;
    hct.res = { ok: readOk && hct.concl === truth, readOk }; renderHct();
  }
  const eq = quiz(parts.esr.querySelector('[data-esrquiz]'), D.ESR_QUIZ);

  /* ---------- осмотическая резистентность ---------- */
  parts.osmo.innerHTML = `<p class="task" data-otask></p><div class="bl-text" data-otext></div>
    <fieldset class="chips" data-opat></fieldset>
    <div class="row" data-obtns></div>
    <div class="bl-osmowrap"><canvas data-osmoc></canvas></div>
    <div class="bl-osmo-bottom"><div class="card bl-micro"><canvas data-microc width="220" height="120"></canvas><p data-microt class="muted"></p></div><div data-oform class="bl-oform"></div></div>`;
  const osmoC = parts.osmo.querySelector('[data-osmoc]'), microC = parts.osmo.querySelector('[data-microc]');
  const osmo = { pat: 'norm', phase: 0, p: 0, sel: null, min: '', max: '', res: null, concl: null };
  const lysis = (c) => { const P = D.OSMO_PATIENTS.find((x) => x.id === osmo.pat); return c >= P.start ? 0 : c <= P.full ? 1 : (P.start - c) / (P.start - P.full); };
  const cLabel = (c) => (c === 0 ? t('bl_h_water') : `${fmt(c, 2)} %`);
  function osmoGeom(w, hh) { const n = D.OSMO_TUBES.length, cw = w / n, tw = Math.min(30, cw * 0.55); return { n, cw, tw, top: 34, bot: hh - 30 }; }
  function osmoDraw() {
    const f = fitCanvas(osmoC); if (!f) return;
    const { ctx, w, h: hh } = f, g = osmoGeom(w, hh);
    ctx.clearRect(0, 0, w, hh);
    // полоски «газетного текста» за пробирками: сквозь лаковую кровь видны, сквозь взвесь — нет
    ctx.fillStyle = 'rgba(60,70,85,.28)';
    for (let y = g.top + 40; y < g.bot - 30; y += 9) for (let x = 6; x < w - 6; x += 17) ctx.fillRect(x, y, 11 + ((x * 7 + y) % 5), 2.2);
    D.OSMO_TUBES.forEach((c, i) => {
      const cx = g.cw * (i + 0.5), x = cx - g.tw / 2, L = g.top + 16, H = g.bot - L, fl = lysis(c);
      // жидкость
      if (osmo.phase === 0) { ctx.fillStyle = 'rgba(220,235,245,.7)'; ctx.fillRect(x, L, g.tw, H); }
      else {
        const p = osmo.phase === 2 ? 1 : osmo.p;
        ctx.fillStyle = `rgba(205,20,45,${0.04 + 0.5 * fl})`; ctx.fillRect(x, L, g.tw, H);
        ctx.fillStyle = 'rgba(50,30,40,.3)'; // «текст» за пробиркой виден сквозь прозрачную жидкость
        for (let y = g.top + 40; y < g.bot - 30; y += 9) for (let xx = 6; xx < w - 6; xx += 17) { const x1 = Math.max(xx, x), x2 = Math.min(xx + 11 + ((xx * 7 + y) % 5), x + g.tw); if (x2 > x1 && y > L) ctx.fillRect(x1, y, x2 - x1, 2.2); }
        // взвесь целых эритроцитов (мутная) оседает: от всей высоты до осадка
        const intact = 1 - fl;
        if (intact > 0.01) {
          const sed = H * 0.1 * intact, susp = lerp(H, sed, p);
          ctx.fillStyle = `rgba(160,24,38,${0.45 + 0.5 * intact})`;
          ctx.fillRect(x, L + H - susp, g.tw, susp);
          ctx.fillStyle = '#7E0F1C'; ctx.fillRect(x, L + H - sed * p, g.tw, sed * p);
        }
      }
      // стекло
      ctx.strokeStyle = osmo.sel === i ? '#E0A93B' : 'rgba(70,90,110,.8)'; ctx.lineWidth = osmo.sel === i ? 3 : 1.5;
      ctx.beginPath(); ctx.moveTo(x, g.top); ctx.lineTo(x, g.bot - g.tw / 2); ctx.arc(cx, g.bot - g.tw / 2, g.tw / 2, Math.PI, 0, true); ctx.lineTo(x + g.tw, g.top); ctx.stroke();
      ctx.fillStyle = '#1B2430'; ctx.font = `${g.cw < 40 ? 10 : 12}px Consolas, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(c === 0 ? 'H₂O' : fmt(c, 2), cx, g.bot + 6);
    });
    ctx.fillStyle = '#56606E'; ctx.font = '12px "Segoe UI", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(lang === 'en' ? 'NaCl, %' : 'NaCl, %', 4, 4);
    if (osmo.phase === 1) ctx.fillText(t('bl_h_settling'), 70, 4);
    microDraw();
  }
  function microDraw() {
    const ctx = microC.getContext('2d'), W = 220, H = 120; ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#F4F1EE'; ctx.fillRect(0, 0, W, H);
    const txt = parts.osmo.querySelector('[data-microt]');
    if (osmo.sel === null || osmo.phase === 0) { txt.textContent = osmo.phase === 0 ? t('bl_h_osmoNeed') : t('bl_h_osmoTask').split('. ').pop(); return; }
    const c = D.OSMO_TUBES[osmo.sel], fl = lysis(c), r = rng(osmo.sel + 3);
    for (let i = 0; i < 9; i++) {
      const x = 28 + (i % 5) * 42 + (r() - 0.5) * 6, y = 34 + Math.floor(i / 5) * 52 + (r() - 0.5) * 6;
      const lysed = r() < fl, swollen = c < 0.85;
      if (lysed) { ctx.strokeStyle = 'rgba(190,60,70,.4)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(x, y, 15, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); }
      else if (swollen && c < 0.55) { const g = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, 14); g.addColorStop(0, '#E9827A'); g.addColorStop(1, '#B8303A'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 13, 0, 6.283); ctx.fill(); }
      else { const g = ctx.createRadialGradient(x, y, 0, x, y, 16); g.addColorStop(0, '#F3C4BC'); g.addColorStop(0.45, '#EBA79B'); g.addColorStop(0.85, '#D2675C'); g.addColorStop(1, '#C65A50'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 16, 0, 6.283); ctx.fill(); }
    }
    txt.textContent = `${t('bl_h_microH', { c: cLabel(c) })}: ${c === 0.9 ? t('bl_h_tubeIso') + '; ' : ''}${t(fl <= 0.02 ? 'bl_h_tubeNone' : fl >= 0.98 ? 'bl_h_tubeFull' : 'bl_h_tubePart')}`;
  }
  function renderOsmo() {
    parts.osmo.querySelector('[data-otask]').textContent = t('bl_h_osmoTask');
    parts.osmo.querySelector('[data-otext]').innerHTML = tr(D.OSMO_TEXT);
    parts.osmo.querySelector('[data-opat]').innerHTML = `<legend>${t('bl_h_patient')}</legend>${D.OSMO_PATIENTS.map((p) => `<label><input type="radio" name="blopat" value="${p.id}" ${osmo.pat === p.id ? 'checked' : ''}>${esc(tr(p))}</label>`).join('')}`;
    parts.osmo.querySelector('[data-obtns]').innerHTML = `<button class="primary" data-oadd ${osmo.phase ? 'disabled' : ''}>${t('bl_h_osmoAdd')}</button><button class="primary" data-owait ${osmo.phase === 1 && !osmo.anim ? '' : 'disabled'}>${t('bl_h_osmoWait')}</button>`;
    const opts = (v) => `<option value="">${t('bl_h_choose')}</option>${D.OSMO_TUBES.map((c) => `<option value="${c}" ${v === String(c) ? 'selected' : ''}>${cLabel(c)}</option>`).join('')}`;
    const P = D.OSMO_PATIENTS.find((x) => x.id === osmo.pat);
    const tubes = D.OSMO_TUBES; const startT = tubes.find((c) => lysis(c) > 0.02), fullT = tubes.find((c) => lysis(c) >= 0.98);
    const chips = ['low', 'norm', 'high'].map((c) => `<label class="${osmo.res ? (c === P.res ? 'right' : c === osmo.concl ? 'wrong' : '') : ''}"><input type="radio" name="blores" value="${c}" ${osmo.concl === c ? 'checked' : ''}>${t(`bl_h_res${c[0].toUpperCase() + c.slice(1)}`)}</label>`).join('');
    parts.osmo.querySelector('[data-oform]').innerHTML = `<label class="bl-field">${t('bl_h_osmoMin')}<select data-omin>${opts(osmo.min)}</select></label>
      <label class="bl-field">${t('bl_h_osmoMax')}<select data-omax>${opts(osmo.max)}</select></label>
      <fieldset class="chips"><legend>${t('bl_h_osmoRes')}</legend>${chips}</fieldset>
      <button class="primary" data-ocheck>${t('check')}</button>
      ${osmo.res ? (osmo.res.need ? `<p class="muted">${t('bl_h_osmoNeed')}</p>` : `<div class="result ${osmo.res.ok ? 'ok' : 'bad'}"><h3>${t(osmo.res.ok ? 'right' : 'wrong')}</h3><p>${t('bl_h_osmoAns', { a: cLabel(startT).replace(' %', ''), b: cLabel(fullT).replace(' %', '') })}</p></div>`) : ''}
      <p class="muted">${t('bl_schematicModel')}</p>`;
    microDraw();
  }
  function osmoCheck() {
    if (osmo.phase < 2) { osmo.res = { need: true }; renderOsmo(); return; }
    const P = D.OSMO_PATIENTS.find((x) => x.id === osmo.pat);
    const startT = D.OSMO_TUBES.find((c) => lysis(c) > 0.02), fullT = D.OSMO_TUBES.find((c) => lysis(c) >= 0.98);
    osmo.res = { ok: +osmo.min === startT && osmo.min !== '' && +osmo.max === fullT && osmo.max !== '' && osmo.concl === P.res };
    renderOsmo();
  }
  function osmoWait() {
    osmo.anim = true; renderOsmo();
    const t0 = performance.now();
    const step = (ts) => {
      osmo.p = clamp((ts - t0) / 2500, 0, 1);
      osmoDraw();
      if (osmo.p < 1 && !parts.osmo.hidden) requestAnimationFrame(step); else { osmo.p = 1; osmo.phase = 2; osmo.anim = false; renderOsmo(); osmoDraw(); }
    };
    requestAnimationFrame(step);
  }
  parts.osmo.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.oadd !== undefined) { osmo.phase = 1; osmo.p = 0; osmo.sel = osmo.sel ?? 0; renderOsmo(); osmoDraw(); }
    else if (b.dataset.owait !== undefined) osmoWait();
    else if (b.dataset.ocheck !== undefined) osmoCheck();
  });
  osmoC.addEventListener('click', (e) => {
    const r = osmoC.getBoundingClientRect(), g = osmoGeom(r.width, r.height);
    const i = Math.floor((e.clientX - r.left) / g.cw); if (i >= 0 && i < g.n) { osmo.sel = i; osmoDraw(); }
  });
  parts.osmo.addEventListener('change', (e) => {
    const el = e.target;
    if (el.name === 'blopat') { osmo.pat = el.value; Object.assign(osmo, { phase: 0, p: 0, res: null, min: '', max: '', concl: null }); renderOsmo(); osmoDraw(); }
    else if (el.name === 'blores') osmo.concl = el.value;
    else if (el.dataset.omin !== undefined) osmo.min = el.value;
    else if (el.dataset.omax !== undefined) osmo.max = el.value;
  });

  /* ---------- вопросы ---------- */
  const hq = quiz(parts.quiz, D.HEMO_QUIZ);

  new ResizeObserver(() => { esrDraw(); hctDraw(); osmoDraw(); pltDraw(); }).observe(sheet);
  onLang(() => { renderCoag(); renderPlt(); renderEsr(); renderHct(); esrDraw(); hctDraw(); renderOsmo(); osmoDraw(); });
  renderCoag(); renderPlt(); newEsr(); newHct(); renderOsmo();
  view.addEventListener('bl-show', () => requestAnimationFrame(() => { esrDraw(); hctDraw(); osmoDraw(); pltDraw(); if (esr.run && !parts.esr.hidden) esrLoop(); }));
  bar.sel('coag');

  hooks.hemo = {
    mode: (m) => bar.sel(m),
    coagFill: (right = true) => { const ids = Object.keys(coag.slots); ids.forEach((k, i) => { coag.slots[k] = right ? k : ids[(i + 1) % ids.length]; }); coag.checked = true; renderCoag(); return parts.coag.querySelector('.result')?.className; },
    coagClick: (chip, slotId) => { parts.coag.querySelector(`[data-chip="${chip}"]`)?.click(); parts.coag.querySelector(`[data-slot="${slotId}"]`)?.click(); return coag.slots[slotId]; },
    deficit: (id) => { coag.def = id; renderCoag(); return { blocked: [...parts.coag.querySelectorAll('.bl-slot.blocked')].map((b) => b.dataset.slot), tests: D.DEFICITS.find((d) => d.id === id).tests }; },
    pltOrder: (right = true) => { plt.seq = right ? D.PLATELET_STEPS.map((_, i) => i) : D.PLATELET_STEPS.map((_, i) => i).reverse(); renderPlt(); return parts.plt.querySelector('.result')?.className; },
    esr: () => ({ ...esr, h60: esrH(60) }), esrRun: () => { esr.t = 60; esr.run = false; renderEsr(); esrDraw(); },
    esrAnswer: (read, concl) => { esr.read = String(read); esr.concl = concl; esrCheck(); return esr.res; },
    hct: () => ({ ...hct }), hctAnswer: (read, concl) => { hct.read = String(read); hct.concl = concl; hctCheck(); return hct.res; },
    osmo: (pat) => { if (pat) { osmo.pat = pat; Object.assign(osmo, { phase: 0, p: 0, res: null, min: '', max: '', concl: null }); } return D.OSMO_TUBES.map((c) => +lysis(c).toFixed(2)); },
    osmoRun: () => { osmo.phase = 2; osmo.p = 1; osmo.sel = 4; renderOsmo(); osmoDraw(); },
    osmoAnswer: (min, max, concl) => { osmo.min = String(min); osmo.max = String(max); osmo.concl = concl; osmoCheck(); return osmo.res; },
    quiz: hq, esrQuiz: eq,
  };
}

/* ===================== Раздел ===================== */
let tabs = null;
export default {
  id: 'blood',
  init(root) {
    const views = {};
    const builders = { groups: buildGroups, count: buildCount, smear: buildSmear, hemo: buildHemo };
    tabs = subTabs(root, 'blood', [{ id: 'groups', key: 'bl_tab_groups' }, { id: 'count', key: 'bl_tab_count' }, { id: 'smear', key: 'bl_tab_smear' }, { id: 'hemo', key: 'bl_tab_hemo' }], (id) => {
      if (!views[id]) { views[id] = h('<div class="bl-view"></div>'); root.append(views[id]); views[id].hidden = false; builders[id](views[id]); }
      Object.entries(views).forEach(([k, v]) => { v.hidden = k !== id; });
      views[id].dispatchEvent(new Event('bl-show'));
    });
    window.__blood = hooks;
  },
  show(sub) { tabs?.select(sub || tabs.current || 'groups'); },
};
