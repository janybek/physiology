// Общий виртуальный микроскоп для разделов «Деление» и «Паразиты».
// Препарат — набор объектов в микрометрах; как рисовать объект, решает раздел (функция draw).
import { t, onLang } from './i18n.js';

/**
 * Микроскоп на canvas.
 * setSample({ items, draw, bg, world, field, defaultObj, start, focusTarget })
 *   items  — [{ x, y, a?, r? ... }] в мкм; r — радиус «попадания» для щелчка (pick)
 *   draw   — (ctx, item, pxPerUm) => рисует объект в его системе координат (уже сдвинуто в x,y и повёрнуто на a)
 *   bg     — цвет фона препарата
 *   world  — препарат занимает квадрат ±world мкм
 *   field  — радиус поля зрения (мкм) для объективов {10: 450, 40: 112, 100: 45}
 */
export class Microscope {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.opts = opts;
    this.items = [];
    this.draw = () => {};
    this.bg = '#EEEEE8';
    this.world = 300;
    this.field = { 10: 450, 40: 112, 100: 45 };
    this.obj = 40;
    this.oil = false;
    this.focus = 0.5;
    this.focusTarget = 0.5;
    this.panX = 0; this.panY = 0;
    this.dirty = true;
    this.marks = [];          // отметки студента: [{x, y, color}]
    new ResizeObserver(() => this.invalidate()).observe(canvas);
    this.#bindPointer();
    const tick = () => { if (this.dirty) { this.dirty = false; this.#render(); } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  setSample({ items, draw, bg, world, field, defaultObj, start, focusTarget } = {}) {
    if (items) this.items = items;
    if (draw) this.draw = draw;
    if (bg) this.bg = bg;
    if (world) this.world = world;
    if (field) this.field = field;
    if (defaultObj) this.obj = defaultObj;
    this.marks = [];
    const s = start ?? this.items[Math.floor(Math.random() * this.items.length)] ?? { x: 0, y: 0 };
    this.panX = s.x; this.panY = s.y;
    this.focusTarget = focusTarget ?? 0.3 + Math.random() * 0.4;
    this.invalidate();
    this.opts.onChange?.();
  }
  setObjective(o) { this.obj = o; this.invalidate(); this.opts.onChange?.(); }
  setOil(v) { this.oil = v; this.invalidate(); this.opts.onChange?.(); }
  setFocus(v) { this.focus = Math.min(1, Math.max(0, v)); this.invalidate(); this.opts.onChange?.(); }
  get needsOil() { return this.obj === 100 && !this.oil; }
  get sharp() { return Math.abs(this.focus - this.focusTarget) < 0.06 && !this.needsOil; }
  get sharpness() { const v = Math.max(0, 1 - Math.abs(this.focus - this.focusTarget) / 0.3); return this.needsOil ? v * 0.15 : v; }
  invalidate() { this.dirty = true; }
  panBy(fx, fy) {
    const f = this.field[this.obj];
    this.panX = Math.max(-this.world, Math.min(this.world, this.panX + fx * f));
    this.panY = Math.max(-this.world, Math.min(this.world, this.panY + fy * f));
    this.invalidate();
  }
  /** Экранная точка → координаты препарата (мкм). */
  toWorld(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    const s = this.#scale() / devicePixelRatio;
    return { x: this.panX + (clientX - r.left - r.width / 2) / s, y: this.panY + (clientY - r.top - r.height / 2) / s };
  }
  /** Объект под точкой экрана (по полю r объекта) или null. */
  pick(clientX, clientY) {
    const p = this.toWorld(clientX, clientY);
    let best = null, bd = Infinity;
    for (const o of this.items) {
      if (!o.r) continue;
      const d = Math.hypot(o.x - p.x, o.y - p.y);
      if (d < o.r && d < bd) { best = o; bd = d; }
    }
    return best;
  }

  #bindPointer() {
    const c = this.canvas;
    let drag = null;
    c.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; c.setPointerCapture?.(e.pointerId); });
    c.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const s = this.#scale() / devicePixelRatio;
      this.panX = Math.max(-this.world, Math.min(this.world, this.panX - (e.clientX - drag.x) / s));
      this.panY = Math.max(-this.world, Math.min(this.world, this.panY - (e.clientY - drag.y) / s));
      drag.x = e.clientX; drag.y = e.clientY;
      this.invalidate();
    });
    const end = (e) => {
      if (drag && e.type === 'pointerup' && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6 && performance.now() - drag.t < 500) {
        this.opts.onPick?.(this.pick(e.clientX, e.clientY), this.toWorld(e.clientX, e.clientY));
      }
      drag = null;
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('dblclick', (e) => {
      const p = this.toWorld(e.clientX, e.clientY);
      this.panX = Math.max(-this.world, Math.min(this.world, p.x));
      this.panY = Math.max(-this.world, Math.min(this.world, p.y));
      this.invalidate();
    });
    c.addEventListener('wheel', (e) => { e.preventDefault(); this.setFocus(this.focus - e.deltaY * 0.0006); }, { passive: false });
  }

  #scale() {
    const R = Math.min(this.canvas.width, this.canvas.height) / 2 - 4 * devicePixelRatio;
    return R / this.field[this.obj];
  }

  #render() {
    const c = this.canvas, ctx = this.ctx, dpr = devicePixelRatio;
    const w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
    if (w < 20 || h < 20) return; // вкладка скрыта; перерисуем, когда появится
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 4 * dpr, s = R / this.field[this.obj];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = this.bg; ctx.fillRect(0, 0, w, h);
    const blur = Math.abs(this.focus - this.focusTarget) * 16 * dpr + (this.needsOil ? 6 * dpr : 0);
    ctx.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none';
    ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-this.panX, -this.panY);
    const view = this.field[this.obj] * 1.1;
    for (const o of this.items) {
      const ext = o.ext ?? o.r ?? 40;
      if (Math.abs(o.x - this.panX) > view + ext || Math.abs(o.y - this.panY) > view + ext) continue;
      ctx.save(); ctx.translate(o.x, o.y); if (o.a) ctx.rotate(o.a);
      try { this.draw(ctx, o, s); } catch (err) { console.error(err); }
      ctx.restore();
    }
    ctx.filter = 'none';
    for (const m of this.marks) {
      ctx.strokeStyle = m.color ?? '#E0662B'; ctx.lineWidth = 2.5 / s;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r ?? 10 / s * dpr, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, R * 0.55, cx, cy, R);
    g.addColorStop(0, 'rgba(20,16,28,0)'); g.addColorStop(1, 'rgba(20,16,28,0.42)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

/**
 * Готовый микроскоп с ручками управления.
 * createScope(container, { objectives: [10, 40, 100], oil: false, onPick })
 * → { scope, el } ; разметку раздел вставлять не должен — она строится здесь.
 */
export function createScope(container, { objectives = [10, 40, 100], oil = false, onPick } = {}) {
  const el = document.createElement('div');
  el.className = 'scope';
  el.innerHTML = `
    <div class="eyepiece"><canvas tabindex="0"></canvas></div>
    <div class="knobs">
      <div class="knob-group" role="group">
        <span class="knob-label" data-k="objective"></span>
        ${objectives.map((o) => `<button class="obj" data-o="${o}">×${o}</button>`).join('')}
      </div>
      ${objectives.includes(100) ? '<button class="oil" data-oil></button>' : ''}
      <div class="focus">
        <span class="knob-label" data-k="fineFocus"></span>
        <div class="focus-row">
          <button class="fbtn" data-fstep="-1">▼</button>
          <input type="range" min="0" max="1" step="0.005" value="0.5" data-focus>
          <button class="fbtn" data-fstep="1">▲</button>
        </div>
        <div class="sharp"><span data-k="sharpness"></span><span class="sharp-track"><i data-sharp></i></span></div>
      </div>
      <p class="scope-status" data-status aria-live="polite"></p>
      <p class="scope-keys" data-k="scopeKeys"></p>
    </div>`;
  container.append(el);
  const canvas = el.querySelector('canvas');
  const focus = el.querySelector('[data-focus]');
  const oilBtn = el.querySelector('[data-oil]');
  const status = el.querySelector('[data-status]');
  const bar = el.querySelector('[data-sharp]');
  const scope = new Microscope(canvas, { onChange: () => refresh(), onPick });
  scope.setOil(oil);

  function refresh() {
    focus.value = scope.focus;
    el.querySelectorAll('.obj').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.o === scope.obj)));
    if (oilBtn) {
      oilBtn.setAttribute('aria-pressed', String(scope.oil));
      oilBtn.textContent = scope.oil ? t('oilOn') : t('oilAdd');
      oilBtn.classList.toggle('nudge', scope.needsOil);
    }
    const key = scope.needsOil ? 'stNeedOil' : !scope.sharp ? 'stBlur' : 'stSharp';
    status.textContent = t(key);
    status.classList.toggle('warn', key !== 'stSharp');
    bar.style.width = `${Math.round(scope.sharpness * 100)}%`;
    bar.classList.toggle('ok', scope.sharp);
  }
  function relabel() {
    el.querySelectorAll('[data-k]').forEach((x) => { x.textContent = t(x.dataset.k); });
    canvas.setAttribute('aria-label', t('scopeAria'));
    el.querySelector('.knob-group').setAttribute('aria-label', t('objective'));
    el.querySelector('[data-fstep="-1"]').setAttribute('aria-label', t('focusDown'));
    el.querySelector('[data-fstep="1"]').setAttribute('aria-label', t('focusUp'));
    focus.setAttribute('aria-label', t('fineFocus'));
    refresh();
  }
  const nudge = (d) => scope.setFocus(scope.focus + d);
  el.querySelectorAll('.obj').forEach((b) => b.addEventListener('click', () => scope.setObjective(+b.dataset.o)));
  oilBtn?.addEventListener('click', () => scope.setOil(!scope.oil));
  focus.addEventListener('input', () => scope.setFocus(+focus.value));
  el.querySelectorAll('[data-fstep]').forEach((b) => {
    let timer = null;
    const stop = () => { clearInterval(timer); timer = null; };
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const d = +b.dataset.fstep * 0.006;
      nudge(d); timer = setInterval(() => nudge(d), 60);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, stop));
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nudge(+b.dataset.fstep * 0.01); } });
  });
  canvas.addEventListener('keydown', (e) => {
    const k = e.key;
    const pan = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.25], ArrowDown: [0, 0.25] }[k];
    if (pan) scope.panBy(...pan);
    else if (k === 'PageUp' || k === '+' || k === '=') nudge(0.01);
    else if (k === 'PageDown' || k === '-') nudge(-0.01);
    else if (/^[1-3]$/.test(k) && objectives[+k - 1]) scope.setObjective(objectives[+k - 1]);
    else if ((k === 'o' || k === 'O' || k === 'щ' || k === 'Щ') && oilBtn) scope.setOil(!scope.oil);
    else return;
    e.preventDefault();
  });
  onLang(relabel);
  relabel();
  return { scope, el, refresh };
}
