import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE } from '../../data/experience';
import { PROJECTS, type ProjectItem } from '../../data/projects';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { GithubIcon } from '../layout/Icons';
import { ProjectCard } from './ProjectCard';

interface ProjectSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectSection({ onSelectProject }: ProjectSectionProps) {
  const reduced = useReducedMotion();

  return (
    <section
      id="projects"
      className="relative py-24 sm:py-28 border-b border-white/[0.08] bg-[#07090f] bg-city-grid"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div>
            <p className="font-mono-tech text-xs tracking-[0.16em] text-[#1e6bff] mb-3">
              SELECTED PROJECTS
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#f5f7ff] mb-3">
              MY TECHNOLOGY LAB
            </h2>
            <p className="text-base text-[#9299aa] max-w-xl">
              Turning complex problems into intelligent systems.
            </p>
          </div>

          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#c5cbe0] hover:text-[#f5f7ff] whitespace-nowrap shrink-0 transition-colors"
          >
            <GithubIcon className="w-4 h-4" />
            All repositories
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </motion.div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <ProjectCard
            project={PROJECTS[0]}
            className="lg:col-span-7"
            onSelect={onSelectProject}
          />
          <ProjectCard
            project={PROJECTS[1]}
            className="lg:col-span-5"
            onSelect={onSelectProject}
          />
          <ProjectCard
            project={PROJECTS[2]}
            className="lg:col-span-5"
            onSelect={onSelectProject}
          />
          <ProjectCard
            project={PROJECTS[3]}
            className="lg:col-span-7"
            onSelect={onSelectProject}
          />
        </div>
      </div>
    </section>
  );
}
