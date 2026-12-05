(() => {
  const hero = document.querySelector('.hero-copy');
  if (!hero) return;
  const heading = hero.querySelector('.hero-rotator');
  const headlines = Array.from(hero.querySelectorAll('.hero-rotator .hl'));
  const descriptions = Array.from(hero.querySelectorAll('.hero-description'));
  if (!heading || headlines.length < 2 || headlines.length !== descriptions.length) return;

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
    heading.setAttribute('aria-label', headlines[index].textContent.trim());
  }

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
    schedule();
  });

  show(0);
  schedule();
})();
