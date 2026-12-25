import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import {
  isSoundEnabled,
  playClick,
  playHover,
  setSoundEnabled,
  unlockAudio,
} from "../../lib/sfx";

const INTERACTIVE_SELECTOR =
  'a, button, [role="tab"], [role="switch"], [role="radio"], [role="treeitem"]';

/**
 * Unlocks Web Audio on the first user gesture, attaches gentle delegated
 * hover/click micro-sound feedback across interactive controls, and renders
 * a compact bottom-right mute/unmute toggle button.
 */
export function SoundController() {
  const [on, setOn] = useState<boolean>(() => isSoundEnabled());

  useEffect(() => {
    let lastHovered: Element | null = null;

    const handleUnlock = () => {
      unlockAudio();
    };

    const handlePointerOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const target =
        e.target instanceof Element
          ? e.target.closest(INTERACTIVE_SELECTOR)
          : null;
      if (!target || target === lastHovered) {
        if (!target) lastHovered = null;
        return;
      }
      lastHovered = target;
      if (target.hasAttribute("data-sfx-silent")) return;
      playHover();
    };

    const handleClick = (e: MouseEvent) => {
      const target =
        e.target instanceof Element
          ? e.target.closest(INTERACTIVE_SELECTOR)
          : null;
      if (!target) return;
      if (target.hasAttribute("data-sfx-silent")) return;
      if (target.hasAttribute("data-sfx-custom")) return;
      playClick();
    };

    window.addEventListener("pointerdown", handleUnlock, {
      passive: true,
      once: true,
    });
    window.addEventListener("keydown", handleUnlock, {
      passive: true,
      once: true,
    });
    document.addEventListener("pointerover", handlePointerOver, {
      passive: true,
    });
    document.addEventListener("click", handleClick, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", handleUnlock);
      window.removeEventListener("keydown", handleUnlock);
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("click", handleClick);
    };
  }, []);

  const toggleSound = () => {
    const next = !on;
    setOn(next);
    setSoundEnabled(next);
  };

  return (
    <button
      type="button"
      data-sfx-silent
      onClick={toggleSound}
      aria-label={on ? "Mute sound effects" : "Enable sound effects"}
      title={on ? "Sound effects on" : "Sound effects muted"}
      className={`fixed right-5 bottom-5 z-40 grid size-11 cursor-pointer place-items-center rounded-full border bg-white/95 shadow-[0_8px_24px_-10px_rgba(12,18,32,0.3)] backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e6bff] dark:bg-[#10131d]/95 dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.85)] ${
        on
          ? "border-[#e62429]/60 text-[#0c1220] hover:border-[#e62429] dark:text-[#f5f7ff]"
          : "border-black/15 text-[#58657a] hover:border-[#1e6bff] hover:text-[#0c1220] dark:border-white/15 dark:text-[#9299aa] dark:hover:border-[#1e6bff] dark:hover:text-[#f5f7ff]"
      }`}
    >
      {on ? (
        <Volume2 className="size-[18px]" aria-hidden="true" />
      ) : (
        <VolumeX className="size-[18px]" aria-hidden="true" />
      )}
    </button>
  );
}
