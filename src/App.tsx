import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { SmoothScrollProvider } from './components/effects/ScrollExperience';
import { SoundController } from './components/effects/SoundController';
import { WebCursor } from './components/effects/WebCursor';
import { Hero } from './components/hero/Hero';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { ProjectModal, ResumeModal } from './components/Modals';
import { ProjectSection } from './components/projects/ProjectSection';
import { MathToRealLifeSection } from './components/showcase/MathToRealLifeSection';
import { RedPenAgentSection } from './components/showcase/RedPenAgentSection';
import { SatelliteSignalSection } from './components/showcase/SatelliteSignalSection';
import { TechVisualizationsSection } from './components/showcase/TechVisualizationsSection';
import { TechStack } from './components/skills/TechStack';
import type { ProjectItem } from './data/projects';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );
  const [resumeOpen, setResumeOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider modalOpen={Boolean(selectedProject) || resumeOpen}>
        <div className="min-h-screen bg-background text-foreground relative">
          <WebCursor />
          <SoundController />
          <Navbar onOpenResume={() => setResumeOpen(true)} />

          <main>
            <Hero onOpenResume={() => setResumeOpen(true)} />
            <RedPenAgentSection />
            <ProjectSection onSelectProject={setSelectedProject} />
            <MathToRealLifeSection />
            <TechVisualizationsSection />
            <SatelliteSignalSection />
            <TechStack />
          </main>

          <Footer onOpenResume={() => setResumeOpen(true)} />

          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
          <ResumeModal
            open={resumeOpen}
            onClose={() => setResumeOpen(false)}
          />
        </div>
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
