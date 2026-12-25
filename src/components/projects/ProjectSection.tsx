import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE } from '../../data/experience';
import { PROJECTS, type ProjectItem } from '../../data/projects';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { GithubIcon } from '../layout/Icons';
import {
  IsometricCardStack,
  type IsometricCardItem,
} from '../ui/isometric-card-stack';

interface ProjectSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectSection({ onSelectProject }: ProjectSectionProps) {
  const reduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  const stackCards = useMemo<IsometricCardItem[]>(() => {
    const projectCards: IsometricCardItem[] = PROJECTS.map((project) => ({
      id: project.id,
      indexLabel: project.index,
      title: project.title,
      subtitle: project.description,
      category: project.category,
      stackLine: project.technologies.slice(0, 4).join(' / '),
      accent: project.accent,
      kind: 'project',
    }));

    return [
      ...projectCards,
      {
        id: 'api-inference',
        title: 'API & Inference',
        subtitle: 'REST & WebSocket serving layer behind real-time ML tools',
        category: 'Serving',
        stackLine: 'FastAPI · WebSocket · SQL',
        kind: 'window',
      },
      {
        id: 'spider-city-ui',
        title: 'Spider City UI',
        subtitle: 'Dual-rim crimson & electric-blue visual architecture',
        category: 'Atmosphere',
        stackLine: 'Three.js · React · Tailwind',
        kind: 'mesh',
        captionLines: ['Three.js Lab', 'Dual Rim'],
      },
      {
        id: 'github-lab',
        title: 'Explore Source Code',
        subtitle: 'Open repositories and real-world implementations',
        category: 'GitHub',
        kind: 'cta',
        ctaLabel: 'View GitHub',
        ctaHref: PROFILE.githubUrl,
        captionLines: ['Source Code', PROFILE.githubHandle],
      },
    ];
  }, []);

  const handleInspect = (card: IsometricCardItem) => {
    const match = PROJECTS.find((p) => p.id === card.id);
    if (match) onSelectProject(match);
  };

  return (
    <section
      id="projects"
      className="relative py-24 sm:py-28 border-b border-black/[0.08] bg-[#f4f6fb] dark:border-white/[0.08] dark:bg-[#07090f] bg-city-grid"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
        >
          <div>
            <p className="font-mono-tech text-xs tracking-[0.16em] text-[#1e6bff] mb-3">
              SELECTED PROJECTS
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0c1220] dark:text-[#f5f7ff] mb-3">
              MY TECHNOLOGY LAB
            </h2>
            <p className="text-base text-[#58657a] dark:text-[#9299aa] max-w-xl">
              Hover, click, or use arrow keys to explore each project layer across the 3D isometric stack.
            </p>
          </div>

          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#334155] hover:text-[#0c1220] dark:text-[#c5cbe0] dark:hover:text-[#f5f7ff] whitespace-nowrap shrink-0 transition-colors"
          >
            <GithubIcon className="w-4 h-4" />
            All repositories
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </motion.div>

        {/* Interactive 3D Isometric Card Stack */}
        <IsometricCardStack
          cards={stackCards}
          pillLabel="Technology Lab Layers"
          exploreLabel="Explore on GitHub"
          exploreHref={PROFILE.githubUrl}
          cardSpread={82}
          tiltIntensity={10}
          enableParallax={!reduced}
          showControls={true}
          activeIndex={activeIndex}
          onActiveIndexChange={setActiveIndex}
          onInspectCard={handleInspect}
          inspectLabel="Inspect System"
        />
      </div>
    </section>
  );
}
