import React from 'react';
import { FiArrowRight, FiCpu, FiExternalLink, FiLayers } from 'react-icons/fi';
import { BiBrain } from 'react-icons/bi';
import { IMPACT_HIGHLIGHTS } from '../data/portfolioFallback';
import { FadeInUp } from './FadeInUp';

const SPEC_ICONS = [
  <BiBrain key="brain" className="text-xl" />,
  <FiCpu key="cpu" className="text-xl" />,
  <FiLayers key="layers" className="text-xl" />,
];

export const BentoImpact = ({ t }) => {
  return (
    <section id="impact" className="scroll-mt-24 py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
        <FadeInUp>
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              {t.impact.eyebrow}
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
              {t.impact.heading}
            </h2>
          </div>
        </FadeInUp>

        {/* 3-Column Editorial Specialties */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {t.impact.specialties.map((spec, idx) => (
            <FadeInUp key={spec.title} delay={idx * 0.05}>
              <div className="h-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-6 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/60 flex items-center justify-center">
                      {SPEC_ICONS[idx]}
                    </div>
                    <span className="font-mono text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                      {spec.tag}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
                    {spec.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">{spec.desc}</p>
                </div>
              </div>
            </FadeInUp>
          ))}
        </div>

        {/* 4-Column Verified Impact Bento */}
        <div>
          <FadeInUp>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                {t.impact.benchHeading}
              </h3>
            </div>
          </FadeInUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {IMPACT_HIGHLIGHTS.map((meta, idx) => {
              const card = t.impact.cards[idx] || meta;
              return (
                <FadeInUp key={meta.title} delay={idx * 0.04}>
                  <div className="h-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 flex flex-col justify-between hover:border-indigo-400/70 dark:hover:border-indigo-500/60 transition-colors">
                    <div>
                      <span
                        className={`inline-block text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md border ${
                          meta.accent === 'teal'
                            ? 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border-teal-200/80 dark:border-teal-800/70'
                            : 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/70'
                        }`}
                      >
                        {card.badge}
                      </span>

                      <div className="mt-4 flex items-baseline gap-2 flex-wrap">
                        <span className="font-mono tabular-nums text-2xl sm:text-[1.6rem] font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                          {card.metric}
                        </span>
                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400">{card.unit}</span>
                      </div>
                      <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">
                        {card.sub}
                      </div>

                      <h4 className="mt-3 text-sm font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
                        {card.title}
                      </h4>
                      <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{card.summary}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
                      <a
                        href={meta.href}
                        target={meta.external ? '_blank' : undefined}
                        rel={meta.external ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      >
                        <span>{card.linkLabel}</span>
                        {meta.external ? <FiExternalLink className="text-xs" /> : <FiArrowRight className="text-xs rtl:rotate-180" />}
                      </a>
                    </div>
                  </div>
                </FadeInUp>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
