/* Smriti site: language switch, mobile menu, gallery arrows, reveal-on-scroll.
   Plain JavaScript, no dependencies. */
(function () {
  'use strict';

  var STORE = 'smriti_lang';
  var dict = window.SMRITI_I18N || {};
  var lang = 'en';

  function read() {
    try { return localStorage.getItem(STORE); } catch (e) { return null; }
  }
  function write(v) {
    try { localStorage.setItem(STORE, v); } catch (e) { /* private mode */ }
  }
  function t(key) {
    var d = dict[lang] || {};
    if (d[key] !== undefined) return d[key];
    return (dict.en || {})[key];
  }

  function pickLang() {
    var fixed = document.documentElement.getAttribute('data-fixed-lang');
    if (fixed === 'en' || fixed === 'hi') return fixed;
    var saved = read();
    if (saved === 'en' || saved === 'hi') return saved;
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
    return String(nav).toLowerCase().indexOf('hi') === 0 ? 'hi' : 'en';
  }

  function apply() {
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (v !== undefined) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n-alt'));
      if (v !== undefined) el.setAttribute('alt', v);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n-aria'));
      if (v !== undefined) el.setAttribute('aria-label', v);
    });
    // Screenshots that exist in a Hindi version.
    document.querySelectorAll('img[data-src-en]').forEach(function (img) {
      var src = lang === 'hi' ? img.getAttribute('data-src-hi') : img.getAttribute('data-src-en');
      if (src && img.getAttribute('src') !== src) img.setAttribute('src', src);
    });

    var page = document.body.getAttribute('data-page');
    var pre = page === 'privacy' ? 'meta.priv' : page === 'test' ? 'meta.test' : 'meta.';
    document.title = t(pre === 'meta.' ? 'meta.title' : pre + 'Title');
    var desc = t(pre === 'meta.' ? 'meta.desc' : pre + 'Desc');
    ['meta[name="description"]', 'meta[property="og:description"]'].forEach(function (s) {
      var m = document.querySelector(s);
      if (m) m.setAttribute('content', desc);
    });
    var og = document.querySelector('meta[property="og:title"]');
    if (og) og.setAttribute('content', document.title);

    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
  }

  function hindiPageFor(path) {
    if (path === '/' || path === '/index.html') return '/hi/';
    if (path === '/test.html') return '/hi/test.html';
    return null;
  }

  function setLang(code) {
    var fixed = document.documentElement.getAttribute('data-fixed-lang');
    if (fixed && code !== fixed) {
      // The Hindi pages live under /hi/. Switching to English goes to the matching English page.
      write(code);
      var p = location.pathname.replace(/^\/hi\//, '/').replace(/index\.html$/, '');
      location.href = p || '/';
      return;
    }
    var hiPage = code === 'hi' ? hindiPageFor(location.pathname) : null;
    if (!fixed && hiPage) {
      write(code);
      location.href = hiPage;
      return;
    }
    lang = code;
    write(code);
    apply();
  }

  function initLang() {
    lang = pickLang();
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
    });
    apply();
  }

  function initMenu() {
    var header = document.querySelector('.site-header');
    var btn = document.querySelector('.menu-btn');
    var nav = document.getElementById('site-nav');
    if (!header || !btn || !nav) return;

    function close() {
      header.classList.remove('menu-open');
      btn.setAttribute('aria-expanded', 'false');
    }
    btn.addEventListener('click', function () {
      var open = header.classList.toggle('menu-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
    document.addEventListener('click', function (e) {
      if (!header.contains(e.target)) close();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) close();
    });

    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function initShowcase() {
    var tabs = document.querySelectorAll('.tab');
    var img = document.getElementById('show-img');
    var desc = document.getElementById('show-desc');
    if (!tabs.length || !img) return;

    function srcFor(tab) {
      return lang === 'hi' ? tab.getAttribute('data-img-hi') : tab.getAttribute('data-img-en');
    }
    function select(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      var n = tab.getAttribute('data-n');
      img.setAttribute('data-i18n-alt', 'look.a' + n);
      if (desc) desc.setAttribute('data-i18n', 'look.d' + n);
      img.classList.add('is-swapping');
      window.setTimeout(function () {
        img.setAttribute('src', srcFor(tab));
        img.classList.remove('is-swapping');
      }, 120);
      apply();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (next) { e.preventDefault(); next.focus(); select(next); }
      });
      tab.tabIndex = tab.classList.contains('is-active') ? 0 : -1;
    });
    // When the language changes, refresh the current screenshot (the quiz has a Hindi version).
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var cur = document.querySelector('.tab.is-active');
        if (cur) img.setAttribute('src', srcFor(cur));
      });
    });
  }

  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  function initDisabledLinks() {
    // "Coming soon" buttons should not jump to the top of the page.
    document.querySelectorAll('a[aria-disabled="true"]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); });
    });
  }

  function boot() {
    initDisabledLinks();
    initLang();
    initMenu();
    initShowcase();
    initReveal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
