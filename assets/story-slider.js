(() => {
  'use strict';
  const root = document.querySelector('[data-story-slider]');
  if (!root) return;
  const slides = [...root.querySelectorAll('[data-slide]')];
  const controls = root.querySelector('.story-slider-controls');
  const dots = [...root.querySelectorAll('[data-slide-to]')];
  const toggle = root.querySelector('[data-slide-toggle]');
  const counter = root.querySelector('[data-slide-counter]');
  const status = root.querySelector('[data-slide-status]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (slides.length < 2 || !controls || !toggle) return;
  let current = 0;
  let timer;
  let request = 0;
  let paused = reduced.matches || Boolean(navigator.connection?.saveData);
  let focused = false;
  let hovered = false;
  let visible = true;
  let focusedPlay = false;
  const delay = 8000;

  function load(slide) {
    if (slide.dataset.srcset) {
      slide.srcset = slide.dataset.srcset;
      delete slide.dataset.srcset;
    }
    if (slide.dataset.src) {
      slide.src = slide.dataset.src;
      delete slide.dataset.src;
    }
    if (slide.complete && slide.naturalWidth) return Promise.resolve();
    return new Promise((resolve, reject) => {
      slide.addEventListener('load', resolve, { once: true });
      slide.addEventListener('error', reject, { once: true });
    });
  }
  function schedule() {
    clearTimeout(timer);
    if (paused || hovered || (focused && !focusedPlay) || !visible || document.hidden) return;
    timer = setTimeout(() => show(current + 1, false), delay);
  }
  function update() {
    dots.forEach((dot, i) => {
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    counter.textContent = `${current + 1} / ${slides.length}`;
    toggle.textContent = paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-label', paused ? 'Play image slideshow' : 'Pause image slideshow');
  }
  async function show(index, manual = true) {
    clearTimeout(timer);
    if (manual) { paused = true; focusedPlay = false; }
    update();
    const ticket = ++request;
    const next = (index + slides.length) % slides.length;
    try {
      await load(slides[next]);
      if (ticket !== request) return;
      if (!manual && (paused || hovered || (focused && !focusedPlay) || !visible || document.hidden)) {
        schedule();
        return;
      }
      slides[current].classList.remove('is-current');
      slides[next].classList.add('is-current');
      current = next;
      update();
      if (manual) status.textContent = `Image ${current + 1} of ${slides.length}: ${slides[current].dataset.label}`;
    } catch {
      if (ticket !== request) return;
      paused = true;
      update();
      if (manual) status.textContent = 'This image could not load. The current photograph is still displayed.';
    }
    schedule();
  }
  root.querySelector('[data-slide-prev]').addEventListener('click', () => show(current - 1));
  root.querySelector('[data-slide-next]').addEventListener('click', () => show(current + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)));
  toggle.addEventListener('click', () => {
    paused = !paused;
    focusedPlay = !paused;
    update();
    schedule();
  });
  controls.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  root.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    schedule();
  });
  root.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  root.addEventListener('focusin', event => {
    focused = true;
    if (event.target !== toggle) { paused = true; focusedPlay = false; update(); }
    schedule();
  });
  root.addEventListener('focusout', event => {
    if (root.contains(event.relatedTarget)) return;
    focused = false;
    focusedPlay = false;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => {
    if (reduced.matches) { paused = true; update(); }
    schedule();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      schedule();
    }, { threshold: 0.15 }).observe(root);
  }
  let touch;
  root.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || event.target.closest('a,button')) return;
    touch = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }, { passive: true });
  root.addEventListener('pointerup', event => {
    if (!touch || touch.id !== event.pointerId) return;
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    touch = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
  root.addEventListener('pointercancel', () => { touch = null; }, { passive: true });
  controls.hidden = false;
  update();
  schedule();
})();
