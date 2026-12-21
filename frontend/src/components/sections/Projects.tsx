import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Lock } from "lucide-react";
import { SplitText } from "@/components/anim/SplitText";
import type { Project } from "@/data/projects";
import { resolveMediaUrl } from "@/lib/api";
import { useApiData } from "@/lib/useApiData";

const hostOf = (p: Project) => {
  try {
    return p.liveUrl ? new URL(p.liveUrl).host.replace(/^www\./, "") : `bncstack.com/projects/${p.slug}`;
  } catch {
    return p.liveUrl ?? "";
  }
};

/** A project preview framed as a browser window showing the live address. */
const BrowserPreview = ({ p, alt, tall }: { p: Project; alt: string; tall?: boolean }) => (
  <div className="overflow-hidden rounded-xl border border-border bg-card shadow-lg transition-shadow duration-500 group-hover:shadow-[0_20px_60px_-20px_hsl(var(--primary)/0.45)]">
    <div className="flex items-center gap-3 border-b border-border bg-secondary/60 px-3 py-2">
      <span className="flex gap-1.5" aria-hidden>
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-background/70 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
        <Lock className="h-3 w-3 shrink-0 text-primary" />
        <span className="truncate">{hostOf(p)}</span>
      </span>
    </div>
    <div className={`relative overflow-hidden ${tall ? "aspect-[16/11]" : "aspect-[16/10]"}`}>
      {p.cover ? (
        // Hovering slowly scrolls the screenshot, like skimming the real page.
        <img
          src={resolveMediaUrl(p.cover)}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-[object-position] duration-[3000ms] ease-in-out group-hover:object-bottom"
        />
      ) : (
        <div className="headline grid h-full w-full place-items-center bg-secondary text-3xl text-muted-foreground">
          {p.title}
        </div>
      )}
    </div>
  </div>
);

export const Projects = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith("fr") ? "fr" : "en";
  const projects = useApiData<Project[]>("/projects", []);

  return (
    <section id="projects" className="section">
      <div className="container-px mx-auto max-w-6xl">
        <div className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="eyebrow mb-4">{lang === "fr" ? "Réalisations" : "Work"}</span>
            <h2 className="headline text-[clamp(2.2rem,6vw,4.5rem)]">
              <SplitText text={t("projects.title")} />
            </h2>
          </div>
          <p className="max-w-sm font-mono text-xs leading-relaxed text-muted-foreground">
            <span className="text-primary">$</span>{" "}
            {lang === "fr"
              ? "des produits que j'ai conçus, codés et mis en ligne. Survolez un aperçu pour parcourir la page."
              : "products I designed, coded and shipped. Hover a preview to skim the page."}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((p, i) => {
            const featured = i === 0;
            const href = `/projects/${p.slug}`;
            const alt = `${p.title} : ${p.tagline[lang]}`;
            return (
              <motion.article
                key={p.slug}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: featured ? 0 : (i % 2) * 0.08 }}
                className={`group relative rounded-2xl border border-border bg-card/40 p-4 transition-colors hover:border-primary/40 sm:p-5 ${
                  featured ? "md:col-span-2 md:grid md:grid-cols-5 md:items-center md:gap-8" : ""
                }`}
              >
                <Link to={href} className={`block ${featured ? "md:col-span-3" : ""}`} aria-label={p.title}>
                  <BrowserPreview p={p} alt={alt} tall={featured} />
                </Link>

                <div className={`mt-5 ${featured ? "md:col-span-2 md:mt-0" : ""}`}>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    <span className="text-primary">#{String(i + 1).padStart(2, "0")}</span>
                    <span className="h-px w-4 bg-border" />
                    <span>{p.category[lang]}</span>
                    <span className="ml-auto">{p.year}</span>
                  </div>

                  <h3 className={`mt-3 font-semibold tracking-tight ${featured ? "text-3xl md:text-4xl" : "text-2xl"}`}>
                    <Link to={href} className="transition-colors hover:text-primary">
                      {p.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-muted-foreground">{p.tagline[lang]}</p>
                  {featured && (
                    <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-muted-foreground">{p.description[lang]}</p>
                  )}

                  {p.stack.length > 0 && (
                    <p className="mt-4 font-mono text-xs text-foreground/70">
                      {p.stack.slice(0, featured ? 7 : 4).join(" / ")}
                    </p>
                  )}

                  <div className="mt-5 flex items-center gap-5 text-sm font-semibold">
                    <Link to={href} className="inline-flex items-center gap-1.5 link-accent">
                      {lang === "fr" ? "Étude de cas" : "Case study"}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    {p.liveUrl && (
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {lang === "fr" ? "Site en ligne" : "Live site"}
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
