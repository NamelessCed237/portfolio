import { Fragment, type ReactNode } from "react";
import { resolveMediaUrl } from "@/lib/api";

/**
 * Renders a blog post body written in plain text or light Markdown, without a
 * dependency. Supported: headings (`#`..`###`, "1. Title" lines, short
 * "Question ?" lines), nested bullet and numbered lists (indent with Tab),
 * quotes, fenced code blocks, tables, `---`, images, a "[1] ..." sources list
 * and, inline, **bold**, *italic*, ~~strike~~, `code`, [text](url) and bare
 * URLs. React escapes everything, so nothing is injected as HTML.
 */

const URL_PART = "(?:https?:\\/\\/|\\/)[^\\s)]+";
const INLINE = new RegExp(
  "(" +
    [
      `!\\[[^\\]\\n]*\\]\\(${URL_PART}\\)`,
      "\\*\\*[^*\\n]+\\*\\*",
      "~~[^~\\n]+~~",
      "`[^`\\n]+`",
      `\\[[^\\]\\n]+\\]\\(${URL_PART}\\)`,
      'https?:\\/\\/[^\\s<>"]+',
      "\\*[^*\\s][^*\\n]*\\*",
    ].join("|") +
    ")",
  "g",
);

const trimUrl = (raw: string) => {
  const m = raw.match(/^(.*?)([.,;:!?)\]]*)$/);
  return { url: m?.[1] ?? raw, tail: m?.[2] ?? "" };
};

const Anchor = ({ href, children }: { href: string; children: ReactNode }) => {
  const external = /^https?:/.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="break-words text-primary underline underline-offset-4 transition-opacity hover:opacity-80"
    >
      {children}
    </a>
  );
};

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (!part) return null;
    const img = part.match(/^!\[([^\]]*)\]\(([^\s)]+)\)$/);
    if (img) {
      return <img key={i} src={resolveMediaUrl(img[2])} alt={img[1]} loading="lazy" className="my-4 block max-w-full rounded-xl border border-border" />;
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("~~") && part.endsWith("~~") && part.length > 4) return <s key={i}>{part.slice(2, -2)}</s>;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={i} className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[0.9em] text-foreground">{part.slice(1, -1)}</code>;
    }
    const md = part.match(/^\[([^\]]+)\]\(([^\s)]+)\)$/);
    if (md) return <Anchor key={i} href={md[2]}>{md[1]}</Anchor>;
    if (/^https?:\/\//.test(part)) {
      const { url, tail } = trimUrl(part);
      return (
        <Fragment key={i}>
          <Anchor href={url}>{url}</Anchor>
          {tail}
        </Fragment>
      );
    }
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) return <em key={i}>{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/* ---------- lists ---------- */

interface Item {
  indent: number;
  ordered: boolean;
  num: number;
  text: string;
}

const ITEM = /^(\s*)(?:[-*•]|(\d+)[.)])\s+(.*)$/;

function buildList(items: Item[], idx: number, indent: number, depth: number): { el: ReactNode; idx: number } {
  const { ordered, num: start } = items[idx];
  const lis: ReactNode[] = [];
  let i = idx;
  while (i < items.length && items[i].indent === indent && items[i].ordered === ordered) {
    const it = items[i++];
    let child: ReactNode = null;
    if (i < items.length && items[i].indent > indent) {
      const r = buildList(items, i, items[i].indent, depth + 1);
      child = r.el;
      i = r.idx;
    }
    lis.push(<li key={lis.length}>{inline(it.text)}{child}</li>);
  }
  const cls = `${depth === 0 ? "my-5" : "mt-2"} space-y-2 pl-6 marker:text-primary`;
  const el = ordered ? (
    <ol start={start} className={`${cls} list-decimal marker:font-mono`}>{lis}</ol>
  ) : (
    <ul className={`${cls} ${depth % 2 === 0 ? "list-disc" : "list-[circle]"}`}>{lis}</ul>
  );
  return { el, idx: i };
}

const List = ({ lines }: { lines: string[] }) => {
  const items: Item[] = lines.map((l) => {
    const m = l.match(ITEM)!;
    return { indent: m[1].length, ordered: m[2] !== undefined, num: Number(m[2] ?? 1), text: m[3] };
  });
  const out: ReactNode[] = [];
  for (let i = 0; i < items.length; ) {
    const r = buildList(items, i, items[i].indent, 0);
    out.push(<Fragment key={i}>{r.el}</Fragment>);
    i = r.idx;
  }
  return <>{out}</>;
};

/* ---------- tables ---------- */

const cells = (line: string) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const isTable = (lines: string[]) => lines.length >= 2 && lines[0].includes("|") && /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(lines[1]);

const Table = ({ lines }: { lines: string[] }) => {
  const head = cells(lines[0]);
  const rows = lines.slice(2).map(cells);
  return (
    <div className="my-6 overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-secondary/60">
          <tr>{head.map((c, i) => <th key={i} className="border-b border-border px-3 py-2 font-semibold text-foreground">{inline(c)}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border last:border-0">
              {r.map((c, j) => <td key={j} className="px-3 py-2 align-top">{inline(c)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/* ---------- blocks ---------- */

type Block = { type: "code"; text: string } | { type: "text"; lines: string[] };

function split(text: string): Block[] {
  const blocks: Block[] = [];
  let cur: string[] = [];
  let code: string[] | null = null;
  const flush = () => {
    if (cur.length) blocks.push({ type: "text", lines: cur });
    cur = [];
  };
  for (const raw of text.replace(/\r\n?/g, "\n").split("\n")) {
    if (code) {
      if (/^\s*```\s*$/.test(raw)) {
        blocks.push({ type: "code", text: code.join("\n") });
        code = null;
      } else code.push(raw);
      continue;
    }
    if (/^\s*```[\w+-]*\s*$/.test(raw)) {
      flush();
      code = [];
      continue;
    }
    const line = raw.replace(/\t/g, "  ").trimEnd();
    if (!line.trim()) flush();
    else cur.push(line);
  }
  if (code) blocks.push({ type: "code", text: code.join("\n") });
  flush();
  return blocks;
}

const BULLET_OR_NUM = ITEM;
const SOURCE = /^\s*\[\d+\]\s+/;
// "1. Une évolution très rapide": a short numbered line with no sentence punctuation.
const SECTION = /^\d+\.\s+[^.!?:;]{3,90}$/;
const H2 = "mt-12 mb-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl";
const H3 = "mt-8 mb-3 text-xl font-semibold tracking-tight text-foreground";

const Text = ({ lines }: { lines: string[] }): ReactNode => {
  const first = lines[0].trim();

  // A heading followed by text with no blank line between them.
  const h = first.match(/^(#{1,4})\s+(.+)$/);
  if (h) {
    const level = h[1].length <= 2 ? H2 : H3;
    const Tag = h[1].length <= 2 ? "h2" : "h3";
    return (
      <>
        <Tag className={level}>{inline(h[2])}</Tag>
        {lines.length > 1 && <Text lines={lines.slice(1)} />}
      </>
    );
  }

  if (lines.length === 1) {
    if (SECTION.test(first)) return <h2 className={H2}>{inline(first)}</h2>;
    if (/^(sources?|references?|références?)\s*:?$/i.test(first)) return <h2 className={H2}>{first.replace(/:$/, "")}</h2>;
    if (first.length <= 60 && first.endsWith("?")) return <h3 className={H3}>{inline(first)}</h3>;
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(first)) return <hr className="my-10 border-border" />;
  }

  if (lines.every((l) => l.trim().startsWith(">"))) {
    return (
      <blockquote className="my-6 border-l-2 border-primary pl-4 italic text-muted-foreground">
        {inline(lines.map((l) => l.replace(/^\s*>\s?/, "")).join(" "))}
      </blockquote>
    );
  }

  if (isTable(lines)) return <Table lines={lines} />;

  if (lines.every((l) => SOURCE.test(l))) {
    return (
      <ul className="my-6 space-y-2 text-sm text-muted-foreground">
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

  // "1) Title. Explanation" alone in its paragraph: number in colour, lead-in in bold.
  const lead = lines.length === 1 ? first.match(/^(\d+\))\s+([^.!?]{3,90}[.!?])\s+([\s\S]*)$/) : null;
  if (lead) {
    return (
      <p className="my-4">
        <span className="mr-2 font-mono text-primary">{lead[1]}</span>
        <strong className="font-semibold text-foreground">{lead[2]}</strong> {inline(lead[3])}
      </p>
    );
  }

  if (lines.every((l) => BULLET_OR_NUM.test(l))) return <List lines={lines} />;

  return <p className="my-4 whitespace-pre-line">{inline(lines.join("\n"))}</p>;
};

export const PostContent = ({ text, lang }: { text: string; lang?: string }) => (
  <div lang={lang} className="mt-8 text-base leading-relaxed text-foreground/90">
    {split(text).map((b, i) =>
      b.type === "code" ? (
        <pre key={i} className="my-6 overflow-x-auto rounded-xl border border-border bg-secondary/60 p-4 font-mono text-sm leading-relaxed text-foreground">
          <code>{b.text}</code>
        </pre>
      ) : (
        <Fragment key={i}><Text lines={b.lines} /></Fragment>
      ),
    )}
  </div>
);
