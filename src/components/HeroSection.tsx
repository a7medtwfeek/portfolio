import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Play } from 'lucide-react';
import { MOTION_REELS } from '../data/portfolioData';
import type { Lang, MotionReel } from '../types';
import { soundFx } from '../utils/soundFx';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  lang: Lang;
  ready: boolean;
  onSelectReel: (reel: MotionReel) => void;
  onOpenContact: () => void;
}

export function HeroSection({ lang, ready, onSelectReel, onOpenContact }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const topTypeRef = useRef<HTMLDivElement>(null);
  const bottomTypeRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const leftReelRef = useRef<HTMLButtonElement>(null);
  const rightReelRef = useRef<HTMLButtonElement>(null);
  const [frame, setFrame] = useState(1);

  const leftReel = MOTION_REELS[0]; // 45+ Live Designs 60fps Showreel
  const rightReel = MOTION_REELS[1]; // Lubek Bakery Luxury Commercial

  // Live scrolling film frame counter
  useEffect(() => {
    const onScroll = () => {
      const f = Math.max(1, Math.min(2400, Math.round(window.scrollY * 0.85) + 1));
      setFrame(f);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Entrance & Scroll-Scrubbed Director Stage Choreography
  useEffect(() => {
    if (!ready || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Dramatic entrance reveal
      gsap.fromTo(
        '.stage-portrait',
        { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 1.15,
          ease: 'expo.out',
        }
      );

      gsap.fromTo(
        '.stage-type',
        { y: 70, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.95,
          stagger: 0.1,
          delay: 0.15,
          ease: 'power4.out',
        }
      );

      gsap.fromTo(
        '.stage-flank',
        { y: 90, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.1,
          stagger: 0.12,
          delay: 0.3,
          ease: 'expo.out',
        }
      );

      // Scroll-driven monumental horizontal split (Locomotive / Studio Freight style)
      gsap.to(topTypeRef.current, {
        xPercent: lang === 'ar' ? 14 : -14,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });

      gsap.to(bottomTypeRef.current, {
        xPercent: lang === 'ar' ? -14 : 14,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });

      // Flanking real video reels move with opposing vertical parallax
      gsap.to(leftReelRef.current, {
        y: -110,
        rotation: -2.5,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      gsap.to(rightReelRef.current, {
        y: 80,
        rotation: 2.5,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [ready, lang]);

  // Subtle physical mouse parallax on the three cinema plates
  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;

    if (portraitRef.current) {
      portraitRef.current.style.transform = `translate3d(${nx * 10}px, ${ny * 8}px, 0)`;
    }
    if (leftReelRef.current) {
      leftReelRef.current.style.transform = `translate3d(${nx * -18}px, ${ny * -14}px, 0)`;
    }
    if (rightReelRef.current) {
      rightReelRef.current.style.transform = `translate3d(${nx * 20}px, ${ny * 12}px, 0)`;
    }
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-[100svh] pt-14 bg-[#0A0A0A] bg-grid-dark overflow-hidden flex flex-col justify-between border-b border-[#F1EFEA]/12"
    >
      {/* Top Cinema Director Metadata Strip */}
      <div className="w-full px-5 sm:px-8 lg:px-12 pt-4 flex items-center justify-between font-tc text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#8A8780] z-20">
        <div dir="ltr" className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[#F1EFEA]">
            <span className="w-1.5 h-1.5 bg-[#FF3B1F]" />
            REC
          </span>
          <span className="hidden sm:inline">F:{String(frame).padStart(4, '0')} / 2400</span>
        </div>

        <div className="text-center text-[#F1EFEA]/85 hidden md:block">
          {lang === 'en'
            ? 'FULL-STACK ENGINEER  ·  AI SYSTEMS  ·  COMMERCIAL MOTION DIRECTOR'
            : 'مهندس برمجيات متكامل  ·  ذكاء اصطناعي وأتمتة  ·  مخرج موشن جرافيك'}
        </div>

        <div className="tabular-nums text-[#F1EFEA]">
          {lang === 'en' ? 'ASYUT, EG — 2026' : 'أسيوط، مصر — 2026'}
        </div>
      </div>

      {/* MAIN CENTERED DIRECTOR'S STAGE */}
      <div className="relative flex-1 w-full flex items-center justify-center px-4 sm:px-8 py-5 sm:py-7 min-h-[66svh]">
        {/* Subtle Giant Watermark Crosshair */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="w-full h-[1px] bg-[#F1EFEA]/[0.06]" />
          <div className="absolute h-full w-[1px] bg-[#F1EFEA]/[0.06]" />
          <div className="absolute w-[62vh] h-[62vh] rounded-full border border-[#F1EFEA]/[0.07]" />
        </div>

        {/* GIANT KINETIC DISPLAY TYPE — BEHIND PORTRAIT (TOP) */}
        <div
          ref={topTypeRef}
          aria-hidden="true"
          className="stage-type pointer-events-none select-none absolute top-[10%] sm:top-[7%] left-0 right-0 flex justify-center whitespace-nowrap z-0 overflow-visible"
        >
          <span className="font-poster uppercase text-[#F1EFEA] leading-[0.82] tracking-[-0.02em] text-[20vw] sm:text-[17vw] lg:text-[15.5vw]">
            {lang === 'en' ? 'AHMED TWFEEK' : 'أحمد توفيق'}
          </span>
        </div>

        {/* LEFT FLANKING REAL LIVE 9:16 REEL (HUGE MOTION GRAPHIC PROOF!) */}
        <button
          ref={leftReelRef}
          onClick={() => {
            soundFx.playCinemaOpen();
            onSelectReel(leftReel);
          }}
          onMouseEnter={() => soundFx.playHover()}
          data-cursor="play"
          data-cursor-label="REEL"
          dir="ltr"
          className="stage-flank group hidden lg:flex flex-col absolute left-6 xl:left-12 top-[24%] w-[180px] xl:w-[215px] z-20 text-start transition-transform duration-300 ease-out"
        >
          <div className="w-full flex items-center justify-between font-tc text-[10px] tracking-[0.14em] text-[#F1EFEA] mb-1.5 bg-[#0A0A0A] px-2 py-1 border border-[#F1EFEA]/20">
            <span className="text-[#FF3B1F] font-semibold">01 / REEL</span>
            <span>60 FPS</span>
          </div>
          <div className="relative w-full aspect-[9/16] bg-[#131313] border border-[#F1EFEA]/25 overflow-hidden group-hover:border-[#FF3B1F] transition-colors">
            <video
              src={leftReel.videoUrl}
              poster={leftReel.posterUrl}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-[#0A0A0A]/20 group-hover:bg-transparent transition-colors flex items-center justify-center">
              <span className="w-11 h-11 bg-[#FF3B1F] text-[#F1EFEA] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Play className="w-4 h-4 fill-current ms-0.5" />
              </span>
            </div>
            {/* Raw Film Registration Edge */}
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between font-tc text-[9px] text-[#F1EFEA] bg-[#0A0A0A]/85 px-2 py-1">
              <span>45+ SCREENS</span>
              <span>0:43</span>
            </div>
          </div>
        </button>

        {/* CENTERED HERO PORTRAIT — SCULPTURAL MONOGRAPH FRAME */}
        <div
          ref={portraitRef}
          onClick={onOpenContact}
          data-cursor="contact"
          data-cursor-label="CONTACT"
          className="stage-portrait group relative z-10 w-[74vw] max-w-[320px] sm:max-w-[360px] lg:max-w-[385px] aspect-[3/4] cursor-pointer transition-transform duration-300 ease-out"
        >
          {/* Raw Architectural Corner Marks */}
          <span className="pointer-events-none absolute -top-2.5 -left-2.5 w-5 h-5 border-t-2 border-l-2 border-[#FF3B1F]" />
          <span className="pointer-events-none absolute -top-2.5 -right-2.5 w-5 h-5 border-t-2 border-r-2 border-[#F1EFEA]/60" />
          <span className="pointer-events-none absolute -bottom-2.5 -left-2.5 w-5 h-5 border-b-2 border-l-2 border-[#F1EFEA]/60" />
          <span className="pointer-events-none absolute -bottom-2.5 -right-2.5 w-5 h-5 border-b-2 border-r-2 border-[#FF3B1F]" />

          <div className="relative w-full h-full overflow-hidden bg-[#141414] border border-[#F1EFEA]/25">
            <img
              src="/ahmed-portrait.jpg"
              alt="Ahmed Mohamed Twfeek — ACPC & Director"
              className="w-full h-full object-cover object-top img-film-grade group-hover:scale-[1.03]"
            />

            {/* Subtle top/bottom vignette for typography legibility */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/30 via-transparent to-[#0A0A0A]/65" />

            {/* Crisp Editorial Frame Label */}
            <div dir="ltr" className="absolute top-3 left-3 right-3 flex items-center justify-between font-tc text-[10px] tracking-[0.18em] text-[#F1EFEA]">
              <span className="bg-[#0A0A0A]/85 px-2 py-0.5 border border-[#F1EFEA]/25">
                ACPC · EELU
              </span>
              <span className="bg-[#FF3B1F] px-2 py-0.5 font-semibold">
                {lang === 'en' ? 'CLICK TO CONTACT' : 'اضغط للتواصل'}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT FLANKING REAL LIVE 9:16 COMMERCIAL AD */}
        <button
          ref={rightReelRef}
          onClick={() => {
            soundFx.playCinemaOpen();
            onSelectReel(rightReel);
          }}
          onMouseEnter={() => soundFx.playHover()}
          data-cursor="play"
          data-cursor-label="AD"
          dir="ltr"
          className="stage-flank group hidden lg:flex flex-col absolute right-6 xl:right-12 bottom-[14%] w-[180px] xl:w-[215px] z-20 text-start transition-transform duration-300 ease-out"
        >
          <div className="w-full flex items-center justify-between font-tc text-[10px] tracking-[0.14em] text-[#F1EFEA] mb-1.5 bg-[#0A0A0A] px-2 py-1 border border-[#F1EFEA]/20">
            <span className="text-[#FF3B1F] font-semibold">02 / AD</span>
            <span>LUBEK</span>
          </div>
          <div className="relative w-full aspect-[9/16] bg-[#131313] border border-[#F1EFEA]/25 overflow-hidden group-hover:border-[#FF3B1F] transition-colors">
            <video
              src={rightReel.videoUrl}
              poster={rightReel.posterUrl}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-[#0A0A0A]/20 group-hover:bg-transparent transition-colors flex items-center justify-center">
              <span className="w-11 h-11 bg-[#FF3B1F] text-[#F1EFEA] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Play className="w-4 h-4 fill-current ms-0.5" />
              </span>
            </div>
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between font-tc text-[9px] text-[#F1EFEA] bg-[#0A0A0A]/85 px-2 py-1">
              <span>LUXURY FILM</span>
              <span>0:33</span>
            </div>
          </div>
        </button>

        {/* GIANT KINETIC DISPLAY TYPE — CROSSING IN FRONT (MIX-BLEND-DIFFERENCE!) */}
        <div
          ref={bottomTypeRef}
          aria-hidden="true"
          className="stage-type pointer-events-none select-none absolute bottom-[4%] sm:bottom-[3%] left-0 right-0 flex justify-center whitespace-nowrap z-30 mix-blend-difference"
        >
          <span className="font-poster uppercase text-[#F1EFEA] leading-[0.82] tracking-[-0.02em] text-[17vw] sm:text-[13.5vw] lg:text-[12vw]">
            {lang === 'en' ? 'CODE × MOTION' : 'كود × موشن'}
          </span>
        </div>
      </div>

      {/* Bottom Raw Editorial Statement & Direct Actions Bar */}
      <div className="w-full border-t border-[#F1EFEA]/14 px-5 sm:px-8 lg:px-12 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#0A0A0A] z-30">
        <div className="max-w-xl">
          <p className="text-base sm:text-xl text-[#F1EFEA] leading-snug">
            {lang === 'en' ? (
              <>
                <span className="font-serif-ed italic text-2xl sm:text-3xl text-[#FF3B1F] me-2">
                  Dual-craft
                </span>
                software engineer building AI platforms, mobile apps &amp; Adobe plugins — and directing 60fps commercial motion films.
              </>
            ) : (
              <>
                مبرمج مواقع وتطبيقات ومنصات{' '}
                <span className="text-[#FF3B1F] font-semibold">AI</span> وإضافات بريمير — ومخرج إعلانات وموشن جرافيك{' '}
                <span className="font-tc font-semibold">60fps</span>.
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <button
            onClick={() => {
              soundFx.playCinemaOpen();
              onSelectReel(leftReel);
            }}
            data-cursor="play"
            data-cursor-label="PLAY"
            className="inline-flex items-center gap-3 px-6 py-3 bg-[#FF3B1F] text-[#F1EFEA] font-tc text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#F1EFEA] hover:text-[#0A0A0A] transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{lang === 'en' ? 'PLAY SHOWREEL' : 'تشغيل الريل'}</span>
          </button>

          <a
            href="#motion"
            onClick={() => soundFx.playClick()}
            className="inline-flex items-center gap-2 px-5 py-3 border border-[#F1EFEA]/30 text-[#F1EFEA] font-tc text-xs tracking-[0.16em] uppercase hover:border-[#F1EFEA] hover:bg-[#F1EFEA] hover:text-[#0A0A0A] transition-colors"
          >
            <span>{lang === 'en' ? 'ALL WORKS' : 'كل الأعمال'}</span>
            <ArrowDownRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
