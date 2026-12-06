(function () {
  'use strict';
  var root = document.documentElement;

  /* Theme toggle */
  var toggle = document.getElementById('themeToggle');
  toggle.checked = root.getAttribute('data-theme') === 'dark';
  toggle.addEventListener('change', function () {
    var t = toggle.checked ? 'dark' : 'light';
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('theme', t); } catch (e) { /* ignore */ }
  });

  /* Mobile menu */
  var menuBtn = document.getElementById('menuBtn');
  var menu = document.getElementById('menu');
  menuBtn.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  /* Back-to-top button */
  var top = document.getElementById('topButton');
  function onScroll() { top.classList.toggle('show', window.scrollY > 300); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* Reveal + proficiency bars */
  var els = document.querySelectorAll('.reveal');
  function show(el) {
    el.classList.add('in');
    var bar = el.querySelector('.meter > span');
    if (bar) bar.style.width = bar.getAttribute('data-w') + '%';
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.15 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(show); }

  document.getElementById('year').textContent = new Date().getFullYear();
  window.I18N.init();
})();
