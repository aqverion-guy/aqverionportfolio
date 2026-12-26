import { useEffect } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { PROFILE, TIMELINE, triggerResumeDownload } from '../data/experience';
import { PROJECTS, type ProjectItem } from '../data/projects';
import { TECH_GROUPS } from '../data/skills';
import { playDownload, playModal, playSelect } from '../lib/sfx';
import { GithubIcon } from './layout/Icons';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playModal(false);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  const accentColor = project.accent === 'crimson' ? '#e62429' : '#1e6bff';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-xs dark:bg-black/80"
      onClick={() => {
        playModal(false);
        onClose();
      }}
    >
      <div
        data-lenis-prevent
        className="w-full max-w-2xl rounded-2xl border border-black/12 bg-white p-6 sm:p-8 max-h-[88vh] overflow-y-auto text-[#0c1220] shadow-2xl dark:border-white/15 dark:bg-[#10131d] dark:text-[#f5f7ff]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="font-mono-tech text-xs mb-1.5" style={{ color: accentColor }}>
              {project.index} / {project.category}
            </p>
            <h3 id="project-modal-title" className="font-display text-2xl sm:text-3xl font-bold">
              {project.title}
            </h3>
            {project.subtitle && (
              <p className="font-mono-tech text-xs text-[#58657a] dark:text-[#9299aa] mt-1">{project.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            data-sfx-custom
            onClick={() => {
              playModal(false);
              onClose();
            }}
            aria-label="Close project details"
            className="w-9 h-9 rounded-lg border border-black/15 inline-flex items-center justify-center text-[#334155] hover:text-[#0c1220] dark:border-white/15 dark:text-[#c5cbe0] dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm sm:text-base leading-relaxed text-[#334155] dark:text-[#c5cbe0] mb-6">
          {project.details}
        </p>

        <div className="border-t border-b border-black/[0.08] dark:border-white/[0.08] py-5 mb-6">
          <h4 className="font-mono-tech text-xs tracking-[0.14em] text-[#58657a] dark:text-[#9299aa] mb-2">
            SYSTEM ARCHITECTURE
          </h4>
          <p className="text-sm leading-relaxed text-[#334155] dark:text-[#c5cbe0]">
            {project.architectureNote}
          </p>
        </div>

        <div className="space-y-4 mb-7">
          <div>
            <span className="block font-mono-tech text-[11px] text-[#58657a] dark:text-[#9299aa] mb-1">
              HIGHLIGHTS
            </span>
            <p className="text-sm text-[#0c1220] dark:text-[#f5f7ff]">{project.highlights.join(' · ')}</p>
          </div>
          <div>
            <span className="block font-mono-tech text-[11px] text-[#58657a] dark:text-[#9299aa] mb-1">
              TECHNOLOGIES
            </span>
            <p className="font-mono-tech text-xs text-[#334155] dark:text-[#c5cbe0]">
              {project.technologies.join(' / ')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#e62429] text-[#f5f7ff] hover:bg-[#c81e22] transition-colors"
          >
            <GithubIcon className="w-4 h-4" />
            View Repository on GitHub
          </a>
        </div>
      </div>
    </div>
  );
}

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playModal(false);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-xs dark:bg-black/80"
      onClick={() => {
        playModal(false);
        onClose();
      }}
    >
      <div
        data-lenis-prevent
        className="w-full max-w-3xl rounded-2xl border border-black/12 bg-white p-6 sm:p-8 max-h-[88vh] overflow-y-auto text-[#0c1220] shadow-2xl dark:border-white/15 dark:bg-[#10131d] dark:text-[#f5f7ff]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 mb-6 border-b border-black/[0.08] dark:border-white/[0.08]">
          <div>
            <h3 id="resume-modal-title" className="font-display text-2xl font-bold">
              {PROFILE.fullName}
            </h3>
            <p className="text-sm text-[#58657a] dark:text-[#9299aa] mt-1">
              {PROFILE.company} · {PROFILE.eyebrow} · {PROFILE.location} · {PROFILE.email}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-sfx-custom
              onClick={() => {
                playDownload();
                triggerResumeDownload();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#e62429] text-[#f5f7ff] hover:bg-[#c81e22] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
            <button
              type="button"
              data-sfx-custom
              onClick={() => {
                playSelect();
                window.print();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-black/15 text-[#0c1220] hover:border-[#1e6bff] dark:border-white/15 dark:text-[#f5f7ff] dark:hover:border-[#1e6bff] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
            <button
              type="button"
              data-sfx-custom
              onClick={() => {
                playModal(false);
                onClose();
              }}
              aria-label="Close resume preview"
              className="w-9 h-9 rounded-lg border border-black/15 inline-flex items-center justify-center text-[#334155] hover:text-[#0c1220] dark:border-white/15 dark:text-[#c5cbe0] dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-6 text-sm">
          <div>
            <h4 className="font-mono-tech text-xs tracking-[0.14em] text-[#1e6bff] mb-3">
              EXPERIENCE &amp; EDUCATION
            </h4>
            <div className="space-y-4">
              {TIMELINE.map((item) => (
                <div key={item.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-[#0c1220] dark:text-[#f5f7ff]">
                      {item.organization} — {item.role}
                    </span>
                    <span className="font-mono-tech text-xs text-[#58657a] dark:text-[#9299aa]">{item.date}</span>
                  </div>
                  <p className="text-xs text-[#58657a] dark:text-[#9299aa] mb-1.5">{item.location}</p>
                  <ul className="list-disc list-inside space-y-1 text-[#334155] dark:text-[#c5cbe0]">
                    {item.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-black/[0.08] dark:border-white/[0.08]">
            <h4 className="font-mono-tech text-xs tracking-[0.14em] text-[#e62429] mb-3">
              PROJECTS
            </h4>
            <div className="grid sm:grid-cols-2 gap-4">
              {PROJECTS.map((p) => (
                <div key={p.id}>
                  <p className="font-semibold text-[#0c1220] dark:text-[#f5f7ff]">{p.title}</p>
                  <p className="text-xs text-[#58657a] dark:text-[#9299aa] mt-0.5">{p.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-black/[0.08] dark:border-white/[0.08]">
            <h4 className="font-mono-tech text-xs tracking-[0.14em] text-[#1e6bff] mb-3">
              TECHNOLOGY STACK
            </h4>
            <div className="space-y-2 text-[#334155] dark:text-[#c5cbe0]">
              {TECH_GROUPS.map((g) => (
                <p key={g.id}>
                  <span className="font-semibold text-[#0c1220] dark:text-[#f5f7ff]">{g.title}:</span>{' '}
                  {g.items.map((i) => i.name).join(', ')}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
