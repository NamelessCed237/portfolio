import { useEffect } from "react";

/** Public origin of the site. Override with VITE_SITE_URL if the domain changes. */
export const SITE_URL = (import.meta.env.VITE_SITE_URL || "https://www.bncstack.com").replace(/\/+$/, "");
export const SITE_NAME = "Bike Cedric";
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;

export interface SeoOptions {
  title: string;
  description: string;
  /** Path of the page, e.g. "/projects". Used for the canonical URL. */
  path: string;
  image?: string;
  type?: "website" | "article" | "profile";
  noindex?: boolean;
  /** Page-specific JSON-LD (schema.org). */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  lang?: string;
  /** Leave the head untouched (e.g. while data loads, keeping the prerendered tags). */
  skip?: boolean;
}

/** Shortens text to a meta-description length without cutting a word in half. */
export const clip = (text: string, max = 158) => {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, clean.lastIndexOf(" ", max)).replace(/[\s,;:.]+$/, "") + "…";
};

const setMeta = (attr: "name" | "property", key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const setCanonical = (href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
};

/** Updates <title>, meta description, canonical, Open Graph, Twitter and page JSON-LD. */
export const useSeo = ({ title, description, path, image, type = "website", noindex, jsonLd, lang, skip }: SeoOptions) => {
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    if (skip) return;
    const url = `${SITE_URL}${path === "/" ? "/" : path.replace(/\/+$/, "")}`;
    const cleanTitle = title.replace(/[.\s]+$/, "");
    const fullTitle = cleanTitle.includes(SITE_NAME) ? cleanTitle : `${cleanTitle} | ${SITE_NAME}`;
    const img = image || DEFAULT_IMAGE;

    document.title = fullTitle;
    setMeta("name", "description", description);
    setMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large");
    setCanonical(url);

    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:type", type);
    setMeta("property", "og:image", img);
    setMeta("property", "og:locale", lang === "en" ? "en_US" : "fr_FR");
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", img);

    const id = "page-jsonld";
    document.getElementById(id)?.remove();
    if (jsonLdString) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = id;
      script.text = jsonLdString;
      document.head.appendChild(script);
    }
  }, [title, description, path, image, type, noindex, jsonLdString, lang, skip]);
};

export const breadcrumb = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: `${SITE_URL}${it.path}`,
  })),
});
