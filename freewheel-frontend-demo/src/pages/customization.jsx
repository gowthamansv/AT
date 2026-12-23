import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CustomizationHero from "../components/customization/CustomizationHero";
import CustomizationServices from "../components/customization/CustomizationServices";
import CustomizationProcess from "../components/customization/CustomizationProcess";
import CustomizationEnquiry from "../components/customization/CustomizationEnquiry";
import TechnicalHubTeaser from "../components/customization/TechnicalHubTeaser";
import "../components/customization/customization.css";

gsap.registerPlugin(ScrollTrigger);

/*
  CUSTOMIZATION PAGE — showcase + existing-bicycle enquiry.
  (The interactive 3D Technical Hub is paused; its code lives in
  src/technical-hub and is not routed.)
*/
function Customization() {
  const pageRef = useRef(null);
  const [preselect, setPreselect] = useState(null);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from("[data-cz-media]", { scale: 1.08, opacity: 0, duration: 1.6 })
        .from("[data-cz-hero]", { y: 34, opacity: 0, duration: 1, stagger: 0.12 }, 0.2);

      gsap.utils.toArray("[data-cz-reveal]").forEach((el) => {
        gsap.from(el, { y: 44, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const enquire = (serviceId) => {
    setPreselect({ id: serviceId, at: Date.now() });
    scrollTo("customization-enquiry");
  };

  return (
    <main className="cz-page" ref={pageRef}>
      <CustomizationHero onExplore={() => scrollTo("customization-services")} />
      <CustomizationServices onEnquire={enquire} />
      <CustomizationProcess />
      <CustomizationEnquiry preselect={preselect} />
      <TechnicalHubTeaser />
    </main>
  );
}

export default Customization;
