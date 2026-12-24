import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Download, Mail } from 'lucide-react';
import { PROFILE, triggerResumeDownload } from '../../data/experience';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ParallaxSkyline } from '../effects/ParallaxSkyline';
import { GithubIcon, LinkedinIcon } from '../layout/Icons';

export function Contact() {
  const [copied, setCopied] = useState(false);
  const reduced = useReducedMotion();

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback for restricted clipboard permissions
      const input = document.createElement('input');
      input.value = PROFILE.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <section
      id="contact"
      className="relative py-28 sm:py-36 bg-[#07090f] overflow-hidden"
    >
      <ParallaxSkyline variant="contact" />

      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-mono-tech text-xs tracking-[0.18em] text-[#e62429] mb-4">
            THE FINAL WEB
          </p>

          <h2
            className="font-display font-extrabold tracking-tight leading-[1.06] text-[#f5f7ff] spider-title-edge mb-5"
            style={{ fontSize: 'clamp(2.1rem, 4.8vw, 3.6rem)' }}
          >
            EVERY GREAT SYSTEM STARTS WITH AN IDEA.
          </h2>

          <p className="text-base sm:text-lg text-[#c5cbe0] max-w-2xl mx-auto mb-10">
            Have an interesting problem? Let&apos;s engineer something meaningful.
          </p>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-10">
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold tracking-wide rounded-lg bg-[#e62429] text-[#f5f7ff] hover:bg-[#c81e22] transition-colors whitespace-nowrap shrink-0"
            >
              <Mail className="w-4 h-4" />
              LET&apos;S CONNECT
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-lg border border-white/15 bg-[#10131d] text-[#f5f7ff] hover:border-[#1e6bff] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#1e6bff]" />
                  Email Copied
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Email
                </>
              )}
            </button>
          </div>

          <p className="font-mono-tech text-xs sm:text-sm text-[#9299aa] mb-8">
            {PROFILE.email}
          </p>

          {/* Connect Links Row */}
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-[#c5cbe0] hover:text-[#f5f7ff] transition-colors whitespace-nowrap shrink-0"
            >
              <GithubIcon className="w-4 h-4" />
              GitHub
            </a>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-[#c5cbe0] hover:text-[#1e6bff] transition-colors whitespace-nowrap shrink-0"
            >
              <LinkedinIcon className="w-4 h-4" />
              LinkedIn
            </a>

            <button
              type="button"
              onClick={triggerResumeDownload}
              className="inline-flex items-center gap-2 text-[#c5cbe0] hover:text-[#e62429] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download Resume
            </button>
          </div>
        </motion.div>
      </div>

      {/* Subtle SVG web connector linking Contact cleanly into Footer */}
      <svg
        viewBox="0 0 1440 48"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 w-full h-10 opacity-35"
      >
        <path
          d="M0 44 Q 360 4 720 44 T 1440 44"
          stroke="url(#webGrad)"
          strokeWidth="1.2"
        />
        <defs>
          <linearGradient id="webGrad" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e62429" />
            <stop offset="50%" stopColor="#f5f7ff" />
            <stop offset="100%" stopColor="#1e6bff" />
          </linearGradient>
        </defs>
      </svg>
    </section>
  );
}
