import { PageSeo } from "@/components/PageSeo";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Services as ServicesSection } from "@/components/sections/Services";

const Services = () => {
  return (
    <div className="min-h-screen">
      <PageSeo page="services" path="/services" />
      <Navbar />
      <main className="pt-16">
        <ServicesSection />
      </main>
      <Footer />
    </div>
  );
};

export default Services;
