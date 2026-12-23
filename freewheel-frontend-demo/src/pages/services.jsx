import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ServicesHero from "../components/services/ServicesHero";
import ServiceCatalogue from "../components/services/ServiceCatalogue";
import ServiceHighlights from "../components/services/ServiceHighlights";
import CategoryPanel from "../components/services/CategoryPanel";
import { serviceCategories } from "../data/services";
import "../components/services/services.css";

gsap.registerPlugin(ScrollTrigger);

function Services() {
  const pageRef = useRef(null);

  // Entrance + scroll animations (reverted when leaving the page)
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from("[data-hero]", { y: 36, opacity: 0, duration: 1, stagger: 0.12 })
        .from("[data-hero-media]", { opacity: 0, x: 40, duration: 1.2 }, 0.2);

      gsap.utils.toArray("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 50,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });

      // Slow drift of each category's background image (desktop/tablet only;
      // on mobile the image sits above the content instead of behind it)
      if (window.matchMedia("(max-width: 640px)").matches) return;
      gsap.utils.toArray("[data-category-bg]").forEach((bg) => {
        gsap.fromTo(
          bg,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: bg.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          }
        );
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const scrollToCatalogue = () =>
    document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <main className="svc-page" ref={pageRef}>
      <ServicesHero onExplore={scrollToCatalogue} />
      <ServiceCatalogue />
      <ServiceHighlights />

      <section className="svc-categories" aria-label="Service categories">
        <header className="svc-section-head" data-reveal>
          <span className="svc-label">SERVICE CATEGORIES / 004</span>
          <h2>EVERY SERVICE. IN DETAIL.</h2>
          <p>Fourteen categories covering every system of your bicycle and every stage of your ride.</p>
        </header>

        {serviceCategories.map((c) => (
          <CategoryPanel key={c.number} category={c} total={serviceCategories.length} />
        ))}
      </section>
    </main>
  );
}

export default Services;
