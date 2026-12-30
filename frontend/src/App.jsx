import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { initialPortfolioData } from './data/portfolioFallback';
import { getResolvedTheme, subscribeColorScheme, toggleColorScheme } from './utils/theme';
import {
  applyDocumentLang,
  getInitialLang,
  getStoredLang,
  setManualLang,
  TRANSLATIONS,
} from './utils/i18n';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BentoImpact } from './components/BentoImpact';
import { PublicationsSection } from './components/PublicationsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { DemosSection } from './components/DemosSection';
import { SkillsSection } from './components/SkillsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ChatWidget } from './components/ChatWidget';

export default function App() {
  const [data, setData] = useState(initialPortfolioData);
  const [theme, setTheme] = useState(() => getResolvedTheme());
  const [lang, setLang] = useState(() => getInitialLang());

  useEffect(() => {
    applyDocumentLang(lang);
  }, [lang]);

  useEffect(() => {
    return subscribeColorScheme((resolved) => setTheme(resolved));
  }, []);

  useEffect(() => {
    if (data?.profile?.favicon) {
      const faviconUrl = `/static/uploads/${data.profile.favicon}`;
      let link = document.querySelector("link[rel*='icon']");
      if (link) {
        link.href = faviconUrl;
      } else {
        link = document.createElement('link');
        link.rel = 'icon';
        link.href = faviconUrl;
        document.head.appendChild(link);
      }
    }
  }, [data?.profile?.favicon]);

  useEffect(() => {
    axios
      .get('/api/portfolio')
      .then((res) => {
        if (res.data) {
          // Auto-select Persian for Iran visitors unless user manually chose a language
          if (!getStoredLang() && res.data.suggested_lang === 'fa') {
            setLang('fa');
          }
          if (res.data.profile && res.data.profile.full_name) {
            setData((prev) => ({
              ...prev,
              ...res.data,
              profile: { ...prev.profile, ...res.data.profile },
              papers: res.data.papers && res.data.papers.length > 0 ? res.data.papers : prev.papers,
            }));
          }
        }
      })
      .catch(() => {
        // Fallback dataset already loaded cleanly
      });
  }, []);

  const handleToggleTheme = () => {
    const resolved = toggleColorScheme();
    setTheme(resolved);
  };

  const handleToggleLang = () => {
    const next = lang === 'fa' ? 'en' : 'fa';
    setManualLang(next);
    setLang(next);
  };

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const {
    profile,
    skills,
    exp,
    edu,
    completed,
    ongoing,
    demos,
    honors,
    papers,
    certifications = initialPortfolioData.certifications,
    languages = initialPortfolioData.languages,
  } = data;

  const orcidUrl = profile.orcid || 'https://orcid.org/0000-0001-7814-2285';

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar
        profile={profile}
        hasDemos={Boolean(demos && demos.length > 0)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        lang={lang}
        onToggleLang={handleToggleLang}
        t={t}
      />

      <main>
        <Hero profile={profile} lang={lang} t={t} />
        <BentoImpact lang={lang} t={t} />
        <PublicationsSection papers={papers} orcidUrl={orcidUrl} t={t} />
        <ProjectsSection completed={completed} ongoing={ongoing} lang={lang} t={t} />
        <DemosSection demos={demos} t={t} />
        <SkillsSection skills={skills} certifications={certifications} languages={languages} lang={lang} t={t} />
        <ExperienceSection exp={exp} edu={edu} honors={honors} t={t} />
        <ContactSection profile={profile} lang={lang} t={t} />
      </main>

      <Footer profile={profile} lang={lang} t={t} />
      <ChatWidget lang={lang} t={t} />
    </div>
  );
}
