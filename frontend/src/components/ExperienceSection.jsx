import React from 'react';
import { FiAward, FiBookOpen, FiBriefcase } from 'react-icons/fi';
import { FadeInUp } from './FadeInUp';

function isTeachingRole(item) {
  const txt = `${item.title || ''} ${item.organization || ''}`.toLowerCase();
  return txt.includes('instructor') || txt.includes('teacher') || txt.includes('artam') || txt.includes('tvto');
}

const TimelineCard = ({ item, accent = 'indigo' }) => (
  <article
    dir="ltr"
    className="text-left relative rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
      <span
        className={`font-mono text-[11px] font-semibold uppercase tracking-wide ${
          accent === 'teal'
            ? 'text-teal-600 dark:text-teal-400'
            : accent === 'amber'
            ? 'text-amber-600 dark:text-amber-400'
            : 'text-indigo-600 dark:text-indigo-400'
        }`}
      >
        {item.duration}
      </span>
    </div>
    <h4 className="text-base font-bold text-zinc-950 dark:text-zinc-50 leading-snug">{item.title}</h4>
    <div className="text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 mt-0.5 mb-2.5">
      {item.organization}
    </div>
    <div
      className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed rich-copy"
      dangerouslySetInnerHTML={{ __html: item.description }}
    />
  </article>
);

export const ExperienceSection = ({ exp = [], edu = [], honors = [], t }) => {
  const coreWork = exp.filter((item) => !isTeachingRole(item));
  const teaching = exp.filter((item) => isTeachingRole(item));
  const leftItems = coreWork.length > 0 ? coreWork : exp;

  return (
    <section
      id="experience"
      className="scroll-mt-24 py-16 sm:py-24 border-t border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-100/50 dark:bg-zinc-900/30"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <FadeInUp>
          <div className="max-w-2xl mb-10">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              {t.experience.eyebrow}
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
              {t.experience.heading}
            </h2>
          </div>
        </FadeInUp>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
          <FadeInUp>
            <div>
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-900 flex items-center justify-center">
                  <FiBriefcase className="text-base" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-zinc-50">
                  {t.experience.workTitle}
                </h3>
              </div>

              <div className="space-y-4">
                {leftItems.map((item, idx) => (
                  <TimelineCard key={item.id || `work-${idx}`} item={item} accent="indigo" />
                ))}
              </div>
            </div>
          </FadeInUp>

          <FadeInUp delay={0.08}>
            <div className="space-y-8">
              <div>
                <div className="flex items-center gap-2.5 mb-5">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 border border-teal-200/70 dark:border-teal-900 flex items-center justify-center">
                    <FiBookOpen className="text-base" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-zinc-50">
                    {t.experience.eduTitle}
                  </h3>
                </div>
                <div className="space-y-4">
                  {edu.map((item, idx) => (
                    <TimelineCard key={item.id || `edu-${idx}`} item={item} accent="teal" />
                  ))}
                </div>
              </div>

              {teaching.length > 0 && (
                <div>
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-900 flex items-center justify-center">
                      <FiBookOpen className="text-base" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-zinc-50">
                      {t.experience.teachTitle}
                    </h3>
                  </div>
                  <div className="space-y-4">
                    {teaching.map((item, idx) => (
                      <TimelineCard key={item.id || `teach-${idx}`} item={item} accent="indigo" />
                    ))}
                  </div>
                </div>
              )}

              {honors.length > 0 && (
                <div>
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200/70 dark:border-amber-900 flex items-center justify-center">
                      <FiAward className="text-base" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-zinc-50">
                      {t.experience.honorsTitle}
                    </h3>
                  </div>
                  <div className="space-y-4">
                    {honors.map((item, idx) => (
                      <TimelineCard key={item.id || `honor-${idx}`} item={item} accent="amber" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </FadeInUp>
        </div>
      </div>
    </section>
  );
};
