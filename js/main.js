// Каркас сайта: вкладки разделов, язык, «Об источниках».
// Каждый раздел — модуль js/sec/<id>.js: export default { id, init(root), show?() }.
// init вызывается один раз при первом открытии вкладки; root — пустой <main> раздела.
import { t, lang, setLang, applyStatic } from './i18n.js';
import heart from './sec/heart.js';
import excit from './sec/excit.js';
import neuro from './sec/neuro.js';
import resp from './sec/resp.js';
import blood from './sec/blood.js';
import circ from './sec/circ.js';

const SECTIONS = [heart, excit, neuro, resp, blood, circ];
const started = new Set();

applyStatic();
document.title = t('title');
document.documentElement.lang = lang;
document.querySelectorAll('[data-lang]').forEach((b) => {
  b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  b.addEventListener('click', () => setLang(b.dataset.lang));
});

const nav = document.getElementById('tabs');
const pages = document.getElementById('pages');
for (const s of SECTIONS) {
  const b = document.createElement('button');
  b.className = 'tab'; b.setAttribute('role', 'tab'); b.dataset.page = s.id; b.dataset.i18n = `tab_${s.id}`;
  b.textContent = t(`tab_${s.id}`);
  b.addEventListener('click', () => { location.hash = s.id; });
  nav.append(b);
  const m = document.createElement('main');
  m.className = 'page'; m.id = `page-${s.id}`; m.hidden = true;
  pages.append(m);
}

function show(id) {
  // адрес вида #genetics/pedigree: раздел и подраздел
  const [secId, sub] = id.split('/');
  const s = SECTIONS.find((x) => x.id === secId) ?? SECTIONS[0];
  document.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.page === s.id)));
  nav.querySelector(`[data-page="${s.id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  for (const x of SECTIONS) document.getElementById(`page-${x.id}`).hidden = x !== s;
  document.body.dataset.page = s.id;
  const root = document.getElementById(`page-${s.id}`);
  if (!started.has(s.id)) {
    started.add(s.id);
    try { s.init(root); } catch (e) { console.error(e); root.textContent = String(e); }
  }
  s.show?.(sub);
}
addEventListener('hashchange', () => show(location.hash.slice(1)));
show(location.hash.slice(1));

const dlg = document.getElementById('aboutDlg');
document.getElementById('aboutBtn').addEventListener('click', () => dlg.showModal());
document.getElementById('aboutClose').addEventListener('click', () => dlg.close());

window.__phys = { setLang, show };
