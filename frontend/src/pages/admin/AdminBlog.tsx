import { useEffect, useRef, useState } from "react";
import { Plus, Pencil, Trash2, Save, X, Loader2, Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { Field, type Bi } from "./fields";
import { FileUpload } from "./FileUpload";
import { MarkdownToolbar } from "./MarkdownToolbar";

interface Post {
  id: string;
  slug: string;
  title: Bi;
  excerpt: Bi;
  content: Bi;
  cover?: string | null;
  tags: string[];
  published: boolean;
}

const emptyPost = (): Post => ({
  id: "", slug: "", title: { fr: "", en: "" }, excerpt: { fr: "", en: "" },
  content: { fr: "", en: "" }, cover: "", tags: [], published: false,
});

type Lang = "fr" | "en";
const LANGS: { code: Lang; label: string }[] = [
  { code: "fr", label: "Français" },
  { code: "en", label: "English" },
];

/** A language counts as written once it has a title and some content. */
const isDone = (p: Post, l: Lang) => Boolean(p.title[l]?.trim() && p.content[l]?.trim());

const LangBadges = ({ post }: { post: Post }) => (
  <span className="flex gap-1">
    {LANGS.map(({ code }) => (
      <span
        key={code}
        className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
          isDone(post, code) ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground line-through"
        }`}
      >
        {code}
      </span>
    ))}
  </span>
);

const AdminBlog = () => {
  const [lang, setLang] = useState<Lang>("fr");
  const [list, setList] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Post | null>(null);
  const [saving, setSaving] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setList(await api.get<Post[]>("/blog/admin/all"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chargement impossible");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    setError("");
    try {
      const { id, ...payload } = editing;
      if (id) await api.put(`/blog/${id}`, payload);
      else await api.post("/blog", payload);
      setEditing(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enregistrement impossible");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p: Post) => {
    if (!confirm("Supprimer cet article ?")) return;
    try {
      await api.del(`/blog/${p.id}`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Suppression impossible");
    }
  };

  if (editing) {
    const e = editing;
    const set = (patch: Partial<Post>) => setEditing({ ...e, ...patch });
    const other: Lang = lang === "fr" ? "en" : "fr";
    const setText = (field: "title" | "excerpt" | "content", v: string) => set({ [field]: { ...e[field], [lang]: v } });
    // Start the translation from the other language's text.
    const copyFromOther = () =>
      set({
        title: { ...e.title, [lang]: e.title[other] },
        excerpt: { ...e.excerpt, [lang]: e.excerpt[other] },
        content: { ...e.content, [lang]: e.content[other] },
      });
    const blank = !e.title[lang] && !e.excerpt[lang] && !e.content[lang];
    return (
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold sm:text-2xl">{e.id ? "Modifier l'article" : "Nouvel article"}</h1>
          <Button variant="ghost" onClick={() => setEditing(null)} className="gap-2"><X className="h-4 w-4" /> Annuler</Button>
        </div>
        {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
        <div className="space-y-5">
          <Field label="Slug (url)"><Input value={e.slug} onChange={(ev) => set({ slug: ev.target.value })} placeholder="mon-article" /></Field>
          <div className="rounded-xl border border-border">
            <div className="flex flex-wrap items-center gap-1 border-b border-border p-1.5">
              {LANGS.map(({ code, label }) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    lang === code ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                  {isDone(e, code) ? (
                    <Check className="h-3.5 w-3.5 text-primary" />
                  ) : (
                    <span className="text-xs text-muted-foreground">(à écrire)</span>
                  )}
                </button>
              ))}
              {blank && isDone(e, other) && (
                <Button type="button" variant="ghost" size="sm" onClick={copyFromOther} className="ml-auto gap-1.5 text-xs">
                  <Copy className="h-3.5 w-3.5" /> Partir du texte {other === "fr" ? "français" : "anglais"}
                </Button>
              )}
            </div>
            <div className="space-y-4 p-4">
              <Field label={`Titre (${lang.toUpperCase()})`}>
                <Input value={e.title[lang]} onChange={(ev) => setText("title", ev.target.value)} />
              </Field>
              <Field label={`Extrait (${lang.toUpperCase()}) : le résumé affiché dans la liste et sur LinkedIn`}>
                <Textarea rows={3} value={e.excerpt[lang]} onChange={(ev) => setText("excerpt", ev.target.value)} />
              </Field>
              <Field label={`Contenu (${lang.toUpperCase()})`}>
                <MarkdownToolbar target={contentRef} value={e.content[lang]} onChange={(v) => setText("content", v)} />
                <Textarea ref={contentRef} rows={18} value={e.content[lang]} onChange={(ev) => setText("content", ev.target.value)} className="font-mono text-sm leading-relaxed" />
                <p className="text-xs text-muted-foreground">
                  Sélectionne du texte puis clique sur un bouton. Syntaxe : **gras**, *italique*, ## titre, - puce, 1. numéro, [texte](lien).
                </p>
              </Field>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Un article peut n&apos;exister que dans une langue : le site affiche alors cette version, avec une note pour le lecteur de l&apos;autre langue.
          </p>
          <Field label="Image de couverture"><FileUpload value={e.cover ?? ""} onChange={(url) => set({ cover: url })} /></Field>
          <Field label="Tags — séparés par des virgules"><Input value={e.tags.join(", ")} onChange={(ev) => set({ tags: ev.target.value.split(",").map((t) => t.trim()).filter(Boolean) })} /></Field>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={e.published} onChange={(ev) => set({ published: ev.target.checked })} /> Publié
          </label>
          <Button onClick={save} disabled={saving} className="gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Enregistrer
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">Blog</h1>
          <p className="text-sm text-muted-foreground">{list.length} article(s)</p>
        </div>
        <Button onClick={() => { setLang("fr"); setEditing(emptyPost()); }} className="gap-2"><Plus className="h-4 w-4" /> Nouvel article</Button>
      </div>
      {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Chargement…</div>
      ) : list.length === 0 ? (
        <p className="text-muted-foreground">Aucun article.</p>
      ) : (
        <div className="space-y-2">
          {list.map((p) => (
            <div key={p.id} className="card-surface flex items-center gap-4 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{p.title.fr || p.title.en || "(sans titre)"}</p>
                <p className="flex items-center gap-2 truncate text-xs text-muted-foreground">
                  <LangBadges post={p} /> /{p.slug} · {p.published ? "publié" : "brouillon"}
                </p>
              </div>
              <button onClick={() => { setLang(isDone(p, "fr") || !isDone(p, "en") ? "fr" : "en"); setEditing(p); }} className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => remove(p)} className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminBlog;
