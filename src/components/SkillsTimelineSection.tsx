import { PROFILE, SKILL_GROUPS, TIMELINE } from '../data/portfolioData';
import type { Lang } from '../types';

interface SkillsTimelineSectionProps {
  lang: Lang;
}

export function SkillsTimelineSection({ lang }: SkillsTimelineSectionProps) {
  return (
    <section
      id="craft"
      className="relative bg-[#0A0A0A] text-[#F1EFEA] py-20 sm:py-28 px-5 sm:px-8 lg:px-12 border-b border-[#F1EFEA]/12"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Editorial Manifesto Statement */}
        <div className="pb-14 border-b border-[#F1EFEA]/15">
          <div className="font-tc text-[11px] uppercase tracking-[0.24em] text-[#FF3B1F] mb-5">
            03 // {lang === 'en' ? 'PROFILE & CAPABILITIES' : 'النبذة والمهارات'}
          </div>

          <h2 className="font-poster uppercase text-4xl sm:text-6xl lg:text-8xl leading-[0.94] max-w-6xl">
            {lang === 'en' ? (
              <>
                I WRITE THE <span className="font-serif-ed italic font-normal lowercase tracking-normal text-[#FF3B1F]">code</span> THAT SHIPS — AND DIRECT THE <span className="font-serif-ed italic font-normal lowercase tracking-normal text-[#FF3B1F]">film</span> THAT SELLS.
              </>
            ) : (
              <>
                أكتب <span className="text-[#FF3B1F]">الكود</span> اللي يشتغل لايف — وأُخرج{' '}
                <span className="text-[#FF3B1F]">الفيديو</span> اللي يبيع.
              </>
            )}
          </h2>

          <p className="mt-8 text-base sm:text-xl text-[#B8B5AE] max-w-3xl leading-relaxed">
            {PROFILE.about[lang]}
          </p>
        </div>

        {/* Raw Hairline Numbers Strip — Zero Boxes */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-[#F1EFEA]/15 divide-y lg:divide-y-0 divide-[#F1EFEA]/15">
          {PROFILE.stats.map((s, i) => (
            <div
              key={i}
              className={`py-8 sm:py-10 ${
                i % 2 === 1 ? 'ps-6 sm:ps-8 border-s border-[#F1EFEA]/15' : 'pe-6'
              } lg:px-8 ${i === 0 ? 'lg:ps-0' : 'lg:border-s lg:border-[#F1EFEA]/15'}`}
            >
              <div className="font-poster text-5xl sm:text-7xl leading-none text-[#F1EFEA]">
                {s.value}
              </div>
              <div className="mt-2 font-tc text-[11px] uppercase tracking-[0.16em] text-[#8A8780]">
                {s.label[lang]}
              </div>
            </div>
          ))}
        </div>

        {/* Clean 2x2 Capabilities Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 border-b border-[#F1EFEA]/15">
          {SKILL_GROUPS.map((g, i) => (
            <div
              key={g.id}
              className={`py-10 border-b border-[#F1EFEA]/15 md:border-b-0 ${
                i % 2 === 1 ? 'md:ps-10 md:border-s md:border-[#F1EFEA]/15' : 'md:pe-10'
              } ${i >= 2 ? 'md:border-t md:border-[#F1EFEA]/15' : ''}`}
            >
              <div className="font-tc text-[11px] uppercase tracking-[0.2em] text-[#FF3B1F] mb-2">
                0{i + 1} / {g.domain === 'motion' ? 'MOTION & FILM' : 'ENGINEERING'}
              </div>
              <h3 className="font-poster uppercase text-2xl sm:text-3xl text-[#F1EFEA]">
                {g.title[lang]}
              </h3>
              <p className="mt-1.5 text-sm text-[#8A8780]">{g.subtitle[lang]}</p>

              <p className="mt-5 font-tc text-xs sm:text-sm text-[#E0DDD6] leading-8">
                {g.skills.join('  ·  ')}
              </p>
            </div>
          ))}
        </div>

        {/* Minimalist Experience, ACPC & Education Ledger */}
        <div className="pt-14">
          <div className="font-tc text-[11px] uppercase tracking-[0.24em] text-[#8A8780] mb-6">
            {lang === 'en' ? 'EXPERIENCE  ·  COMPETITIONS  ·  EDUCATION' : 'الخبرة  ·  المسابقات  ·  التعليم'}
          </div>
          <div className="divide-y divide-[#F1EFEA]/15 border-t border-b border-[#F1EFEA]/15">
            {TIMELINE.map((t, i) => (
              <div
                key={i}
                className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline"
              >
                <div className="lg:col-span-3 font-tc text-xs text-[#FF3B1F] tracking-[0.12em]">
                  {t.period[lang]}
                </div>
                <div className="lg:col-span-4">
                  <div className="font-semibold text-lg text-[#F1EFEA]">
                    {t.title[lang]}
                  </div>
                  <div className="text-xs text-[#8A8780] mt-1">{t.org[lang]}</div>
                </div>
                <p className="lg:col-span-5 text-sm text-[#B8B5AE] leading-relaxed">
                  {t.description[lang]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
