export interface Bilingual {
  fr: string;
  en: string;
}

export interface Project {
  slug: string;
  title: string;
  year: string;
  liveUrl?: string;
  githubUrl?: string;
  stack: string[];
  cover: string;
  gallery: string[];
  category: Bilingual;
  role: Bilingual;
  tagline: Bilingual;
  description: Bilingual;
  highlights: { fr: string[]; en: string[] };
}
