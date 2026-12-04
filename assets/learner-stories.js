(() => {
  const section = document.getElementById('learner-stories');
  if (!section) return;

  const players = Array.from(document.querySelectorAll('main video'));
  players.forEach((player) => {
    player.addEventListener('play', () => {
      players.forEach((other) => {
        if (other !== player && !other.paused) other.pause();
      });
    });
  });

  section.querySelectorAll('video').forEach((player) => {
    const article = player.closest('article');
    const fallback = article.querySelector('[data-video-fallback]');
    const play = article.querySelector('[data-story-play]');
    const label = article.querySelector('h3').textContent;
    const kind = article.dataset.videoKind === 'overview' ? 'overview' : 'story';
    play.hidden = false;
    play.addEventListener('click', () => {
      player.play().catch(() => { fallback.hidden = false; });
    });
    player.addEventListener('play', () => { play.hidden = true; });
    player.addEventListener('pause', () => {
      play.hidden = false;
      play.textContent = player.ended ? 'Watch again' : `Continue ${kind}`;
      play.setAttribute('aria-label', `${play.textContent}: ${label}`);
    });
    player.addEventListener('ended', () => {
      play.hidden = false;
      play.textContent = 'Watch again';
      play.setAttribute('aria-label', `Watch again: ${label}`);
    });
    const showFallback = () => { fallback.hidden = false; play.hidden = true; };
    player.addEventListener('error', showFallback);
    player.querySelector('source').addEventListener('error', showFallback);
  });
})();
