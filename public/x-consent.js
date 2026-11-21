/* Optional, same-browser X ad measurement. Loaded only when the build flag is on. */
(() => {
  const cookie = 'vibe_x_click';
  const attrs = '; Path=/; Domain=.vibecodingforadults.com; Secure; SameSite=Lax';
  function clear() { document.cookie = `${cookie}=${attrs}; Max-Age=0`; }
  document.querySelectorAll('[data-x-withdraw]').forEach((button) => {
    button.addEventListener('click', () => {
      clear();
      const status = document.querySelector('[data-x-withdraw-status]');
      if (status) status.textContent = 'Your X ad measurement choice has been withdrawn.';
    });
  });
  if (location.hostname !== 'vibecodingforadults.com' || location.pathname !== '/') return;
  const values = new URLSearchParams(location.search).getAll('twclid');
  if (values.length !== 1 || !/^[A-Za-z0-9_-]{1,256}$/.test(values[0])) return;
  const notice = document.createElement('aside');
  notice.setAttribute('aria-label', 'Optional ad measurement');
  notice.style.cssText = 'position:fixed;z-index:1000;bottom:1rem;right:1rem;left:1rem;width:auto;max-width:26rem;margin-left:auto;box-sizing:border-box;padding:1rem;background:#fff9f2;color:#222;border:1px solid #222;box-shadow:0 4px 20px #0003';
  notice.innerHTML = '<p>May we measure whether this X ad leads to a purchase? This is optional and does not affect access. <a href="/privacy/">Privacy and withdrawal</a></p><button type="button" data-yes>Allow</button> <button type="button" data-no>Not now</button>';
  notice.querySelector('[data-yes]').addEventListener('click', () => {
    document.cookie = `${cookie}=${encodeURIComponent(values[0])}${attrs}; Max-Age=604800`;
    notice.remove();
  });
  notice.querySelector('[data-no]').addEventListener('click', () => { clear(); notice.remove(); });
  document.body.append(notice);
})();
