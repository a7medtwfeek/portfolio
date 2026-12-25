import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MagneticCursor } from './components/MagneticCursor';
import { CinemaPreloader } from './components/CinemaPreloader';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { KineticMarquee } from './components/KineticMarquee';
import { MotionWallSection } from './components/MotionWallSection';
import { CinemaLightbox } from './components/CinemaLightbox';
import { MeteorContactModal } from './components/MeteorContactModal';
import { EngineeringSection } from './components/EngineeringSection';
import { SkillsTimelineSection } from './components/SkillsTimelineSection';
import { GitHubContactSection } from './components/GitHubContactSection';
import { MOTION_REELS } from './data/portfolioData';
import type { Lang, MotionReel } from './types';

gsap.registerPlugin(ScrollTrigger);

const METEOR_STORAGE_KEY = 'at_portrait_meteor_count';

export function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [activeReel, setActiveReel] = useState<MotionReel | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [playMeteorFx, setPlayMeteorFx] = useState(false);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const ticker = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(ticker);
      lenis.destroy();
    };
  }, []);

  /**
   * Smart Meteor Trigger:
   * - 1st click in a visitor's browser: FULL Meteor Impact + Site Shake!
   * - 2nd click: clean instant Contact Dossier
   * - 3rd click (and every 3rd click after: 1, 3, 6, 9...): FULL Meteor Impact again!
   */
  const handleOpenPortraitContact = () => {
    let count = 1;
    try {
      const prev = parseInt(localStorage.getItem(METEOR_STORAGE_KEY) || '0', 10);
      count = Number.isFinite(prev) ? prev + 1 : 1;
      localStorage.setItem(METEOR_STORAGE_KEY, String(count));
    } catch {
      count = 1;
    }

    const shouldShake = count === 1 || count % 3 === 0;
    setPlayMeteorFx(shouldShake);
    setContactOpen(true);
  };

  return (
    <div className="relative min-h-screen bg-[#0A0A0A] text-[#F1EFEA]">
      {/* Subtle 35mm Film Grain */}
      <div className="grain-layer" aria-hidden="true" />

      {/* Instant Zero-Lag Difference Blend Cursor */}
      <MagneticCursor />

      {/* Editorial Paper Countdown Slate Preloader */}
      {!preloaderDone && (
        <CinemaPreloader onComplete={() => setPreloaderDone(true)} />
      )}

      {/* Fixed Masthead stays outside shake transform context */}
      <Navbar
        lang={lang}
        onToggleLang={() => setLang((p) => (p === 'en' ? 'ar' : 'en'))}
        onOpenShowreel={() => setActiveReel(MOTION_REELS[0])}
      />

      {/* Entire main content shakes physically on Meteor Impact! */}
      <div id="site-shake-root">
        <main>
          <HeroSection
            lang={lang}
            ready={preloaderDone}
            onSelectReel={(reel) => setActiveReel(reel)}
            onOpenContact={handleOpenPortraitContact}
          />

          <KineticMarquee lang={lang} />

          <MotionWallSection
            lang={lang}
            onSelectReel={(reel) => setActiveReel(reel)}
          />

          <EngineeringSection lang={lang} />

          <SkillsTimelineSection lang={lang} />

          <GitHubContactSection lang={lang} />
        </main>
      </div>

      <CinemaLightbox
        reel={activeReel}
        reels={MOTION_REELS}
        lang={lang}
        onClose={() => setActiveReel(null)}
        onChangeReel={(reel) => setActiveReel(reel)}
      />

      <MeteorContactModal
        open={contactOpen}
        playMeteorFx={playMeteorFx}
        onClose={() => setContactOpen(false)}
      />
    </div>
  );
}

export default App;
