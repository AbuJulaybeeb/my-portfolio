import type { Metadata } from "next";
import About from "@/components/About";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import JsonLd from "@/components/JsonLd";
import OpenSource from "@/components/OpenSource";
import Services from "@/components/Services";
import Work from "@/components/Work";
import { profilePage } from "@/lib/structured-data";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <JsonLd data={profilePage} />
      <Header />
      <main id="main" className="scroll-mt-24">
        <Hero />
        <Work />
        <Services />
        <OpenSource />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
