/* My Beauty Story — interactions (near-zero-JS, robust) */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js-ready');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ---------- nav: scrolled state ---------- */
  var nav = document.getElementById('nav');
  function onScrollNav() { nav.classList.toggle('is-scrolled', window.scrollY > 12); }
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  /* ---------- mobile menu ---------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobileMenu');
  function setMenu(open) {
    nav.classList.toggle('is-menu', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Zavřít menu' : 'Otevřít menu');
    if (open) { menu.hidden = false; }
    else { menu.hidden = true; }
  }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); }
  });

  /* ---------- scrollspy pill (scroll listener, not IO) ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var pill = document.querySelector('.nav__pill');
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });

  function movePill(a) {
    if (!a) { pill.classList.remove('is-on'); return; }
    pill.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    pill.style.width = a.offsetWidth + 'px';
    pill.classList.add('is-on');
  }
  function spy() {
    var line = window.scrollY + (parseInt(getComputedStyle(root).getPropertyValue('--nav-h')) || 74) + 40;
    // robust to nav-order != DOM-order: pick the section with the greatest top still above the line
    var idx = -1, best = -1;
    for (var i = 0; i < sections.length; i++) {
      var s = sections[i];
      if (s && s.offsetTop <= line && s.offsetTop > best) { best = s.offsetTop; idx = i; }
    }
    links.forEach(function (l, i) { l.classList.toggle('is-active', i === idx); });
    movePill(idx >= 0 ? links[idx] : null);
  }
  spy();
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);
  // keep pill correct once fonts settle
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(spy);
  setTimeout(spy, 400);

  /* ---------- hero scroll: parallax photo + rising/fading copy ---------- */
  var hero = document.querySelector('.hero');
  var heroMedia = document.querySelector('.hero__media');
  var heroCopy = document.querySelector('.hero__copy');
  if (hero && heroMedia && heroCopy && !reduce) {
    var hTicking = false;
    function heroFx() {
      var h = hero.offsetHeight || 1;
      var p = Math.min(Math.max(window.scrollY / h, 0), 1);
      // photo lags behind the scroll (drifts down slower) — parallax depth
      heroMedia.style.transform = 'translate3d(0,' + (p * 9).toFixed(2) + '%,0)';
      // copy lifts and fades as the hero leaves
      heroCopy.style.transform = 'translate3d(0,' + (p * -48).toFixed(1) + 'px,0)';
      heroCopy.style.opacity = (1 - p * 0.92).toFixed(3);
      hTicking = false;
    }
    function onScrollHero() { if (!hTicking) { hTicking = true; requestAnimationFrame(heroFx); } }
    heroFx();
    window.addEventListener('scroll', onScrollHero, { passive: true });
    window.addEventListener('resize', onScrollHero);
  }

  /* ---------- reveals: visible-by-default enhancement + failsafe ---------- */
  var revs = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  // index siblings for stagger
  document.querySelectorAll('.grid--services, .grid--reviews, .gallery__grid').forEach(function (g) {
    Array.prototype.slice.call(g.children).forEach(function (c, i) { c.style.setProperty('--i', i); });
  });
  if (reduce || !('IntersectionObserver' in window)) {
    revs.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revs.forEach(function (el) { io.observe(el); });
    // failsafe: never leave anything hidden
    setTimeout(function () { revs.forEach(function (el) { el.classList.add('is-in'); }); }, 4000);
  }

  /* ---------- cursor-glow cards ---------- */
  if (fine && !reduce) {
    document.querySelectorAll('.card').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- gallery lightbox ---------- */
  var figs = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  var srcs = figs.map(function (f) { return f.getAttribute('data-src'); });
  var alts = figs.map(function (f) { var im = f.querySelector('img'); return im ? im.alt : ''; });
  var lb = document.getElementById('lb');
  var lbImg = document.getElementById('lbImg');
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  var cur = 0, lastFocus = null;

  figs.forEach(function (f, i) {
    f.setAttribute('role', 'button');
    f.setAttribute('tabindex', '0');
    f.setAttribute('aria-label', 'Zvětšit fotografii: ' + (alts[i] || ('foto ' + (i + 1))));
    var zoom = document.createElement('span');
    zoom.className = 'shot__zoom'; zoom.setAttribute('aria-hidden', 'true'); zoom.textContent = '⤢';
    f.appendChild(zoom);
    f.addEventListener('click', function () { openLb(i); });
    f.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); }
    });
  });

  function show(i) {
    cur = (i + srcs.length) % srcs.length;
    lbImg.src = srcs[cur]; lbImg.alt = alts[cur] || '';
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    lb.hidden = false; document.body.style.overflow = 'hidden';
    show(i); document.getElementById('lbClose').focus();
  }
  function closeLb() {
    lb.hidden = true; document.body.style.overflow = '';
    lbImg.src = BLANK;
    if (lastFocus) lastFocus.focus();
  }
  document.getElementById('lbClose').addEventListener('click', closeLb);
  document.getElementById('lbPrev').addEventListener('click', function () { show(cur - 1); });
  document.getElementById('lbNext').addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
  });
})();
