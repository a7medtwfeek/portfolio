import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import type { Lang } from '../types';
import { soundFx } from '../utils/soundFx';

interface GitHubRepo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
}

const FALLBACK_REPOS: GitHubRepo[] = [
  {
    id: 1,
    name: 'chesssense',
    html_url: 'https://github.com/a7medtwfeek/chesssense',
    description: 'Local Stockfish 19 AI chess assistant extension & Android APK',
    language: 'JavaScript',
    stargazers_count: 1,
  },
  {
    id: 2,
    name: 'Noise-insulation',
    html_url: 'https://github.com/a7medtwfeek/Noise-insulation',
    description: 'VoicePure — Browser DeepFilterNet3 WASM SIMD AI noise cancellation PWA',
    language: 'JavaScript',
    stargazers_count: 1,
  },
  {
    id: 3,
    name: 'generation-reals-quran',
    html_url: 'https://github.com/a7medtwfeek/generation-reals-quran',
    description: 'Automated programmatic Quran Reels rendering & publishing system',
    language: 'Python',
    stargazers_count: 2,
  },
  {
    id: 4,
    name: 'VisionForge-AI',
    html_url: 'https://github.com/a7medtwfeek/VisionForge-AI',
    description: 'Gemini API photorealistic image generation web studio',
    language: 'JavaScript',
    stargazers_count: 1,
  },
];

interface GitHubContactSectionProps {
  lang: Lang;
}

export function GitHubContactSection({ lang }: GitHubContactSectionProps) {
  const [repos, setRepos] = useState<GitHubRepo[]>(FALLBACK_REPOS);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let ok = true;
    fetch(`https://api.github.com/users/${PROFILE.githubUsername}/repos?per_page=30&sort=updated`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: GitHubRepo[] | null) => {
        if (!ok || !Array.isArray(data)) return;
        const wanted = ['chesssense', 'Noise-insulation', 'generation-reals-quran', 'VisionForge-AI'];
        const picked = data.filter((d) => wanted.includes(d.name));
        if (picked.length >= 3) setRepos(picked.slice(0, 4));
      })
      .catch(() => {});
    return () => {
      ok = false;
    };
  }, []);

  const copyEmail = () => {
    soundFx.playClick();
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {/* OPEN SOURCE / GITHUB INDEX */}
      <section className="bg-[#0A0A0A] text-[#F1EFEA] py-16 sm:py-24 px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#F1EFEA]/15">
            <div>
              <div className="font-tc text-[11px] uppercase tracking-[0.24em] text-[#8A8780] mb-2">
                OPEN SOURCE // GITHUB
              </div>
              <h3 className="font-poster uppercase text-3xl sm:text-5xl text-[#F1EFEA]">
                github.com/a7medtwfeek
              </h3>
            </div>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="link-underline font-tc text-xs uppercase tracking-[0.18em] text-[#FF3B1F]"
            >
              <span>{lang === 'en' ? 'ALL 20+ REPOS' : 'كل المستودعات'}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="divide-y divide-[#F1EFEA]/12 border-b border-[#F1EFEA]/12">
            {repos.map((r) => (
              <a
                key={r.id}
                href={r.html_url}
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => soundFx.playHover()}
                className="group py-5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#141414] px-2 transition-colors"
              >
                <div className="font-tc font-semibold text-base text-[#F1EFEA] group-hover:text-[#FF3B1F] transition-colors">
                  {r.name}
                </div>
                <div className="text-sm text-[#8A8780] md:max-w-lg truncate">
                  {r.description || 'Software repository by Ahmed Twfeek'}
                </div>
                <div className="font-tc text-xs text-[#F1EFEA]/70 flex items-center gap-6 shrink-0">
                  <span>{r.language || 'Code'}</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:text-[#FF3B1F]" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* FULL-BLEED VERMILION FINALE — Unmistakably Human, Bold & Confident */}
      <footer
        id="contact"
        className="bg-[#FF3B1F] text-[#0A0A0A] pt-20 pb-10 px-5 sm:px-8 lg:px-12"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="font-tc text-xs uppercase tracking-[0.24em] mb-4">
            04 // {lang === 'en' ? 'AVAILABLE FOR FREELANCE & CONTRACTS' : 'متاح للعمل الحر والمشاريع'}
          </div>

          <h2 className="font-poster uppercase text-[15vw] sm:text-[13vw] leading-[0.84] tracking-[-0.02em] text-[#0A0A0A]">
            {lang === 'en' ? "LET'S TALK" : 'تواصل الآن'}
          </h2>

          <div className="mt-10 pt-8 border-t-2 border-[#0A0A0A]/40 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 font-tc text-xs font-semibold uppercase tracking-[0.14em]">
            <a
              href={PROFILE.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between py-4 px-5 bg-[#0A0A0A] text-[#F1EFEA] border-2 border-[#0A0A0A] hover:bg-[#F1EFEA] hover:text-[#0A0A0A] transition-colors whitespace-nowrap"
            >
              <span>WHATSAPP · 01094392698</span>
              <ArrowUpRight className="w-4 h-4 shrink-0 ms-2" />
            </a>

            <button
              onClick={copyEmail}
              className="group flex items-center justify-between py-4 px-5 bg-[#F1EFEA] text-[#0A0A0A] border-2 border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#F1EFEA] transition-colors text-start"
            >
              <span className="truncate">
                {copied
                  ? lang === 'en'
                    ? 'COPIED TO CLIPBOARD'
                    : 'تم نسخ الإيميل'
                  : PROFILE.email}
              </span>
              {copied ? <Check className="w-4 h-4 shrink-0" /> : <Copy className="w-4 h-4 shrink-0" />}
            </button>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between py-4 px-5 bg-[#F1EFEA] text-[#0A0A0A] border-2 border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#F1EFEA] transition-colors"
            >
              <span>LINKEDIN</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </a>

            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between py-4 px-5 bg-[#F1EFEA] text-[#0A0A0A] border-2 border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#F1EFEA] transition-colors"
            >
              <span>GITHUB</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </a>
          </div>

          <div className="mt-12 pt-5 border-t border-[#0A0A0A]/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 font-tc text-[11px] font-medium uppercase tracking-[0.16em] text-[#0A0A0A]">
            <span>© {new Date().getFullYear()} {PROFILE.fullName[lang]}</span>
            <span>ASYUT, EGYPT · REMOTE WORLDWIDE</span>
          </div>
        </div>
      </footer>
    </>
  );
}
