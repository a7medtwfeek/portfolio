import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  X,
  MessageCircle,
  Mail,
  Github,
  Linkedin,
  Copy,
  Check,
  ArrowUpRight,
  MapPin,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { soundFx } from '../utils/soundFx';

interface MeteorContactModalProps {
  open: boolean;
  playMeteorFx: boolean;
  onClose: () => void;
}

const SPARKS = Array.from({ length: 24 }).map((_, i) => {
  const angle = (i / 24) * Math.PI * 2 + (i % 3) * 0.12;
  const dist = 140 + (i % 5) * 68;
  return {
    id: i,
    tx: Math.cos(angle) * dist,
    ty: Math.sin(angle) * dist,
    size: i % 3 === 0 ? 7 : 4,
    color: i % 2 === 0 ? '#FF3B1F' : '#F1EFEA',
  };
});

export function MeteorContactModal({
  open,
  playMeteorFx,
  onClose,
}: MeteorContactModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const meteorRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const shockRef = useRef<HTMLDivElement>(null);
  const shock2Ref = useRef<HTMLDivElement>(null);
  const sparksRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    const ctx = gsap.context(() => {
      const siteRoot = document.getElementById('site-shake-root');

      if (playMeteorFx) {
        soundFx.playMeteorImpact();

        gsap.set(backdropRef.current, { opacity: 0 });
        gsap.set(cardRef.current, {
          y: -900,
          rotation: -14,
          scale: 0.72,
          opacity: 0,
        });
        gsap.set(meteorRef.current, {
          x: '55vw',
          y: '-70vh',
          opacity: 1,
          scale: 1,
        });
        gsap.set(flashRef.current, { opacity: 0 });
        gsap.set([shockRef.current, shock2Ref.current], {
          scale: 0.1,
          opacity: 0,
        });

        const tl = gsap.timeline();

        // 1. Darken atmosphere slightly as meteor approaches
        tl.to(backdropRef.current, {
          opacity: 1,
          duration: 0.3,
          ease: 'power2.out',
        })
          // 2. Blazing meteor streaks down from top-right sky!
          .to(
            meteorRef.current,
            {
              x: 0,
              y: 0,
              duration: 0.42,
              ease: 'power4.in',
            },
            '<'
          )
          // 3. Impact flash + hide meteor head
          .to(flashRef.current, { opacity: 0.85, duration: 0.06, ease: 'none' })
          .set(meteorRef.current, { opacity: 0 })
          // 4. MASSIVE SITE EARTHQUAKE SHAKE!
          .add(() => {
            if (!siteRoot) return;
            const shakeTl = gsap.timeline();
            const shakes = [
              { x: -20, y: 14, r: -1.1 },
              { x: 18, y: -16, r: 0.95 },
              { x: -15, y: 10, r: -0.7 },
              { x: 12, y: -9, r: 0.55 },
              { x: -8, y: 6, r: -0.35 },
              { x: 5, y: -4, r: 0.2 },
              { x: -2, y: 2, r: -0.08 },
              { x: 0, y: 0, r: 0 },
            ];
            shakes.forEach((s) => {
              shakeTl.to(siteRoot, {
                x: s.x,
                y: s.y,
                rotation: s.r,
                duration: 0.048,
                ease: 'none',
              });
            });
            shakeTl.set(siteRoot, { clearProps: 'transform' });
          }, '<')
          // 5. Dual shockwave rings erupt
          .fromTo(
            shockRef.current,
            { scale: 0.1, opacity: 1 },
            { scale: 4.8, opacity: 0, duration: 0.65, ease: 'expo.out' },
            '<'
          )
          .fromTo(
            shock2Ref.current,
            { scale: 0.05, opacity: 0.9 },
            { scale: 3.4, opacity: 0, duration: 0.55, ease: 'power3.out' },
            '<+0.06'
          )
          // 6. Debris sparks explode outward
          .fromTo(
            '.meteor-spark',
            { x: 0, y: 0, opacity: 1, scale: 1 },
            {
              x: (i: number) => SPARKS[i]?.tx ?? 0,
              y: (i: number) => SPARKS[i]?.ty ?? 0,
              opacity: 0,
              scale: 0.2,
              duration: 0.72,
              ease: 'expo.out',
            },
            '<'
          )
          // 7. Flash cools down
          .to(flashRef.current, { opacity: 0, duration: 0.35, ease: 'power2.out' }, '<+0.02')
          // 8. Heavy Contact Dossier slams in from the sky!
          .to(
            cardRef.current,
            {
              y: 0,
              rotation: 0,
              scale: 1,
              opacity: 1,
              duration: 0.65,
              ease: 'back.out(1.25)',
            },
            '-=0.58'
          );
      } else {
        // Clean, crisp instant reveal on repeat (2nd, 4th, 5th...) visits!
        gsap.set(meteorRef.current, { opacity: 0 });
        gsap.set(flashRef.current, { opacity: 0 });
        gsap.set([shockRef.current, shock2Ref.current], { opacity: 0 });
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.22, ease: 'power2.out' }
        );
        gsap.fromTo(
          cardRef.current,
          { y: 24, opacity: 0, scale: 0.97 },
          { y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'power3.out' }
        );
      }
    });

    return () => {
      window.removeEventListener('keydown', onKey);
      ctx.revert();
    };
  }, [open, playMeteorFx, onClose]);

  if (!open) return null;

  const copyEmail = () => {
    soundFx.playClick();
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      dir="ltr"
      className="fixed inset-0 z-[130] flex items-center justify-center p-4 sm:p-6 overflow-hidden"
    >
      {/* Dim Backdrop */}
      <div
        ref={backdropRef}
        onClick={onClose}
        className="fixed inset-0 bg-[#050505]/92 backdrop-blur-[2px]"
      />

      {/* Screen Impact Flash */}
      <div
        ref={flashRef}
        className="pointer-events-none fixed inset-0 bg-[#F1EFEA] z-[132] opacity-0"
      />

      {/* Incoming Meteor Projectile */}
      <div
        ref={meteorRef}
        className="pointer-events-none fixed z-[134] opacity-0 flex items-center justify-center"
      >
        {/* Meteor blazing tail */}
        <div
          className="absolute w-72 h-5 -rotate-[42deg] origin-left rounded-full"
          style={{
            left: 0,
            background:
              'linear-gradient(90deg, #F1EFEA 0%, #FF3B1F 30%, rgba(255,59,31,0.2) 70%, transparent 100%)',
            filter: 'blur(2px)',
          }}
        />
        {/* Meteor core */}
        <div className="relative w-11 h-11 rounded-full bg-[#F1EFEA] shadow-[0_0_50px_18px_#FF3B1F,0_0_100px_30px_rgba(255,59,31,0.6)]" />
      </div>

      {/* Impact Shockwaves */}
      <div
        ref={shockRef}
        className="pointer-events-none fixed z-[131] w-56 h-56 rounded-full border-4 border-[#FF3B1F] opacity-0"
      />
      <div
        ref={shock2Ref}
        className="pointer-events-none fixed z-[131] w-56 h-56 rounded-full border-2 border-[#F1EFEA] opacity-0"
      />

      {/* Scattered Spark Debris */}
      <div ref={sparksRef} className="pointer-events-none fixed z-[133]">
        {SPARKS.map((sp) => (
          <div
            key={sp.id}
            className="meteor-spark absolute rounded-full opacity-0"
            style={{
              width: sp.size,
              height: sp.size,
              backgroundColor: sp.color,
            }}
          />
        ))}
      </div>

      {/* ENGLISH EDITORIAL CONTACT DOSSIER (Drops from the sky on impact!) */}
      <div
        ref={cardRef}
        onClick={(e) => e.stopPropagation()}
        className="relative z-[135] w-full max-w-xl bg-[#0A0A0A] text-[#F1EFEA] border-2 border-[#F1EFEA] shadow-[0_30px_100px_rgba(0,0,0,0.9)]"
      >
        {/* Top Vermilion Bar */}
        <div className="bg-[#FF3B1F] text-[#0A0A0A] px-6 py-3 flex items-center justify-between font-tc text-xs font-semibold uppercase tracking-[0.2em]">
          <span>DIRECT CONTACT // 2026</span>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-[#0A0A0A] text-[#F1EFEA] hover:bg-[#F1EFEA] hover:text-[#0A0A0A] flex items-center justify-center transition-colors"
            aria-label="Close contact card"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Identity Header */}
        <div className="p-6 sm:p-8 border-b border-[#F1EFEA]/15 flex items-center gap-5">
          <div className="w-20 h-20 shrink-0 border-2 border-[#FF3B1F] overflow-hidden bg-[#141414]">
            <img
              src="/ahmed-portrait.jpg"
              alt="Ahmed Mohamed Twfeek"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="min-w-0">
            <h3 className="font-poster uppercase text-3xl sm:text-4xl leading-none text-[#F1EFEA]">
              AHMED TWFEEK
            </h3>
            <p className="mt-1.5 text-sm text-[#D6D3CB]">
              Full-Stack Software Engineer · AI Systems · Commercial Motion Director
            </p>
            <p className="mt-1 font-tc text-[11px] text-[#FF3B1F] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>Asyut, Egypt — Available Remote Worldwide</span>
            </p>
          </div>
        </div>

        {/* Primary Action: WhatsApp Direct Chat (01094392698) */}
        <div className="p-6 sm:p-8 space-y-3">
          <a
            href={PROFILE.whatsapp}
            target="_blank"
            rel="noreferrer"
            onClick={() => soundFx.playClick()}
            className="group w-full p-4 bg-[#FF3B1F] text-[#0A0A0A] border-2 border-[#FF3B1F] hover:bg-[#F1EFEA] hover:border-[#F1EFEA] flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-3.5">
              <MessageCircle className="w-6 h-6 shrink-0" />
              <div>
                <div className="font-tc text-[10px] font-bold uppercase tracking-[0.2em]">
                  WHATSAPP DIRECT CHAT
                </div>
                <div className="font-poster text-2xl sm:text-3xl leading-none tracking-wide mt-0.5">
                  01094392698
                </div>
              </div>
            </div>
            <ArrowUpRight className="w-6 h-6 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>

          {/* Email Copy Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={copyEmail}
              className="p-4 bg-[#141414] border border-[#F1EFEA]/30 hover:border-[#FF3B1F] hover:bg-[#1C1C1C] flex items-center justify-between gap-2 text-start transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Mail className="w-4 h-4 text-[#FF3B1F] shrink-0" />
                <div className="min-w-0">
                  <div className="font-tc text-[9px] text-[#A8A49C] uppercase tracking-[0.16em]">
                    {copied ? 'COPIED!' : 'COPY EMAIL'}
                  </div>
                  <div className="font-tc text-xs text-[#F1EFEA] truncate">
                    {PROFILE.email}
                  </div>
                </div>
              </div>
              {copied ? (
                <Check className="w-4 h-4 text-[#FF3B1F] shrink-0" />
              ) : (
                <Copy className="w-4 h-4 text-[#F1EFEA]/70 shrink-0" />
              )}
            </button>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="p-4 bg-[#141414] border border-[#F1EFEA]/30 hover:border-[#FF3B1F] hover:bg-[#1C1C1C] flex items-center justify-between gap-2 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Linkedin className="w-4 h-4 text-[#FF3B1F] shrink-0" />
                <div>
                  <div className="font-tc text-[9px] text-[#A8A49C] uppercase tracking-[0.16em]">
                    LINKEDIN
                  </div>
                  <div className="font-tc text-xs text-[#F1EFEA]">
                    ahmedtwfeek-dev
                  </div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#F1EFEA]/70 shrink-0" />
            </a>
          </div>

          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="w-full p-3.5 bg-[#141414] border border-[#F1EFEA]/25 hover:border-[#F1EFEA] flex items-center justify-between gap-2 transition-colors font-tc text-xs"
          >
            <span className="flex items-center gap-2">
              <Github className="w-4 h-4 text-[#F1EFEA]" />
              github.com/a7medtwfeek
            </span>
            <ArrowUpRight className="w-4 h-4 text-[#F1EFEA]/70" />
          </a>
        </div>
      </div>
    </div>
  );
}
