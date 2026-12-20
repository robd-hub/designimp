import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import { AyuriFeature, Stats, RecentWork, AdviceFirms, ClinicCheck, HowItWorks, PricingSummary, HiRob, HOME_FAQS } from "@/components/HomeSections";
import FAQ from "@/components/FAQ";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";
import AnimateIn from "@/components/AnimateIn";
import PlayTeaser from "@/components/PlayTeaser";

export const metadata: Metadata = {
  title: { absolute: "Design Imp | Websites and enquiry systems for small businesses" },
  description:
    "Websites and enquiry systems for small businesses, from salons to financial advisers. Free mockup within 48 hours, fixed prices, and one person, Rob Doughty, from start to finish.",
  alternates: { canonical: "/" },
};

// Tells Google who runs the site and where, for the knowledge panel and local results.
const BUSINESS = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Design Imp",
  url: "https://www.designimp.com",
  email: "rob@designimp.com",
  image: "https://www.designimp.com/opengraph-image",
  description: "Websites and enquiry systems for small businesses, including financial advisers and mortgage brokers.",
  address: { "@type": "PostalAddress", addressLocality: "Lincoln", addressRegion: "Lincolnshire", addressCountry: "GB" },
  areaServed: ["Lincolnshire", "United Kingdom"],
  founder: { "@type": "Person", name: "Rob Doughty", jobTitle: "Founder" },
};

export default function Home() {
  return (
    <main id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BUSINESS) }} />
      <Navbar />
      <Hero />
      <AyuriFeature />
      <AnimateIn><Stats /></AnimateIn>
      <AnimateIn><RecentWork /></AnimateIn>
      <AnimateIn><AdviceFirms /></AnimateIn>
      <AnimateIn><ClinicCheck /></AnimateIn>
      <AnimateIn><PlayTeaser /></AnimateIn>
      <HowItWorks />
      <AnimateIn><PricingSummary /></AnimateIn>
      <HiRob />
      <FAQ items={HOME_FAQS} heading="Common questions" />
      <CTA />
      <Footer />
    </main>
  );
}
