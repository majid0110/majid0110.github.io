(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Mobile menu ---------- */
  const btn = $('#menu-btn');
  const menu = $('#mobile-menu');
  const menuLinks = $$('a', menu);
  const STEP = 60, CAP = 400;

  function setMenu(open) {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
    menuLinks.forEach((a, i) => {
      a.style.transitionDelay = open ? Math.min(i * STEP, CAP) + 'ms' : '0ms';
      a.tabIndex = open ? 0 : -1;
    });
    menu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (btn && menu) {
    setMenu(false);
    btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
    menuLinks.forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width: 821px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  /* ---------- Current section in nav ---------- */
  const ids = ['research', 'publication', 'projects', 'experience', 'faq', 'contact'];
  const navLinks = $$('.nav-links a, .mobile-menu a');
  const sections = ids.map(id => document.getElementById(id)).filter(Boolean);
  const markCurrent = id => navLinks.forEach(a => {
    if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
  if ('IntersectionObserver' in window) {
    const navIO = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) markCurrent(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => navIO.observe(s));
    const hero = document.getElementById('top');
    if (hero) new IntersectionObserver(([e]) => { if (e.isIntersecting) markCurrent(''); }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
  }

  /* ---------- Scroll reveals (once) ---------- */
  const reveals = $$('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  }

  /* ---------- Tagline: words light up one at a time ---------- */
  const tag = $('#tagline-text');
  if (tag) {
    const words = [];
    const walk = node => {
      Array.from(node.childNodes).forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const span = document.createElement('span');
            span.className = 'w';
            span.textContent = part;
            words.push(span);
            frag.appendChild(span);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    };
    walk(tag);

    if (reduce) {
      words.forEach(w => w.classList.add('on'));
    } else {
      let ticking = false;
      const update = () => {
        ticking = false;
        const line = window.innerHeight * 0.7;
        const rect = tag.getBoundingClientRect();
        if (rect.top > window.innerHeight || rect.bottom < 0) {
          if (rect.bottom < 0) words.forEach(w => w.classList.add('on'));
          return;
        }
        // Map tagline progress past the trigger line to a word index, in reading order
        const progress = (line - rect.top) / Math.max(rect.height, 1);
        const lit = Math.floor(progress * words.length * 1.4);
        words.forEach((w, i) => w.classList.toggle('on', i < lit));
      };
      const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      update();
    }
  }

  /* ---------- Contact form ---------- */
  const form = $('#contact-form');
  if (form) {
    const status = $('#form-status');
    const submit = $('#form-btn');
    const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
    const checks = [
      ['f-name', v => v.trim().length > 0],
      ['f-email', emailOk],
      ['f-msg', v => v.trim().length > 0],
    ];
    const validate = (id, test) => {
      const input = document.getElementById(id);
      const ok = test(input.value);
      input.closest('.field').classList.toggle('invalid', !ok);
      input.setAttribute('aria-invalid', String(!ok));
      if (!ok) input.setAttribute('aria-describedby', id + '-err'); else input.removeAttribute('aria-describedby');
      return ok;
    };
    checks.forEach(([id, test]) => {
      const input = document.getElementById(id);
      input.addEventListener('blur', () => { if (input.value) validate(id, test); });
      input.addEventListener('input', () => { if (input.closest('.field').classList.contains('invalid')) validate(id, test); });
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const results = checks.map(([id, test]) => validate(id, test));
      if (results.includes(false)) {
        const first = checks[results.indexOf(false)][0];
        document.getElementById(first).focus();
        status.className = 'form-status caption-2 bad';
        status.textContent = 'Some fields need attention.';
        return;
      }
      const label = submit.innerHTML;
      submit.disabled = true;
      submit.textContent = 'Sending';
      status.className = 'form-status caption-2';
      status.textContent = '';
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) throw new Error('bad status');
        const name = document.getElementById('f-name').value.trim().split(/\s+/)[0];
        form.reset();
        status.className = 'form-status caption-2 ok';
        status.textContent = `Message sent. Thank you, ${name}. I will reply by email.`;
      } catch (err) {
        status.className = 'form-status caption-2 bad';
        status.textContent = 'Message not sent. Check your connection and try again, or email maajid.kkhan@gmail.com.';
      } finally {
        submit.disabled = false;
        submit.innerHTML = label;
      }
    });
  }
})();
