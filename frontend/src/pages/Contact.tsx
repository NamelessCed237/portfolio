import { PageSeo } from "@/components/PageSeo";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Contact as ContactSection } from "@/components/sections/Contact";

const Contact = () => {
  return (
    <div className="min-h-screen">
      <PageSeo page="contact" path="/contact" />
      <Navbar />
      <main className="pt-16">
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Contact;
