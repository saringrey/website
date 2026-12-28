/* main — what the whole page shares: the motion preference, the drawn cursor,
   buttons that lean toward the pointer, and the small print.

   Contract:
   - `data-motion` on <html> is `full` or `reduced`. The system preference wins;
     the button in sarin's file remembers a manual choice.
   - Every change is sent as `portfolio:motion` with `detail.reduced`. */
(() => {
  const root = document.documentElement;
  root.classList.add('js');

  const $ = (s) => document.querySelector(s);
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  let paused = false;
  try { paused = localStorage.getItem('portfolio.motion') === 'reduced'; } catch { /* private mode */ }
  let reduced = system.matches || paused;

  /* ---------------- cursor ---------------- */
  const cursor = $('.cursor');
  const ring = $('.cursor__ring');
  const dot = $('.cursor__dot');
  const at = { x: innerWidth / 2, y: innerHeight / 2, rx: innerWidth / 2, ry: innerHeight / 2, down: 0, press: 0 };
  let mouse = false; /* until one moves; a tablet can have a trackpad and a touchscreen */
  let raf = 0;
  const fine = () => !reduced && mouse && hover.matches;
  const showCursor = () => root.classList.toggle('has-cursor', fine());
  const put = (el, x, y, scale) => { el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`; };
  const chase = () => {
    raf = 0;
    at.rx += (at.x - at.rx) * 0.2;
    at.ry += (at.y - at.ry) * 0.2;
    at.press += (at.down - at.press) * 0.25;
    put(ring, at.rx, at.ry, 1 - at.press * 0.35);
    if (Math.abs(at.x - at.rx) + Math.abs(at.y - at.ry) + Math.abs(at.down - at.press) > 0.05) raf = requestAnimationFrame(chase);
  };
  const move = () => { if (!raf && fine()) raf = requestAnimationFrame(chase); };

  /* a pill leans a few pixels toward the pointer and springs back */
  let pulled = null;
  const letGo = () => { pulled?.style.removeProperty('translate'); pulled = null; };
  window.addEventListener('pointermove', (e) => {
    if ((e.pointerType === 'mouse') !== mouse) { mouse = !mouse; showCursor(); }
    if (!fine()) return;
    at.x = e.clientX;
    at.y = e.clientY;
    put(dot, at.x, at.y, 1);
    move();
    const pill = e.target.closest?.('.pill');
    if (pill !== pulled) letGo();
    if (!pill) return;
    pulled = pill;
    const r = pill.getBoundingClientRect();
    const reach = (v, size) => Math.max(-6, Math.min(6, (v / size) * 14));
    pill.style.translate = `${reach(e.clientX - r.left - r.width / 2, r.width)}px ${reach(e.clientY - r.top - r.height / 2, r.height)}px`;
  }, { passive: true });
  root.addEventListener('pointerleave', letGo);
  document.addEventListener('pointerover', (e) => cursor.classList.toggle('is-hover', Boolean(e.target.closest?.('a, button, label'))), { passive: true });
  [['pointerdown', 1], ['pointerup', 0], ['pointercancel', 0]].forEach(([name, down]) => window.addEventListener(name, () => { at.down = down; move(); }, { passive: true }));

  /* ---------------- small print ---------------- */
  const clock = $('#clock');
  const chicago = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' });
  const tell = () => { clock.textContent = chicago.format(new Date()).toLowerCase(); };
  tell();
  setInterval(tell, 20000);

  document.querySelectorAll('[data-copy]').forEach((button) => {
    if (!navigator.clipboard) { button.remove(); return; }
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = 'copied';
      } catch {
        button.textContent = 'can’t copy, select it instead';
      }
      setTimeout(() => { button.textContent = 'copy'; }, 2400);
    });
  });

  /* ---------------- motion ---------------- */
  const toggle = $('[data-motion-toggle]');
  const apply = () => {
    reduced = system.matches || paused;
    root.dataset.motion = reduced ? 'reduced' : 'full';
    showCursor();
    if (reduced) letGo();
    toggle.hidden = false;
    toggle.disabled = system.matches;
    toggle.textContent = system.matches ? 'motion is off in your settings' : paused ? 'resume motion' : 'pause motion';
    window.dispatchEvent(new CustomEvent('portfolio:motion', { detail: { reduced } }));
  };
  toggle.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem('portfolio.motion', paused ? 'reduced' : 'full'); } catch { /* private mode */ }
    apply();
  });
  system.addEventListener('change', apply);
  apply();
})();
