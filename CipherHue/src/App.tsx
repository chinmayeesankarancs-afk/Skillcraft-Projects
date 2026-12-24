import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AlgorithmPlayground } from './components/AlgorithmPlayground';
import { EducationalIntro } from './components/EducationalIntro';
import { EncryptionLab } from './components/EncryptionLab';
import { FeatureStrip } from './components/FeatureStrip';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { HowItWorks } from './components/HowItWorks';
import { Navbar } from './components/Navbar';
import type { NavSectionId } from './components/Navbar';
import { DEFAULT_CONFIG } from './engine/types';
import type { TransformConfig } from './engine/types';
import { loadImageFromSample } from './utils/imageIO';
import type { LoadedImageMeta } from './utils/imageIO';

const SECTION_IDS: NavSectionId[] = ['home', 'lab', 'playground', 'how-it-works', 'about'];

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('home');
  const [sourceImage, setSourceImage] = useState<LoadedImageMeta | null>(null);
  const [config, setConfig] = useState<TransformConfig>(DEFAULT_CONFIG);

  // Preload the Tabby Cat sample image so Encryption Lab and Playground work immediately on visit
  useEffect(() => {
    let active = true;
    loadImageFromSample('/samples/tabby-cat.jpg', 'Tabby Cat', 'JPEG')
      .then((loaded) => {
        if (active) setSourceImage(loaded);
      })
      .catch(() => {
        // Leave empty gracefully if sample cannot be fetched
      });
    return () => {
      active = false;
    };
  }, []);

  // ScrollSpy to highlight the active nav link underline
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    const ratios = new Map<string, number>();

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            ratios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
          });
          let bestId: NavSectionId = 'home';
          let bestRatio = -1;
          SECTION_IDS.forEach((sid) => {
            const r = ratios.get(sid) ?? 0;
            if (r > bestRatio) {
              bestRatio = r;
              bestId = sid;
            }
          });
          if (bestRatio > 0) {
            setActiveSection(bestId);
          }
        },
        { rootMargin: '-18% 0px -48% 0px', threshold: [0, 0.15, 0.4, 0.7] }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((obs) => obs.disconnect());
  }, []);

  const navigateTo = useCallback((section: NavSectionId) => {
    setActiveSection(section);
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="app-shell">
      <Navbar activeSection={activeSection} onNavigate={navigateTo} />

      <main>
        <HeroSection
          onStartExperimenting={() => navigateTo('lab')}
          onExploreScience={() => navigateTo('how-it-works')}
        />
        <FeatureStrip onSelectFeature={navigateTo} />
        <EncryptionLab
          sourceImage={sourceImage}
          onSourceChange={setSourceImage}
          config={config}
          onConfigChange={setConfig}
        />
        <EducationalIntro />
        <AlgorithmPlayground sourceImage={sourceImage} />
        <HowItWorks />
        <AboutSection />
      </main>

      <Footer />
    </div>
  );
}
