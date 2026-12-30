import React, { useState } from 'react';
import { FiArrowUpRight, FiCheck, FiCopy, FiGithub, FiLinkedin, FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import { FaTelegramPlane, FaWhatsapp } from 'react-icons/fa';
import { BiBookOpen } from 'react-icons/bi';
import { FadeInUp } from './FadeInUp';

export const ContactSection = ({ profile, lang, t }) => {
  const [copied, setCopied] = useState(false);

  const email = profile.email || 'ebrahimirohollah@gmail.com';
  const phone = profile.mobile || '+989134544469';
  const whatsappUrl = profile.whatsapp || 'https://wa.me/989134544469';
  const orcidUrl = profile.orcid || 'https://orcid.org/0000-0001-7814-2285';

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const channels = [
    profile.telegram && { label: 'Telegram', sub: '@r_e1991', href: profile.telegram, icon: <FaTelegramPlane className="text-base" /> },
    { label: 'WhatsApp', sub: phone, href: whatsappUrl, icon: <FaWhatsapp className="text-base" /> },
    profile.linkedin && { label: 'LinkedIn', sub: 'in/rouhalahebrahimi', href: profile.linkedin, icon: <FiLinkedin className="text-base" /> },
    profile.github && { label: 'GitHub', sub: 'github.com/ebi19912', href: profile.github, icon: <FiGithub className="text-base" /> },
    { label: 'ORCID', sub: '0000-0001-7814-2285', href: orcidUrl, icon: <BiBookOpen className="text-base" /> },
    { label: t.contact.directPhone, sub: phone, href: `tel:${phone}`, icon: <FiPhone className="text-base" />, internal: true },
  ].filter(Boolean);

  return (
    <section id="contact" className="scroll-mt-24 py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <FadeInUp>
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-950 dark:bg-[#111114] text-zinc-50 p-6 sm:p-10 lg:p-12 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-teal-400 bg-teal-400/10 border border-teal-400/20 px-3 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  {t.contact.badge}
                </span>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                  {t.contact.heading}
                </h2>

                <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">{t.contact.sub}</p>

                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <FiMapPin className="text-indigo-400 flex-shrink-0" />
                  <span>
                    {lang === 'fa' ? t.hero.addressFa : profile.address || 'Yazd, Iran'} · {t.contact.locationSuffix}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-sm font-semibold transition-colors"
                  >
                    <FiMail className="text-base" />
                    <span>{t.contact.emailBtn}</span>
                  </a>

                  <button
                    type="button"
                    onClick={copyEmail}
                    dir="ltr"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-mono font-medium transition-colors cursor-pointer"
                  >
                    {copied ? <FiCheck className="text-teal-400" /> : <FiCopy />}
                    <span>{copied ? t.contact.copied : email}</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {channels.map((ch) => (
                    <a
                      key={ch.label}
                      href={ch.href}
                      target={ch.internal ? undefined : '_blank'}
                      rel={ch.internal ? undefined : 'noopener noreferrer'}
                      className="group flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-zinc-800 bg-zinc-900/80 hover:border-indigo-500/60 hover:bg-zinc-900 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-zinc-800 text-zinc-200 group-hover:bg-indigo-500/20 group-hover:text-indigo-300 flex items-center justify-center flex-shrink-0 transition-colors">
                          {ch.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-zinc-100">{ch.label}</div>
                          <div dir="ltr" className="font-mono text-[11px] text-zinc-400 truncate">
                            {ch.sub}
                          </div>
                        </div>
                      </div>
                      <FiArrowUpRight className="text-zinc-500 group-hover:text-zinc-200 flex-shrink-0 transition-colors" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </FadeInUp>
      </div>
    </section>
  );
};
