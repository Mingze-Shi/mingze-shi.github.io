(() => {
  const lang = document.querySelector('.lang');
  function preserveSection() {
    lang.hash = location.hash;
  }
  preserveSection();
  window.addEventListener('hashchange', preserveSection);

  // Ordinary links keep working when this page is opened directly from disk.
  if (location.protocol === 'file:' && document.querySelector('.download')) {
    const fallback = document.createElement('script');
    fallback.src = new URL('assets/offline-documents.js', document.currentScript.src).href;
    document.head.append(fallback);
  }
  if (/^https?:$/.test(location.protocol)) {
    document.querySelectorAll('a[href*="index.html"]').forEach(a => {
      if (a.origin === location.origin && a.pathname.endsWith('/index.html')) {
        a.pathname = a.pathname.slice(0, -10);
      }
    });
    // Revalidate the bookmarked URL in the background when entering a versioned gallery.
    const album = document.querySelector('link[rel="canonical"]');
    if (album && document.body.classList.contains('page-moments') && new URLSearchParams(location.search).has('v')) {
      fetch(album.href, { mode: 'same-origin', cache: 'no-cache', priority: 'low' }).catch(() => {});
    }
  }

  const viewer = document.querySelector('#viewer');
  const copy = document.querySelector('.copy-id');
  if (copy) {
    const id = document.querySelector('.wechat-id');
    const label = copy.textContent;
    let reset;
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(id.textContent);
        copy.textContent = copy.dataset.copied;
      } catch {
        const range = document.createRange();
        range.selectNodeContents(id);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = copy.dataset.select;
      }
      clearTimeout(reset);
      reset = setTimeout(() => { copy.textContent = label; }, 2000);
    });
  }

  const figure = document.querySelector('#figure-viewer');
  if (figure && figure.showModal) {
    const image = figure.querySelector('img');
    document.querySelectorAll('.diagram, .avatar').forEach(link => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey || event.button !== 0) return;
        event.preventDefault();
        figure.querySelector('#figure-name').textContent = link.dataset.name;
        const preview = link.querySelector('video');
        // Keep the full diagram accessible while the demonstration plays.
        figure.querySelector('a').href = preview ? preview.poster : link.href;
        if (preview) {
          const player = document.createElement('video');
          player.controls = player.muted = player.loop = player.playsInline = true;
          player.poster = preview.poster;
          player.src = link.href;
          player.setAttribute('aria-label', preview.getAttribute('aria-label'));
          image.replaceWith(player);
          figure.addEventListener('close', () => {
            player.pause();
            player.replaceWith(image);
          }, { once: true });
          figure.showModal();
          player.play().catch(() => {});
          return;
        }
        image.src = link.href;
        image.alt = link.querySelector('img').alt;
        figure.showModal();
      });
    });
    figure.querySelector('button').addEventListener('click', () => figure.close());
    figure.addEventListener('click', event => {
      if (event.target === figure || event.target === image) figure.close();
    });
  }
  if (!viewer || !viewer.showModal) return;
  const photos = JSON.parse(document.querySelector('#photo-list').textContent);
  const current = viewer.querySelector('img');
  const caption = viewer.querySelector('span');
  let index = 0;
  function showPhoto(n) {
    index = (n + photos.length) % photos.length;
    const [src, label, alt] = photos[index];
    current.src = src;
    current.alt = alt;
    caption.textContent = label + ' · ' + (index+1) + ' / ' + photos.length;
  }
  document.querySelectorAll('[data-index]').forEach(a => {
    a.addEventListener('click', event => {
      if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey || event.button !== 0) return;
      event.preventDefault();
      showPhoto(Number(a.dataset.index));
      viewer.showModal();
    });
  });
  viewer.addEventListener('click', event => {
    const action = event.target.dataset.act;
    if (action === 'close' || event.target === viewer) viewer.close();
    if (action === 'prev') showPhoto(index-1);
    if (action === 'next') showPhoto(index+1);
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') showPhoto(index+1);
    if (event.key === 'ArrowLeft') showPhoto(index-1);
  });
  let start;
  current.addEventListener('touchstart',event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  current.addEventListener('touchend',event => {
    if (!start || event.touches.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(end.clientY - start.clientY)*1.5) showPhoto(index + (dx<0 ? 1 : -1));
    start = null;
  }, {passive:true});
})();
