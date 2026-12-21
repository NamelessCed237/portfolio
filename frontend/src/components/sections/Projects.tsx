import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Eye } from "lucide-react";
import { SplitText } from "@/components/anim/SplitText";
import type { Project } from "@/data/projects";
import { resolveMediaUrl } from "@/lib/api";
import { useApiData } from "@/lib/useApiData";

/** Each project gets a large preview of the real product, then its story. */
export const Projects = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith("fr") ? "fr" : "en";
  const projects = useApiData<Project[]>("/projects", []);
  const total = String(projects.length).padStart(2, "0");

  return (
    <section id="projects" className="section">
      <div className="container-px mx-auto max-w-6xl">
        <div className="mb-12 grid gap-6 border-b border-border pb-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <span className="eyebrow mb-4">{lang === "fr" ? "Projets sélectionnés" : "Selected work"}</span>
            <h2 className="headline text-[clamp(2.2rem,6vw,4.5rem)]">
              <SplitText text={t("projects.title")} />
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            {lang === "fr"
              ? "SaaS, FinTech et Web3 : des produits que j'ai conçus et mis en ligne. Chaque aperçu montre le vrai produit."
              : "SaaS, FinTech and Web3: products I designed and shipped. Each preview shows the real product."}
          </p>
        </div>

        <ul className="flex flex-col">
          {projects.map((p, i) => {
            const n = String(i + 1).padStart(2, "0");
            const href = `/projects/${p.slug}`;
            return (
              <motion.li
                key={p.slug}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5 }}
                className="grid gap-6 border-b border-border py-10 first:pt-0 md:grid-cols-2 md:items-center md:gap-12"
              >
                {/* preview */}
                <Link
                  to={href}
                  className={`group relative block overflow-hidden rounded-2xl border border-border bg-card ${i % 2 ? "md:order-2" : ""}`}
                >
                  {p.cover ? (
                    <img
                      src={resolveMediaUrl(p.cover)}
                      alt={`${p.title} : ${p.tagline[lang]}`}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="headline grid aspect-[16/10] w-full place-items-center bg-secondary text-4xl text-muted-foreground">
                      {p.title}
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-background/80 px-2.5 py-1 font-mono text-xs backdrop-blur">
                    {n} / {total}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-background/90 to-transparent p-4 pt-12">
                    <span className="truncate font-mono text-[11px] uppercase tracking-wider text-foreground/80">
                      {p.category[lang]}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/40 bg-background/80 px-2.5 py-1 text-xs text-primary">
                      <Eye className="h-3.5 w-3.5" /> {lang === "fr" ? "Voir" : "View"}
                    </span>
                  </div>
                </Link>

                {/* story */}
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                      {n} · {p.year}
                    </span>
                    {p.liveUrl && (
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${p.title} (site)`}
                        className="grid h-10 w-10 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                  <h3 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
                    <Link to={href} className="transition-colors hover:text-primary">
                      {p.title}
                    </Link>
                  </h3>
                  <p className="mt-2 font-medium text-foreground/90">{p.tagline[lang]}</p>
                  <p className="mt-3 line-clamp-3 leading-relaxed text-muted-foreground">{p.description[lang]}</p>
                  {p.stack.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {p.stack.slice(0, 6).map((s) => (
                        <span key={s} className="rounded-md border border-border px-2.5 py-1 font-mono text-xs text-muted-foreground">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  <Link to={href} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold link-accent">
                    {t("projects.viewProject")}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
