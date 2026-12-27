(() => {
  const previews = document.querySelectorAll('.project-film video');
  // The poster and the enclosing video link also work without autoplay.
  if (!previews.length || !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function prepare(video) {
    if (video.hasAttribute('src')) return;
    video.preload = 'auto';
    video.src = video.closest('.project-film').href;
  }

  // Keep even previews just below the fold poster-only until the first scroll.
  function prefetchNearby() {
    const nearby = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        prepare(target);
        nearby.unobserve(target);
      }
    }, { rootMargin: '200px 0px' });
    for (const video of previews) {
      if (video.isConnected && !video.hasAttribute('src')) nearby.observe(video);
    }
  }
  if (window.scrollY > 0) prefetchNearby();
  else window.addEventListener('scroll', prefetchNearby, { once: true, passive: true });

  const visible = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        prepare(target);
        target.play().catch(() => {}); // Manual playback remains available in the viewer.
      } else if (!target.paused) {
        target.pause();
      }
    }
  });

  for (const video of previews) visible.observe(video);
})();
