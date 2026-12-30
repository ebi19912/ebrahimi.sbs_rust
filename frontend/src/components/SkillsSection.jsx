import React from 'react';
import { FiAward, FiCheckCircle, FiGlobe } from 'react-icons/fi';
import { SKILL_GROUPS } from '../data/portfolioFallback';
import { fmtNum } from '../utils/i18n';
import { FadeInUp } from './FadeInUp';

export const SkillsSection = ({ skills = [], certifications = [], languages = [], lang, t }) => {
  const isFa = lang === 'fa';
  const displayLanguages = isFa
    ? [
        { name: 'فارسی', level: 'زبان مادری' },
        { name: 'انگلیسی', level: 'تسلط حرفه‌ای، فنی و نگارش مقالات علمی' },
      ]
    : languages;

  const knownText = SKILL_GROUPS.flatMap((g) => g.items).join(' ').toLowerCase();
  const extraDbSkills = (skills || []).filter((s) => {
    const raw = (s?.name || '').trim().toLowerCase();
    if (!raw) return false;
    const words = raw.split(/[\s(),/&+-]+/).filter((w) => w.length >= 4);
    const covered = words.some((w) => knownText.includes(w));
    return !covered;
  });

  return (
    <section id="skills" className="scroll-mt-24 py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <FadeInUp>
          <div className="max-w-2xl mb-10">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              {t.skills.eyebrow}
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
              {t.skills.heading}
            </h2>
          </div>
        </FadeInUp>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {SKILL_GROUPS.map((group, idx) => (
            <FadeInUp key={group.id} delay={idx * 0.04}>
              <div className="h-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm sm:text-base font-bold text-zinc-950 dark:text-zinc-50">
                    {t.skills.groupTitles[group.id] || group.title}
                  </h3>
                  <span
                    className={`font-mono text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md border ${
                      group.accent === 'teal'
                        ? 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border-teal-200/80 dark:border-teal-800/70'
                        : 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/70'
                    }`}
                  >
                    {fmtNum(group.items.length, lang)} {t.skills.coreLabel}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2" dir="ltr">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="font-mono text-xs px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </FadeInUp>
          ))}
        </div>

        {extraDbSkills.length > 0 && (
          <FadeInUp delay={0.08}>
            <div className="mt-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                {t.skills.additional}
              </div>
              <div className="flex flex-wrap gap-2" dir="ltr">
                {extraDbSkills.map((s, idx) => (
                  <span
                    key={s.id || idx}
                    className="font-mono text-xs px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          </FadeInUp>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 mt-5">
          <FadeInUp delay={0.08} className="lg:col-span-8">
            <div className="h-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <FiAward className="text-lg text-teal-600 dark:text-teal-400" />
                <h3 className="text-sm sm:text-base font-bold text-zinc-950 dark:text-zinc-50">
                  {t.skills.linkedinTitle(certifications.length)}
                </h3>
              </div>
              <div className="flex flex-wrap gap-2" dir="ltr">
                {certifications.map((cert, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 font-mono text-xs px-3 py-1 rounded-full bg-teal-50/70 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800/70"
                  >
                    <FiCheckCircle className="text-xs text-teal-600 dark:text-teal-400" />
                    {cert}
                  </span>
                ))}
              </div>
            </div>
          </FadeInUp>

          <FadeInUp delay={0.12} className="lg:col-span-4">
            <div className="h-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <FiGlobe className="text-lg text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm sm:text-base font-bold text-zinc-950 dark:text-zinc-50">
                  {t.skills.languagesTitle}
                </h3>
              </div>
              <div className="space-y-2.5">
                {displayLanguages.map((langItem, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800"
                  >
                    <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{langItem.name}</div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{langItem.level}</div>
                  </div>
                ))}
              </div>
            </div>
          </FadeInUp>
        </div>
      </div>
    </section>
  );
};
