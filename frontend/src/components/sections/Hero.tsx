import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowDownRight, FileDown } from "lucide-react";
import { SplitText } from "@/components/anim/SplitText";
import { RotatingText } from "@/components/anim/RotatingText";
import { Magnetic } from "@/components/anim/Magnetic";
import { Marquee } from "@/components/anim/Marquee";
import { useSocials } from "@/lib/useSocials";
import { HexPortrait, HEX_CLIP } from "@/components/HexPortrait";

const MARQUEE = ["SAAS", "FULL-STACK", "WEB3", "BLOCKCHAIN", "MOBILE", "PAIEMENTS", "SMART CONTRACTS"];
const PHOTO = "/profile.jpg";

export const Hero = () => {
  const { t, i18n } = useTranslation();
  const rotating = t("home.rotating", { returnObjects: true }) as string[];
  const { socials, cv } = useSocials();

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
            {/* Mobile: small hexagon photo next to the role */}
            <img
              src={PHOTO}
              alt="Bike Cedric"
              width={48}
              height={48}
              className="h-12 w-12 object-cover md:hidden"
              style={{ clipPath: HEX_CLIP }}
            />
            <span>{t("home.role")}</span>
            <span className="hidden sm:inline">Bafoussam, Cameroun</span>
          </motion.div>

          <h1 className="headline whitespace-nowrap text-[clamp(3rem,12vw,9rem)] md:text-[clamp(3rem,8.5vw,8rem)]">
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
              <RotatingText
                words={rotating}
                and={i18n.language?.startsWith("en") ? "and" : "et"}
                className="font-semibold text-primary"
              />
            </p>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">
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
              {cv && (
                <Magnetic>
                  <a
                    href={cv.href}
                    {...cv.props}
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-6 py-3.5 text-sm font-semibold backdrop-blur transition-colors hover:border-primary/60 hover:text-primary"
                  >
                    <FileDown className="h-4 w-4" />
                    {t("hero.downloadCV")}
                  </a>
                </Magnetic>
              )}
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

        {/* Desktop: hexagon portrait, drawn like the <Bnc> logo */}
        <div className="hidden pr-16 md:block">
          <HexPortrait src={PHOTO} alt="Bike Cedric" />
        </div>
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
