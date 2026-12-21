export type Kind =
  | "bold" | "italic" | "strike" | "code"
  | "h2" | "h3" | "quote" | "ul" | "ol"
  | "indent" | "outdent"
  | "link" | "image" | "codeblock" | "table" | "hr";

export interface Edit {
  out: string;
  from: number;
  to: number;
}

const WRAP: Partial<Record<Kind, [string, string]>> = {
  bold: ["**", "texte en gras"],
  italic: ["*", "texte en italique"],
  strike: ["~~", "texte barré"],
  code: ["`", "code"],
};

const LINE_MARK: Partial<Record<Kind, RegExp>> = {
  h2: /^## /,
  h3: /^### /,
  quote: /^\s*> /,
  ul: /^\s*[-*] /,
  ol: /^\s*\d+[.)] /,
};
// Any block marker sitting after the indentation (kept) on a line.
const ANY_MARK = /^(\s*)(#{1,4} |[-*] |> |\d+[.)] )/;

const TABLE = "| Colonne 1 | Colonne 2 |\n| --- | --- |\n| Texte | Texte |";

/** Start and end offsets of the whole lines touched by the selection. */
function lineRange(value: string, start: number, end: number): [number, number] {
  const last = end > start && value[end - 1] === "\n" ? end - 1 : end;
  const ls = start === 0 ? 0 : value.lastIndexOf("\n", start - 1) + 1;
  const nl = value.indexOf("\n", last);
  return [ls, nl === -1 ? value.length : nl];
}

/** Applies one Markdown format to the selection and returns the new text and selection. */
export function format(value: string, start: number, end: number, kind: Kind): Edit {
  const sel = value.slice(start, end);
  const before = value.slice(0, start);
  const after = value.slice(end);

  const wrap = WRAP[kind];
  if (wrap) {
    const [mark, placeholder] = wrap;
    const text = sel || placeholder;
    return { out: before + mark + text + mark + after, from: start + mark.length, to: start + mark.length + text.length };
  }

  if (kind === "link" || kind === "image") {
    const text = sel || (kind === "link" ? "texte du lien" : "description de l'image");
    const open = kind === "image" ? "![" : "[";
    const out = before + `${open}${text}](https://)` + after;
    const from = start + open.length + text.length + 2; // select the url so it can be typed over
    return { out, from, to: from + "https://".length };
  }

  if (kind === "codeblock") {
    const text = sel || "code";
    const lead = start > 0 && value[start - 1] !== "\n" ? "\n" : "";
    const trail = end < value.length && value[end] !== "\n" ? "\n" : "";
    const open = `${lead}\`\`\`\n`;
    return { out: before + open + text + "\n```" + trail + after, from: start + open.length, to: start + open.length + text.length };
  }

  if (kind === "hr" || kind === "table") {
    const block = kind === "hr" ? "---" : TABLE;
    const lead = end === 0 ? "" : value[end - 1] === "\n" ? "\n" : "\n\n";
    const ins = lead + block + "\n\n";
    const out = value.slice(0, end) + ins + value.slice(end);
    if (kind === "table") {
      const from = end + lead.length + 2;
      return { out, from, to: from + "Colonne 1".length };
    }
    return { out, from: end + ins.length, to: end + ins.length };
  }

  // Line formats: work on whole lines.
  const [ls, le] = lineRange(value, start, end);
  const lines = value.slice(ls, le).split("\n");
  let next: string[];

  if (kind === "indent") {
    next = lines.map((l) => (l ? "  " + l : l));
  } else if (kind === "outdent") {
    next = lines.map((l) => l.replace(/^( {1,2}|\t)/, ""));
  } else {
    const mark = LINE_MARK[kind]!;
    const filled = lines.filter((l) => l.trim());
    const allMarked = filled.length > 0 && filled.every((l) => mark.test(l));
    let n = 0;
    next = lines.map((l) => {
      if (!l.trim()) return l;
      const m = l.match(ANY_MARK);
      const indent = m ? m[1] : l.match(/^\s*/)![0];
      const body = m ? l.slice(m[0].length) : l.slice(indent.length);
      if (allMarked) return indent + body;
      n += 1;
      const prefix = kind === "h2" ? "## " : kind === "h3" ? "### " : kind === "ul" ? "- " : kind === "quote" ? "> " : `${n}. `;
      return (kind === "h2" || kind === "h3" ? "" : indent) + prefix + body;
    });
  }

  const text = next.join("\n");
  const out = value.slice(0, ls) + text + value.slice(le);
  if (start === end) {
    // Collapsed caret: keep it where it was, shifted by what changed on the line.
    const caret = Math.max(ls, start + (text.length - (le - ls)));
    return { out, from: caret, to: caret };
  }
  return { out, from: ls, to: ls + text.length };
}

const ITEM = /^(\s*)([-*] |(\d+)([.)]) |> )(.*)$/;

export interface KeyInput {
  key: string;
  shift: boolean;
  mod: boolean;
}

/**
 * What a key press should do in the editor, or null to leave it to the browser.
 * Tab / Shift+Tab indent and outdent, Enter continues a list or quote,
 * Ctrl/Cmd + B / I / K format the selection.
 */
export function keyEdit(k: KeyInput, value: string, start: number, end: number): Edit | null {
  if (k.mod && !k.shift) {
    const key = k.key.toLowerCase();
    if (key === "b") return format(value, start, end, "bold");
    if (key === "i") return format(value, start, end, "italic");
    if (key === "k") return format(value, start, end, "link");
    return null;
  }
  if (k.mod) return null;

  if (k.key === "Tab") {
    if (k.shift) return format(value, start, end, "outdent");
    const [ls, le] = lineRange(value, start, end);
    const inList = ITEM.test(value.slice(ls, le));
    if (start === end && !inList) {
      // Plain paragraph: a tab is two spaces at the caret.
      return { out: value.slice(0, start) + "  " + value.slice(end), from: start + 2, to: start + 2 };
    }
    return format(value, start, end, "indent");
  }

  if (k.key === "Enter" && !k.shift && start === end) {
    const [ls, le] = lineRange(value, start, start);
    const m = value.slice(ls, le).match(ITEM);
    if (!m) return null;
    const markerEnd = ls + m[1].length + m[2].length;
    if (start < markerEnd) return null;
    if (!m[5].trim() && start === le) {
      // Empty item: leave the list.
      return { out: value.slice(0, ls) + value.slice(le), from: ls, to: ls };
    }
    const marker = m[3] ? `${Number(m[3]) + 1}${m[4]} ` : m[2];
    const ins = "\n" + m[1] + marker;
    return { out: value.slice(0, start) + ins + value.slice(end), from: start + ins.length, to: start + ins.length };
  }

  return null;
}
