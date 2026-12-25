import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { About } from './components/about/About';
import { Contact } from './components/contact/Contact';
import { WebCursor } from './components/effects/WebCursor';
import { Hero } from './components/hero/Hero';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { ProjectModal, ResumeModal } from './components/Modals';
import { ProjectSection } from './components/projects/ProjectSection';
import { TechStack } from './components/skills/TechStack';
import type { ProjectItem } from './data/projects';
import { SpideyVoiceProvider } from './hooks/useSpideyVoice';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <SpideyVoiceProvider>
        <div className="min-h-screen bg-[#07090f] text-[#f5f7ff] relative">
          <WebCursor />
          <Navbar onOpenResume={() => setResumeOpen(true)} />

        <main>
          <Hero onOpenResume={() => setResumeOpen(true)} />
          <ProjectSection onSelectProject={setSelectedProject} />
          <About />
          <TechStack />
          <Contact />
        </main>

        <Footer />

        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
        <ResumeModal
          open={resumeOpen}
          onClose={() => setResumeOpen(false)}
        />
        </div>
      </SpideyVoiceProvider>
    </MotionConfig>
  );
}
