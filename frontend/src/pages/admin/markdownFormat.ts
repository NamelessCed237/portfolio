export type Kind = "bold" | "italic" | "h2" | "h3" | "ul" | "ol" | "quote" | "link";

/** Applies one Markdown format to the current selection and returns the new text and selection. */
export function format(value: string, start: number, end: number, kind: Kind) {
  const sel = value.slice(start, end);

  if (kind === "bold" || kind === "italic") {
    const mark = kind === "bold" ? "**" : "*";
    const text = sel || (kind === "bold" ? "texte en gras" : "texte en italique");
    const out = value.slice(0, start) + mark + text + mark + value.slice(end);
    return { out, from: start + mark.length, to: start + mark.length + text.length };
  }

  if (kind === "link") {
    const text = sel || "texte du lien";
    const url = "https://";
    const out = value.slice(0, start) + `[${text}](${url})` + value.slice(end);
    // Select the url so it can be typed over.
    const from = start + text.length + 3;
    return { out, from, to: from + url.length };
  }

  // Line formats: expand the selection to whole lines.
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  const nl = value.indexOf("\n", end);
  const lineEnd = nl === -1 ? value.length : nl;
  const lines = value.slice(lineStart, lineEnd).split("\n");
  const marker = (i: number) => (kind === "h2" ? "## " : kind === "h3" ? "### " : kind === "ul" ? "- " : kind === "quote" ? "> " : `${i + 1}. `);
  const existing = /^(#{1,4} |[-*] |> |\d+[.)] )/;
  const allMarked = lines.every((l) => l.startsWith(marker(lines.indexOf(l))) || (kind === "ol" && /^\d+\. /.test(l)));
  const next = lines
    .map((l, i) => (allMarked ? l.replace(existing, "") : marker(i) + l.replace(existing, "")))
    .join("\n");
  const out = value.slice(0, lineStart) + next + value.slice(lineEnd);
  return { out, from: lineStart, to: lineStart + next.length };
}
