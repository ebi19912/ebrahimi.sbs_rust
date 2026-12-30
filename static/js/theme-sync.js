(function () {
  var STORAGE_KEY = 'color-scheme';

  function systemDark() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function getStored() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      return v === 'dark' || v === 'light' ? v : null;
    } catch (e) {
      return null;
    }
  }

  function apply(stored) {
    var metaContent = stored === 'dark' || stored === 'light' ? stored : 'light dark';
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', metaContent);
    var isDark = stored ? stored === 'dark' : systemDark();
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.setAttribute('data-bs-theme', isDark ? 'dark' : 'light');
    updateButtons(isDark);
    return isDark;
  }

  function updateButtons(isDark) {
    var btns = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      btns[i].setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      var sun = btns[i].querySelector('[data-icon-sun]');
      var moon = btns[i].querySelector('[data-icon-moon]');
      if (sun) sun.style.display = isDark ? 'inline-flex' : 'none';
      if (moon) moon.style.display = isDark ? 'none' : 'inline-flex';
    }
  }

  function toggle() {
    var isDark = document.documentElement.classList.contains('dark');
    var target = isDark ? 'light' : 'dark';
    var sys = systemDark() ? 'dark' : 'light';
    try {
      if (target === sys) {
        localStorage.removeItem(STORAGE_KEY);
        apply(null);
      } else {
        localStorage.setItem(STORAGE_KEY, target);
        apply(target);
      }
    } catch (e) {
      apply(target);
    }
  }

  apply(getStored());

  document.addEventListener('DOMContentLoaded', function () {
    apply(getStored());
    var btns = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', toggle);
    }
  });

  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY || e.key === null) {
      apply(getStored());
    }
  });

  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) {
      mq.addEventListener('change', function () {
        apply(getStored());
      });
    }
  }
})();
