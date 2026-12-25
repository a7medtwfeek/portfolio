import { useEffect, useRef, useState } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from 'lucide-react';
import type { Lang, MotionReel } from '../types';
import { soundFx } from '../utils/soundFx';

interface CinemaLightboxProps {
  reel: MotionReel | null;
  reels: MotionReel[];
  lang: Lang;
  onClose: () => void;
  onChangeReel: (reel: MotionReel) => void;
}

export function CinemaLightbox({
  reel,
  reels,
  lang,
  onClose,
  onChangeReel,
}: CinemaLightboxProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  const idx = reel ? reels.findIndex((r) => r.id === reel.id) : -1;

  const prev = () => {
    if (idx < 0) return;
    soundFx.playClick();
    onChangeReel(reels[(idx - 1 + reels.length) % reels.length]);
  };

  const next = () => {
    if (idx < 0) return;
    soundFx.playClick();
    onChangeReel(reels[(idx + 1) % reels.length]);
  };

  useEffect(() => {
    if (!reel) return;
    setPlaying(true);
    setProgress(0);
    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      v.play().catch(() => {
        v.muted = true;
        setMuted(true);
        v.play().catch(() => {});
      });
    }
  }, [reel]);

  useEffect(() => {
    if (!reel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!reel) return null;

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    v.currentTime = p * v.duration;
    setProgress(p * 100);
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#050505]/96 flex items-center justify-center p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-[#0A0A0A] border border-[#F1EFEA]/25 grid grid-cols-1 lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-0 right-0 z-20 w-12 h-12 bg-[#FF3B1F] text-[#F1EFEA] hover:bg-[#F1EFEA] hover:text-[#0A0A0A] flex items-center justify-center transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Screening Frame */}
        <div className="lg:col-span-6 bg-black flex items-center justify-center p-4 sm:p-8 border-b lg:border-b-0 lg:border-e border-[#F1EFEA]/15">
          <div className="relative h-[62vh] sm:h-[74vh] max-h-[660px] aspect-[9/16] bg-black border border-[#F1EFEA]/20">
            <video
              ref={videoRef}
              key={reel.id}
              src={reel.videoUrl}
              poster={reel.posterUrl}
              muted={muted}
              loop
              playsInline
              onClick={togglePlay}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (v.duration) setProgress((v.currentTime / v.duration) * 100);
              }}
              className="w-full h-full object-contain cursor-pointer"
            />

            <div className="absolute bottom-0 inset-x-0 bg-[#0A0A0A]/90 border-t border-[#F1EFEA]/15 p-3">
              <div
                onClick={seek}
                className="w-full h-1.5 bg-[#F1EFEA]/20 cursor-pointer mb-3"
              >
                <div className="h-full bg-[#FF3B1F]" style={{ width: `${progress}%` }} />
              </div>

              <div className="flex items-center justify-between text-[#F1EFEA]">
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePlay}
                    className="hover:text-[#FF3B1F] transition-colors"
                  >
                    {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={toggleMute}
                    className="hover:text-[#FF3B1F] transition-colors"
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-center gap-3 font-tc text-[10px] text-[#8A8780]">
                  <span>{reel.fps}</span>
                  <span>{reel.duration}</span>
                  <button
                    onClick={() => videoRef.current?.requestFullscreen?.()}
                    className="text-[#F1EFEA] hover:text-[#FF3B1F]"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Technical Director Sheet */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="font-tc text-[11px] uppercase tracking-[0.2em] text-[#FF3B1F] mb-3">
              REEL {String(idx + 1).padStart(2, '0')} / {String(reels.length).padStart(2, '0')} · {reel.categoryLabel[lang]}
            </div>
            <h3 className="font-poster uppercase text-3xl sm:text-5xl leading-[0.95] text-[#F1EFEA]">
              {reel.title[lang]}
            </h3>
            <p className="mt-2 font-tc text-xs text-[#8A8780] uppercase tracking-[0.14em]">
              {reel.client[lang]}
            </p>

            <p className="mt-6 text-sm sm:text-base text-[#C4C1B9] leading-relaxed">
              {reel.description[lang]}
            </p>

            <div className="mt-8 border-t border-b border-[#F1EFEA]/15 divide-y divide-[#F1EFEA]/12 font-tc text-xs">
              <div className="py-3 flex justify-between">
                <span className="text-[#8A8780]">FRAMERATE</span>
                <span className="text-[#F1EFEA]">{reel.fps}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-[#8A8780]">RESOLUTION</span>
                <span className="text-[#F1EFEA]">{reel.resolution}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-[#8A8780]">RUNTIME</span>
                <span className="text-[#F1EFEA]">{reel.duration}</span>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-[#8A8780] shrink-0">DISCIPLINES</span>
                <span className="text-[#F1EFEA] text-end">{reel.tags.join(' · ')}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between gap-3">
            <button
              onClick={prev}
              className="px-5 py-3 border border-[#F1EFEA]/25 font-tc text-xs tracking-[0.14em] uppercase hover:bg-[#F1EFEA] hover:text-[#0A0A0A] inline-flex items-center gap-2 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{lang === 'en' ? 'PREV' : 'السابق'}</span>
            </button>

            <button
              onClick={next}
              className="px-5 py-3 bg-[#FF3B1F] text-[#F1EFEA] font-tc text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#F1EFEA] hover:text-[#0A0A0A] inline-flex items-center gap-2 transition-colors"
            >
              <span>{lang === 'en' ? 'NEXT' : 'التالي'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
