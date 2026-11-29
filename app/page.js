import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import InfoSection from "../components/InfoSection";
import ScrollingLogos from "@/components/ScrollingLogos"; // Import client component
import ServicesSlider from "@/components/ServicesSlider";
import LoyaltyProgram from "@/components/LoyaltyProgram";
import ContactSection from "@/components/ContactSection";
import PromoPopup from '@/components/PromoPopup';
import Gallery from "@/components/Gallery";
import clsx from "clsx";

export default function Home() {
  return (
    <div className="w-full">
      {/* SEO tags and the TikTok pixel live in app/layout.js (<Head> doesn't work in the App Router) */}
      <Navbar />
      <div className=" min-h-screen">
        {/* <PromoPopup /> */}
        <Hero />
        <InfoSection />
        <Gallery />
        {/* <ServicesSlider /> */}
        <LoyaltyProgram />
        <ContactSection />
      </div>
    </div>
  );
}
