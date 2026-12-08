// Язык интерфейса: русский / английский. Каждый раздел добавляет свои строки через addStrings().
// Латинские названия не переводятся. Тексты составил Claude — проверить преподавателю.

export const STR = {
  ru: {
    title: 'Physiologia — тренажёр по нормальной физиологии',
    brandSub: 'практикум по нормальной физиологии',
    tab_heart: 'Сердце и ЭКГ', tab_excit: 'Возбудимые ткани', tab_neuro: 'Нервная система', tab_resp: 'Дыхание', tab_blood: 'Кровь', tab_circ: 'Давление и почки',
    about: 'Об источниках', close: 'Закрыть', langAria: 'Язык',
    aboutHtml: `<p>Учебный тренажёр для внутреннего использования. Все изображения <b>схематичные</b> и нарисованы программой.</p>
      <p>Названия, описания, задачи и ответы составлены Claude (ИИ) и <b>ждут проверки преподавателем</b>. Их легко поправить: они лежат в файлах <code>js/data/*.js</code>.</p>
      <p>Кривые (ЭКГ, давление, спирограмма) — <b>модели</b>, рассчитанные программой, а не записи пациентов. 3D-движок: three.js (MIT). Шрифты и иконки лежат в самом сайте (список ниже), интернет не нужен.</p>`,
    // микроскоп
    objective: 'Объектив', oilAdd: 'Капнуть иммерсионное масло', oilOn: 'Иммерсионное масло нанесено',
    fineFocus: 'Микровинт', focusUp: 'Микровинт вверх', focusDown: 'Микровинт вниз', sharpness: 'Резкость',
    scopeAria: 'Поле зрения микроскопа. Перетаскивайте, чтобы двигать препарат; колесо мыши или PgUp/PgDn — микровинт; стрелки — двигать препарат; 1, 2, 3 — объективы.',
    stNeedOil: 'Объектив ×100 — иммерсионный: без масла изображение мутное.',
    stBlur: 'Не в фокусе: крутите микровинт (кнопки ▲▼, колесо мыши или ползунок).',
    stSharp: 'Резко. Перетаскивайте препарат, чтобы осмотреть разные поля.',
    scopeKeys: 'Перетащить — двигать препарат · двойной щелчок — центр поля · колесо — микровинт',
    secError: 'Раздел не загрузился. Обновите страницу; если не помогло — сообщите преподавателю.',
    right: 'Верно', wrong: 'Неверно', next: 'Дальше', check: 'Проверить', again: 'Заново', score: 'Счёт',
    schematic: 'Рисунок схематичный.',
    foot: 'Изображения схематичные и нарисованы программой. Тексты составлены для проверки преподавателем. Для внутреннего учебного использования.',
  },
  en: {
    title: 'Physiologia — human physiology trainer',
    brandSub: 'human physiology practical',
    tab_heart: 'Heart & ECG', tab_excit: 'Excitable tissues', tab_neuro: 'Nervous system', tab_resp: 'Respiration', tab_blood: 'Blood', tab_circ: 'Blood pressure & kidney',
    about: 'About sources', close: 'Close', langAria: 'Language',
    aboutHtml: `<p>A teaching trainer for internal use. All images are <b>schematic</b> and drawn by the program.</p>
      <p>Names, descriptions, problems and answers were written by Claude (AI) and are <b>awaiting review by a teacher</b>. They are easy to fix in the <code>js/data/*.js</code> files.</p>
      <p>Curves (ECG, pressure, spirogram) are <b>models</b> computed by the program, not patient recordings. 3D engine: three.js (MIT). Fonts and icons are bundled with the site (listed below), no internet needed.</p>`,
    objective: 'Objective', oilAdd: 'Add immersion oil', oilOn: 'Immersion oil applied',
    fineFocus: 'Fine focus', focusUp: 'Fine focus up', focusDown: 'Fine focus down', sharpness: 'Sharpness',
    scopeAria: 'Microscope field of view. Drag to move the slide; mouse wheel or PgUp/PgDn — fine focus; arrows — move the slide; 1, 2, 3 — objectives.',
    stNeedOil: 'The ×100 objective is an oil-immersion lens: without oil the image is blurred.',
    stBlur: 'Out of focus: turn the fine focus (▲▼ buttons, mouse wheel or slider).',
    stSharp: 'In focus. Drag the slide to look at different fields.',
    scopeKeys: 'Drag — move the slide · double-click — centre the field · wheel — fine focus',
    secError: 'This section failed to load. Reload the page; if that does not help, tell your teacher.',
    right: 'Correct', wrong: 'Wrong', next: 'Next', check: 'Check', again: 'Start again', score: 'Score',
    schematic: 'Schematic drawing.',
    foot: 'Images are schematic and drawn by the program. Texts were drafted for teacher review. For internal teaching use only.',
  },
};

/** Раздел добавляет свои строки: addStrings({ключ: 'по-русски'}, {ключ: 'in English'}). */
export function addStrings(ru, en) { Object.assign(STR.ru, ru); Object.assign(STR.en, en); }

export let lang = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'ru') return q;
  try { return localStorage.getItem('phys-lang') === 'en' ? 'en' : 'ru'; } catch { return 'ru'; }
})();

/** Строка на текущем языке с подстановкой {x}. Если значение не строка (массив) — возвращается как есть. */
export function t(key, vars = {}) {
  const s = STR[lang][key] ?? STR.ru[key] ?? key;
  if (typeof s !== 'string') return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}
/** Поле объекта данных на текущем языке: tr(o) → o.en ?? o.ru; tr(o, 'note') → o.noteEn ?? o.note. */
export const tr = (o, field = '') => (field ? (lang === 'en' ? o[`${field}En`] ?? o[field] : o[field]) : (lang === 'en' ? o.en ?? o.ru : o.ru));

const listeners = [];
/** Подписка на смену языка (перерисовать свой раздел). */
export const onLang = (fn) => listeners.push(fn);

/** Перевести статичную разметку: data-i18n (текст), data-i18n-html, data-i18n-aria, data-i18n-title. */
export function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); });
}

export function setLang(l) {
  lang = l;
  try { localStorage.setItem('phys-lang', l); } catch { /* приватный режим */ }
  document.documentElement.lang = l;
  document.title = t('title');
  applyStatic();
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  listeners.forEach((fn) => fn(l));
}

export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
