(function () {
  'use strict';

  /* ===== THEME ===== */
  var root = document.documentElement;

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem('theme', theme); } catch (e) { /* ignore */ }
  }

  (function initTheme() {
    var stored = null;
    try { stored = localStorage.getItem('theme'); } catch (e) { /* ignore */ }
    var preferred = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light' : 'dark';
    root.setAttribute('data-theme', stored || preferred);
  })();

  document.getElementById('themeToggle').addEventListener('click', function () {
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ===== NAV ===== */
  var nav = document.getElementById('nav');
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });

  navToggle.addEventListener('click', function () {
    navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', navLinks.classList.contains('open'));
  });

  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* Active section highlighting */
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
  var linkMap = {};
  navLinks.querySelectorAll('a[href^="#"]').forEach(function (a) {
    linkMap[a.getAttribute('href').slice(1)] = a;
  });
  var sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var active = linkMap[entry.target.id];
      if (!active) return;
      navLinks.querySelectorAll('a').forEach(function (a) { a.classList.remove('active'); });
      active.classList.add('active');
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(function (s) { sectionObserver.observe(s); });

  /* ===== SCROLL PROGRESS ===== */
  var progressBar = document.getElementById('progressBar');
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
      ticking = false;
    });
  }, { passive: true });

  /* ===== TYPING EFFECT ===== */
  var TypedText = {
    el: null,
    list: [],
    index: 0,
    charIndex: 0,
    deleting: false,
    timer: null,
    start: function (el, list) {
      this.stop();
      this.el = el;
      this.list = list || [];
      this.index = 0;
      this.charIndex = 0;
      this.deleting = false;
      if (!this.el || !this.list.length) return;
      this.tick();
    },
    stop: function () {
      if (this.timer) clearTimeout(this.timer);
      this.timer = null;
    },
    tick: function () {
      var self = this;
      var word = this.list[this.index];
      this.charIndex += this.deleting ? -1 : 1;
      this.el.textContent = word.slice(0, Math.max(0, this.charIndex));
      var delay = this.deleting ? 40 : 90;
      if (!this.deleting && this.charIndex === word.length) {
        delay = 1800; this.deleting = true;
      } else if (this.deleting && this.charIndex === 0) {
        this.deleting = false;
        this.index = (this.index + 1) % this.list.length;
        delay = 400;
      }
      this.timer = setTimeout(function () { self.tick(); }, delay);
    }
  };

  function startTyping(dict) {
    var roles = dict && dict.hero && dict.hero.roles;
    TypedText.start(document.getElementById('typed'), roles);
  }

  document.addEventListener('langchange', function (e) {
    startTyping(e.detail.dict);
  });

  /* ===== REVEAL ON SCROLL ===== */
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(function (el) { revealObserver.observe(el); });

  /* ===== CONTACT FORM (mailto) ===== */
  var form = document.getElementById('contactForm');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = new FormData(form);
    var subject = encodeURIComponent('Portfolio-Kontakt: ' + data.get('name'));
    var body = encodeURIComponent(data.get('message') + '\n\n— ' + data.get('name') + ' <' + data.get('email') + '>');
    window.location.href = 'mailto:yipdiclementjunio@gmail.com?subject=' + subject + '&body=' + body;
  });

  /* ===== YEAR ===== */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ===== LIGHTBOX: 1:1 IMAGE ZOOM ===== */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lastFocused = null;

  function fitLightboxImage() {
    if (!lightboxImg.complete || !lightboxImg.naturalWidth) return;
    var nw = lightboxImg.naturalWidth;
    var nh = lightboxImg.naturalHeight;
    var maxW = window.innerWidth * 0.92;
    var maxH = window.innerHeight * 0.86;
    var scale = Math.min(1, maxW / nw, maxH / nh);
    lightboxImg.style.width = Math.round(nw * scale) + 'px';
    lightboxImg.style.height = Math.round(nh * scale) + 'px';
  }

  function openLightbox(img) {
    lastFocused = img;
    lightboxImg.onload = fitLightboxImage;
    lightboxImg.alt = img.alt;
    lightboxImg.src = img.currentSrc || img.src;
    if (lightboxImg.complete) fitLightboxImage();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lightboxImg.src = '';
    if (lastFocused) lastFocused.focus({ preventScroll: true });
    lastFocused = null;
  }

  document.querySelectorAll('.project-media img').forEach(function (img) {
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', img.alt + ' – vergrößern');
    img.addEventListener('click', function () { openLightbox(img); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(img); }
    });
  });

  lightbox.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });
  window.addEventListener('resize', function () {
    if (lightbox.classList.contains('open')) fitLightboxImage();
  });

  /* ===== INIT ===== */
  window.I18N.init();
})();
