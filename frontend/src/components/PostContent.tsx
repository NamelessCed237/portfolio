import { Fragment, type ReactNode } from "react";

/**
 * Renders a blog post body written in plain text or light Markdown, without a
 * dependency. Supported: `#`/`##`/`###` headings, "1. Title" section lines,
 * short "Question ?" lines as sub-headings, `-`/`*` bullet lists, numbered
 * lists, `>` quotes, `---`, **bold**, *italic*, [text](url), bare URLs and a
 * "[1] ..." sources list. React escapes everything, so nothing is injected as HTML.
 */

const INLINE = /(\*\*[^*\n]+\*\*|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>"]+|\*[^*\s][^*\n]*\*)/g;

const trimUrl = (raw: string) => {
  const m = raw.match(/^(.*?)([.,;:!?)\]]*)$/);
  return { url: m?.[1] ?? raw, tail: m?.[2] ?? "" };
};

const Link = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="break-words text-primary underline underline-offset-4 transition-opacity hover:opacity-80">
    {children}
  </a>
);

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
    }
    const md = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (md) return <Link key={i} href={md[2]}>{md[1]}</Link>;
    if (/^https?:\/\//.test(part)) {
      const { url, tail } = trimUrl(part);
      return (
        <Fragment key={i}>
          <Link href={url}>{url}</Link>
          {tail}
        </Fragment>
      );
    }
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) return <em key={i}>{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

const BULLET = /^\s*[-*•]\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;
const SOURCE = /^\s*\[\d+\]\s+/;
// "1. Une évolution très rapide": a short numbered line with no sentence punctuation.
const SECTION = /^\d+\.\s+[^.!?:;]{3,90}$/;

export const PostContent = ({ text, lang }: { text: string; lang?: string }) => {
  const blocks = text.replace(/\r\n?/g, "\n").trim().split(/\n{2,}/);
  const h2 = "mt-12 mb-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl";
  const h3 = "mt-8 mb-3 text-xl font-semibold tracking-tight text-foreground";

  const out = blocks.map((block, i) => {
    const lines = block.split("\n").map((l) => l.trimEnd());
    const first = lines[0].trim();

    if (lines.length === 1) {
      const h = first.match(/^(#{1,4})\s+(.+)$/);
      if (h) return h[1].length <= 2 ? <h2 key={i} className={h2}>{inline(h[2])}</h2> : <h3 key={i} className={h3}>{inline(h[2])}</h3>;
      if (SECTION.test(first)) return <h2 key={i} className={h2}>{inline(first)}</h2>;
      if (/^(sources?|references?|références?)\s*:?$/i.test(first)) return <h2 key={i} className={h2}>{first.replace(/:$/, "")}</h2>;
      if (first.length <= 60 && first.endsWith("?")) return <h3 key={i} className={h3}>{inline(first)}</h3>;
      if (/^-{3,}$/.test(first)) return <hr key={i} className="my-10 border-border" />;
    }

    if (lines.every((l) => l.trim().startsWith(">"))) {
      return (
        <blockquote key={i} className="my-6 border-l-2 border-primary pl-4 italic text-muted-foreground">
          {inline(lines.map((l) => l.replace(/^\s*>\s?/, "")).join(" "))}
        </blockquote>
      );
    }

    if (lines.every((l) => SOURCE.test(l))) {
      return (
        <ul key={i} className="my-6 space-y-2 text-sm text-muted-foreground">
          {lines.map((l, j) => {
            const n = l.match(/^\s*(\[\d+\])\s+(.*)$/)!;
            return (
              <li key={j} className="flex gap-3">
                <span className="shrink-0 font-mono text-primary">{n[1]}</span>
                <span className="min-w-0 break-words">{inline(n[2])}</span>
              </li>
            );
          })}
        </ul>
      );
    }

    if (lines.every((l) => BULLET.test(l))) {
      return (
        <ul key={i} className="my-5 list-disc space-y-2 pl-6 marker:text-primary">
          {lines.map((l, j) => <li key={j}>{inline(l.replace(BULLET, ""))}</li>)}
        </ul>
      );
    }

    if (lines.length > 1 && lines.every((l) => NUMBERED.test(l))) {
      return (
        <ol key={i} className="my-5 list-decimal space-y-2 pl-6 marker:font-mono marker:text-primary">
          {lines.map((l, j) => <li key={j}>{inline(l.replace(NUMBERED, ""))}</li>)}
        </ol>
      );
    }

    // A single "1) Title. Explanation" paragraph keeps its number, with the lead-in in bold.
    const lead = block.match(/^(\d+[.)])\s+([^.!?]{3,90}[.!?])\s+([\s\S]*)$/);
    if (lead && lines.length === 1 && lead[1].endsWith(")")) {
      return (
        <p key={i} className="my-4">
          <span className="mr-2 font-mono text-primary">{lead[1]}</span>
          <strong className="font-semibold text-foreground">{lead[2]}</strong> {inline(lead[3])}
        </p>
      );
    }

    // A numbered item alone in its block (Markdown "loose" list): keep its own number.
    const num = lines.length === 1 ? first.match(/^(\d+)\.\s+(.*)$/) : null;
    if (num) {
      return (
        <ol key={i} start={Number(num[1])} className="my-3 list-decimal pl-6 marker:font-mono marker:text-primary">
          <li>{inline(num[2])}</li>
        </ol>
      );
    }

    return <p key={i} className="my-4 whitespace-pre-line">{inline(block)}</p>;
  });

  return (
    <div lang={lang} className="mt-8 text-base leading-relaxed text-foreground/90">
      {out}
    </div>
  );
};
