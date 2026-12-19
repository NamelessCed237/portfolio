import { PageSeo } from "@/components/PageSeo";
import { useTranslation } from "react-i18next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AboutIntro } from "@/components/sections/AboutIntro";
import { Strengths } from "@/components/sections/Strengths";
import { Process } from "@/components/sections/Process";
import { Skills } from "@/components/sections/Skills";
import { FAQ } from "@/components/sections/FAQ";

const About = () => {
  const { t } = useTranslation();
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: ["q1", "q2", "q3", "q4"].map((q) => ({
      "@type": "Question",
      name: t(`aboutPage.faq.items.${q}.question`),
      acceptedAnswer: { "@type": "Answer", text: t(`aboutPage.faq.items.${q}.answer`) },
    })),
  };

  return (
    <div className="min-h-screen bg-background">
      <PageSeo page="about" path="/about" jsonLd={faq} />
      <Navbar />
      <main>
        <AboutIntro />
        <Strengths />
        <Process />
        <Skills />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
};

export default About;
