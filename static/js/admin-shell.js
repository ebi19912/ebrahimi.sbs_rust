(function () {
  var SECTIONS = [
    {
      title: 'Overview',
      items: [
        { href: '/admin', icon: 'bi-grid-1x2', label: 'Dashboard' },
        { href: '/admin/analytics', icon: 'bi-bar-chart-line', label: 'Visitor Analytics' },
        { href: '/admin/server', icon: 'bi-shield-check', label: 'Server & Security' }
      ]
    },
    {
      title: 'Content CMS',
      items: [
        { href: '/admin/profile', icon: 'bi-person-badge', label: 'Profile & Bio' },
        { href: '/admin/projects', icon: 'bi-kanban', label: 'Projects' },
        { href: '/admin/resume', icon: 'bi-mortarboard', label: 'Resume & Papers' },
        { href: '/admin/skills', icon: 'bi-lightning-charge', label: 'Skills' },
        { href: '/admin/demos', icon: 'bi-window-stack', label: 'Live Demos' },
        { href: '/admin/blog', icon: 'bi-journal-text', label: 'Blog Posts' },
        { href: '/admin/tutorials', icon: 'bi-code-square', label: 'Tutorials' }
      ]
    },
    {
      title: 'AI & Resume Tools',
      items: [
        { href: '/admin/ai-resume', icon: 'bi-stars', label: 'AI Resume Tailor' },
        { href: '/admin/manual-builder', icon: 'bi-sliders', label: 'Manual Builder' },
        { href: '/admin/resume-templates', icon: 'bi-palette', label: 'Resume Templates' },
        { href: '/admin/ai-settings', icon: 'bi-robot', label: 'AI Settings' }
      ]
    }
  ];

  var QUICK_COMMANDS = [
    { href: '/admin/account', icon: 'bi-gear', label: 'Account Security', group: 'System' },
    { href: '/admin/refresh-ai-knowledge', icon: 'bi-arrow-repeat', label: 'Sync AI Knowledge Base', group: 'Quick Action' },
    { href: '/admin/projects/new', icon: 'bi-plus-circle', label: 'Create New Project', group: 'Quick Action' },
    { href: '/admin/blog/new', icon: 'bi-pencil-square', label: 'Write New Blog Post', group: 'Quick Action' },
    { href: '/', icon: 'bi-box-arrow-up-right', label: 'View Public Portfolio', group: 'External' }
  ];

  var ALL_COMMANDS = [];
  SECTIONS.forEach(function (sec) {
    sec.items.forEach(function (it) {
      ALL_COMMANDS.push({ href: it.href, icon: it.icon, label: it.label, group: sec.title });
    });
  });
  ALL_COMMANDS = ALL_COMMANDS.concat(QUICK_COMMANDS);

  function isActivePath(href) {
    var path = window.location.pathname;
    if (href === '/admin') return path === '/admin' || path === '/admin/';
    return path.indexOf(href) === 0;
  }

  function buildRailHtml() {
    var navHtml = SECTIONS.map(function (sec) {
      var links = sec.items.map(function (it) {
        var active = isActivePath(it.href) ? ' is-active' : '';
        return '<a class="d4-rail-link' + active + '" href="' + it.href + '"><i class="bi ' + it.icon + '"></i><span>' + it.label + '</span></a>';
      }).join('');
      return '<div class="d4-rail-section">' + sec.title + '</div>' + links;
    }).join('');

    var accActive = isActivePath('/admin/account') ? ' is-active' : '';
    return (
      '<div class="d4-backdrop" id="d4-backdrop"></div>' +
      '<aside class="d4-rail" id="d4-rail" aria-label="Admin navigation">' +
        '<div class="d4-rail-header">' +
          '<a href="/admin" class="d4-rail-brand-wrap">' +
            '<span class="d4-rail-brand">RE</span>' +
            '<span class="d4-rail-brand-text">' +
              '<span class="d4-rail-brand-title">Admin Console</span>' +
              '<span class="d4-rail-brand-sub">ebrahimi.sbs</span>' +
            '</span>' +
          '</a>' +
          '<button type="button" class="d4-rail-close" data-close-rail aria-label="Close sidebar"><i class="bi bi-x-lg"></i></button>' +
        '</div>' +
        '<nav class="d4-rail-nav">' + navHtml + '</nav>' +
        '<div class="d4-rail-bottom">' +
          '<a class="d4-rail-link' + accActive + '" href="/admin/account"><i class="bi bi-gear"></i><span>Account Security</span></a>' +
          '<button type="button" class="d4-rail-link" data-theme-toggle aria-label="Toggle color theme">' +
            '<span data-icon-sun style="display:none;align-items:center;gap:10px;"><i class="bi bi-sun"></i><span>Light Mode</span></span>' +
            '<span data-icon-moon style="display:inline-flex;align-items:center;gap:10px;"><i class="bi bi-moon"></i><span>Dark Mode</span></span>' +
          '</button>' +
          '<a class="d4-rail-link" href="/logout"><i class="bi bi-box-arrow-right"></i><span>Logout</span></a>' +
        '</div>' +
      '</aside>'
    );
  }

  function buildCommandDialog() {
    if (document.getElementById('d4-cmd-dialog')) return;
    var dlg = document.createElement('dialog');
    dlg.id = 'd4-cmd-dialog';
    dlg.className = 'd4-cmd-dialog';
    dlg.setAttribute('closedby', 'any');
    dlg.setAttribute('aria-label', 'Quick command search');
    dlg.innerHTML =
      '<div class="d4-cmd-input-wrap">' +
        '<i class="bi bi-search" style="color:var(--d4-muted);"></i>' +
        '<input id="d4-cmd-input" class="d4-cmd-input" type="text" placeholder="Search admin pages, tools, or actions..." autocomplete="off">' +
        '<span class="d4-kbd">ESC</span>' +
      '</div>' +
      '<div id="d4-cmd-list" class="d4-cmd-list"></div>' +
      '<div class="d4-cmd-footer"><span>Navigate &amp; jump anywhere</span><span>⌘K / Ctrl+K</span></div>';
    document.body.appendChild(dlg);

    var input = dlg.querySelector('#d4-cmd-input');
    var list = dlg.querySelector('#d4-cmd-list');

    function render(q) {
      var term = (q || '').trim().toLowerCase();
      var matches = ALL_COMMANDS.filter(function (it) {
        return !term || it.label.toLowerCase().indexOf(term) !== -1 || it.group.toLowerCase().indexOf(term) !== -1;
      });
      list.innerHTML = matches.map(function (it) {
        return (
          '<a class="d4-cmd-item" href="' + it.href + '">' +
            '<span style="display:inline-flex;align-items:center;gap:10px;"><i class="bi ' + it.icon + '" style="color:var(--d4-muted);"></i><span>' + it.label + '</span></span>' +
            '<span class="d4-kbd">' + it.group + '</span>' +
          '</a>'
        );
      }).join('') || '<div style="padding:18px;text-align:center;color:var(--d4-muted);font-size:0.84rem;">No matching command found</div>';
    }

    input.addEventListener('input', function () { render(input.value); });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) dlg.close();
    });

    window.d4OpenCmd = function () {
      render('');
      input.value = '';
      if (!dlg.open) dlg.showModal();
      setTimeout(function () { input.focus(); }, 20);
    };

    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        window.d4OpenCmd();
      }
    });
  }

  function syncThemeIcons() {
    var isDark = document.documentElement.classList.contains('dark');
    var themeBtns = document.querySelectorAll('[data-theme-toggle]');
    for (var k = 0; k < themeBtns.length; k++) {
      var sun = themeBtns[k].querySelector('[data-icon-sun]');
      var moon = themeBtns[k].querySelector('[data-icon-moon]');
      if (sun) sun.style.display = isDark ? 'inline-flex' : 'none';
      if (moon) moon.style.display = isDark ? 'none' : 'inline-flex';
    }
  }

  function bindShellInteractions() {
    var searchBtns = document.querySelectorAll('[data-open-cmd]');
    for (var i = 0; i < searchBtns.length; i++) {
      searchBtns[i].addEventListener('click', function () {
        if (window.d4OpenCmd) window.d4OpenCmd();
      });
    }

    var rail = document.getElementById('d4-rail');
    var backdrop = document.getElementById('d4-backdrop');

    function setRailOpen(open) {
      if (rail) rail.classList.toggle('is-open', open);
      if (backdrop) backdrop.classList.toggle('is-open', open);
    }

    var menuBtns = document.querySelectorAll('[data-toggle-rail]');
    for (var j = 0; j < menuBtns.length; j++) {
      menuBtns[j].addEventListener('click', function () {
        setRailOpen(!(rail && rail.classList.contains('is-open')));
      });
    }

    var closeBtns = document.querySelectorAll('[data-close-rail]');
    for (var c = 0; c < closeBtns.length; c++) {
      closeBtns[c].addEventListener('click', function () { setRailOpen(false); });
    }

    if (backdrop) {
      backdrop.addEventListener('click', function () { setRailOpen(false); });
    }

    syncThemeIcons();
  }

  document.addEventListener('DOMContentLoaded', function () {
    buildCommandDialog();

    if (!document.querySelector('.d4-app')) {
      document.body.classList.add('d4-subpage-body');
      var title = document.title || 'Admin Console';
      var wrapper = document.createElement('div');
      wrapper.className = 'd4-app';
      wrapper.innerHTML =
        buildRailHtml() +
        '<div class="d4-main">' +
          '<header class="d4-topbar">' +
            '<div class="d4-greeting-wrap">' +
              '<button type="button" class="d4-icon-btn d4-mobile-menu-btn" data-toggle-rail aria-label="Open navigation menu"><i class="bi bi-list"></i></button>' +
              '<h1 class="d4-greeting">' + title + '</h1>' +
            '</div>' +
            '<div class="d4-topbar-right">' +
              '<button type="button" class="d4-search-btn" data-open-cmd>' +
                '<span><i class="bi bi-search me-2"></i>Jump to page...</span>' +
                '<span class="d4-kbd">⌘K</span>' +
              '</button>' +
              '<a href="/" target="_blank" class="d4-icon-btn" title="View Live Site" aria-label="View Live Site"><i class="bi bi-box-arrow-up-right"></i></a>' +
              '<a href="/admin" class="d4-btn-dark"><i class="bi bi-grid-1x2"></i><span>Overview</span></a>' +
            '</div>' +
          '</header>' +
          '<div id="d4-subpage-slot"></div>' +
        '</div>';

      var slot = wrapper.querySelector('#d4-subpage-slot');
      var children = Array.prototype.slice.call(document.body.childNodes);
      for (var i = 0; i < children.length; i++) {
        var node = children[i];
        if (node.id === 'd4-cmd-dialog' || node.tagName === 'SCRIPT') continue;
        slot.appendChild(node);
      }
      document.body.insertBefore(wrapper, document.body.firstChild);

      var injectedToggles = wrapper.querySelectorAll('[data-theme-toggle]');
      for (var t = 0; t < injectedToggles.length; t++) {
        injectedToggles[t].addEventListener('click', function () {
          var currentDark = document.documentElement.classList.contains('dark');
          var target = currentDark ? 'light' : 'dark';
          var sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
          try {
            if ((target === 'dark') === sysDark) {
              localStorage.removeItem('color-scheme');
            } else {
              localStorage.setItem('color-scheme', target);
            }
          } catch (e) {}
          document.documentElement.classList.toggle('dark', target === 'dark');
          document.documentElement.setAttribute('data-bs-theme', target);
          var meta = document.querySelector('meta[name="color-scheme"]');
          if (meta) meta.setAttribute('content', (target === 'dark') === sysDark ? 'light dark' : target);
          syncThemeIcons();
        });
      }
    }

    bindShellInteractions();

    var toast = document.getElementById('d4-flash-toast');
    if (toast) {
      setTimeout(function () {
        toast.style.transition = 'opacity 0.3s ease';
        toast.style.opacity = '0';
        setTimeout(function () { toast.remove(); }, 350);
      }, 4500);
    }
  });
})();
