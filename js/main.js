(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Mobile menu */
  var menuBtn = $('#menu-btn'), links = $('#nav-links');
  function setMenu(open) {
    links.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    $('use', menuBtn).setAttribute('href', open ? '#i-x' : '#i-menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(!links.classList.contains('open')); });
  $$('a', links).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* Theme */
  var themeBtn = $('#theme-btn'), root = document.documentElement;
  function syncTheme() {
    var dark = root.dataset.theme !== 'light';
    $('use', themeBtn).setAttribute('href', dark ? '#i-sun' : '#i-moon');
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    var meta = $('meta[name="theme-color"]'); if (meta) meta.content = dark ? '#0a0e14' : '#f7f8fa';
  }
  themeBtn.addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    syncTheme();
  });
  syncTheme();

  /* Header border on scroll */
  var bar = $('#top-bar');
  function onScroll() { bar.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Active nav link + reveal on scroll */
  if ('IntersectionObserver' in window) {
    var navMap = {};
    $$('a', links).forEach(function (a) { navMap[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id === 'playbooks' ? 'skills' : e.target.id === 'education' ? 'recognition' : e.target.id;
        $$('a', links).forEach(function (a) { a.classList.remove('active'); });
        if (navMap[id]) navMap[id].classList.add('active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { spy.observe(s); });

    var rv = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el) { rv.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* Playbook tabs */
  var tabs = $$('.pb-tab');
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    if (window.matchMedia('(max-width: 860px)').matches) tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (e.key === 'Home') n = -i; if (e.key === 'End') n = tabs.length - 1 - i;
      if (n === undefined) return;
      e.preventDefault();
      selectTab(tabs[(i + n + tabs.length) % tabs.length], true);
    });
  });

  /* Certification filter */
  $$('.cert-filter button').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.filter;
      $$('.cert-filter button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('#cert-grid .cert').forEach(function (c) { c.hidden = f !== 'all' && c.dataset.cat !== f; });
    });
  });

  /* Dialogs: resume modal and image lightbox */
  var lastFocus = null, openDlg = null;
  function show(dlg, focusEl) {
    lastFocus = document.activeElement; openDlg = dlg;
    dlg.hidden = false; document.body.style.overflow = 'hidden';
    (focusEl || $('a[href], button', dlg)).focus();
  }
  function hide() {
    if (!openDlg) return;
    openDlg.hidden = true; document.body.style.overflow = '';
    if (openDlg.id === 'lightbox') $('img', openDlg).removeAttribute('src');
    openDlg = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  var resume = $('#resume');
  $$('[data-open="resume"]').forEach(function (b) { b.addEventListener('click', function () { show(resume, $('.btn-primary', resume)); }); });
  $('[data-close]', resume).addEventListener('click', hide);
  resume.addEventListener('click', function (e) { if (e.target === resume) hide(); });

  var lb = $('#lightbox'), lbImg = $('img', lb), lbCap = $('p', lb);
  $$('[data-zoom]').forEach(function (b) {
    b.addEventListener('click', function () {
      var img = $('img', b);
      lbImg.src = b.dataset.zoom;
      lbImg.alt = img ? img.alt : (b.dataset.caption || '');
      lbCap.textContent = b.dataset.caption || (img ? img.alt : '');
      show(lb, $('.close', lb));
    });
  });
  lb.addEventListener('click', hide);

  document.addEventListener('keydown', function (e) {
    if (!openDlg) return;
    if (e.key === 'Escape') { hide(); return; }
    if (e.key === 'Tab') {
      var f = $$('a[href], button', openDlg);
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
})();
