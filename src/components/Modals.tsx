import { useEffect } from 'react';
import { Download, ExternalLink, Printer, X } from 'lucide-react';
import {
  EXPERIENCE_AND_EDUCATION,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  triggerResumeDownload,
  type ProjectItem,
} from '../data/portfolio';
import { GithubIcon } from './Icons';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.72)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border p-6 sm:p-8 max-h-[88vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
              {project.category}
              {project.featured && ' · Featured'}
              {project.isLive && ' · Live'}
            </p>
            <h3
              id="project-modal-title"
              className="font-display text-2xl font-bold tracking-tight"
            >
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="w-9 h-9 rounded-lg border inline-flex items-center justify-center shrink-0 cursor-pointer"
            style={{
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm sm:text-base leading-relaxed mb-6" style={{ color: 'var(--text-secondary)' }}>
          {project.description}
        </p>

        <div
          className="border-t border-b py-5 mb-6"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <h4 className="text-xs font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
            Architecture Overview
          </h4>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {project.architectureNote}
          </p>
        </div>

        <div className="mb-7 space-y-3">
          <div>
            <span className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-muted)' }}>
              Key Capabilities
            </span>
            <p className="text-sm" style={{ color: 'var(--text-primary)' }}>
              {project.highlights.join(' · ')}
            </p>
          </div>
          <div>
            <span className="text-xs font-semibold block mb-1" style={{ color: 'var(--text-muted)' }}>
              Stack
            </span>
            <p className="font-mono-data text-xs" style={{ color: 'var(--text-secondary)' }}>
              {project.stack.join(' / ')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={project.codeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-fg)',
            }}
          >
            <GithubIcon className="w-4 h-4" />
            View Code
          </a>
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg border"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <ExternalLink className="w-4 h-4" />
              Live Demo
            </a>
          )}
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
      if (e.key === 'Escape') onClose();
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.72)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border p-6 sm:p-8 max-h-[88vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex flex-wrap items-start justify-between gap-4 pb-5 mb-6 border-b"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <h3
              id="resume-modal-title"
              className="font-display text-2xl font-bold tracking-tight"
            >
              {PROFILE.fullName}
            </h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {PROFILE.role} · {PROFILE.location} · {PROFILE.email}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={triggerResumeDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer"
              style={{
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="w-9 h-9 rounded-lg border inline-flex items-center justify-center cursor-pointer"
              style={{
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-6 text-sm">
          <div>
            <h4 className="font-display font-semibold mb-2">Experience & Education</h4>
            <div className="space-y-4">
              {EXPERIENCE_AND_EDUCATION.map((item) => (
                <div key={item.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold">
                      {item.organization} — {item.role}
                    </span>
                    <span className="font-mono-data text-xs" style={{ color: 'var(--text-muted)' }}>
                      {item.period}
                    </span>
                  </div>
                  <p className="text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                    {item.location}
                  </p>
                  <ul className="list-disc list-inside space-y-1" style={{ color: 'var(--text-secondary)' }}>
                    {item.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div
            className="pt-5 border-t"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <h4 className="font-display font-semibold mb-2">Selected Projects</h4>
            <div className="grid sm:grid-cols-2 gap-4">
              {PROJECTS.map((p) => (
                <div key={p.id}>
                  <p className="font-semibold">{p.title}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {p.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            className="pt-5 border-t"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <h4 className="font-display font-semibold mb-2">Technical Skills</h4>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {SKILL_GROUPS.map((sg) => (
                <p key={sg.id} style={{ color: 'var(--text-secondary)' }}>
                  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {sg.name} ({sg.percentage}%):
                  </span>{' '}
                  {sg.tools.join(', ')}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
