import React from 'react';
import { FiArrowUpRight, FiMonitor } from 'react-icons/fi';
import { cleanDemoDescription } from '../data/portfolioFallback';
import { FadeInUp } from './FadeInUp';

export const DemosSection = ({ demos = [], t }) => {
  if (!demos || demos.length === 0) return null;

  return (
    <section
      id="demos"
      className="scroll-mt-24 py-16 sm:py-24 border-y border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-100/50 dark:bg-zinc-900/30"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <FadeInUp>
          <div className="max-w-2xl mb-10">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400">
              {t.demos.eyebrow}
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
              {t.demos.heading}
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{t.demos.sub}</p>
          </div>
        </FadeInUp>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {demos.map((demo, idx) => (
            <FadeInUp key={demo.id || idx} delay={idx * 0.05}>
              <div className="h-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] overflow-hidden flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                <div>
                  <div dir="ltr" className="px-4 py-2.5 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/60 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                      <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                      <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                    </div>
                    <span className="font-mono text-[10px] text-zinc-400 truncate max-w-[170px]">
                      /demo/{demo.slug}/
                    </span>
                  </div>

                  <div className="p-5">
                    {demo.media_file ? (
                      <div className="w-full aspect-video rounded-xl overflow-hidden mb-4 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
                        {demo.media_file.match(/\.(mp4|webm|ogg)$/i) ? (
                          <video
                            src={`/static/uploads/${demo.media_file}`}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={`/static/uploads/${demo.media_file}`}
                            alt={demo.title}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 border border-teal-200/70 dark:border-teal-800/70 flex items-center justify-center mb-4">
                        <FiMonitor className="text-lg" />
                      </div>
                    )}

                    <h3 dir="ltr" className="text-left text-base font-bold text-zinc-950 dark:text-zinc-50 leading-snug">
                      {demo.title}
                    </h3>
                    <p dir="ltr" className="text-left mt-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                      {cleanDemoDescription(demo)}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2">
                  <a
                    href={`/demo/${demo.slug}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full min-h-[40px] rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-950 hover:text-white dark:hover:bg-zinc-100 dark:hover:text-zinc-950 text-zinc-800 dark:text-zinc-200 text-xs font-semibold transition-colors"
                  >
                    <span>{t.demos.openDemo}</span>
                    <FiArrowUpRight className="text-sm" />
                  </a>
                </div>
              </div>
            </FadeInUp>
          ))}
        </div>
      </div>
    </section>
  );
};
