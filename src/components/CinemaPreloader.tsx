import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface CinemaPreloaderProps {
  onComplete: () => void;
}

export function CinemaPreloader({ onComplete }: CinemaPreloaderProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const state = { v: 0 };
    const tl = gsap.timeline({ onComplete });

    tl.to(state, {
      v: 100,
      duration: 1.05,
      ease: 'power3.inOut',
      onUpdate: () => setCount(Math.round(state.v)),
    })
      .to(innerRef.current, {
        y: -28,
        opacity: 0,
        duration: 0.25,
        ease: 'power2.in',
      })
      .to(
        wrapRef.current,
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.72,
          ease: 'expo.inOut',
        },
        '-=0.04'
      );

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  return (
    <div
      ref={wrapRef}
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      className="fixed inset-0 z-[95] bg-[#F1EFEA] text-[#0A0A0A] flex flex-col justify-between p-6 sm:p-10 select-none pointer-events-none"
    >
      {/* Top Slate Meta */}
      <div className="flex items-center justify-between font-tc text-[11px] uppercase tracking-[0.18em] border-b border-[#0A0A0A]/20 pb-3">
        <span>REEL // 2026</span>
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 bg-[#FF3B1F] inline-block" />
          <span>AHMED TWFEEK</span>
        </span>
        <span>60.00 FPS</span>
      </div>

      {/* Center Giant Counter */}
      <div ref={innerRef} className="my-auto flex flex-col items-center">
        <div className="font-poster text-[26vw] sm:text-[18vw] leading-none tracking-tight tabular-nums text-[#0A0A0A]">
          {String(count).padStart(2, '0')}
        </div>
        <div className="w-48 sm:w-72 h-[2px] bg-[#0A0A0A]/15 mt-2">
          <div
            className="h-full bg-[#FF3B1F]"
            style={{ width: `${count}%` }}
          />
        </div>
      </div>

      {/* Bottom Slate Meta */}
      <div className="flex items-center justify-between font-tc text-[11px] uppercase tracking-[0.18em] border-t border-[#0A0A0A]/20 pt-3">
        <span>DIRECTOR &amp; ENGINEER</span>
        <span>ASYUT, EG</span>
      </div>
    </div>
  );
}
