import ChatWidget from "@/components/ChatWidget";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import LeadProvider from "@/components/LeadProvider";
import Navbar from "@/components/Navbar";
import PriceEstimator from "@/components/PriceEstimator";
import QuoteSection from "@/components/QuoteSection";
import Services from "@/components/Services";
import Testimonials from "@/components/Testimonials";
import TopBar from "@/components/TopBar";
import { COMPANY, SERVICES } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HVACBusiness",
  name: COMPANY.name,
  description: `${COMPANY.description} Fictional business created for a portfolio demo.`,
  telephone: "+1-512-555-0142",
  address: {
    "@type": "PostalAddress",
    addressLocality: COMPANY.city,
    addressRegion: COMPANY.region,
    addressCountry: "US",
  },
  areaServed: { "@type": "City", name: `${COMPANY.city}, ${COMPANY.region}` },
  makesOffer: SERVICES.map((service) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name: service.label },
  })),
};

export default function Home() {
  return (
    <LeadProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <a
        href="#main"
        className="btn-primary fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0"
      >
        Skip to content
      </a>
      <TopBar />
      <Navbar />
      <main id="main">
        <Hero />
        <Services />
        <PriceEstimator />
        <Testimonials />
        <Faq />
        <QuoteSection />
      </main>
      <Footer />
      <ChatWidget />
    </LeadProvider>
  );
}
