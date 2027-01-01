// Tailnu tanıtım sayfasının hareketi. Ağ, depolama ve sensör kullanmaz; çalışmazsa sayfa durağan hâliyle eksiksiz okunur.
'use strict';
(() => {
  const root = document.documentElement, all = q => [...document.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), mouse = matchMedia('(hover: hover) and (pointer: fine)'), quiet = { passive: true };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const layers = all('[data-d]').map(el => ({ el, k: +el.dataset.d, mid: 0 })), stage = document.querySelector('[data-stage]'), main = document.querySelector('.phone.main');
  const steps = all('[data-step]'), shots = all('.pin img'), wipe = document.querySelector('[data-wipe]'), wipeBody = wipe?.querySelector('.body');
  let on = false, raf = 0, y = scrollY, mx = 0, my = 0, tx = 0, ty = 0, vh = innerHeight, power = 1, before = 0, mids = [], wTop = 0, wLen = 1, step = -1;

  // Yerler yalnız boyut değişince ölçülür; kaydırırken düzen okunmaz.
  function measure() {
    vh = innerHeight; power = innerWidth < 640 ? .45 : innerWidth < 992 ? .7 : 1;
    for (const l of layers) l.el.style.translate = '';
    for (const l of layers) { const r = l.el.getBoundingClientRect(); l.mid = r.top + scrollY + r.height / 2; }
    mids = steps.map(el => { const r = el.getBoundingClientRect(); return r.top + scrollY + r.height / 2; });
    if (wipe) { const r = wipe.getBoundingClientRect(); wTop = r.top + scrollY; wLen = Math.max(1, r.height - vh); }
    place();
  }
  function place() {
    for (const l of layers) {
      const off = l.mid - y - vh / 2; if (Math.abs(off) > vh * 1.7) continue;
      const hero = stage.contains(l.el), dy = (hero ? -y : off) * l.k * power;
      l.el.style.translate = `${(hero ? mx * l.k * 90 : 0).toFixed(1)}px ${(dy + (hero ? my * l.k * 60 : 0)).toFixed(1)}px`;
    }
    const a = clamp(y / vh, 0, 1); main.style.rotate = `1 ${(-2 - mx * 1.5).toFixed(3)} .3 ${(12 - a * 12 + my * 3).toFixed(2)}deg`;
    if (wipeBody) wipeBody.style.setProperty('--w', (100 - clamp((y - wTop) / wLen * 1.3 - .12, 0, 1) * 100).toFixed(2) + '%');
    let best = 0; mids.forEach((m, i) => { if (Math.abs(m - y - vh / 2) < Math.abs(mids[best] - y - vh / 2)) best = i; });
    if (best !== step) { step = best; steps.forEach((el, i) => el.classList.toggle('on', i === step)); shots.forEach((el, i) => el.classList.toggle('on', i === step)); }
  }
  function frame(now) {
    raf = 0; if (!on || document.hidden) return;
    const f = 1 - Math.pow(.84, Math.min(now - before || 16, 80) / 16.7); before = now;
    y += (scrollY - y) * f; mx += (tx - mx) * f * .5; my += (ty - my) * f * .5;
    if (Math.abs(scrollY - y) < .3) y = scrollY;
    place();
    if (y !== scrollY || Math.abs(tx - mx) + Math.abs(ty - my) > .004) go(); else before = 0;
  }
  const go = () => { if (on && !raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', go, quiet); document.addEventListener('visibilitychange', go);
  addEventListener('pointermove', e => { if (!mouse.matches || y > vh) return; tx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1); ty = clamp(e.clientY / vh * 2 - 1, -1, 1); go(); }, quiet);
  for (const el of all('[data-tilt]')) {
    let r = null;
    el.addEventListener('pointerenter', () => { r = el.getBoundingClientRect(); }, quiet);
    el.addEventListener('pointermove', e => { if (!on || !mouse.matches || !r) return; const a = (e.clientX - r.left) / r.width - .5, b = (e.clientY - r.top) / r.height - .5, n = Math.hypot(a, b); el.style.rotate = n > .03 ? `${(-b / n).toFixed(3)} ${(a / n).toFixed(3)} 0 ${(n * 10).toFixed(2)}deg` : ''; }, quiet);
    el.addEventListener('pointerleave', () => { r = null; el.style.rotate = ''; }, quiet);
  }
  const late = all('[data-r]'), enter = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); enter.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  const live = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('live'); live.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  all('[data-live]').forEach(el => live.observe(el));
  function start() {
    on = !calm.matches; root.classList.toggle('moves', on);
    if (on) { step = -1; late.forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); enter.observe(el); } }); measure(); return; }
    cancelAnimationFrame(raf); raf = 0; late.forEach(el => el.classList.remove('wait')); layers.forEach(l => { l.el.style.translate = ''; }); main.style.rotate = ''; wipeBody?.style.removeProperty('--w');
  }
  start(); calm.addEventListener('change', start);
  new ResizeObserver(() => on && measure()).observe(document.body); addEventListener('resize', () => on && measure(), quiet);
})();
