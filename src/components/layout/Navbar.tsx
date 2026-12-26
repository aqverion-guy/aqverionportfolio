import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '../../data/experience';
import { playModal } from '../../lib/sfx';
import { ThemeRevealToggle } from '../ui/theme-reveal-toggle';

interface NavbarProps {
  onOpenResume: () => void;
  activeSectionId?: string;
}

const NAV_ITEMS = [
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'visualizations', label: 'Visuals', href: '#visualizations' },
  { id: 'stack', label: 'Stack', href: '#stack' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export function Navbar({ onOpenResume, activeSectionId }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('projects');
  const currentActiveId = activeSectionId ?? activeId;

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.08] bg-[#f4f6fb]/92 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#07090f]/95">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-black tracking-tight text-[#0c1220] dark:text-[#f5f7ff] spider-title-edge whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
        >
          {PROFILE.brand}
        </a>

        {/* Zone 2: 4 concise single-line links with custom SVG web-line underline animation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = currentActiveId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setActiveId(item.id)}
                className={`group relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#0c1220] dark:text-[#f5f7ff]'
                    : 'text-[#58657a] hover:text-[#0c1220] dark:text-[#9299aa] dark:hover:text-[#f5f7ff]'
                }`}
              >
                {item.label}
                {/* Animated SVG web-line thread */}
                <svg
                  viewBox="0 0 80 8"
                  fill="none"
                  aria-hidden="true"
                  className={`pointer-events-none absolute -bottom-0.5 left-0 w-full h-2 transition-all duration-300 ${
                    isActive
                      ? 'opacity-100 scale-x-100'
                      : 'opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100'
                  }`}
                  style={{ transformOrigin: 'left center' }}
                >
                  <path
                    d="M0 5 Q 20 1 40 5 T 80 4"
                    stroke={isActive ? '#e62429' : '#1e6bff'}
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle cx="40" cy="5" r="1.5" fill={isActive ? '#e62429' : '#1e6bff'} />
                </svg>
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme reveal toggle + primary Resume action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeRevealToggle />

          <button
            type="button"
            data-sfx-custom
            onClick={() => {
              playModal(true);
              onOpenResume();
            }}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-xs font-semibold tracking-wide rounded-lg bg-[#e62429] text-[#f5f7ff] hover:bg-[#c81e22] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Resume
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-black/15 text-[#0c1220] dark:border-white/15 dark:text-[#f5f7ff] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-black/[0.08] bg-white px-5 py-4 flex flex-col gap-2 dark:border-white/[0.08] dark:bg-[#10131d]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentActiveId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => {
                  setActiveId(item.id);
                  setMobileOpen(false);
                }}
                className={`py-2.5 text-sm font-medium border-b border-black/[0.06] dark:border-white/[0.06] last:border-b-0 ${
                  isActive ? 'text-[#e62429]' : 'text-[#334155] dark:text-[#c5cbe0]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <button
            type="button"
            data-sfx-custom
            onClick={() => {
              playModal(true);
              setMobileOpen(false);
              onOpenResume();
            }}
            className="mt-2 w-full py-2.5 px-4 text-sm font-semibold rounded-lg bg-[#e62429] text-[#f5f7ff] cursor-pointer"
          >
            Resume
          </button>
        </nav>
      )}
    </header>
  );
}
