import React, { useEffect, useRef } from 'react';
import { FiExternalLink, FiGithub, FiX } from 'react-icons/fi';
import { cleanProjectDescription, parseTags } from '../data/portfolioFallback';

function formatVideoEmbed(url) {
  if (!url) return '';
  if (url.includes('watch?v=')) {
    return url.replace('watch?v=', 'embed/').split('&')[0];
  }
  if (url.includes('youtu.be/')) {
    return url.replace('youtu.be/', 'youtube.com/embed/').split('?')[0];
  }
  return url;
}

export const ProjectModal = ({ project, onClose, t }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    // Safari fallback for closedby="any" (pointerdown + pointerup outside bounding rect)
    let cleanupFallback = null;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e) => {
        pressedOutside = outside(e);
      };
      const onUp = (e) => {
        if (pressedOutside && outside(e) && dialog.open) {
          dialog.close();
        }
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      if (cleanupFallback) cleanupFallback();
    };
  }, [onClose]);

  const tags = project ? parseTags(project.tags) : [];

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="project-modal-title"
      className="text-zinc-900 dark:text-zinc-100"
    >
      {project && (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-2xl overflow-hidden flex flex-col max-h-[calc(100dvh-2rem)]">
          {/* Header */}
          <div className="px-5 sm:px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-4 bg-zinc-50/70 dark:bg-zinc-900/50">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                    project.status === 'ongoing'
                      ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                      : 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                  }`}
                >
                  {project.status === 'ongoing' ? 'In Progress' : 'Completed'}
                </span>
              </div>
              <h1
                id="project-modal-title"
                className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-zinc-50 leading-snug"
              >
                {project.title}
              </h1>
            </div>
            <form method="dialog">
              <button
                type="submit"
                autoFocus
                aria-label="Close project details"
                className="min-w-[40px] min-h-[40px] rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <FiX className="text-lg" />
              </button>
            </form>
          </div>

          {/* Scrollable Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
            {project.media_file ? (
              <div className="w-full aspect-video rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
                {project.media_file.match(/\.(mp4|webm|ogg)$/i) ? (
                  <video src={`/static/uploads/${project.media_file}`} controls className="w-full h-full object-cover" />
                ) : (
                  <img
                    src={`/static/uploads/${project.media_file}`}
                    alt={project.title}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            ) : project.video_link ? (
              <div className="w-full aspect-video rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
                <iframe
                  title={`${project.title} video preview`}
                  src={formatVideoEmbed(project.video_link)}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : null}

            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {cleanProjectDescription(project)}
            </p>

            {project.full_content && (
              <div
                className="prose prose-sm prose-zinc dark:prose-invert max-w-none rich-copy pt-3 border-t border-zinc-100 dark:border-zinc-800"
                dangerouslySetInnerHTML={{ __html: project.full_content }}
              />
            )}

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="font-mono text-[11px] px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 sm:px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {project.live_link && (
                <a
                  href={project.live_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white dark:text-zinc-950 text-xs font-semibold transition-colors"
                >
                  <span>{t ? t.projects.visitLive : 'Visit Live Platform'}</span>
                  <FiExternalLink />
                </a>
              )}
              {project.github_link && (
                <a
                  href={project.github_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold transition-colors"
                >
                  <FiGithub />
                  <span>{t ? t.projects.sourceGithub : 'Source on GitHub'}</span>
                </a>
              )}
            </div>
            <form method="dialog">
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 cursor-pointer"
              >
                {t ? t.projects.close : 'Close'}
              </button>
            </form>
          </div>
        </div>
      )}
    </dialog>
  );
};
