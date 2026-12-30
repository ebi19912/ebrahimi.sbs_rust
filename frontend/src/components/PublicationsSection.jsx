import React from 'react';
import { FiBookOpen, FiExternalLink } from 'react-icons/fi';
import { RESEARCH_INTERESTS } from '../data/portfolioFallback';
import { FadeInUp } from './FadeInUp';

function getPublicationBadge(item) {
  const txt = `${item.title || ''} ${item.organization || ''}`.toLowerCase();
  if (txt.includes('wiley') || txt.includes('accepted')) {
    return {
      label: 'Journal · Accepted (Wiley)',
      cls: 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800/80',
    };
  }
  if (txt.includes('aims') || txt.includes('congress') || txt.includes('conference')) {
    return {
      label: 'Int. Conference · Peer-Reviewed',
      cls: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/80',
    };
  }
  return {
    label: 'Manuscript in Preparation',
    cls: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700',
  };
}

export const PublicationsSection = ({ papers = [], orcidUrl, t }) => {
  if (!papers || papers.length === 0) return null;

  return (
    <section
      id="research"
      className="scroll-mt-24 py-16 sm:py-24 border-y border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-100/50 dark:bg-zinc-900/30"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <FadeInUp>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400">
                {t.research.eyebrow}
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
                {t.research.heading}
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{t.research.sub}</p>
            </div>
            <a
              href={orcidUrl}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="inline-flex items-center gap-2 self-start md:self-auto min-h-[40px] px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono font-semibold text-zinc-800 dark:text-zinc-200 hover:border-teal-500 transition-colors"
            >
              <FiBookOpen className="text-teal-600 dark:text-teal-400" />
              <span>ORCID: 0000-0001-7814-2285</span>
              <FiExternalLink className="text-xs text-zinc-400" />
            </a>
          </div>
        </FadeInUp>

        {/* Publications List */}
        <div className="space-y-4">
          {papers.map((paper, idx) => {
            const badge = getPublicationBadge(paper);
            return (
              <FadeInUp key={paper.id || idx} delay={idx * 0.05}>
                <article
                  dir="ltr"
                  className="text-left rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 sm:p-6 shadow-2xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className={`font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <span className="font-mono text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      {paper.duration}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 leading-snug">
                    {paper.title}
                  </h3>
                  <div className="mt-1 text-xs sm:text-sm font-medium text-indigo-600 dark:text-indigo-400">
                    {paper.organization}
                  </div>
                  <div
                    className="mt-3 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed rich-copy"
                    dangerouslySetInnerHTML={{ __html: paper.description }}
                  />
                </article>
              </FadeInUp>
            );
          })}
        </div>

        {/* Research Interests & Theses Strip */}
        <FadeInUp delay={0.1}>
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                {t.research.interestsTitle}
              </div>
              <div className="flex flex-wrap gap-2" dir="ltr">
                {RESEARCH_INTERESTS.map((topic) => (
                  <span
                    key={topic}
                    className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                {t.research.thesesTitle}
              </div>
              <div className="space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                <div>{t.research.mscThesis}</div>
                <div>{t.research.bscThesis}</div>
              </div>
            </div>
          </div>
        </FadeInUp>
      </div>
    </section>
  );
};
