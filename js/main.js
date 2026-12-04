/* Grafokartonka – interakcije i animacije (bez biblioteka) */
(() => {
  const doc = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Godina u footeru ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Hero: naslov reč po reč ---------- */
  const h1 = $('.hero h1');
  if (h1 && !reduce) {
    let i = 0;
    const split = node => {
      Array.from(node.childNodes).forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const inner = document.createElement('span'); inner.textContent = part;
            inner.style.animationDelay = (0.15 + i++ * 0.06) + 's';
            w.appendChild(inner); frag.appendChild(w);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1) split(ch);
      });
    };
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
    split(h1);
    $$('.w', h1).forEach(w => w.setAttribute('aria-hidden', 'true'));
  }

  /* ---------- Napredak skrola + header ---------- */
  const bar = $('.progress');
  const nav = $('.nav');
  let lastY = window.scrollY, ticking = false;
  const heroBg = $('.hero-bg');
  const statImg = $('.stats-img img');
  const onScroll = () => {
    const y = window.scrollY;
    const max = doc.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (nav) {
      nav.classList.toggle('scrolled', y > 60);
      const down = y > lastY && y > 400 && !document.body.classList.contains('menu-open');
      nav.classList.toggle('hide', down);
    }
    if (!reduce) {
      if (heroBg && y < window.innerHeight * 1.2) heroBg.style.translate = `0 ${y * 0.25}px`;
      if (statImg) {
        const r = statImg.parentElement.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
          statImg.style.transform = `translateY(${-7 + p * 10}%)`;
        }
      }
    }
    updateSteps();
    lastY = y; ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });

  /* ---------- Mobilni meni ---------- */
  const burger = $('.burger');
  if (burger) {
    const setMenu = open => {
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Zatvori meni' : 'Otvori meni');
      $('.mmenu')?.setAttribute('aria-hidden', String(!open));
    };
    burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
    $$('.mmenu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 900) setMenu(false); });
  }

  /* ---------- Reveal pri skrolu ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      if (en.target.hasAttribute('data-count')) countUp(en.target);
      io.unobserve(en.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
  $$('[data-reveal],.flute,.giant,[data-count]').forEach(el => io.observe(el));
  $$('[data-stagger]').forEach(group => {
    $$('[data-reveal]', group).forEach((el, i) => el.style.setProperty('--d', (i * 0.08) + 's'));
  });

  /* ---------- Brojač ---------- */
  function countUp(el) {
    const to = +el.dataset.count, from = +(el.dataset.from || 0);
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = pre + to + suf; return; }
    const dur = 1600, t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = pre + Math.round(from + (to - from) * e) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Giant natpis: slova ---------- */
  $$('.giant').forEach(g => {
    const t = g.textContent; g.textContent = '';
    [...t].forEach((c, i) => { const s = document.createElement('span'); s.textContent = c; s.style.setProperty('--i', i); g.appendChild(s); });
  });

  /* ---------- Kako poručiti: linija napretka ---------- */
  const steps = $('.steps');
  const stepEls = steps ? $$('.step', steps) : [];
  function updateSteps() {
    if (!steps) return;
    const r = steps.getBoundingClientRect();
    const start = window.innerHeight * 0.85, end = window.innerHeight * 0.35;
    const p = Math.max(0, Math.min(1, (start - r.top) / (start - end + r.height * 0.4)));
    steps.style.setProperty('--p', reduce ? 1 : p);
    stepEls.forEach((s, i) => s.classList.toggle('on', p >= i / stepEls.length + 0.02 || i === 0));
  }

  /* ---------- Akordeoni (Štampa: uvek jedan otvoren; FAQ: slobodno) ---------- */
  $$('[data-acc-group]').forEach(group => {
    const exclusive = group.dataset.accGroup === 'one';
    $$('.acc,.qa', group).forEach(item => {
      const btn = $('button', item);
      btn.addEventListener('click', () => {
        const open = item.classList.contains('open');
        if (exclusive) {
          if (open) return;
          $$('.acc', group).forEach(o => { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
        }
        item.classList.toggle('open', !open || exclusive);
        btn.setAttribute('aria-expanded', String(!open || exclusive));
      });
    });
  });

  /* ---------- Slider tima ---------- */
  const slider = $('.slider');
  if (slider) {
    const prev = $('[data-prev]'), next = $('[data-next]');
    const cardW = () => ($('.person', slider)?.offsetWidth || 300) + 24;
    const upd = () => {
      prev.disabled = slider.scrollLeft < 8;
      next.disabled = slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 8;
    };
    prev.addEventListener('click', () => slider.scrollBy({ left: -cardW(), behavior: 'smooth' }));
    next.addEventListener('click', () => slider.scrollBy({ left: cardW(), behavior: 'smooth' }));
    slider.addEventListener('scroll', upd, { passive: true });
    slider.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    // prevlačenje mišem
    let down = false, sx = 0, sl = 0, moved = false;
    slider.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = slider.scrollLeft; });
    window.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; slider.classList.add('drag'); } slider.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', () => {
      if (!down) return; down = false; slider.classList.remove('drag');
      if (moved) { const w = cardW(); slider.scrollTo({ left: Math.round(slider.scrollLeft / w) * w, behavior: 'smooth' }); }
    });
    upd();
  }

  /* ---------- Magnetna CTA dugmad (samo miš) ---------- */
  if (!reduce && window.matchMedia('(hover:hover)').matches) {
    $$('.btn-primary').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
        b.style.transform = `translate(${x * 6}px, ${y * 6}px)`;
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Kontakt forma ---------- */
  const form = $('#upit');
  if (form) {
    const box = form.closest('.form');
    const req = ['ime', 'email', 'tel'];
    const check = f => {
      const el = $('input,select,textarea', f); if (!el) return true;
      let ok = true;
      if (req.includes(el.id)) ok = el.value.trim() !== '';
      if (ok && el.type === 'email' && el.value) ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value);
      f.classList.toggle('err', !ok); el.setAttribute('aria-invalid', String(!ok));
      return ok;
    };
    $$('.f', form).forEach(f => { const el = $('input,select,textarea', f); el?.addEventListener('blur', () => { if (f.classList.contains('err') || el.value) check(f); }); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = $$('.f', form).filter(f => !check(f));
      if (bad.length) { $('input,select,textarea', bad[0]).focus(); return; }
      const btn = $('button[type=submit]', form);
      btn.classList.add('loading');
      // TODO (developer): ovde poslati podatke na server / WordPress (npr. Contact Form 7 REST ili admin-ajax)
      setTimeout(() => { btn.classList.remove('loading'); box.classList.add('done'); $('.sent h2', box)?.focus(); }, 900);
    });
    $('[data-reset]')?.addEventListener('click', () => { form.reset(); box.classList.remove('done'); $('#ime').focus(); });
  }

  onScroll();
})();
