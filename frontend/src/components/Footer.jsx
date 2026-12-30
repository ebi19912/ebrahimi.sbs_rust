import React from 'react';
import { FiGithub, FiLinkedin, FiMail, FiTwitter } from 'react-icons/fi';
import { FaTelegramPlane, FaWhatsapp, FaYoutube } from 'react-icons/fa';
import { fmtNum } from '../utils/i18n';

export const Footer = ({ profile, lang, t }) => {
  const orcidUrl = profile.orcid || 'https://orcid.org/0000-0001-7814-2285';
  const whatsappUrl = profile.whatsapp || 'https://wa.me/989134544469';

  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] text-zinc-500 dark:text-zinc-400">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 sm:pe-28 pt-8 pb-24 sm:py-10 flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="text-center md:text-start">
          <div className="font-bold text-sm text-zinc-950 dark:text-zinc-50">
            {lang === 'fa' ? t.hero.fullNameFa : profile.full_name}
          </div>
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            © {fmtNum(new Date().getFullYear(), lang)} {t.footer.rights}
          </div>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-1.5">
          <a
            href="/blog"
            className="inline-flex items-center justify-center min-h-[44px] px-3 rounded-lg text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {t.nav.blog}
          </a>
          <a
            href="/tutorials"
            className="inline-flex items-center justify-center min-h-[44px] px-3 rounded-lg text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {t.nav.tutorials}
          </a>
          <a
            href={orcidUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="ORCID academic profile"
            className="inline-flex items-center justify-center min-h-[44px] px-3 rounded-lg font-mono text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            ORCID
          </a>

          {profile.github && (
            <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <FiGithub className="text-base" />
            </a>
          )}
          {profile.linkedin && (
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <FiLinkedin className="text-base" />
            </a>
          )}
          {profile.telegram && (
            <a href={profile.telegram} target="_blank" rel="noopener noreferrer" aria-label="Telegram contact" className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <FaTelegramPlane className="text-base" />
            </a>
          )}
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp contact" className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
            <FaWhatsapp className="text-base" />
          </a>
          {profile.twitter && (
            <a href={profile.twitter} target="_blank" rel="noopener noreferrer" aria-label="Twitter profile" className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <FiTwitter className="text-base" />
            </a>
          )}
          {profile.youtube && (
            <a href={profile.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube channel" className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <FaYoutube className="text-base" />
            </a>
          )}
          {profile.email && (
            <a href={`mailto:${profile.email}`} aria-label="Send email" className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
              <FiMail className="text-base" />
            </a>
          )}
        </nav>
      </div>
    </footer>
  );
};
