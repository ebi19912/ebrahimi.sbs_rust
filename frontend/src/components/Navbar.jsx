import React, { useEffect, useState } from 'react';
import { FiDownload, FiGlobe, FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi';

const NAV_KEYS = [
  { href: '#about', key: 'about', id: 'about' },
  { href: '#impact', key: 'impact', id: 'impact' },
  { href: '#research', key: 'research', id: 'research' },
  { href: '#projects', key: 'projects', id: 'projects' },
  { href: '#demos', key: 'demos', id: 'demos', requiresDemos: true },
  { href: '#skills', key: 'skills', id: 'skills' },
  { href: '#experience', key: 'experience', id: 'experience' },
  { href: '#contact', key: 'contact', id: 'contact' },
  { href: '/blog', key: 'blog', externalRoute: true },
  { href: '/tutorials', key: 'tutorials', externalRoute: true },
];

export const Navbar = ({ profile, hasDemos, theme, onToggleTheme, lang, onToggleLang, t }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('about');

  const visibleItems = NAV_KEYS.filter((item) => !item.requiresDemos || hasDemos);

  useEffect(() => {
    const sectionIds = NAV_KEYS.filter((i) => (!i.requiresDemos || hasDemos) && i.id).map((i) => i.id);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: [0, 0.2, 0.5] }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [hasDemos]);

  const initials = (profile?.full_name || 'RE')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const displayName = lang === 'fa' ? t.hero.fullNameFa : profile.full_name;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-[#fafafa]/85 dark:bg-[#09090b]/85 backdrop-blur-md">
      <a
        href="#main-content"
        className="visually-hidden fixed top-3 start-3 z-50 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg"
      >
        {t.skipToContent}
      </a>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2.5">
        {/* Brand */}
        <a href="#about" className="flex items-center gap-2.5 group min-w-0">
          <div className="w-9 h-9 rounded-lg bg-zinc-950 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-950 font-mono font-semibold text-xs tracking-tight flex items-center justify-center flex-shrink-0 transition-transform duration-150 group-hover:scale-[1.03]">
            {initials || 'RE'}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-sm tracking-tight text-zinc-950 dark:text-zinc-50 truncate">
              {displayName}
            </span>
            <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
              {t.brandRole}
            </span>
          </div>
        </a>

        {/* Primary Desktop Nav */}
        <nav aria-label="Primary" className="hidden xl:flex items-center gap-0.5">
          {visibleItems.map((item) => {
            const isActive = item.id && activeId === item.id;
            return (
              <a
                key={item.key}
                href={item.href}
                className={`px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'text-zinc-950 dark:text-zinc-50 bg-zinc-200/70 dark:bg-zinc-800/80 font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                }`}
              >
                {t.nav[item.key]}
              </a>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی'}
            title={lang === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی'}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2.5 sm:px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            <FiGlobe className="text-sm text-indigo-600 dark:text-indigo-400" />
            <span>{lang === 'fa' ? 'EN' : 'فارسی'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="min-w-[44px] min-h-[44px] rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:border-zinc-300 dark:hover:border-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <FiSun className="text-base" /> : <FiMoon className="text-base" />}
          </button>

          <a
            href="/download_resume"
            className="hidden sm:inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 sm:px-4 rounded-lg bg-zinc-950 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-950 hover:opacity-90 text-xs sm:text-[13px] font-semibold transition-opacity"
          >
            <FiDownload className="text-sm" />
            <span>{t.nav.resume}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="xl:hidden min-w-[44px] min-h-[44px] rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <FiX className="text-lg" /> : <FiMenu className="text-lg" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile"
          className="xl:hidden border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md px-4 py-3 shadow-lg"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {visibleItems.map((item) => (
              <a
                key={item.key}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`min-h-[44px] px-3 rounded-lg flex items-center text-sm font-medium transition-colors ${
                  item.externalRoute
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/40'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                }`}
              >
                {t.nav[item.key]}
              </a>
            ))}
            <a
              href="/download_resume"
              className="col-span-2 mt-1 min-h-[44px] px-3 rounded-lg bg-zinc-950 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-950 flex items-center justify-center gap-2 text-sm font-semibold"
            >
              <FiDownload />
              <span>{t.nav.resume}</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
};
