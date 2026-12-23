import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import heroVideo from "../../assets/Bicycle_Assembly_Clean.mp4";
import bikeBlueprint from "../../assets/Bicycle_Blueprint_Clean.png";
import "./hero.css";

function Hero() {
  const heroRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
  const video = videoRef.current;
  if (!video) return;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reducedMotion) {
    video.pause();
    return;
  }

  video.muted = true;

  video.play().catch((error) => {
    console.log("Video autoplay failed:", error);
  });
}, []);

  
useLayoutEffect(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power3.out",
      },
    });

    // Background video zoom
    tl.fromTo(
      "[data-hero-video]",
      { scale: 1.07 },
      {
        scale: 1,
        duration: 2.2,
        ease: "power2.out",
      },
      0
    );

    // Dark overlay reveal
    tl.fromTo(
      "[data-hero-overlay]",
      { opacity: 0.25 },
      {
        opacity: 1,
        duration: 1.2,
        ease: "power2.out",
      },
      0
    );

    // Reveal hero content
    
// Wait until the background video zoom finishes
// Then reveal the hero content
tl.to(
  "[data-hero-content]",
  {
    opacity: 1,
    duration: 0.3,
  },
  2.3
);

// // FREEWHEEL reveal
// tl.fromTo(
//   "[data-hero-word='1']",
//   {
//     yPercent: 110,
//     opacity: 0,
//     filter: "blur(12px)",
//     scale: 1.08,
//   },
//   {
//     yPercent: 0,
//     opacity: 1,
//     filter: "blur(0px)",
//     scale: 1,
//     duration: 1.2,
//     ease: "power4.out",
//   },
//   2.4
// );

// // FACTORY reveal
// tl.fromTo(
//   "[data-hero-word='2']",
//   {
//     yPercent: 110,
//     opacity: 0,
//     filter: "blur(12px)",
//     scale: 1.08,
//   },
//   {
//     yPercent: 0,
//     opacity: 1,
//     filter: "blur(0px)",
//     scale: 1,
//     duration: 1.2,
//     ease: "power4.out",
//   },
//   2.75
// );

// FREEWHEEL
tl.fromTo("[data-hero-word='1']",
  { x: -180, opacity: 0 },
  {
    x: 0,
    opacity: 1,
    duration: 1.3,
    ease: "power4.out",
  },
  2.4
);

// FACTORY
tl.fromTo("[data-hero-word='2']",
  { x: 180, opacity: 0 },
  {
    x: 0,
    opacity: 1,
    duration: 1.3,
    ease: "power4.out",
  },
  2.7
);

// Subtitle reveal
tl.fromTo(
  "[data-hero-eyebrow]",
  {
    y: 20,
    opacity: 0,
    letterSpacing: "0.55em",
  },
  {
    y: 0,
    opacity: 1,
    letterSpacing: "0.34em",
    duration: 0.9,
  },
  3.3
);
// Technical HUD reveal
tl.from(
  "[data-hero-hud]",
  {
    opacity: 0,
    y: 12,
    duration: 0.75,
    stagger: 0.08,
    clearProps: "transform",
  },
  3.5
);


  }, heroRef);

  return () => ctx.revert();
}, []);




  return (
    <section className="hero" ref={heroRef} aria-label="Freewheel Factory Introduction">
      {/* Full-Screen Cinematic Blueprint Video Background */}
      <div className="hero-media" aria-hidden="true">
        {/* <video
          ref={videoRef}
          className="hero-video"
          data-hero-video
          src={heroVideo}
          poster={bikeBlueprint}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        /> */}

        <video
  ref={videoRef}
  className="hero-video"
  data-hero-video
  src={heroVideo}
  autoPlay
  muted
  playsInline
  preload="auto"
  onTimeUpdate={(e) => {
  const video = e.currentTarget;

  if (
    video.duration &&
    video.duration - video.currentTime <= 0.3 &&
    !video.paused
  ) {
    video.pause();
    video.currentTime = Math.max(0, video.duration - 0.3);
  }
}}
/>
      </div>

      {/* Layered Dark Scrim & Technical Blue Lighting */}
      <div className="hero-overlay" data-hero-overlay aria-hidden="true" />
      <div className="hero-lighting" aria-hidden="true" />

      {/* Technical HUD Side Labels */}
      <div className="hero-technical hero-technical-left" data-hero-hud>
        <span>PERFORMANCE</span>
        <span>ENGINEERING</span>
        <span>PRECISION</span>
      </div>

      <div className="hero-technical hero-technical-right" data-hero-hud>
        <span>FRAME DESIGN</span>
        <span>BIKE SYSTEMS</span>
        <span>TECHNICAL SERVICE</span>
      </div>

      {/* Main 3D Perspective Brand Lockup */}

      <div className="hero-content" data-hero-content>
  <h1 className="hero-title">
    <span className="hero-word-mask">
      <span className="hero-word" data-hero-word="1">
        FREEWHEEL
      </span>
    </span>

    <span className="hero-word-mask">
      <span
        className="hero-word hero-word--secondary"
        data-hero-word="2"
      >
        FACTORY
      </span>
    </span>
  </h1>

  <p className="hero-eyebrow" data-hero-eyebrow>
    INTERNATIONAL BICYCLE SERVICE &amp; PERFORMANCE CENTER
  </p>
</div>
      {/* <div className="hero-content" ref={heroContentRef}>
  <h1 className="hero-title">
    <span className="hero-word" data-hero-word="1">
      FREEWHEEL
    </span>

    <span className="hero-word hero-word--secondary" data-hero-word="2">
      FACTORY
    </span>
  </h1>

  <p className="hero-eyebrow" data-hero-eyebrow>
    INTERNATIONAL BICYCLE SERVICE &amp; PERFORMANCE CENTER
  </p>
</div> */}

      {/* Bottom Information */}
      <div className="hero-bottom" data-hero-hud>
        <span>RIDE · SERVICE · INNOVATE</span>
        <span>BUILT AROUND THE RIDER</span>
      </div>

      {/* Scroll Indicator */}
      <div className="hero-scroll" data-hero-hud>
        <span>SCROLL TO EXPLORE</span>
        <div className="hero-scroll-line" />
      </div>
    </section>
  );
}

export default Hero;
