import { ArrowDown, ArrowRight, Contrast, Download, FileText, Mail, Moon, Sun } from 'lucide-react';
import {
  HERO_STATS,
  PROFILE,
  triggerResumeDownload,
  type ThemeMode,
} from '../data/portfolio';
import { CharacterCanvas } from './CharacterCanvas';
import { GithubIcon, LinkedinIcon } from './Icons';

interface HeroProps {
  theme: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  onOpenResume: () => void;
}

const THEME_OPTIONS: Array<{ id: ThemeMode; label: string; icon: typeof Moon }> = [
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'bw', label: 'B&W', icon: Contrast },
];

export function Hero({ theme, onThemeChange, onOpenResume }: HeroProps) {
  return (
    <section
      id="top"
      className="border-b"
      style={{ borderColor: 'var(--border-hairline)' }}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-8 lg:pt-14 lg:pb-12">
        {/* Balanced 2-column split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left column: Typographic hero narrative & actions */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2 lg:py-6">
            <div>
              <p
                className="text-sm font-medium mb-4"
                style={{ color: 'var(--accent)' }}
              >
                {PROFILE.role}
              </p>

              <h1
                className="font-display font-bold tracking-tight leading-[1.06] mb-5"
                style={{
                  fontSize: 'clamp(2.5rem, 5vw, 4.15rem)',
                  color: 'var(--text-primary)',
                }}
              >
                {PROFILE.headline}
                <br />
                <span className="font-editorial italic font-normal">
                  {PROFILE.lastName}
                </span>
              </h1>

              <p
                className="text-base sm:text-lg leading-relaxed max-w-xl mb-8"
                style={{ color: 'var(--text-secondary)' }}
              >
                {PROFILE.subheadline}
              </p>

              {/* Primary & secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3 mb-9">
                <a
                  href="#projects"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }}
                >
                  View My Work
                  <ArrowRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={triggerResumeDownload}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg border whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
                  style={{
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                    backgroundColor: 'var(--bg-surface)',
                  }}
                >
                  <Download className="w-4 h-4" />
                  Download Resume
                </button>
              </div>

              {/* Clean social icon row */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-medium transition-colors hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <GithubIcon className="w-4 h-4" />
                  GitHub
                </a>

                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-medium transition-colors hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <LinkedinIcon className="w-4 h-4" />
                  LinkedIn
                </a>

                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 font-medium transition-colors hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <Mail className="w-4 h-4" />
                  Email
                </a>

                <button
                  type="button"
                  onClick={onOpenResume}
                  className="inline-flex items-center gap-2 font-medium transition-colors hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <FileText className="w-4 h-4" />
                  Resume
                </button>
              </div>
            </div>

            {/* Bottom toolbar: Theme switcher + scroll link */}
            <div
              className="mt-10 pt-6 border-t flex flex-wrap items-center justify-between gap-4"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div
                role="group"
                aria-label="Theme mode"
                className="inline-flex items-center gap-1 p-1 rounded-lg border"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                {THEME_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onThemeChange(opt.id)}
                      aria-pressed={active}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--bg-surface-elevated)' : 'transparent',
                        color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                        boxShadow: active ? '0 1px 2px rgba(0,0,0,0.12)' : 'none',
                      }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <a
                href="#about"
                className="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors hover:underline underline-offset-4"
                style={{ color: 'var(--text-muted)' }}
              >
                Scroll
                <ArrowDown className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Right column: Full-height interactive 3D cursor-tracking character */}
          <div className="lg:col-span-6 flex flex-col">
            <div
              className="relative flex-1 rounded-2xl border overflow-hidden min-h-[400px] sm:min-h-[460px] lg:min-h-[540px]"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-canvas)',
              }}
            >
              <CharacterCanvas theme={theme} />
            </div>
            <p
              className="mt-3 text-center text-xs"
              style={{ color: 'var(--text-muted)' }}
            >
              Move your cursor across the screen to guide his gaze · Click to say hi
            </p>
          </div>
        </div>

        {/* Full-width 4-column KPI stats row below the hero split */}
        <div
          className="mt-12 pt-8 border-t grid grid-cols-2 lg:grid-cols-4 gap-8"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          {HERO_STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1">
              <span
                className="font-mono-data text-3xl sm:text-4xl font-semibold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {stat.value}
              </span>
              <span
                className="text-sm"
                style={{ color: 'var(--text-muted)' }}
              >
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
