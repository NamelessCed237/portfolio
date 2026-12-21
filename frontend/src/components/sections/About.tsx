import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Layers, Rocket, Smartphone, Wallet } from "lucide-react";
import { Counter } from "@/components/Counter";
import { SplitText } from "@/components/anim/SplitText";
import { useApiData } from "@/lib/useApiData";
import type { Bilingual } from "@/data/projects";

interface Experience {
  kind: string;
  period: string;
  title: Bilingual;
  company: string;
}

const PILLARS = [
  { key: "saas", icon: Layers },
  { key: "payments", icon: Wallet },
  { key: "mobile", icon: Smartphone },
  { key: "launch", icon: Rocket },
] as const;

export const About = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith("fr") ? "fr" : "en";
  const experience = useApiData<Experience[]>("/experience", []);
  const projects = useApiData<unknown[]>("/projects", []);
  const skills = useApiData<unknown[]>("/skills", []);

  const work = experience.filter((e) => e.kind === "work");
  // Current job, from the admin: the work entry still running ("... - Présent").
  const current = work.find((e) => /pr[ée]sent|present|aujourd/i.test(e.period));

  // Years since the earliest work period, e.g. "Déc. 2023 - Présent" → 2023.
  const startYears = work.map((e) => Number(e.period.match(/\b(19|20)\d{2}\b/)?.[0])).filter((y) => y > 0);
  const years = startYears.length ? new Date().getFullYear() - Math.min(...startYears) : 0;

  // Only real figures from the admin: a stat with no data is not shown.
  const stats = [
    { to: years, suffix: "+", label: t("home.stats.years") },
    { to: projects.length, suffix: "", label: t("home.stats.projects") },
    { to: skills.length, suffix: "", label: t("home.stats.tech") },
  ].filter((s) => s.to > 0);

  return (
    <section id="about" className="section">
      <div className="container-px mx-auto max-w-6xl">
        <span className="eyebrow mb-6">(01) {t("nav.about")}</span>

        <h2 className="headline max-w-5xl text-[clamp(1.8rem,5vw,4rem)]">
          <SplitText text={t("home.statement.lead")} />{" "}
          <span className="text-primary">
            <SplitText text={t("home.statement.highlight")} delay={0.2} />
          </span>
        </h2>

        <div className="mt-11 grid grid-cols-1 gap-10 border-t border-border pt-8 md:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-4 text-lg leading-relaxed text-muted-foreground md:col-span-6"
          >
            <p>{t("home.statement.body")}</p>
            <p>{t("home.statement.body2")}</p>

            {current && (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-2 font-mono text-sm">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                <span className="text-foreground/60">{t("home.statement.now")} :</span>
                <span className="text-foreground">
                  {current.title[lang]} @ {current.company}
                </span>
              </p>
            )}

            <Link to="/about" className="link-accent inline-flex items-center gap-1.5 pt-1 text-base font-semibold">
              {t("home.statement.more")}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="grid grid-cols-3 content-start gap-6 md:col-span-5 md:col-start-8">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="border-t-2 border-primary/40 pt-4"
              >
                <div className="headline text-[clamp(2.2rem,5vw,3.75rem)] text-foreground">
                  <Counter to={s.to} suffix={s.suffix} />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* What I actually deliver, each line tied to real work. */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ key, icon: Icon }, i) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -60px 0px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group relative flex flex-col rounded-2xl border border-border bg-card/40 p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold tracking-tight">{t(`home.pillars.${key}.title`)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(`home.pillars.${key}.text`)}</p>
              <span className="absolute inset-x-5 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-primary to-[#f5a524] transition-transform duration-500 group-hover:scale-x-100" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
