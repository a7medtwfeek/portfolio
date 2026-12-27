import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, Volume2, VolumeX, ArrowUpRight } from 'lucide-react';
import { MOTION_REELS } from '../data/portfolioData';
import type { Lang, MotionReel, ReelCategory } from '../types';
import { soundFx } from '../utils/soundFx';

gsap.registerPlugin(ScrollTrigger);

interface MotionWallSectionProps {
  lang: Lang;
  onSelectReel: (reel: MotionReel) => void;
}

const CATS: { id: ReelCategory; en: string; ar: string }[] = [
  { id: 'all', en: 'ALL (10)', ar: 'الكل (10)' },
  { id: 'commercial', en: 'COMMERCIAL', ar: 'إعلانات تجارية' },
  { id: 'fintech', en: 'FINTECH', ar: 'موشن فينتك' },
  { id: 'editorial', en: 'EDITORIAL', ar: 'موشن قصصي' },
  { id: 'viral', en: 'VIRAL POV', ar: 'فيرال POV' },
];

function FilmCard({
  reel,
  idx,
  lang,
  onSelect,
}: {
  reel: MotionReel;
  idx: number;
  lang: Lang;
  onSelect: () => void;
}) {
  const vidRef = useRef<HTMLVideoElement>(null);
  const [hover, setHover] = useState(false);

  return (
    <article
      onMouseEnter={() => {
        setHover(true);
        soundFx.playHover();
        vidRef.current?.play().catch(() => {});
      }}
      onMouseLeave={() => {
        setHover(false);
        const v = vidRef.current;
        if (v) {
          v.pause();
          v.currentTime = 0;
        }
      }}
      onClick={() => {
        soundFx.playCinemaOpen();
        onSelect();
      }}
      data-cursor="play"
      data-cursor-label="PLAY"
      className="film-card group border border-[#F1EFEA]/15 bg-[#0F0F0F] hover:border-[#FF3B1F] transition-colors cursor-pointer flex flex-col"
    >
      {/* Top Film Slate */}
      <div className="px-3.5 py-2.5 border-b border-[#F1EFEA]/12 flex items-center justify-between font-tc text-[10px] tracking-[0.16em] text-[#8A8780]">
        <span className={hover ? 'text-[#FF3B1F]' : 'text-[#F1EFEA]'}>
          {String(idx + 1).padStart(2, '0')}
        </span>
        <span>{reel.fps}</span>
        <span>{reel.duration}</span>
      </div>

      {/* Sharp 9:16 Video Frame */}
      <div className="relative aspect-[9/16] overflow-hidden bg-black">
        <video
          ref={vidRef}
          src={reel.videoUrl}
          poster={reel.posterUrl}
          muted
          loop
          playsInline
          preload="none"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-[#0A0A0A]/25 group-hover:bg-transparent transition-colors flex items-center justify-center">
          <span
            className={`w-12 h-12 flex items-center justify-center transition-all duration-300 ${
              hover
                ? 'bg-[#FF3B1F] text-[#F1EFEA] scale-100'
                : 'bg-[#0A0A0A]/75 text-[#F1EFEA] border border-[#F1EFEA]/40 scale-95'
            }`}
          >
            <Play className="w-4 h-4 fill-current ms-0.5" />
          </span>
        </div>
      </div>

      {/* Bottom Director Credit */}
      <div className="p-4 flex-1 flex flex-col justify-between border-t border-[#F1EFEA]/12">
        <div>
          <div className="font-tc text-[10px] uppercase tracking-[0.16em] text-[#FF3B1F]">
            {reel.categoryLabel[lang]}
          </div>
          <h3 className="mt-1.5 font-semibold text-base text-[#F1EFEA] leading-snug">
            {reel.title[lang]}
          </h3>
        </div>
        <div className="mt-3 pt-2.5 border-t border-[#F1EFEA]/10 flex items-center justify-between text-xs text-[#8A8780]">
          <span className="truncate">{reel.client[lang]}</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0 group-hover:text-[#FF3B1F] transition-colors" />
        </div>
      </div>
    </article>
  );
}

export function MotionWallSection({ lang, onSelectReel }: MotionWallSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageVideoRef = useRef<HTMLVideoElement>(null);
  const [cat, setCat] = useState<ReelCategory>('all');
  const [stageIdx, setStageIdx] = useState(0);
  const [stageMuted, setStageMuted] = useState(true);

  const stageReels = MOTION_REELS.slice(0, 4);
  const activeStage = stageReels[stageIdx];

  const filtered =
    cat === 'all' ? MOTION_REELS : MOTION_REELS.filter((r) => r.category === cat);

  useEffect(() => {
    const v = stageVideoRef.current;
    if (v) {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
  }, [stageIdx]);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.motion-head',
        { y: 24, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="motion"
      ref={sectionRef}
      className="relative scroll-mt-14 bg-[#0A0A0A] text-[#F1EFEA] py-20 sm:py-28 px-5 sm:px-8 lg:px-12 border-b border-[#F1EFEA]/12"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Editorial Header */}
        <div className="motion-head flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#F1EFEA]/15 mb-12">
          <div>
            <div className="font-tc text-[11px] uppercase tracking-[0.24em] text-[#FF3B1F] mb-3">
              01 // {lang === 'en' ? 'SCREENING ROOM' : 'صالة العرض'}
            </div>
            <h2 className="font-poster uppercase text-5xl sm:text-7xl lg:text-8xl leading-[0.88] text-[#F1EFEA]">
              {lang === 'en' ? (
                <>
                  MOTION <span className="font-serif-ed italic font-normal lowercase tracking-normal text-[#F1EFEA]/85">&amp;</span> FILM
                </>
              ) : (
                'الموشن والمونتاج'
              )}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#8A8780] max-w-md leading-relaxed">
            {lang === 'en'
              ? 'Selected 60fps commercial motion graphics, luxury product ads, and high-retention social films. Hover any frame to play — click to screen with full sound.'
              : 'مختارات من إعلانات الموشن جرافيك 60fps والأعمال التجارية والريلز عالية الاحتفاظ. مرّر على أي كادر للتشغيل أو اضغط لفتح العرض الكامل بالصوت.'}
          </p>
        </div>

        {/* LIVE DIRECTOR SCREENING STAGE — Asymmetric Big Motion Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#F1EFEA]/15 mb-16">
          {/* Giant Live Video Monitor */}
          <div className="lg:col-span-5 bg-black border-b lg:border-b-0 lg:border-e border-[#F1EFEA]/15 p-5 sm:p-8 flex items-center justify-center">
            <div
              onClick={() => {
                soundFx.playCinemaOpen();
                onSelectReel(activeStage);
              }}
              data-cursor="play"
              data-cursor-label="FULL"
              className="relative w-full max-w-[340px] aspect-[9/16] bg-[#111] border border-[#F1EFEA]/25 overflow-hidden cursor-pointer"
            >
              <video
                ref={stageVideoRef}
                key={activeStage.id}
                src={activeStage.videoUrl}
                poster={activeStage.posterUrl}
                autoPlay
                muted={stageMuted}
                loop
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between font-tc text-[10px]">
                <span className="bg-[#FF3B1F] text-[#F1EFEA] px-2 py-0.5 font-semibold">
                  NOW PLAYING
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setStageMuted((m) => !m);
                  }}
                  className="bg-[#0A0A0A]/85 text-[#F1EFEA] border border-[#F1EFEA]/30 px-2 py-1 inline-flex items-center gap-1 hover:bg-[#F1EFEA] hover:text-[#0A0A0A] transition-colors"
                >
                  {stageMuted ? (
                    <>
                      <VolumeX className="w-3 h-3" />
                      <span>MUTE</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3 h-3" />
                      <span>ON</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right Tracklist / Director Notes */}
          <div className="lg:col-span-7 flex flex-col bg-[#0E0E0E]">
            <div className="p-6 sm:p-10 border-b border-[#F1EFEA]/12">
              <div className="font-tc text-[11px] uppercase tracking-[0.2em] text-[#FF3B1F] mb-3">
                {activeStage.categoryLabel[lang]} · {activeStage.fps} · {activeStage.resolution}
              </div>
              <h3 className="font-poster uppercase text-3xl sm:text-5xl leading-[0.95] text-[#F1EFEA]">
                {activeStage.title[lang]}
              </h3>
              <p className="mt-4 text-sm sm:text-base text-[#B8B5AE] leading-relaxed max-w-2xl">
                {activeStage.description[lang]}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    soundFx.playCinemaOpen();
                    onSelectReel(activeStage);
                  }}
                  data-cursor="play"
                  data-cursor-label="PLAY"
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#F1EFEA] text-[#0A0A0A] font-tc text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#FF3B1F] hover:text-[#F1EFEA] transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{lang === 'en' ? 'OPEN CINEMA PLAYER' : 'فتح مشغل السينما'}</span>
                </button>
              </div>
            </div>

            {/* Interactive 4-Reel Switcher Rows */}
            <div className="flex-1 flex flex-col justify-between divide-y divide-[#F1EFEA]/12">
              {stageReels.map((r, i) => {
                const isAct = i === stageIdx;
                return (
                  <button
                    key={r.id}
                    onClick={() => {
                      soundFx.playClick();
                      setStageIdx(i);
                    }}
                    className={`w-full flex-1 px-6 sm:px-10 py-5 flex items-center justify-between gap-4 text-start transition-colors ${
                      isAct
                        ? 'bg-[#FF3B1F] text-[#F1EFEA]'
                        : 'hover:bg-[#171717] text-[#F1EFEA]'
                    }`}
                  >
                    <div className="flex items-center gap-5 min-w-0">
                      <span
                        className={`font-tc text-xs tabular-nums ${
                          isAct ? 'text-[#F1EFEA]' : 'text-[#FF3B1F]'
                        }`}
                      >
                        0{i + 1}
                      </span>
                      <span className="font-semibold text-sm sm:text-base truncate">
                        {r.title[lang]}
                      </span>
                    </div>
                    <div
                      className={`font-tc text-[11px] shrink-0 hidden sm:flex items-center gap-4 ${
                        isAct ? 'text-[#F1EFEA]' : 'text-[#8A8780]'
                      }`}
                    >
                      <span>{r.fps}</span>
                      <span>{r.duration}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Archive Filter Bar — Minimalist Underline Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-8 border-b border-[#F1EFEA]/14">
          <div className="flex flex-wrap items-center gap-6">
            {CATS.map((c) => {
              const active = cat === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    soundFx.playClick();
                    setCat(c.id);
                  }}
                  className={`font-tc text-xs tracking-[0.16em] uppercase pb-2 border-b-2 transition-colors ${
                    active
                      ? 'border-[#FF3B1F] text-[#F1EFEA]'
                      : 'border-transparent text-[#8A8780] hover:text-[#F1EFEA]'
                  }`}
                >
                  {c[lang]}
                </button>
              );
            })}
          </div>
          <span className="font-tc text-[11px] text-[#8A8780]">
            {filtered.length} {lang === 'en' ? 'REELS INDEXED' : 'أعمال معروضة'}
          </span>
        </div>

        {/* Crisp 0px Bordered Film Archive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {filtered.map((r, i) => (
            <FilmCard
              key={r.id}
              reel={r}
              idx={i}
              lang={lang}
              onSelect={() => onSelectReel(r)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
