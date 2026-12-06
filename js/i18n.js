(function () {
  'use strict';

  var SUPPORTED = ['de', 'en', 'fr'];
  var DEFAULT = 'de';
  var cache = {};

  function detectLang() {
    var stored = null;
    try { stored = localStorage.getItem('lang'); } catch (e) { /* private mode */ }
    if (stored && SUPPORTED.indexOf(stored) !== -1) return stored;
    var nav = (navigator.language || '').toLowerCase();
    for (var i = 0; i < SUPPORTED.length; i++) {
      if (nav.indexOf(SUPPORTED[i]) === 0) return SUPPORTED[i];
    }
    return DEFAULT;
  }

  function lookup(obj, path) {
    return path.split('.').reduce(function (acc, key) {
      return acc == null ? undefined : acc[key];
    }, obj);
  }

  function applyTranslations(dict) {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var value = lookup(dict, el.getAttribute('data-i18n'));
      if (typeof value === 'string') el.innerHTML = value;
    });
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      var value = lookup(dict, el.getAttribute('data-i18n-title'));
      if (typeof value === 'string') { el.setAttribute('title', value); el.setAttribute('aria-label', value); }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var value = lookup(dict, el.getAttribute('data-i18n-placeholder'));
      if (typeof value === 'string') el.setAttribute('placeholder', value);
    });
  }

  function markActive(lang) {
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
  }

  function load(lang) {
    if (cache[lang]) return Promise.resolve(cache[lang]);
    return fetch('i18n/' + lang + '.json', { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (dict) {
        cache[lang] = dict;
        return dict;
      });
  }

  function setLang(lang, initial) {
    load(lang).then(function (dict) {
      document.documentElement.setAttribute('lang', lang);
      document.title = dict.meta.title;
      applyTranslations(dict);
      markActive(lang);
      try { localStorage.setItem('lang', lang); } catch (e) { /* ignore */ }
      document.dispatchEvent(new CustomEvent('langchange', {
        detail: { lang: lang, dict: dict }
      }));
    }).catch(function (err) {
      console.warn('i18n: could not load "' + lang + '"', err);
      markActive(DEFAULT);
    });
  }

  window.I18N = {
    init: function () {
      var initial = detectLang();
      setLang(initial, true);
      document.querySelectorAll('.lang-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          setLang(btn.getAttribute('data-lang'), false);
        });
      });
    },
    t: function (path, lang) {
      var dict = cache[lang || document.documentElement.getAttribute('lang')] || {};
      return lookup(dict, path);
    }
  };
})();