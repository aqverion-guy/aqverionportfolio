import { useRef, type MouseEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '../../data/projects';
import { GithubIcon } from '../layout/Icons';

interface ProjectCardProps {
  project: ProjectItem;
  className?: string;
  onSelect: (project: ProjectItem) => void;
}

export function ProjectCard({ project, className = '', onSelect }: ProjectCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);

  const handleMove = (e: MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const accentHex = project.accent === 'crimson' ? '230, 36, 41' : '30, 107, 255';
  const accentColor = project.accent === 'crimson' ? '#e62429' : '#1e6bff';

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMove}
      className={`group relative rounded-2xl border border-white/[0.09] bg-[#10131d] p-6 sm:p-8 flex flex-col justify-between overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-white/20 ${className}`}
    >
      {/* Dynamic cursor-reactive crimson/blue tech spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(${accentHex}, 0.14), transparent 65%)`,
        }}
      />

      {/* Faint corner web accent line */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-24 h-24 opacity-[0.06] group-hover:opacity-[0.14] transition-opacity"
      >
        <path d="M120 35 Q 78 38 65 0" stroke="#f5f7ff" strokeWidth="1" />
        <path d="M120 75 Q 58 68 35 0" stroke="#f5f7ff" strokeWidth="1" />
        <line x1="120" y1="0" x2="25" y2="95" stroke="#f5f7ff" strokeWidth="0.8" />
      </svg>

      <div className="relative z-10">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs mb-4">
          <span className="font-mono-tech font-semibold" style={{ color: accentColor }}>
            {project.index}
          </span>
          <span className="text-white/25" aria-hidden="true">/</span>
          <span className="text-[#9299aa]">{project.category}</span>
          {project.featured && (
            <>
              <span className="text-white/25" aria-hidden="true">·</span>
              <span className="text-[#f5f7ff]">Featured</span>
            </>
          )}
        </div>

        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#f5f7ff] mb-2">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="text-left hover:underline underline-offset-4 cursor-pointer"
          >
            {project.title}
          </button>
        </h3>

        {project.subtitle && (
          <p className="font-mono-tech text-xs text-[#9299aa] mb-3">{project.subtitle}</p>
        )}

        <p className="text-sm sm:text-base leading-relaxed text-[#c5cbe0] max-w-xl mb-6">
          {project.description}
        </p>

        <p className="text-xs text-[#f5f7ff]/85 mb-3">
          {project.highlights.join(' · ')}
        </p>

        <p className="font-mono-tech text-xs text-[#9299aa] mb-8">
          {project.technologies.join(' / ')}
        </p>
      </div>

      <div className="relative z-10 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#f5f7ff] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <GithubIcon className="w-4 h-4" />
          View on GitHub
        </a>

        <button
          type="button"
          onClick={() => onSelect(project)}
          className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:underline underline-offset-4"
          style={{ color: accentColor }}
        >
          Inspect System
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
}
