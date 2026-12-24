import { ArrowUp } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#07090f] py-8">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#9299aa]">
        <p className="text-[#c5cbe0]">Designed &amp; Engineered by Akash Singh.</p>
        <a
          href="#top"
          className="inline-flex items-center gap-1.5 font-medium text-[#9299aa] hover:text-[#f5f7ff] transition-colors whitespace-nowrap shrink-0"
        >
          Back to top
          <ArrowUp className="w-3.5 h-3.5" />
        </a>
      </div>
    </footer>
  );
}
