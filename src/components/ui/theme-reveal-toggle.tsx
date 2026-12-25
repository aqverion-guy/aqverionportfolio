"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { playThemeSwitch } from "../../lib/sfx";
import { cn } from "../../lib/utils";

type Theme = "light" | "dark";

const THEME_STORAGE_KEY = "as_theme";

const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => mo.disconnect();
};

const pageTheme = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

const serverTheme = (): Theme => "dark";

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

export interface ThemeRevealToggleProps {
  /** Controlled theme. Leave out to let the toggle read and set the `dark` class on <html>. */
  theme?: Theme;
  /** Called with the new theme, inside the transition, so the page can re-render before the snapshot. */
  onThemeChange?: (theme: Theme) => void;
  /** Length of the circular reveal in milliseconds. */
  duration?: number;
  className?: string;
}

/**
 * A theme toggle button that reveals the next theme in a circular clip-path
 * expanding from the button center via the View Transitions API. Falls back
 * cleanly when unsupported or when reduced motion is requested.
 */
export function ThemeRevealToggle({
  theme,
  onThemeChange,
  duration = 560,
  className,
}: ThemeRevealToggleProps) {
  const detected = useSyncExternalStore(subscribe, pageTheme, serverTheme);
  const current = theme ?? detected;
  const next: Theme = current === "dark" ? "light" : "dark";

  const toggle = (el: HTMLButtonElement) => {
    playThemeSwitch(next === "dark");

    const apply = () => {
      if (onThemeChange) {
        onThemeChange(next);
      } else {
        document.documentElement.classList.toggle("dark", next === "dark");
        document.documentElement.style.colorScheme = next;
        try {
          window.localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
          // Ignore storage errors in restricted environments
        }
      }
    };

    const doc = document as ViewTransitionDoc;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!doc.startViewTransition || reduce) {
      apply();
      return;
    }

    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = doc.startViewTransition(() => flushSync(apply));
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {
        // View transition aborted or unsupported in current frame
      });
  };

  return (
    <button
      type="button"
      data-sfx-custom
      onClick={(e) => toggle(e.currentTarget)}
      aria-label={`Switch to ${next} mode`}
      aria-pressed={current === "dark"}
      title={`Switch to ${next} mode`}
      className={cn(
        "relative grid size-9 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-lg border border-black/15 bg-white text-[#0c1220] transition-colors hover:border-[#e62429] hover:text-[#e62429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e6bff] dark:border-white/15 dark:bg-[#10131d] dark:text-[#f5f7ff] dark:hover:border-[#1e6bff] dark:hover:text-[#5aa2ff]",
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={current}
          initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="grid place-items-center"
        >
          {current === "dark" ? (
            <Moon className="size-4" aria-hidden="true" />
          ) : (
            <Sun className="size-4" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export default ThemeRevealToggle;
