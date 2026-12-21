import { useEffect, useRef, useState } from "react";
import { Check, Facebook, Link2, Linkedin, Mail, MessageCircle, Share2, Twitter, type LucideIcon } from "lucide-react";

interface Props {
  /** Public address of the page being shared. */
  url: string;
  title: string;
  lang: "fr" | "en";
}

const btn =
  "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-border bg-card/60 text-sm font-medium text-foreground/80 transition-colors hover:border-primary/60 hover:text-primary";

const Anchor = ({ href, label, Icon }: { href: string; label: string; Icon: LucideIcon }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={`${btn} w-10`}>
    <Icon className="h-4 w-4" />
  </a>
);

/** Share an article: copy link, native share sheet when available, and the usual networks. */
export const ShareButtons = ({ url, title, lang }: Props) => {
  const fr = lang === "fr";
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);
  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard API unavailable (old browser, insecure origin): select-and-copy fallback.
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  const nativeShare = () => {
    navigator.share({ title, url }).catch(() => {
      /* closed by the reader: nothing to do */
    });
  };

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);

  return (
    <section aria-label={fr ? "Partager cet article" : "Share this article"} className="mt-12 border-t border-border pt-8">
      <p className="mb-4 font-mono text-xs uppercase tracking-wider text-muted-foreground">
        {fr ? "Partager cet article" : "Share this article"}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={copy} className={`${btn} px-4`} aria-live="polite">
          {copied ? <Check className="h-4 w-4 text-primary" /> : <Link2 className="h-4 w-4" />}
          {copied ? (fr ? "Lien copié" : "Link copied") : fr ? "Copier le lien" : "Copy link"}
        </button>
        {canNativeShare && (
          <button type="button" onClick={nativeShare} className={`${btn} px-4`}>
            <Share2 className="h-4 w-4" /> {fr ? "Partager" : "Share"}
          </button>
        )}
        <Anchor href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} label="LinkedIn" Icon={Linkedin} />
        <Anchor href={`https://twitter.com/intent/tweet?url=${u}&text=${t}`} label="X (Twitter)" Icon={Twitter} />
        <Anchor href={`https://wa.me/?text=${t}%20${u}`} label="WhatsApp" Icon={MessageCircle} />
        <Anchor href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} label="Facebook" Icon={Facebook} />
        <Anchor href={`mailto:?subject=${t}&body=${t}%0A%0A${u}`} label={fr ? "Envoyer par e-mail" : "Send by email"} Icon={Mail} />
      </div>
    </section>
  );
};
