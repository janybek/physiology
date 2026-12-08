// Общие кусочки интерфейса для разделов.
import { t, onLang } from './i18n.js';

/**
 * Подвкладки раздела. items: [{ id, key }] (key — строка i18n).
 * Возвращает { el, select(id) }. onSwitch(id) вызывается при выборе.
 * Выбор отражается в адресе: #<раздел>/<подвкладка>.
 */
export function subTabs(root, secId, items, onSwitch) {
  const el = document.createElement('nav');
  el.className = 'subtabs';
  el.setAttribute('role', 'tablist');
  for (const it of items) {
    const b = document.createElement('button');
    b.setAttribute('role', 'tab'); b.dataset.id = it.id; b.dataset.key = it.key;
    b.addEventListener('click', () => { history.replaceState(null, '', `#${secId}/${it.id}`); select(it.id); });
    el.append(b);
  }
  root.append(el);
  let cur = null;
  function relabel() { el.querySelectorAll('button').forEach((b) => { b.textContent = t(b.dataset.key); }); }
  function select(id) {
    if (!items.some((x) => x.id === id)) id = items[0].id;
    el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.id === id)));
    if (cur !== id) { cur = id; onSwitch(id); }
  }
  onLang(relabel); relabel();
  return { el, select, get current() { return cur; } };
}

/** Строка счёта: «Верно: 3 из 5». */
export function scoreText(ok, done) { return `${t('score')}: <b>${ok}</b> / ${done}`; }

/** Создать элемент из HTML-строки. */
export function h(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }
