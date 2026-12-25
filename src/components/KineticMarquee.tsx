import type { Lang } from '../types';

interface KineticMarqueeProps {
  lang: Lang;
}

const ITEMS_EN = [
  'MOTION DIRECTION',
  'FULL-STACK SYSTEMS',
  '60FPS COMMERCIALS',
  'AI AGENTS & SAAS',
  'PREMIERE PLUGINS',
  'FLUTTER & ANDROID',
  '3D WEBGL WORLDS',
  'ACPC ALGORITHMS',
];

const ITEMS_AR = [
  'إخراج موشن جرافيك',
  'برمجة منصات ومواقع',
  'إعلانات تجارية 60FPS',
  'وكلاء ذكاء اصطناعي',
  'إضافات أدوبي بريمير',
  'تطبيقات موبايل FLUTTER',
  'عوالم ثلاثية الأبعاد',
  'برمجة تنافسية ACPC',
];

export function KineticMarquee({ lang }: KineticMarqueeProps) {
  const list = lang === 'en' ? ITEMS_EN : ITEMS_AR;
  const doubled = [...list, ...list];

  return (
    <div className="ticker-wrap w-full bg-[#FF3B1F] text-[#0A0A0A] border-b border-[#0A0A0A] py-3.5 overflow-hidden select-none">
      <div className="ticker-track items-center gap-10">
        {doubled.map((item, i) => (
          <div key={i} className="flex items-center gap-10 shrink-0">
            <span className="font-poster text-2xl sm:text-4xl uppercase leading-none tracking-tight">
              {item}
            </span>
            <span className="font-tc text-sm font-semibold opacity-75">
              / {String((i % list.length) + 1).padStart(2, '0')}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
