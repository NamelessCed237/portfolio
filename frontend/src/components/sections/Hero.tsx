import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowDownRight } from "lucide-react";
import { SplitText } from "@/components/anim/SplitText";
import { RotatingText } from "@/components/anim/RotatingText";
import { Magnetic } from "@/components/anim/Magnetic";
import { Marquee } from "@/components/anim/Marquee";
import { useSocials } from "@/lib/useSocials";

const MARQUEE = ["SAAS", "FULL-STACK", "WEB3", "BLOCKCHAIN", "MOBILE", "PAIEMENTS", "SMART CONTRACTS"];
const PHOTO = "/profile.jpg";

export const Hero = () => {
  const { t, i18n } = useTranslation();
  const fr = i18n.language?.startsWith("fr") ?? true;
  const rotating = t("home.rotating", { returnObjects: true }) as string[];
  const { socials } = useSocials();

  return (
    <section id="top" className="relative flex min-h-screen flex-col justify-between overflow-hidden pt-28">
      <div className="dotted-grid pointer-events-none absolute inset-0" />

      <div className="container-px relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 md:grid-cols-[1fr_auto]">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground"
          >
            {/* Mobile: small round photo next to the role */}
            <img
              src={PHOTO}
              alt="Bike Cedric"
              width={48}
              height={48}
              className="h-12 w-12 rounded-full border-2 border-primary/60 object-cover md:hidden"
            />
            <span>{t("home.role")}</span>
            <span className="hidden sm:inline">Bafoussam, Cameroun</span>
          </motion.div>

          <h1 className="headline text-[clamp(3rem,12vw,9rem)]">
            <SplitText text="Bike Cedric" immediate />
          </h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-6 max-w-xl"
          >
            <p className="text-2xl font-medium leading-tight sm:text-3xl">
              {t("home.build")}{" "}
              <RotatingText words={rotating} className="font-semibold text-primary" />
            </p>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              {t("hero.subtitle")}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Magnetic>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground"
                >
                  {t("home.cta.button")}
                  <ArrowDownRight className="h-4 w-4" />
                </Link>
              </Magnetic>
              <div className="flex items-center gap-1.5">
                {socials.map((s) => (
                  <Magnetic key={s.label} strength={0.5}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="grid h-10 w-10 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
                    >
                      <s.icon className="h-[18px] w-[18px]" />
                    </a>
                  </Magnetic>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Desktop: portrait card */}
        <motion.figure
          initial={{ opacity: 0, y: 24, rotate: 2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="relative hidden w-[min(28vw,320px)] md:block"
        >
          <div className="pointer-events-none absolute -inset-10 rounded-full bg-primary/15 blur-3xl" />
          <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
            <img
              src={PHOTO}
              alt="Bike Cedric"
              width={400}
              height={400}
              className="aspect-[4/5] w-full object-cover"
            />
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-background/80 px-3 py-1 text-xs font-medium backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
              {fr ? "Ouvert aux projets" : "Open to projects"}
            </span>
            <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-background/95 via-background/60 to-transparent p-4 pt-16">
              <span className="text-xs leading-tight text-muted-foreground">
                Full-Stack
                <br />
                Bafoussam
              </span>
              <span className="rounded-full border border-border bg-background/80 px-2.5 py-1 font-mono text-[11px] text-primary">
                SaaS · Web3 · Mobile
              </span>
            </figcaption>
          </div>
        </motion.figure>
      </div>

      <Marquee className="mt-10 border-y border-border py-5" duration={24}>
        {MARQUEE.map((w) => (
          <span key={w} className="headline mx-5 flex items-center gap-10 text-4xl text-foreground/90 md:text-6xl">
            {w}
            <span className="text-primary">✦</span>
          </span>
        ))}
      </Marquee>
    </section>
  );
};
