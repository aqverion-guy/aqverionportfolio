import { useState } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import {
  PROFILE,
  PROJECT_FILTERS,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolio';
import { GithubIcon } from './Icons';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const [filter, setFilter] = useState<ProjectCategory>('All');

  const filtered = PROJECTS.filter((project) => {
    if (filter === 'All') return true;
    if (filter === 'Featured') return project.featured;
    return project.category === filter;
  });

  return (
    <section
      id="projects"
      className="border-b py-20 sm:py-24"
      style={{ borderColor: 'var(--border-hairline)' }}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium mb-3" style={{ color: 'var(--text-muted)' }}>
              What I&apos;ve built
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-3"
              style={{ color: 'var(--text-primary)' }}
            >
              Projects
            </h2>
            <p className="text-base max-w-xl" style={{ color: 'var(--text-secondary)' }}>
              Real-world systems built with production-grade thinking, not tutorial rewrites.
            </p>
          </div>

          <p
            className="font-mono-data text-xs whitespace-nowrap shrink-0"
            style={{ color: 'var(--text-muted)' }}
          >
            4 Projects · 2 Featured · Production-grade
          </p>
        </div>

        {/* Interactive filter bar (functional segmented tabs) */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-1.5 mb-10 pb-6 border-b"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          {PROJECT_FILTERS.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(cat)}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'var(--bg-subtle)',
                  color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Project cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="group rounded-2xl border p-6 sm:p-7 flex flex-col justify-between transition-colors duration-150"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div>
                <div
                  className="text-xs font-medium mb-3 flex flex-wrap items-center gap-x-2 gap-y-1"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <span>{project.category}</span>
                  {project.featured && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span style={{ color: 'var(--accent)' }}>Featured</span>
                    </>
                  )}
                  {project.isLive && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Live</span>
                    </>
                  )}
                </div>

                <h3
                  className="font-display text-xl sm:text-2xl font-bold tracking-tight mb-3"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="text-left hover:underline underline-offset-4 cursor-pointer"
                  >
                    {project.title}
                  </button>
                </h3>

                <p
                  className="text-sm sm:text-base leading-relaxed mb-5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {project.summary}
                </p>

                <p className="text-xs mb-3" style={{ color: 'var(--text-primary)' }}>
                  {project.highlights.join(' · ')}
                </p>

                <p
                  className="font-mono-data text-xs mb-6"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {project.stack.join(' / ')}
                </p>
              </div>

              <div
                className="pt-4 border-t flex flex-wrap items-center justify-between gap-4 text-sm"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <div className="flex items-center gap-5">
                  <a
                    href={project.codeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    View Code
                  </a>
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Live Demo
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="inline-flex items-center gap-1 text-xs font-semibold hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  style={{ color: 'var(--accent)' }}
                >
                  Details
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <a
          href={PROFILE.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold hover:underline underline-offset-4"
          style={{ color: 'var(--text-primary)' }}
        >
          <GithubIcon className="w-4 h-4" />
          View all projects on GitHub
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>
    </section>
  );
}
