// Every page: the menu that comes back on the way up, quiet arrivals, the place marker on Research.
(() => { const R = document.documentElement, hd = document.querySelector('header.site'), still = matchMedia('(prefers-reduced-motion:reduce)').matches; R.classList.add('js');
  let see = [...document.querySelectorAll('.see')], par = still ? [] : [...document.querySelectorAll('.par')], walk = still ? [] : [...document.querySelectorAll('.walk img')], last = scrollY; const jump = document.querySelector('.jump'), areas = [...document.querySelectorAll('.area')]; let here = '';
  const box = e => e.closest("picture")?.parentElement ?? e.parentElement; /* a picture element has no size of its own */
  const fit = () => R.style.setProperty('--hh', hd.offsetHeight + 'px');
  const go = () => { const y = scrollY, H = innerHeight; see = see.filter(e => { const on = e.getBoundingClientRect().top < H * .86; if (on) e.classList.add('in'); return !on; });
    if (!R.classList.contains('far')) { if (y > hd.offsetHeight + 260) { hd.style.transition = 'none'; R.classList.add('far'); fit(); hd.style.transition = ''; } } else if (y < 4) R.classList.remove('far', 'up');
    if (y > last + 1) R.classList.remove('up'); else if (y < last - 5) R.classList.add('up'); last = y;
    for (const p of par) { const r = box(p).getBoundingClientRect(), k = (r.top + r.height / 2 - H / 2) / H; if (Math.abs(k) < 1.6) p.style.translate = `0 ${(k * 46).toFixed(1)}px`; }
    for (const w of walk) { const r = box(w).getBoundingClientRect(), k = Math.max(-1, Math.min(1, (r.top - H * .55) / H)); w.style.translate = `${(k * 70).toFixed(1)}px 0`; }
    if (jump) { const a = areas.filter(x => x.getBoundingClientRect().top < H * .4).pop(), id = a && areas.at(-1).getBoundingClientRect().bottom > H * .3 ? a.id : ''; if (id !== here) { here = id; jump.querySelectorAll('a').forEach(l => { const on = l.hash === '#' + id; on ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); if (on) jump.scrollTo({ left: l.offsetLeft - innerWidth * .3 }); }); if (!id) jump.scrollTo({ left: 0 }); } } };
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', () => { fit(); go(); }); addEventListener('load', go); go(); })();
// The recorded heartbeat on Research: its pictures load when it is near, and it runs only while it is on screen.
(() => { const e = document.querySelector('.trace'); if (!e) return; new IntersectionObserver((v, o) => { if (v.at(-1).isIntersecting) { e.classList.add('near'); o.disconnect(); } }, { rootMargin: '900px' }).observe(e); new IntersectionObserver(v => e.classList.toggle('on', v.at(-1).isIntersecting)).observe(e); })();
