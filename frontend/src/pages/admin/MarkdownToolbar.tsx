import { useRef, type KeyboardEvent } from "react";
import {
  Bold, Code, Code2, Heading2, Heading3, IndentDecrease, IndentIncrease, Image as ImageIcon,
  Italic, Link as LinkIcon, List, ListOrdered, Minus, Quote, Strikethrough, Table,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { format, keyEdit, type Edit, type Kind } from "./markdownFormat";

type Item = { kind: Kind; label: string; Icon: typeof Bold };

const GROUPS: Item[][] = [
  [
    { kind: "bold", label: "Gras (Ctrl+B)", Icon: Bold },
    { kind: "italic", label: "Italique (Ctrl+I)", Icon: Italic },
    { kind: "strike", label: "Barré", Icon: Strikethrough },
    { kind: "code", label: "Code dans le texte", Icon: Code },
  ],
  [
    { kind: "h2", label: "Titre de section", Icon: Heading2 },
    { kind: "h3", label: "Sous-titre", Icon: Heading3 },
  ],
  [
    { kind: "ul", label: "Liste à puces", Icon: List },
    { kind: "ol", label: "Liste numérotée", Icon: ListOrdered },
    { kind: "outdent", label: "Désindenter (Maj+Tab)", Icon: IndentDecrease },
    { kind: "indent", label: "Indenter (Tab)", Icon: IndentIncrease },
  ],
  [
    { kind: "quote", label: "Citation", Icon: Quote },
    { kind: "codeblock", label: "Bloc de code", Icon: Code2 },
    { kind: "table", label: "Tableau", Icon: Table },
    { kind: "hr", label: "Séparateur", Icon: Minus },
  ],
  [
    { kind: "link", label: "Lien (Ctrl+K)", Icon: LinkIcon },
    { kind: "image", label: "Image (par son adresse)", Icon: ImageIcon },
  ],
];

const Toolbar = ({ run }: { run: (kind: Kind) => void }) => (
  <div className="mb-1.5 flex flex-wrap items-center gap-x-1 gap-y-1 rounded-lg border border-border bg-secondary/40 p-1">
    {GROUPS.map((group, g) => (
      <div key={g} className={`flex items-center gap-0.5 ${g > 0 ? "border-l border-border pl-1" : ""}`}>
        {group.map(({ kind, label, Icon }) => (
          <button
            key={kind}
            type="button"
            title={label}
            aria-label={label}
            // Keep the selection in the textarea when a button is pressed.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => run(kind)}
            className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>
    ))}
  </div>
);

/** A textarea with a Markdown toolbar, Tab indentation, list continuation and shortcuts. */
export const MarkdownEditor = ({
  value,
  onChange,
  rows = 18,
}: {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  // After Escape, the next Tab moves focus instead of indenting (keyboard users can leave the field).
  const releaseTab = useRef(false);

  const commit = ({ out, from, to }: Edit) => {
    onChange(out);
    requestAnimationFrame(() => {
      const ta = ref.current;
      if (!ta) return;
      ta.focus();
      ta.setSelectionRange(from, to);
    });
  };

  const run = (kind: Kind) => {
    const ta = ref.current;
    if (ta) commit(format(value, ta.selectionStart, ta.selectionEnd, kind));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape") {
      releaseTab.current = true;
      return;
    }
    if (e.key === "Tab" && releaseTab.current) {
      releaseTab.current = false;
      return;
    }
    releaseTab.current = false;
    const ta = e.currentTarget;
    const edit = keyEdit({ key: e.key, shift: e.shiftKey, mod: e.ctrlKey || e.metaKey }, value, ta.selectionStart, ta.selectionEnd);
    if (!edit) return;
    e.preventDefault();
    commit(edit);
  };

  return (
    <div>
      <Toolbar run={run} />
      <Textarea
        ref={ref}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className="font-mono text-sm leading-relaxed"
      />
      <p className="mt-1.5 text-xs text-muted-foreground">
        Sélectionne du texte puis clique sur un bouton. <kbd className="font-mono">Tab</kbd> décale une ligne ou une liste,{" "}
        <kbd className="font-mono">Maj+Tab</kbd> revient en arrière, <kbd className="font-mono">Entrée</kbd> continue une liste,{" "}
        <kbd className="font-mono">Échap</kbd> puis <kbd className="font-mono">Tab</kbd> quitte le champ.
      </p>
    </div>
  );
};
