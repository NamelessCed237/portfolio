export type Lang = "fr" | "en";
export interface Bi {
  fr: string;
  en: string;
}

const other = (l: Lang): Lang => (l === "fr" ? "en" : "fr");

/**
 * Which language to show a bilingual item in: the reader's language when that
 * version is written, otherwise the other one (an article written only in
 * English still shows up for French readers, and vice versa).
 */
export function shownLang(item: { title: Bi; content?: Bi; excerpt?: Bi }, lang: Lang): Lang {
  const has = (l: Lang) => Boolean(item.title?.[l]?.trim() && (item.content ?? item.excerpt)?.[l]?.trim());
  return has(lang) || !has(other(lang)) ? lang : other(lang);
}
