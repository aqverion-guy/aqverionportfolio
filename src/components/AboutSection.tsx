import { ArrowRight } from 'lucide-react';
import {
  ABOUT_PARAGRAPHS,
  ABOUT_PRINCIPLES,
  CORE_STACK,
  PROFILE,
} from '../data/portfolio';

export function AboutSection() {
  return (
    <section
      id="about"
      className="border-b py-20 sm:py-24"
      style={{ borderColor: 'var(--border-hairline)' }}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Narrative column */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium mb-3" style={{ color: 'var(--text-muted)' }}>
              Get to know me
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-6"
              style={{ color: 'var(--text-primary)' }}
            >
              About Me
            </h2>

            <div className="space-y-4 text-base leading-relaxed max-w-[66ch] mb-8" style={{ color: 'var(--text-secondary)' }}>
              {ABOUT_PARAGRAPHS.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <ul
              className="border-t mb-8"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              {ABOUT_PRINCIPLES.map((item, idx) => (
                <li
                  key={item}
                  className="py-3.5 border-b flex items-baseline gap-4 text-sm sm:text-base"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <span
                    className="font-mono-data text-xs shrink-0"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    0{idx + 1}.
                  </span>
                  <span style={{ color: 'var(--text-primary)' }}>{item}</span>
                </li>
              ))}
            </ul>

            <a
              href="#projects"
              className="inline-flex items-center gap-2 text-sm font-semibold transition-colors hover:underline underline-offset-4"
              style={{ color: 'var(--accent)' }}
            >
              View My Projects
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          {/* Core Stack & availability column */}
          <div className="lg:col-span-5 lg:pt-12">
            <div
              className="rounded-2xl border p-6 sm:p-8"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <h3
                className="font-display text-lg font-semibold mb-1"
                style={{ color: 'var(--text-primary)' }}
              >
                Core Stack
              </h3>
              <p className="text-xs mb-6" style={{ color: 'var(--text-muted)' }}>
                Primary languages, ML frameworks, and deployment tooling
              </p>

              <div
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-x-4 gap-y-3 border-t border-b py-6 mb-6"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                {CORE_STACK.map((tool) => (
                  <span
                    key={tool}
                    className="font-mono-data text-sm"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {tool}
                  </span>
                ))}
              </div>

              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {PROFILE.availability}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
