export type Lang = 'en' | 'ar';

export interface BiText {
  en: string;
  ar: string;
}

export type ReelCategory = 'all' | 'commercial' | 'fintech' | 'editorial' | 'viral';

export interface MotionReel {
  id: string;
  title: BiText;
  client: BiText;
  category: Exclude<ReelCategory, 'all'>;
  categoryLabel: BiText;
  videoUrl: string;
  posterUrl: string;
  fps: string;
  duration: string;
  resolution: string;
  featured?: boolean;
  tags: string[];
  description: BiText;
  accentColor: string;
}

export type ProjectCategory = 'all' | 'ai-saas' | 'mobile-3d' | 'plugins-tools' | 'ecommerce';

export interface FlagshipProject {
  id: string;
  index: string;
  title: BiText;
  subtitle: BiText;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: BiText;
  description: BiText;
  highlights: { en: string[]; ar: string[] };
  tech: string[];
  githubUrl?: string;
  liveUrl?: string;
  badge: BiText;
  visualType:
    | 'egfast'
    | 'motioncutter'
    | 'qurantour'
    | 'vfcash'
    | 'voicepure'
    | 'muse'
    | 'tshirt3d'
    | 'chesssense';
  accent: string;
}

export interface ArchiveProject {
  id: string;
  year: string;
  title: BiText;
  role: BiText;
  stack: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export interface SkillGroup {
  id: string;
  domain: 'engineering' | 'motion';
  title: BiText;
  subtitle: BiText;
  skills: string[];
  accent: string;
}

export interface TimelineItem {
  period: BiText;
  title: BiText;
  org: BiText;
  description: BiText;
  tag: BiText;
}
