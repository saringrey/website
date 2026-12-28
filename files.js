/* files — what is inside a project, opened over the stage.

   Every .case in the page is a file. This moves them into one dialog and shows
   one at a time, while the stage keeps running beside it (above it on phones).

   - Any link to #<id> opens that file; the address changes with it, so a file
     can be shared and the Back button closes it.
   - Ids inside a file work too (#contact, #doctrine), and so do the chapter
     names of the old portfolio page.
   - The sheet arrives in blocks, the way the stage breaks. Pictures land broken
     and heal; dragging a pointer across one breaks it again.
   - Reduced motion: files open and close at once and pictures stay whole.
   - Without this script the files follow the stage as a normal page. */
(() => {
  const home = document.querySelector('.files');
  if (!home || !('showModal' in HTMLDialogElement.prototype)) return;

  const root = document.documentElement;
  const cases = [...home.querySelectorAll('.case')];
  const OLD = { transmission: 'about', uplink: 'contact', interlude: 'about', artifacts: 'all', phantasm: 'top', 'signal-descent': 'top' };
  const stacked = matchMedia('(max-width: 900px) and (max-aspect-ratio: 1/1)'); /* as in styles.css */
  const still = () => root.dataset.motion === 'reduced';
  const stage = () => window.sarinStage;
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    if (tag === 'button') el.type = 'button';
    return el;
  };

  /* ---------------- the sheet ---------------- */
  const dialog = make('dialog', 'file');
  const sheet = make('div', 'file__sheet');
  const bar = make('header', 'file__bar');
  const name = make('p', 'file__name');
  const close = make('button', 'pill', 'close');
  bar.append(name, close);
  const next = make('button', 'file__next');
  const nextName = make('b');
  next.append(make('span', '', 'next'), nextName);
  home.append(next);
  sheet.append(bar, home);
  dialog.append(sheet);
  document.body.append(dialog);
  cases.forEach((c) => { c.hidden = true; });

  let current = null;
  let motion = null;

  /* Clips the sheet to rows (columns on phones) that arrive one after another. */
  const BLOCKS = 11;
  const delays = Array.from({ length: BLOCKS }, (_, i) => ((i * 7) % BLOCKS) / BLOCKS);
  const unfold = async (way) => {
    motion?.cancel();
    if (still()) return;
    const r = sheet.getBoundingClientRect();
    const top = Math.max(0, -r.top);
    const bottom = innerHeight - r.top;
    const tall = bottom - top;
    const frames = [];
    for (let f = 0; f <= 20; f++) {
      const t = way > 0 ? f / 20 : 1 - f / 20;
      const points = [];
      for (let i = 0; i < BLOCKS; i++) {
        const u = Math.max(0, Math.min(1, (t - delays[i] * 0.34) / 0.66));
        const gap = (1 - u) ** 4;
        if (stacked.matches) {
          const y = top + tall * gap;
          points.push(`${(r.width * i) / BLOCKS}px ${y}px`, `${(r.width * (i + 1)) / BLOCKS}px ${y}px`);
        } else {
          const x = r.width * gap;
          points.push(`${x}px ${top + (tall * i) / BLOCKS}px`, `${x}px ${top + (tall * (i + 1)) / BLOCKS}px`);
        }
      }
      const corners = stacked.matches ? [`${r.width}px ${bottom}px`, `0px ${bottom}px`] : [`${r.width}px ${bottom}px`, `${r.width}px ${top}px`];
      frames.push({ clipPath: `polygon(${[...points, ...corners].join(', ')})` });
    }
    const mine = motion = sheet.animate(frames, { duration: way > 0 ? 860 : 420, fill: way > 0 ? 'none' : 'forwards' });
    try { await mine.finished; } catch { return false; }
    return motion === mine;
  };

  /* the name is printed off register, then the colours meet */
  const print = (title) => {
    if (still()) return;
    const split = (d, a) => `${d}px 0 rgba(255, 74, 158, ${a}), ${-d}px 0 rgba(95, 230, 234, ${a})`;
    title.animate([
      { clipPath: 'inset(-10% 100% -20% 0)', textShadow: split(26, 0.9) },
      { clipPath: 'inset(-10% 0 -20% 0)', textShadow: split(9, 0.8), offset: 0.6 },
      { clipPath: 'inset(-10% 0 -20% 0)', textShadow: split(0, 0) }
    ], { duration: 1100, delay: 320, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' });
  };

  const find = (hash) => {
    const id = OLD[hash] || hash;
    const place = id ? document.getElementById(id) : null;
    const file = place?.closest('.case');
    return file ? { file, place } : null;
  };
  const put = ({ file, place }) => {
    current = file;
    cases.forEach((c) => { c.hidden = c !== file; });
    const title = file.querySelector('.case__title');
    dialog.setAttribute('aria-labelledby', title.id);
    name.textContent = title.textContent;
    const projects = cases.filter((c) => c.id !== 'about');
    const at = projects.indexOf(file);
    const after = projects[(at + 1) % projects.length];
    next.hidden = at < 0;
    next.dataset.to = after.id;
    nextName.textContent = after.querySelector('.case__title').textContent;
    if (place === file) dialog.scrollTop = 0;
    else place.scrollIntoView({ block: 'start', behavior: 'instant' });
    print(title);
    onScroll();
  };

  /* cut: the stage is there already, with no flight */
  const show = async (found, cut) => {
    if (dialog.open) {
      if (found.file === current && !dialog.classList.contains('is-leaving')) { found.place.scrollIntoView({ behavior: still() ? 'instant' : 'smooth' }); return; }
      if (await unfold(-1) === false) return;
    } else {
      dialog.showModal();
      root.classList.add('is-reading');
      window.dispatchEvent(new CustomEvent('sarin:read', { detail: true }));
    }
    dialog.classList.remove('is-leaving');
    stage()?.fly(found.file.id, cut);
    put(found);
    unfold(1);
  };
  const hide = async () => {
    if (!dialog.open || dialog.classList.contains('is-leaving')) return;
    dialog.classList.add('is-leaving');
    root.classList.remove('is-reading');
    stage()?.cover(false);
    if (await unfold(-1) === false) return;
    dialog.close();
  };
  dialog.addEventListener('close', () => {
    motion?.cancel();
    dialog.classList.remove('is-leaving');
    root.classList.remove('is-reading');
    stage()?.cover(false);
    window.dispatchEvent(new CustomEvent('sarin:read', { detail: false }));
    if (location.hash) leave();
  });

  /* ---------------- the address ---------------- */
  const bare = () => location.pathname + location.search;
  const leave = () => {
    if (history.state?.file) history.back();
    else { history.replaceState(null, '', bare()); hide(); }
  };
  const open = (id, cut) => {
    if (OLD[id] === 'all' || OLD[id] === 'top') {
      if (dialog.open) leave();
      if (OLD[id] === 'all') stage()?.all();
      return true;
    }
    const found = find(id);
    if (!found) return false;
    if (dialog.open) history.replaceState(history.state, '', `#${id}`);
    else history.pushState({ file: true }, '', `#${id}`);
    show(found, cut);
    return true;
  };
  window.addEventListener('popstate', () => {
    document.querySelectorAll('dialog[open]').forEach((d) => { if (d !== dialog) d.close(); });
    const found = find(location.hash.slice(1));
    if (found) show(found); else hide();
  });
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (open(link.hash.slice(1))) e.preventDefault();
  });
  next.addEventListener('click', () => open(next.dataset.to));
  close.addEventListener('click', leave);
  dialog.addEventListener('cancel', (e) => { if (e.target === dialog) { e.preventDefault(); leave(); } });
  /* the stage beside the sheet is the way back to it */
  dialog.addEventListener('click', (e) => { if (e.target === dialog) leave(); });

  /* on phones the sheet slides over the stage, which can rest once it is hidden */
  const onScroll = () => {
    name.classList.toggle('is-on', dialog.scrollTop > sheet.offsetTop + 150);
    if (dialog.open && !dialog.classList.contains('is-leaving')) stage()?.cover(stacked.matches && dialog.scrollTop > sheet.offsetTop - 24);
  };
  dialog.addEventListener('scroll', onScroll, { passive: true });

  window.sarinFiles = { open, has: (id) => cases.some((c) => c.id === id) };

  /* ---------------- pictures that break ---------------- */
  const rand = (a, b) => a + Math.random() * (b - a);
  const SIZES = [8, 16, 16, 16, 24, 32, 48];
  const INKS = ['#ff4a9e', '#5fe6ea', '#a99cff'];
  const live = new Set();
  let raf = 0;
  const paper = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const breaker = (link) => {
    const img = link.querySelector('img');
    const canvas = make('canvas', 'shots__break');
    canvas.setAttribute('aria-hidden', 'true');
    const pen = canvas.getContext('2d');
    let clean;
    let before;
    let until = 0;
    let drawn = 0;
    let push = { x: 0, y: 0, dx: 0, dy: 0, on: false };
    const ready = () => {
      if (!img.complete || !img.naturalWidth || !img.offsetWidth) return false;
      const s = Math.min(1, 640 / Math.max(img.offsetWidth, img.offsetHeight));
      const w = Math.round(img.offsetWidth * s);
      const h = Math.round(img.offsetHeight * s);
      if (clean?.width === w && clean.height === h) return true;
      Object.assign(canvas, { width: w, height: h });
      clean = paper(w, h);
      before = paper(w, h);
      const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const tall = img.naturalHeight * k;
      const wide = img.naturalWidth * k;
      const top = getComputedStyle(img).objectPosition.endsWith(' 0%') ? 0 : (h - tall) / 2;
      clean.getContext('2d').drawImage(img, (w - wide) / 2, top, wide, tall);
      return true;
    };
    const wake = (ms) => {
      if (still() || !ready()) return false;
      if (!live.has(it)) {
        pen.drawImage(clean, 0, 0);
        if (!canvas.isConnected) link.append(canvas);
        canvas.classList.add('is-on');
        live.add(it);
      }
      until = Math.max(until, performance.now() + ms);
      raf ||= requestAnimationFrame(loop);
      return true;
    };
    const it = {
      /* lands as big blocks of itself */
      land() {
        if (!wake(900)) return;
        const { width: w, height: h } = canvas;
        for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) if (Math.random() < 0.72) pen.drawImage(clean, x + rand(-60, 60), y + rand(-24, 24), 32, 32, x, y, 32, 32);
        push = { x: w / 2, y: h / 2, dx: rand(-7, 7), dy: rand(5, 12), on: false };
      },
      brush(e) {
        if (!wake(420)) return;
        const r = img.getBoundingClientRect();
        const s = canvas.width / r.width;
        const hold = (v) => Math.max(-40, Math.min(40, v * s));
        push = { x: (e.clientX - r.left) * s, y: (e.clientY - r.top) * s, dx: hold(e.movementX), dy: hold(e.movementY), on: true };
      },
      draw(now) {
        const left = (until - now) / 700;
        if (left <= 0 || still()) { canvas.classList.remove('is-on'); return false; }
        if (now - drawn < 30) return true;
        drawn = now;
        const { width: w, height: h } = canvas;
        const b4 = before.getContext('2d');
        b4.drawImage(canvas, 0, 0);
        const power = Math.min(1, left);
        for (let i = 0; i < 14 + 46 * power; i++) {
          const b = SIZES[Math.floor(Math.random() * SIZES.length)];
          const x = Math.floor((push.on ? push.x + rand(-80, 80) : rand(0, w)) / 8) * 8;
          const y = Math.floor((push.on ? push.y + rand(-56, 56) : rand(0, h)) / 8) * 8;
          pen.drawImage(before, x, y, b, b, x + push.dx * rand(0.4, 1.3), y + push.dy * rand(0.4, 1.3), b, b);
        }
        if (Math.random() < 0.3 * power) {
          pen.globalCompositeOperation = 'screen';
          pen.globalAlpha = 0.3;
          pen.fillStyle = INKS[Math.floor(Math.random() * 3)];
          pen.fillRect(Math.floor(rand(0, w) / 8) * 8, Math.floor(rand(0, h) / 8) * 8, 8 * Math.ceil(rand(1, 8)), 8);
          pen.globalCompositeOperation = 'source-over';
        }
        pen.globalAlpha = 0.05 + (1 - power) * 0.24; /* it heals */
        pen.drawImage(clean, 0, 0);
        pen.globalAlpha = 1;
        return true;
      }
    };
    link.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) it.brush(e); }, { passive: true });
    return it;
  };
  const loop = (now) => {
    raf = 0;
    live.forEach((it) => { if (!it.draw(now)) live.delete(it); });
    if (live.size) raf = requestAnimationFrame(loop);
  };

  /* ---------------- what happens when something scrolls in ---------------- */
  const breakers = new Map([...home.querySelectorAll('.shots__link')].map((link) => [link, breaker(link)]));
  const count = (el) => {
    const { count: to, prefix = '', suffix = '' } = el.dataset;
    const began = performance.now();
    const step = (now) => {
      const t = still() ? 1 : Math.min(1, (now - began) / 1200);
      el.textContent = `${prefix}${Math.round(to * (1 - (1 - t) ** 3))}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    step(began);
  };
  const seen = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (target.tagName === 'VIDEO') {
      if (isIntersecting && !still()) target.play().catch(() => {}); else target.pause();
      return;
    }
    if (!isIntersecting) return;
    if (target.dataset.count) { count(target); return; }
    const img = target.querySelector('img');
    if (img.complete) breakers.get(target).land();
    else img.addEventListener('load', () => breakers.get(target).land(), { once: true });
  }), { threshold: 0.25 });
  breakers.forEach((_, link) => seen.observe(link));
  home.querySelectorAll('video, [data-count]').forEach((el) => seen.observe(el));
  window.addEventListener('portfolio:motion', () => home.querySelectorAll('video').forEach((v) => {
    if (still()) { v.controls = true; v.pause(); } else v.controls = false;
  }));

  /* a line that lights up word by word as it is scrolled past (styles.css) */
  home.querySelectorAll('.about__line').forEach((line) => {
    const words = line.textContent.split(' ');
    line.replaceChildren(...words.flatMap((word, i) => {
      const w = make('span', '', word);
      w.style.setProperty('--i', i / words.length);
      return [w, ' '];
    }));
  });

  /* Arriving on a link to a file: Back should reach the stage, not leave. The
     address keeps quiet until the page has loaded, or the browser would scroll
     the sheet to the fragment by itself. */
  const asked = location.hash.slice(1);
  if (asked) {
    history.replaceState(null, '', bare());
    const settle = () => {
      if (find(asked) && dialog.open && !location.hash) history.replaceState(history.state, '', `#${asked}`);
    };
    if (open(asked, true) && dialog.open) {
      history.replaceState(history.state, '', bare());
      if (document.readyState === 'complete') settle(); else window.addEventListener('load', () => setTimeout(settle), { once: true });
    }
  }
})();
