import React, { useMemo, useState } from 'react';
import { FiArrowUpRight, FiChevronDown, FiChevronUp, FiCode, FiGithub, FiPlayCircle } from 'react-icons/fi';
import { cleanProjectDescription, inferProjectCategory, parseTags } from '../data/portfolioFallback';
import { fmtNum } from '../utils/i18n';
import { FadeInUp } from './FadeInUp';
import { ProjectModal } from './ProjectModal';

const FILTER_IDS = ['all', 'platforms', 'vision', 'genai', 'systems'];
const INITIAL_VISIBLE_COUNT = 8;

export const ProjectsSection = ({ completed = [], ongoing = [], lang, t }) => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const allProjects = useMemo(() => {
    return [...completed, ...ongoing].map((p) => ({
      ...p,
      _category: inferProjectCategory(p),
      _tags: parseTags(p.tags),
      _description: cleanProjectDescription(p),
    }));
  }, [completed, ongoing]);

  const counts = useMemo(() => {
    const map = { all: allProjects.length, platforms: 0, vision: 0, genai: 0, systems: 0 };
    allProjects.forEach((p) => {
      if (map[p._category] !== undefined) map[p._category] += 1;
    });
    return map;
  }, [allProjects]);

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return allProjects;
    return allProjects.filter((p) => p._category === activeFilter);
  }, [allProjects, activeFilter]);

  const displayed = showAll || activeFilter !== 'all' ? filtered : filtered.slice(0, INITIAL_VISIBLE_COUNT);

  return (
    <section id="projects" className="scroll-mt-24 py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <FadeInUp>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                {t.projects.eyebrow}
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
                {t.projects.heading}
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{t.projects.sub}</p>
            </div>

            <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-1.5">
              {FILTER_IDS.filter((id) => id === 'all' || counts[id] > 0).map((id) => {
                const isActive = activeFilter === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setActiveFilter(id);
                      setShowAll(false);
                    }}
                    className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 border ${
                      isActive
                        ? 'bg-zinc-950 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-950 border-zinc-950 dark:border-zinc-100'
                        : 'bg-white dark:bg-[#111114] text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-zinc-950 dark:hover:text-zinc-100'
                    }`}
                  >
                    <span>{t.projects.filters[id]}</span>
                    <span className={`font-mono tabular-nums text-[10px] ${isActive ? 'opacity-75' : 'text-zinc-400'}`}>
                      {fmtNum(counts[id], lang)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </FadeInUp>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {displayed.map((proj, idx) => {
            const hasDetails = Boolean(proj.full_content || proj.video_link || proj.media_file);
            const visibleTags = proj._tags.slice(0, 4);
            const extraTagCount = Math.max(0, proj._tags.length - 4);

            return (
              <FadeInUp key={proj.id || `${proj.title}-${idx}`} delay={(idx % 4) * 0.04}>
                <article className="h-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 sm:p-6 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3.5">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        <FiCode className="text-indigo-600 dark:text-indigo-400" />
                        <span className="uppercase">{proj._category}</span>
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                          proj.status === 'ongoing'
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/70'
                            : 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800/70'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            proj.status === 'ongoing' ? 'bg-amber-500' : 'bg-teal-500'
                          }`}
                        />
                        {proj.status === 'ongoing' ? t.projects.ongoing : t.projects.completed}
                      </span>
                    </div>

                    <h3 dir="ltr" className="text-left text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 leading-snug tracking-tight">
                      {proj.title}
                    </h3>

                    <p dir="ltr" className="text-left mt-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                      {proj._description}
                    </p>

                    {visibleTags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-4" dir="ltr">
                        {visibleTags.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                          >
                            {tag}
                          </span>
                        ))}
                        {extraTagCount > 0 && (
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded-md text-zinc-400">
                            +{extraTagCount}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {proj.github_link && (
                        <a
                          href={proj.github_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`GitHub repository for ${proj.title}`}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:border-zinc-300 dark:hover:border-zinc-700 text-xs font-semibold transition-colors"
                        >
                          <FiGithub className="text-sm" />
                          <span>{t.projects.code}</span>
                        </a>
                      )}
                      {hasDetails && (
                        <button
                          type="button"
                          onClick={() => setSelectedProject(proj)}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950/80 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <FiPlayCircle className="text-sm" />
                          <span>{t.projects.details}</span>
                        </button>
                      )}
                    </div>

                    {proj.live_link ? (
                      <a
                        href={proj.live_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 min-h-[38px] px-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <span>{t.projects.visit}</span>
                        <FiArrowUpRight className="text-sm" />
                      </a>
                    ) : (
                      <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                        {proj.github_link ? t.projects.openSource : t.projects.production}
                      </span>
                    )}
                  </div>
                </article>
              </FadeInUp>
            );
          })}
        </div>

        {activeFilter === 'all' && filtered.length > INITIAL_VISIBLE_COUNT && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#111114] text-zinc-800 dark:text-zinc-200 hover:border-indigo-500 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{showAll ? t.projects.showFewer : t.projects.showAll(filtered.length)}</span>
              {showAll ? <FiChevronUp /> : <FiChevronDown />}
            </button>
          </div>
        )}
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} t={t} />
    </section>
  );
};
