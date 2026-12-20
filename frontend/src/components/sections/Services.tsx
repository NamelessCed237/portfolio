import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { SplitText } from "@/components/anim/SplitText";
import { resolveMediaUrl } from "@/lib/api";
import { useApiData } from "@/lib/useApiData";

interface Bi { fr: string; en: string }
interface Service { id?: string; title: Bi; description: Bi; image?: string | null }

export const Services = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith("fr") ? "fr" : "en";
  const services = useApiData<Service[]>("/services", []);

  return (
    <section id="services" className="section bg-secondary/30">
      <div className="container-px mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow mb-4">(02) {t("home.why.title")}</span>
            <h2 className="headline text-[clamp(2.2rem,6vw,4.5rem)]">
              <SplitText text={t("services.title")} />
            </h2>
          </div>
          <p className="max-w-xs text-sm text-muted-foreground">{t("services.subtitle")}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <motion.div
              key={s.id ?? i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: (i % 3) * 0.08 }}
              className="card-surface group overflow-hidden"
            >
              {s.image && (
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={resolveMediaUrl(s.image)}
                    alt={s.title[lang]}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-background/80 px-2.5 py-1 font-mono text-xs backdrop-blur">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
              )}
              <div className="p-5">
                <h3 className="text-lg font-semibold tracking-tight">{s.title[lang]}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.description[lang]}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
