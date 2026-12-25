import { useState } from 'react';
import { ArrowUpRight, Github } from 'lucide-react';
import { ARCHIVE_PROJECTS, FLAGSHIP_PROJECTS } from '../data/portfolioData';
import type { Lang } from '../types';
import { soundFx } from '../utils/soundFx';

interface EngineeringSectionProps {
  lang: Lang;
}

/**
 * FULL ARCHIVAL WARM-PAPER CONTRAST BAND (#F1EFEA / #0A0A0A)
 * Inspired by Studio Freight, Aristide Benoist & Swiss monograph print layouts.
 * Zero cards, zero glassmorphism, zero fake dashboards — pure typography & craft!
 */
export function EngineeringSection({ lang }: EngineeringSectionProps) {
  const [selectedId, setSelectedId] = useState(FLAGSHIP_PROJECTS[0].id);
  const active =
    FLAGSHIP_PROJECTS.find((p) => p.id === selectedId) || FLAGSHIP_PROJECTS[0];

  return (
    <section
      id="engineering"
      className="relative bg-[#F1EFEA] text-[#0A0A0A] py-20 sm:py-28 px-5 sm:px-8 lg:px-12 border-b border-[#0A0A0A]/15"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Masthead */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#0A0A0A]/20 mb-12">
          <div>
            <div className="font-tc text-[11px] uppercase tracking-[0.24em] text-[#FF3B1F] mb-3">
              02 // {lang === 'en' ? 'SELECTED SYSTEMS & CODE' : 'المشاريع البرمجية والأنظمة'}
            </div>
            <h2 className="font-poster uppercase text-5xl sm:text-7xl lg:text-8xl leading-[0.88] text-[#0A0A0A]">
              {lang === 'en' ? (
                <>
                  BUILT <span className="font-serif-ed italic font-normal lowercase tracking-normal">to</span> SHIP
                </>
              ) : (
                'أنظمة ومشاريع حقيقية'
              )}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#54524D] max-w-md leading-relaxed">
            {lang === 'en'
              ? 'From production AI SaaS platforms and automated payment gateways to 3D WebGL apps, mobile APKs, and an Adobe Premiere Pro extension.'
              : 'من منصات AI حقيقية وبوابات دفع آلية إلى تطبيقات موبايل وعوالم 3D وإضافة برمجية كاملة لـ Adobe Premiere Pro.'}
          </p>
        </div>

        {/* Two-Column Editorial Index + Sticky Specification Plate */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT: Full-Width Brutalist Hairline Project Index */}
          <div className="lg:col-span-7 border-t border-[#0A0A0A]/20">
            {FLAGSHIP_PROJECTS.map((project) => {
              const isAct = project.id === selectedId;
              return (
                <button
                  key={project.id}
                  onMouseEnter={() => {
                    soundFx.playHover();
                    setSelectedId(project.id);
                  }}
                  onClick={() => {
                    soundFx.playClick();
                    setSelectedId(project.id);
                  }}
                  data-cursor="code"
                  data-cursor-label="VIEW"
                  className={`w-full text-start py-6 px-4 sm:px-5 border-b border-[#0A0A0A]/18 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors duration-200 ${
                    isAct
                      ? 'bg-[#0A0A0A] text-[#F1EFEA]'
                      : 'hover:bg-[#E6E3DC] text-[#0A0A0A]'
                  }`}
                >
                  <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                    <span
                      className={`font-tc text-xs tabular-nums shrink-0 ${
                        isAct ? 'text-[#FF3B1F]' : 'text-[#54524D]'
                      }`}
                    >
                      {project.index}
                    </span>
                    <div className="min-w-0">
                      <div className="font-poster uppercase text-2xl sm:text-3xl leading-none tracking-tight">
                        {project.title[lang]}
                      </div>
                      <div
                        className={`mt-1.5 text-xs sm:text-sm truncate ${
                          isAct ? 'text-[#F1EFEA]/70' : 'text-[#54524D]'
                        }`}
                      >
                        {project.subtitle[lang]}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 ps-8 sm:ps-0">
                    <span
                      className={`font-tc text-[10px] uppercase tracking-[0.14em] ${
                        isAct ? 'text-[#FF3B1F]' : 'text-[#54524D]'
                      }`}
                    >
                      {project.categoryLabel[lang]}
                    </span>
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* RIGHT: Sticky Editorial Case-Study Dossier */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 border border-[#0A0A0A] bg-[#0A0A0A] text-[#F1EFEA]">
            {/* Top Poster Band */}
            <div className="p-6 sm:p-8 border-b border-[#F1EFEA]/15 flex items-start justify-between gap-4">
              <div>
                <div className="font-tc text-[10px] tracking-[0.2em] text-[#FF3B1F] uppercase">
                  CASE DOSSIER // {active.index}
                </div>
                <h3 className="mt-2 font-poster uppercase text-3xl sm:text-4xl leading-[0.95] text-[#F1EFEA]">
                  {active.title[lang]}
                </h3>
              </div>
              <span className="font-poster text-5xl leading-none text-[#F1EFEA]/15 select-none">
                {active.index}
              </span>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 space-y-6">
              <p className="text-sm sm:text-base text-[#D6D3CB] leading-relaxed">
                {active.description[lang]}
              </p>

              {/* Key Deliverables */}
              <div className="border-t border-[#F1EFEA]/14 pt-5">
                <div className="font-tc text-[10px] uppercase tracking-[0.2em] text-[#8A8780] mb-3">
                  {lang === 'en' ? 'DELIVERABLES' : 'أبرز المميزات'}
                </div>
                <ul className="space-y-2 text-sm text-[#F1EFEA]">
                  {active.highlights[lang].map((h, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="text-[#FF3B1F] font-tc text-xs mt-0.5">
                        —
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tech Stack */}
              <div className="border-t border-[#F1EFEA]/14 pt-5">
                <div className="font-tc text-[10px] uppercase tracking-[0.2em] text-[#8A8780] mb-2">
                  {lang === 'en' ? 'STACK' : 'التقنيات'}
                </div>
                <p className="font-tc text-xs text-[#F1EFEA]/90 leading-relaxed">
                  {active.tech.join('  /  ')}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap gap-3">
                {active.liveUrl && (
                  <a
                    href={active.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[#FF3B1F] text-[#F1EFEA] font-tc text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#F1EFEA] hover:text-[#0A0A0A] transition-colors"
                  >
                    <span>{lang === 'en' ? 'LIVE SITE' : 'زيارة الموقع'}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
                {active.githubUrl && (
                  <a
                    href={active.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 border border-[#F1EFEA]/30 text-[#F1EFEA] font-tc text-xs tracking-[0.16em] uppercase hover:bg-[#F1EFEA] hover:text-[#0A0A0A] transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    <span>GITHUB</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* FULL ARCHIVE TABLE — Minimal Swiss Specification Rows */}
        <div className="mt-20 sm:mt-24">
          <div className="flex items-end justify-between pb-4 border-b border-[#0A0A0A]">
            <h3 className="font-poster uppercase text-3xl sm:text-4xl text-[#0A0A0A]">
              {lang === 'en' ? 'COMPLETE ARCHIVE' : 'أرشيف مشاريع إضافية'}
            </h3>
            <span className="font-tc text-xs text-[#54524D]">
              08 {lang === 'en' ? 'ENTRIES' : 'مشاريع'}
            </span>
          </div>

          <div className="divide-y divide-[#0A0A0A]/16 border-b border-[#0A0A0A]/16">
            {ARCHIVE_PROJECTS.map((item) => (
              <div
                key={item.id}
                className="py-4 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-center hover:bg-[#E6E3DC] px-2 transition-colors"
              >
                <span className="md:col-span-1 font-tc text-xs text-[#FF3B1F] tabular-nums">
                  {item.year}
                </span>
                <div className="md:col-span-5">
                  <div className="font-semibold text-base text-[#0A0A0A]">
                    {item.title[lang]}
                  </div>
                  <div className="text-xs text-[#54524D]">{item.role[lang]}</div>
                </div>
                <div className="md:col-span-4 font-tc text-[11px] text-[#54524D]">
                  {item.stack.join(' · ')}
                </div>
                <div className="md:col-span-2 flex md:justify-end items-center gap-3 font-tc text-xs">
                  {item.liveUrl && (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="link-underline text-[#0A0A0A] hover:text-[#FF3B1F]"
                    >
                      LIVE ↗
                    </a>
                  )}
                  {item.githubUrl && (
                    <a
                      href={item.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="link-underline text-[#0A0A0A] hover:text-[#FF3B1F]"
                    >
                      CODE ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
