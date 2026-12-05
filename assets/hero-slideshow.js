(() => {
  const hero = document.querySelector('.hero-copy');
  if (!hero) return;
  const heading = hero.querySelector('.hero-rotator');
  const headlines = Array.from(hero.querySelectorAll('.hero-rotator .hl'));
  const descriptions = Array.from(hero.querySelectorAll('.hero-description'));
  const controls = hero.querySelector('.hero-slideshow-controls');
  const dots = Array.from(hero.querySelectorAll('[data-hero-slide]'));
  const toggle = hero.querySelector('#headline-pause');
  if (!heading || !controls || !toggle || headlines.length < 2 ||
      headlines.length !== descriptions.length || headlines.length !== dots.length) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let paused = motion.matches;
  let hovered = false;
  let focused = false;
  let timer = null;

  function stop() {
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
  }

  function schedule() {
    stop();
    if (paused || hovered || focused || document.hidden) return;
    timer = window.setTimeout(() => {
      show(index + 1);
      schedule();
    }, 10000);
  }

  function show(next) {
    index = (next + headlines.length) % headlines.length;
    [headlines, descriptions].forEach(items => {
      items.forEach((item, position) => {
        const active = position === index;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-hidden', String(!active));
      });
    });
    dots.forEach((dot, position) => {
      dot.classList.toggle('is-active', position === index);
      if (position === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    heading.setAttribute('aria-label', headlines[index].textContent.trim());
  }

  function updateToggle() {
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'Resume slides' : 'Pause slides';
  }

  dots.forEach((dot, position) => {
    dot.addEventListener('click', () => {
      show(position);
      schedule();
    });
    dot.addEventListener('keydown', event => {
      let target = position;
      if (event.key === 'ArrowRight') target = (position + 1) % dots.length;
      else if (event.key === 'ArrowLeft') target = (position - 1 + dots.length) % dots.length;
      else if (event.key === 'Home') target = 0;
      else if (event.key === 'End') target = dots.length - 1;
      else return;
      event.preventDefault();
      show(target);
      dots[target].focus();
      schedule();
    });
  });

  toggle.addEventListener('click', () => {
    paused = !paused;
    updateToggle();
    schedule();
  });
  hero.addEventListener('mouseenter', () => { hovered = true; stop(); });
  hero.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  hero.addEventListener('focusin', () => { focused = true; stop(); });
  hero.addEventListener('focusout', event => {
    focused = hero.contains(event.relatedTarget);
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', event => {
    paused = event.matches;
    updateToggle();
    schedule();
  });

  controls.hidden = false;
  show(0);
  updateToggle();
  schedule();
})();
