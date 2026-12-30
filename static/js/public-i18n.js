(function () {
  var STORAGE_KEY = 'site-lang';

  var DICT = {
    en: {
      brandName: 'Rouhalah Ebrahimi',
      brandRole: 'AI & Software Architect',
      navAbout: 'About',
      navImpact: 'Impact',
      navResearch: 'Research',
      navProjects: 'Projects',
      navSkills: 'Skills',
      navExperience: 'Experience',
      navBlog: 'Blog',
      navTutorials: 'Tutorials',
      navContact: 'Contact',
      navResume: 'Resume',
      footerRights: '© 2026 All Rights Reserved.',
      footerPortfolio: 'Portfolio',
      blogEyebrow: 'Technical Writing',
      blogTitle: 'Blog & Engineering Notes',
      blogSub: 'Essays on medical computer vision, asymmetric clinical metrics, enterprise data governance, RAG architectures, and Python/Rust systems.',
      blogReadMore: 'Read Article',
      blogEmptyTitle: 'No published articles yet',
      blogEmptySub: 'Technical deep dives on clinical AI, RAG architecture, and Rust systems will appear here soon.',
      blogBackAll: 'All Articles',
      blogDraftNote: 'Admin Preview: This post is currently a Draft and is hidden from public visitors.',
      backPortfolio: 'Back to Portfolio',
      tutEyebrow: 'Structured Learning',
      tutTitle: 'Tutorials & Technical Courses',
      tutSub: 'Hands-on guides and curriculum notes covering Python engineering, deep learning, RAG pipelines, and systems administration.',
      tutStart: 'Start Learning',
      tutEmptyTitle: 'No tutorials published yet',
      tutEmptySub: 'Structured learning tracks for Python, Applied AI, and Rust are being prepared.',
      tutAllTopics: 'All Topics',
      tutCourseTrack: 'Course Track',
      tutNoLessons: 'No lessons in this track yet',
      tutNoLessonsSub: 'Check back soon for new lessons.',
      tutAllTracks: 'All Tracks',
      tutEstRead: 'Estimated read:',
    },
    fa: {
      brandName: 'روح‌اله ابراهیمی',
      brandRole: 'مهندس هوش مصنوعی و معمار نرم‌افزار',
      navAbout: 'درباره من',
      navImpact: 'دستاوردها',
      navResearch: 'پژوهش‌ها',
      navProjects: 'پروژه‌ها',
      navSkills: 'مهارت‌ها',
      navExperience: 'سوابق',
      navBlog: 'وبلاگ',
      navTutorials: 'آموزش‌ها',
      navContact: 'تماس',
      navResume: 'رزومه PDF',
      footerRights: '© ۲۰۲۶ تمامی حقوق محفوظ است.',
      footerPortfolio: 'صفحه اصلی',
      blogEyebrow: 'نوشته‌های فنی و پژوهشی',
      blogTitle: 'وبلاگ و یادداشت‌های مهندسی',
      blogSub: 'مقالات و تجربیات عملی در حوزه بینایی ماشین پزشکی، متریک‌های بالینی، حاکمیت داده، معماری‌های RAG و سیستم‌های Python و Rust.',
      blogReadMore: 'مطالعه مقاله',
      blogEmptyTitle: 'هنوز مقاله‌ای منتشر نشده است',
      blogEmptySub: 'نوشته‌های تخصصی درباره هوش مصنوعی پزشکی، معماری RAG و مهندسی Rust به‌زودی در این بخش منتشر خواهند شد.',
      blogBackAll: 'همه مقالات',
      blogDraftNote: 'پیش‌نمایش ادمین: این نوشته در وضعیت پیش‌نویس است و برای عموم نمایش داده نمی‌شود.',
      backPortfolio: 'بازگشت به صفحه اصلی',
      tutEyebrow: 'آموزش‌های ساختاریافته',
      tutTitle: 'آموزش‌ها و دوره‌های تخصصی',
      tutSub: 'راهنماهای عملی و جزوه‌های آموزشی برنامه‌نویسی پایتون، یادگیری عمیق، پایپ‌لاین‌های RAG و مدیریت سیستم‌ها.',
      tutStart: 'شروع یادگیری',
      tutEmptyTitle: 'هنوز دوره آموزشی منتشر نشده است',
      tutEmptySub: 'مسیرهای آموزشی پایتون، هوش مصنوعی کاربردی و Rust در حال آماده‌سازی هستند.',
      tutAllTopics: 'همه سرفصل‌ها',
      tutCourseTrack: 'مسیر آموزشی',
      tutNoLessons: 'هنوز درسی در این سرفصل ثبت نشده است',
      tutNoLessonsSub: 'به‌زودی درس‌های جدید اضافه خواهند شد.',
      tutAllTracks: 'همه دوره‌ها',
      tutEstRead: 'زمان مطالعه:',
    },
  };

  function detectBrowserIran() {
    try {
      var navLang = (navigator.language || '').toLowerCase();
      if (navLang.indexOf('fa') === 0) return true;
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz === 'Asia/Tehran') return true;
    } catch (e) {}
    return false;
  }

  function getStored() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      return v === 'fa' || v === 'en' ? v : null;
    } catch (e) {
      return null;
    }
  }

  function getInitial() {
    var stored = getStored();
    if (stored) return stored;
    return detectBrowserIran() ? 'fa' : 'en';
  }

  function applyLang(lang) {
    var isFa = lang === 'fa';
    document.documentElement.lang = isFa ? 'fa' : 'en';
    document.documentElement.dir = isFa ? 'rtl' : 'ltr';

    var t = DICT[isFa ? 'fa' : 'en'];
    var els = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < els.length; i++) {
      var key = els[i].getAttribute('data-i18n');
      if (t[key]) els[i].textContent = t[key];
    }

    var btns = document.querySelectorAll('[data-lang-toggle-label]');
    for (var j = 0; j < btns.length; j++) {
      btns[j].textContent = isFa ? 'EN' : 'فارسی';
    }
  }

  function toggleLang() {
    var current = document.documentElement.lang === 'fa' ? 'fa' : 'en';
    var next = current === 'fa' ? 'en' : 'fa';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {}
    applyLang(next);
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyLang(getInitial());

    // Also query /api/locale once if user hasn't explicitly overridden language
    if (!getStored()) {
      fetch('/api/locale')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (d && d.suggested_lang === 'fa' && !getStored()) {
            applyLang('fa');
          }
        })
        .catch(function () {});
    }

    var toggles = document.querySelectorAll('[data-lang-toggle]');
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].addEventListener('click', toggleLang);
    }

    // Mobile drawer toggle
    var menuBtn = document.getElementById('site-mobile-menu-btn');
    var drawer = document.getElementById('site-mobile-drawer');
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', function () {
        var isOpen = drawer.classList.toggle('is-open');
        menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }
  });

  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY || e.key === null) {
      applyLang(getInitial());
    }
  });
})();
