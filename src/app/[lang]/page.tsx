import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Pricing from "@/components/Pricing";
import Gallery from "@/components/Gallery";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import LanguageToggle from "@/components/LanguageToggle";
import Divider from "@/components/Divider";
import { isLocale, languageFromLocale, DEFAULT_LANGUAGE } from "@/lib/i18n";
import { homeMetadata } from "@/lib/siteMetadata";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return homeMetadata(isLocale(lang) ? languageFromLocale(lang) : DEFAULT_LANGUAGE);
}

export default function Home() {
  return (
    <main>
      <Navbar />
      <div className="language-toggle-hero">
        <LanguageToggle />
      </div>
      <Hero />
      <About />
      <Divider />
      <Pricing />
      <Divider />
      <Gallery />
      <Divider />
      <Contact />
      <Footer />
      <ScrollToTop />
    </main>
  );
}
