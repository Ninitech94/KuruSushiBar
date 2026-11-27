/* Kurū Sushi Bar */
(() => {
  'use strict';

  /* Radno vreme za poruku u hero delu ("Open today until 22:00").
     Ključ je dan u nedelji (0 = nedelja, 1 = ponedeljak ... 6 = subota), vrednost [otvaranje, zatvaranje].
     Ako je neki dan zatvoreno, izostavi ga. Menjati zajedno sa sekcijom #kontakt u index.html i contact.hoursval u js/i18n.js. */
  const EVERY_DAY = ['12:00', '22:00'];
  const HOURS = { 0: EVERY_DAY, 1: EVERY_DAY, 2: EVERY_DAY, 3: EVERY_DAY, 4: EVERY_DAY, 5: EVERY_DAY, 6: EVERY_DAY };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Jezik ---------- */
  const I18N = window.KURU_I18N || { en: {} };
  const LANGS = ['en', 'sr', 'ru'];
  const HTML_LANG = { en: 'en', sr: 'sr-Latn', ru: 'ru' };
  let lang = 'en';
  const t = (key) => (I18N[lang] && I18N[lang][key] !== undefined ? I18N[lang][key] : (I18N.en[key] ?? ''));

  const readLang = () => {
    const fromUrl = new URLSearchParams(location.search).get('lang');
    if (LANGS.includes(fromUrl)) return fromUrl;
    try {
      const saved = localStorage.getItem('kuru-lang');
      if (LANGS.includes(saved)) return saved;
    } catch (e) { /* localStorage nije dostupan */ }
    return 'en';
  };

  /* ---------- Hero: "it's friday, and you keep rolling around in my head." ---------- */
  const heroLine = $('[data-hero-line]');
  const renderHeroLine = () => {
    if (!heroLine) return;
    const day = t('days')[new Date().getDay()];
    const [first, second] = t('hero.line').replace('{day}', day).split('|');
    const a = document.createElement('span');
    const b = document.createElement('span');
    a.textContent = first;
    b.textContent = second;
    heroLine.replaceChildren(a, b);
  };

  /* ---------- Hero: status radnog vremena ---------- */
  const status = $('[data-status]');
  const renderStatus = () => {
    if (!HOURS || !status) return;
    const now = new Date();
    const today = HOURS[now.getDay()];
    const toMin = (x) => { const [h, m] = x.split(':').map(Number); return h * 60 + m; };
    const fmt = (x) => (lang === 'sr' ? (x.endsWith(':00') ? x.slice(0, -3) : x).replace(/^0(\d)/, '$1') : x);
    if (!today) {
      status.textContent = t('status.off');
    } else {
      const [open, close] = today;
      const n = now.getHours() * 60 + now.getMinutes();
      let c = toMin(close);
      if (c <= toMin(open)) c += 24 * 60;
      if (n < toMin(open)) status.textContent = t('status.opens').replace('{t}', fmt(open));
      else if (n < c) status.textContent = t('status.open').replace('{t}', fmt(close));
      else status.textContent = t('status.closed');
    }
    status.hidden = false;
  };

  const langButtons = $$('[data-lang]');
  const applyLang = (next, { remember = true } = {}) => {
    lang = LANGS.includes(next) ? next : 'en';
    document.documentElement.lang = HTML_LANG[lang];

    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    $$('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(';').forEach((pair) => {
        const [attr, key] = pair.split(':');
        el.setAttribute(attr, t(key));
      });
    });
    langButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    renderHeroLine();
    renderStatus();

    if (remember) {
      try { localStorage.setItem('kuru-lang', lang); } catch (e) { /* nema veze */ }
      const url = new URL(location.href);
      if (lang === 'en') url.searchParams.delete('lang'); else url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
    }
    document.dispatchEvent(new CustomEvent('kuru:lang', { detail: lang }));
  };

  langButtons.forEach((b) => b.addEventListener('click', () => applyLang(b.dataset.lang)));
  applyLang(readLang(), { remember: false });

  /* ---------- Header ---------- */
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Meni na telefonu ---------- */
  const toggle = $('[data-nav-toggle]');
  const mobileNav = $('[data-mobile-nav]');
  const setNav = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    mobileNav.hidden = !open;
    document.documentElement.classList.toggle('is-menu-open', open);
    if (open) $('a', mobileNav).focus();
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  mobileNav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !mobileNav.hidden) { setNav(false); toggle.focus(); }
  });
  window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) setNav(false); });

  /* ---------- Aktivna sekcija u navigaciji ---------- */
  const markActive = (links, id) => links.forEach((a) => {
    if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
  if ('IntersectionObserver' in window) {
    const mainLinks = $$('.nav a');
    const sectionObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) markActive(mainLinks, en.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => sectionObs.observe(s));
    const hero = $('main > .hero');
    if (hero) sectionObs.observe(hero);

    const catLinks = $$('.menu__nav a');
    const catNav = $('.menu__nav');
    const catObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        markActive(catLinks, en.target.id);
        const active = catLinks.find((a) => a.hasAttribute('aria-current'));
        if (active && catNav.scrollWidth > catNav.clientWidth) {
          catNav.scrollTo({ left: active.offsetLeft - 20, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    $$('.menu-cat').forEach((s) => catObs.observe(s));
  }

  /* ---------- Hero lice: oči prate kursor, povremeno trepne ---------- */
  const face = $('[data-hero-face] .hero-face');
  if (face && !reduceMotion.matches) {
    const eyes = $('.eyes', face);
    const lids = $('.eyes-blink', face);
    const MAX = 10; // u jedinicama viewBox-a
    let frame = 0;
    let heroVisible = true;

    const look = (x, y) => {
      if (!heroVisible || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = eyes.getBoundingClientRect();
        const dx = x - (r.left + r.width / 2);
        const dy = y - (r.top + r.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, dist / 380);
        eyes.style.transform = `translate(${(dx / dist * MAX * k).toFixed(2)}px, ${(dy / dist * MAX * 0.8 * k).toFixed(2)}px)`;
      });
    };
    window.addEventListener('pointermove', (e) => look(e.clientX, e.clientY), { passive: true });
    window.addEventListener('pointerdown', (e) => look(e.clientX, e.clientY), { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; }).observe(face);
    }

    const blink = () => {
      if (heroVisible && !document.hidden) {
        lids.classList.remove('is-blinking');
        void lids.getBoundingClientRect();
        lids.classList.add('is-blinking');
      }
      setTimeout(blink, 2600 + Math.random() * 4400);
    };
    setTimeout(blink, 1800);
  }

  /* ---------- Ekipa: gde se ko mota ---------- */
  const panel = $('[data-crew-panel]');
  const members = $$('.member');
  if (panel && members.length) {
    const where = {};
    $$('.item[data-crew]').forEach((item) => {
      item.dataset.crew.split(/\s+/).forEach((m) => { (where[m] ||= []).push(item); });
    });
    const itemName = (item) => $('.item__name', item).firstChild.textContent.trim();
    const svgNS = 'http://www.w3.org/2000/svg';
    const emptyState = panel.innerHTML;
    let current = null;

    const close = () => {
      panel.classList.remove('is-open');
      members.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      if (current) current.focus();
      current = null;
      panel.innerHTML = emptyState;
      const empty = $('[data-i18n]', panel);
      if (empty) empty.textContent = t(empty.dataset.i18n);
    };

    const select = (btn) => {
      const slug = btn.dataset.member;
      const list = where[slug] || [];
      members.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      current = btn;

      panel.replaceChildren();
      const head = document.createElement('div');
      head.className = 'crew-panel__head';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('class', 'crew-panel__face');
      svg.setAttribute('aria-hidden', 'true');
      const use = document.createElementNS(svgNS, 'use');
      use.setAttribute('href', `#face-${slug}`);
      svg.append(use);
      const title = document.createElement('h3');
      title.className = 'crew-panel__title';
      title.textContent = t(`crew.${slug}`);
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'crew-panel__close';
      closeBtn.textContent = t('close');
      closeBtn.addEventListener('click', close);
      head.append(svg, title, closeBtn);

      const text = document.createElement('p');
      text.className = 'crew-panel__text';
      panel.append(head, text);

      if (list.length) {
        text.textContent = t('crew.in');
        const ul = document.createElement('ul');
        ul.className = 'crew-panel__list';
        list.forEach((item) => {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = `#${item.id}`;
          a.textContent = itemName(item);
          a.setAttribute('translate', 'no');
          li.append(a);
          ul.append(li);
        });
        panel.append(ul);
      } else {
        text.textContent = t('crew.none');
      }
      panel.classList.add('is-open');
    };

    members.forEach((btn) => btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-pressed') === 'true') close();
      else select(btn);
    }));

    document.addEventListener('kuru:lang', () => { if (current) select(current); });

    panel.addEventListener('click', (e) => {
      const a = e.target.closest('.crew-panel__list a');
      if (!a) return;
      e.preventDefault();
      const item = document.getElementById(a.getAttribute('href').slice(1));
      if (!item) return;
      panel.classList.remove('is-open');
      item.setAttribute('tabindex', '-1');
      item.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
      item.focus({ preventScroll: true });
      item.classList.remove('is-flash');
      void item.offsetWidth;
      item.classList.add('is-flash');
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('is-open') && window.matchMedia('(max-width: 900px)').matches) close();
    });
  }

  /* ---------- Galerija: uvećanje, strelice i prevlačenje ---------- */
  const dialog = $('[data-lightbox-dialog]');
  if (dialog && typeof dialog.showModal === 'function') {
    const img = $('[data-lightbox-img]', dialog);
    const shots = $$('[data-lightbox]');
    let index = 0;
    const show = (i) => {
      index = (i + shots.length) % shots.length;
      const btn = shots[index];
      img.src = btn.dataset.lightbox;
      img.alt = $('img', btn).alt;
    };
    shots.forEach((btn, i) => btn.addEventListener('click', () => { show(i); dialog.showModal(); }));
    $('[data-lightbox-close]', dialog).addEventListener('click', () => dialog.close());
    $('[data-lightbox-prev]', dialog).addEventListener('click', () => show(index - 1));
    $('[data-lightbox-next]', dialog).addEventListener('click', () => show(index + 1));
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
    let startX = null;
    img.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    img.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });
    dialog.addEventListener('close', () => shots[index].focus());
  }

  /* ---------- Godina u footeru ---------- */
  const year = $('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
