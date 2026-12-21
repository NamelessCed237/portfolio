import type { RefObject } from "react";
import { format, type Kind } from "./markdownFormat";
import { Bold, Heading2, Heading3, Italic, Link as LinkIcon, List, ListOrdered, Quote } from "lucide-react";


const BUTTONS: { kind: Kind; label: string; Icon: typeof Bold }[] = [
  { kind: "bold", label: "Gras", Icon: Bold },
  { kind: "italic", label: "Italique", Icon: Italic },
  { kind: "h2", label: "Titre de section", Icon: Heading2 },
  { kind: "h3", label: "Sous-titre", Icon: Heading3 },
  { kind: "ul", label: "Liste à puces", Icon: List },
  { kind: "ol", label: "Liste numérotée", Icon: ListOrdered },
  { kind: "quote", label: "Citation", Icon: Quote },
  { kind: "link", label: "Lien", Icon: LinkIcon },
];

export const MarkdownToolbar = ({
  target,
  value,
  onChange,
}: {
  target: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (v: string) => void;
}) => {
  const apply = (kind: Kind) => {
    const ta = target.current;
    if (!ta) return;
    const { out, from, to } = format(value, ta.selectionStart, ta.selectionEnd, kind);
    onChange(out);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(from, to);
    });
  };

  return (
    <div className="mb-1.5 flex flex-wrap items-center gap-1 rounded-lg border border-border bg-secondary/40 p-1">
      {BUTTONS.map(({ kind, label, Icon }) => (
        <button
          key={kind}
          type="button"
          title={label}
          aria-label={label}
          // Keep the selection in the textarea when the button is pressed.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => apply(kind)}
          className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
};
