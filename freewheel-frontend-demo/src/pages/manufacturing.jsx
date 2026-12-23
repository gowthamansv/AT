import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ManufacturingHero from "../components/manufacturing/ManufacturingHero";
import ManufacturingIntro from "../components/manufacturing/ManufacturingIntro";
import CapabilityGrid from "../components/manufacturing/CapabilityGrid";
import ProductCategories from "../components/manufacturing/ProductCategories";
import MaterialsSection from "../components/manufacturing/MaterialsSection";
import ProcessTimeline from "../components/manufacturing/ProcessTimeline";
import ManufacturingEnquiry from "../components/manufacturing/ManufacturingEnquiry";
import FinalCta from "../components/manufacturing/FinalCta";
import "../components/manufacturing/manufacturing.css";

gsap.registerPlugin(ScrollTrigger);

/* MANUFACTURING & ENGINEERING — FWF manufacturing division */
function Manufacturing() {
  const pageRef = useRef(null);
  const [prefill, setPrefill] = useState(null);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from("[data-mfg-hero-visual]", { opacity: 0, scale: 0.92, duration: 1.6 })
        .from("[data-mfg-hero]", { y: 34, opacity: 0, duration: 1, stagger: 0.1 }, 0.15);

      gsap.utils.toArray("[data-mfg-reveal]").forEach((el) => {
        gsap.from(el, { y: 40, opacity: 0, duration: 0.85, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  const enquire = (text) => {
    setPrefill({ text, at: Date.now() });
    document.getElementById("mfg-enquiry")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="mfg-page" ref={pageRef}>
      <ManufacturingHero />
      <ManufacturingIntro />
      <CapabilityGrid />
      <ProductCategories onEnquire={enquire} />
      <MaterialsSection />
      <ProcessTimeline />
      <ManufacturingEnquiry prefill={prefill} />
      <FinalCta />
    </main>
  );
}

export default Manufacturing;
