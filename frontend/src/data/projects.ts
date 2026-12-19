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

/** Single source of truth for projects (home list + detail pages). */
export const projects: Project[] = [
  {
    slug: "transfergratis",
    title: "Transfergratis",
    year: "2024",
    liveUrl: "https://transfergratis.com",
    stack: ["React", "TypeScript", "NestJS", "PostgreSQL", "Mobile Money"],
    cover: "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=1400&h=900&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1601597111158-2fceff292cdc?w=800&h=600&fit=crop",
    ],
    category: { fr: "FinTech · Transfert d'argent", en: "FinTech · Money transfer" },
    role: { fr: "Développeur Full-Stack", en: "Full-Stack Developer" },
    tagline: {
      fr: "Envoyer de l'argent vers l'Afrique, simplement.",
      en: "Sending money to Africa, made simple.",
    },
    description: {
      fr: "Transfergratis sert à envoyer de l'argent vers l'Afrique. J'ai participé à la conception et au développement de l'application, de l'interface jusqu'aux API. Le Mobile Money est intégré directement : les transactions passent vite et chacune peut être suivie.",
      en: "Transfergratis lets people send money to Africa. I helped design and build the app, from the interface down to the APIs. Mobile Money is built in, so transfers go through quickly and every one can be tracked.",
    },
    highlights: {
      fr: [
        "Intégration Mobile Money (MTN, Orange)",
        "API REST sécurisée avec NestJS",
        "Interface rapide et responsive en React",
        "Suivi des transactions en temps réel",
      ],
      en: [
        "Mobile Money integration (MTN, Orange)",
        "Secure REST API with NestJS",
        "Fast, responsive React interface",
        "Real-time transaction tracking",
      ],
    },
  },
  {
    slug: "bikecedric-dev",
    title: "BikeCedric.dev",
    year: "2025",
    liveUrl: "https://bikecedric.dev",
    githubUrl: "https://github.com",
    stack: ["React", "TypeScript", "Tailwind", "Framer Motion", "Three.js"],
    cover: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1400&h=900&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop",
    ],
    category: { fr: "Portfolio · Personnel", en: "Portfolio · Personal" },
    role: { fr: "Conception & développement", en: "Design & development" },
    tagline: {
      fr: "Mon portfolio de développeur.",
      en: "My developer portfolio.",
    },
    description: {
      fr: "Le site sur lequel vous êtes. Je l'ai construit avec React, TypeScript et Tailwind, les animations tournent sur Framer Motion et la scène 3D de l'accueil est rendue en temps réel avec react-three-fiber.",
      en: "The site you're on. I built it with React, TypeScript and Tailwind; animations run on Framer Motion and the 3D scene on the home page renders in real time with react-three-fiber.",
    },
    highlights: {
      fr: [
        "Animations sur-mesure (Framer Motion)",
        "Scène 3D temps réel (react-three-fiber / three.js)",
        "Thème clair et sombre",
        "Bilingue FR / EN",
        "Pages chargées à la demande (lazy-loading)",
      ],
      en: [
        "Custom animations (Framer Motion)",
        "Real-time 3D scene (react-three-fiber / three.js)",
        "Light and dark theme",
        "Bilingual FR / EN",
        "Pages loaded on demand (lazy-loading)",
      ],
    },
  },
  {
    slug: "tulivu",
    title: "Tulivu",
    year: "2025",
    stack: ["React", "Node.js", "Web3.js", "Ethereum", "Tron"],
    cover: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=1400&h=900&fit=crop",
    gallery: [
      "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1642104704074-907c0698cbd9?w=800&h=600&fit=crop",
    ],
    category: { fr: "Web3 · P2P Crypto", en: "Web3 · P2P Crypto" },
    role: { fr: "Développeur Full-Stack & Blockchain", en: "Full-Stack & Blockchain Developer" },
    tagline: {
      fr: "Gestion P2P de stablecoins, automatisée.",
      en: "Automated P2P stablecoin management.",
    },
    description: {
      fr: "Tulivu gère des échanges P2P d'USDT et d'USDC sur Ethereum et Tron. Des modems reliés à l'application reçoivent les confirmations automatiquement, ce qui évite de traiter chaque transaction à la main.",
      en: "Tulivu handles P2P trades of USDT and USDC on Ethereum and Tron. Modems connected to the app pick up confirmations automatically, so nobody has to process each transaction by hand.",
    },
    highlights: {
      fr: [
        "Support USDT & USDC (Ethereum & Tron)",
        "Automatisation via intégration de modems",
        "Gestion P2P des transactions",
        "Suivi et réconciliation des paiements",
      ],
      en: [
        "USDT & USDC support (Ethereum & Tron)",
        "Automation via modem integration",
        "P2P transaction management",
        "Payment tracking and reconciliation",
      ],
    },
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
