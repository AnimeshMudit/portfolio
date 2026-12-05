import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import { PointerProvider } from './components/PointerProvider';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { WorkSection } from './components/WorkSection';
import { SkillsSection } from './components/SkillsSection';
import { PreFooterAndFooter } from './components/PreFooterAndFooter';
import { ProjectModal } from './components/ProjectModal';
import type { ProjectCaseStudy } from './data/projects';

export function App() {
  const reduced = !!useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const [activeModal, setActiveModal] = useState<{
    project: ProjectCaseStudy;
    tab: 'overview' | 'sandbox';
  } | null>(null);

  useEffect(() => {
    if (reduced) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      autoRaf: true,
      anchors: true,
      respectReducedMotion: true,
    });

    lenisRef.current = lenis;
    if (activeModal) {
      lenis.stop();
    }

    return () => {
      lenis.destroy();
      if (lenisRef.current === lenis) {
        lenisRef.current = null;
      }
    };
    // activeModal pause/resume is handled in the dedicated effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (activeModal) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [activeModal]);

  return (
    <PointerProvider>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <div className="washi-grain" aria-hidden="true" />
      <Preloader />
      <Navbar />

      <main id="main-content">
        <HeroSection />
        <WorkSection
          onOpenProject={(project, tab) => setActiveModal({ project, tab })}
        />
        <SkillsSection />
        <AboutSection />
        <PreFooterAndFooter />
      </main>

      <ProjectModal
        project={activeModal?.project ?? null}
        initialTab={activeModal?.tab}
        onClose={() => setActiveModal(null)}
      />
    </PointerProvider>
  );
}

export default App;
