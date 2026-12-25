import { useEffect, useState } from 'react';
import { Volume2, VolumeX, Menu, X } from 'lucide-react';
import type { Lang } from '../types';
import { soundFx } from '../utils/soundFx';

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
  onOpenShowreel: () => void;
}

const LINKS = [
  { id: 'motion', num: '01', en: 'REELS', ar: 'الأعمال' },
  { id: 'engineering', num: '02', en: 'SYSTEMS', ar: 'البرمجة' },
  { id: 'craft', num: '03', en: 'PROFILE', ar: 'الخبرة' },
  { id: 'contact', num: '04', en: 'CONTACT', ar: 'تواصل' },
];

export function Navbar({ lang, onToggleLang, onOpenShowreel }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const go = (id: string) => {
    soundFx.playClick();
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 border-b ${
        scrolled
          ? 'bg-[#0A0A0A] border-[#F1EFEA]/20'
          : 'bg-[#0A0A0A] border-[#F1EFEA]/10'
      }`}
    >
      <div className="w-full px-5 sm:px-8 lg:px-12 h-14 flex items-center justify-between">
        {/* Minimal Editorial Wordmark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 text-[#F1EFEA] group"
        >
          <span className="w-2 h-2 bg-[#FF3B1F] transition-transform duration-300 group-hover:scale-125" />
          <span className="font-tc text-xs font-semibold tracking-[0.2em] uppercase">
            {lang === 'en' ? 'AHMED TWFEEK' : 'أحمد توفيق'}
          </span>
          <span className="hidden md:inline font-tc text-[10px] text-[#8A8780] tracking-[0.16em]">
            / {lang === 'en' ? 'DIR. & ENG.' : 'مخرج ومبرمج'}
          </span>
        </a>

        {/* Desktop Hairline Index Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {LINKS.map((l) => (
            <button
              key={l.id}
              onClick={() => go(l.id)}
              onMouseEnter={() => soundFx.playHover()}
              className="link-underline font-tc text-[11px] tracking-[0.16em] text-[#F1EFEA]/80 hover:text-[#F1EFEA] uppercase transition-colors"
            >
              <span className="text-[#FF3B1F]">{l.num}</span>
              <span>{l[lang]}</span>
            </button>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              soundFx.playClick();
              onToggleLang();
            }}
            className="font-tc text-[11px] tracking-[0.18em] text-[#F1EFEA] hover:text-[#FF3B1F] transition-colors uppercase"
            title={lang === 'en' ? 'Switch to Arabic' : 'English'}
          >
            {lang === 'en' ? 'عربي' : 'EN'}
          </button>

          <button
            onClick={() => setSoundOn(soundFx.toggle())}
            className={`hidden sm:inline-flex transition-colors ${
              soundOn ? 'text-[#FF3B1F]' : 'text-[#8A8780] hover:text-[#F1EFEA]'
            }`}
            title="UI SFX"
            aria-label="Toggle Sound"
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            onClick={() => {
              soundFx.playCinemaOpen();
              onOpenShowreel();
            }}
            data-cursor="play"
            data-cursor-label="PLAY"
            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#FF3B1F] text-[#F1EFEA] font-tc text-[11px] font-semibold tracking-[0.16em] uppercase hover:bg-[#F1EFEA] hover:text-[#0A0A0A] transition-colors"
          >
            <span>{lang === 'en' ? 'SHOWREEL' : 'الريل'}</span>
          </button>

          <button
            onClick={() => setOpen((v) => !v)}
            className="md:hidden text-[#F1EFEA] p-1"
            aria-label="Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Full-Width Sheet */}
      {open && (
        <div className="md:hidden bg-[#0A0A0A] border-t border-[#F1EFEA]/15 divide-y divide-[#F1EFEA]/10">
          {LINKS.map((l) => (
            <button
              key={l.id}
              onClick={() => go(l.id)}
              className="w-full px-6 py-4 flex items-center justify-between font-tc text-xs tracking-[0.18em] text-[#F1EFEA] hover:bg-[#FF3B1F]"
            >
              <span>{l[lang]}</span>
              <span className="text-[#8A8780]">{l.num}</span>
            </button>
          ))}
          <button
            onClick={() => {
              setOpen(false);
              onOpenShowreel();
            }}
            className="w-full px-6 py-4 bg-[#FF3B1F] text-[#F1EFEA] font-tc text-xs font-semibold tracking-[0.2em] uppercase"
          >
            {lang === 'en' ? 'PLAY 60FPS SHOWREEL' : 'تشغيل الريل الرئيسي'}
          </button>
        </div>
      )}
    </header>
  );
}
