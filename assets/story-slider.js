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
  const heading = root.querySelector('[data-slide-heading]');
  const description = root.querySelector('[data-slide-description]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (slides.length < 2 || !controls || !toggle || !heading || !description) return;
  const messages = slides.map(slide => ({
    headline: JSON.parse(slide.dataset.headline),
    description: slide.dataset.description
  }));
  let current = 0;
  let timer;
  let request = 0;
  let paused = reduced.matches || Boolean(navigator.connection?.saveData);
  let visible = true;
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
    if (paused || !visible || document.hidden) return;
    timer = setTimeout(() => show(current + 1, false), delay);
  }
  function update() {
    dots.forEach((dot, i) => {
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    counter.textContent = `${current + 1} / ${slides.length}`;
    toggle.textContent = paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
  }
  function updateMessage() {
    const message = messages[current];
    heading.replaceChildren(...message.headline.map(line => {
      const span = document.createElement('span');
      span.textContent = line;
      return span;
    }));
    description.textContent = message.description;
  }
  function prepareNext() {
    if (!navigator.connection?.saveData) load(slides[(current + 1) % slides.length]).catch(() => {});
  }
  async function show(index, manual = true) {
    clearTimeout(timer);
    update();
    const ticket = ++request;
    const next = (index + slides.length) % slides.length;
    try {
      await load(slides[next]);
      if (ticket !== request) return;
      if (!manual && (paused || !visible || document.hidden)) {
        schedule();
        return;
      }
      slides[current].classList.remove('is-current');
      slides[next].classList.add('is-current');
      current = next;
      updateMessage();
      update();
      if (manual) status.textContent = `Slide ${current + 1} of ${slides.length}: ${messages[current].headline.join(' ')} ${messages[current].description}`;
      prepareNext();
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
    update();
    schedule();
  });
  controls.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    paused = true;
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  root.addEventListener('focusin', event => {
    // Keyboard users can read and navigate without automatic changes.
    // A pointer resting over the hero does not interrupt rotation.
    if (!event.target.matches(':focus-visible')) return;
    paused = true;
    update();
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
  prepareNext();
  schedule();
})();
