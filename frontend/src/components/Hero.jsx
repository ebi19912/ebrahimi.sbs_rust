import React from 'react';
import {
  FiArrowRight,
  FiArrowUpRight,
  FiCheck,
  FiDownload,
  FiGithub,
  FiLinkedin,
  FiMail,
  FiMapPin,
  FiTwitter,
} from 'react-icons/fi';
import { FaTelegramPlane, FaWhatsapp, FaYoutube } from 'react-icons/fa';
import { BiBookOpen } from 'react-icons/bi';
import { FadeInUp } from './FadeInUp';

export const Hero = ({ profile, lang, t }) => {
  const isFa = lang === 'fa';
  const orcidUrl = profile.orcid || 'https://orcid.org/0000-0001-7814-2285';
  const whatsappUrl = profile.whatsapp || 'https://wa.me/989134544469';

  const socialLinks = [
    profile.github && { href: profile.github, label: 'GitHub', icon: <FiGithub className="text-base" /> },
    profile.linkedin && { href: profile.linkedin, label: 'LinkedIn', icon: <FiLinkedin className="text-base" /> },
    { href: orcidUrl, label: 'ORCID', icon: <BiBookOpen className="text-base" />, text: 'ORCID' },
    profile.telegram && { href: profile.telegram, label: 'Telegram', icon: <FaTelegramPlane className="text-base" /> },
    { href: whatsappUrl, label: 'WhatsApp', icon: <FaWhatsapp className="text-base" /> },
    profile.twitter && { href: profile.twitter, label: 'Twitter', icon: <FiTwitter className="text-base" /> },
    profile.youtube && { href: profile.youtube, label: 'YouTube', icon: <FaYoutube className="text-base" /> },
  ].filter(Boolean);

  return (
    <section
      id="about"
      className="relative scroll-mt-24 pt-24 sm:pt-28 pb-14 sm:pb-20 border-b border-zinc-200/80 dark:border-zinc-800/80 editorial-grid"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-indigo-500/[0.06] dark:from-indigo-500/[0.11] via-transparent to-transparent"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left/Start Editorial Column */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            <FadeInUp>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-teal-500 flex-shrink-0" />
                <span className={isFa ? '' : 'font-mono'}>{t.hero.badge}</span>
              </div>
            </FadeInUp>

            <FadeInUp delay={0.05}>
              <h1
                id="main-content"
                tabIndex={-1}
                className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 leading-[1.15]"
              >
                {isFa ? t.hero.fullNameFa : profile.full_name}
                <span className="block mt-2.5 text-lg sm:text-2xl lg:text-[1.55rem] font-semibold text-zinc-500 dark:text-zinc-400">
                  {t.hero.subtitle}
                </span>
              </h1>
            </FadeInUp>

            <FadeInUp delay={0.09}>
              {isFa ? (
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-8 max-w-2xl">
                  {t.hero.aboutFa}
                </p>
              ) : profile.about_me ? (
                <div
                  className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl rich-copy"
                  dangerouslySetInnerHTML={{ __html: profile.about_me }}
                />
              ) : (
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                  M.Sc. in Artificial Intelligence &amp; Robotics (Top-Ranked Graduate, 20/20 thesis). Building production LLM/RAG
                  systems, peer-reviewed medical computer vision architectures, and high-throughput platforms in Python
                  and Rust.
                </p>
              )}
            </FadeInUp>

            {/* Disciplined CTA Hierarchy */}
            <FadeInUp delay={0.12}>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white dark:text-zinc-950 text-sm font-semibold shadow-xs transition-colors"
                >
                  <FiMail className="text-base" />
                  <span>{t.hero.ctaContact}</span>
                </a>

                <a
                  href="/download_resume"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-semibold transition-colors"
                >
                  <FiDownload className="text-base" />
                  <span>{t.hero.ctaCv}</span>
                </a>

                <div className="flex flex-wrap items-center gap-1.5 sm:ps-1">
                  {socialLinks.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      title={item.label}
                      className="inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors text-xs font-mono font-medium"
                    >
                      {item.icon}
                      {item.text && <span>{item.text}</span>}
                    </a>
                  ))}
                </div>
              </div>
            </FadeInUp>

            {/* Key Metrics Strip */}
            <FadeInUp delay={0.15}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80">
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-900/60 p-3.5">
                  <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
                    {t.hero.stat1Value}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{t.hero.stat1Label}</div>
                </div>
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-900/60 p-3.5">
                  <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-teal-600 dark:text-teal-400 tracking-tight">
                    {t.hero.stat2Value}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{t.hero.stat2Label}</div>
                </div>
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-900/60 p-3.5">
                  <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-indigo-600 dark:text-indigo-400 tracking-tight">
                    {t.hero.stat3Value}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{t.hero.stat3Label}</div>
                </div>
                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-900/60 p-3.5">
                  <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
                    {t.hero.stat4Value}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{t.hero.stat4Label}</div>
                </div>
              </div>
            </FadeInUp>
          </div>

          {/* Right/End Editorial Identity Card */}
          <div className="lg:col-span-5 xl:col-span-4">
            <FadeInUp delay={0.1}>
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0">
                    <div className="w-full h-full rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                      {profile.profile_pic ? (
                        <img
                          src={`/static/uploads/${profile.profile_pic}`}
                          alt={isFa ? t.hero.fullNameFa : profile.full_name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <span>{profile.full_name ? profile.full_name[0] : 'R'}</span>
                      )}
                    </div>
                    <span
                      title="Verified Academic & Engineering Profile"
                      className="absolute -bottom-1.5 -end-1.5 w-6 h-6 rounded-lg bg-teal-600 text-white flex items-center justify-center border-2 border-white dark:border-[#111114]"
                    >
                      <FiCheck className="text-xs" />
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="text-[11px] uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-semibold">
                      {t.hero.cardDegree}
                    </div>
                    <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">{t.hero.cardInst}</div>
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mt-1.5">
                      <FiMapPin className="text-zinc-400 flex-shrink-0" />
                      <span>{isFa ? t.hero.addressFa : profile.address || 'Yazd, Iran'}</span>
                    </div>
                  </div>
                </div>

                {/* Clickable Research & Engineering Jump Tiles */}
                <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 space-y-2.5">
                  <a
                    href="#research"
                    className="group flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 hover:border-teal-500/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-wider text-teal-600 dark:text-teal-400 font-semibold">
                        {t.hero.jump1Kicker}
                      </div>
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate mt-0.5">
                        {t.hero.jump1Title}
                      </div>
                    </div>
                    <FiArrowUpRight className="text-zinc-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 flex-shrink-0 transition-colors" />
                  </a>

                  <a
                    href="#projects"
                    className="group flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 hover:border-indigo-500/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-semibold">
                        {t.hero.jump2Kicker}
                      </div>
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate mt-0.5">
                        {t.hero.jump2Title}
                      </div>
                    </div>
                    <FiArrowRight className="text-zinc-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 flex-shrink-0 transition-colors rtl:rotate-180" />
                  </a>
                </div>

                <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                  <span>{t.hero.cardFooterNote}</span>
                  <a
                    href={orcidUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="font-mono text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    ORCID ↗
                  </a>
                </div>
              </div>
            </FadeInUp>
          </div>
        </div>
      </div>
    </section>
  );
};
