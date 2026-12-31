
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Wrench,
  SlidersHorizontal,
  Factory,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";

import divisionsWorkshop from "../../assets/images/divisions-workshop.webp";
import "./whatwedo.css";

const whatwedo = [
  {
    number: "01",
    title: "SHOP",
    subtitle: "Components & Equipment",
    description:
      "Explore bicycle components, accessories and cycling essentials through our online store.",
    icon: ShoppingBag,
    link: null, // Deferred for Phase 1 launch (D08)
  },
  {
    number: "02",
    title: "SERVICE",
    subtitle: "Professional Bicycle Care",
    description:
      "Professional bicycle inspection, maintenance, repairs and technical servicing.",
    icon: Wrench,
    link: "/services",
  },
  {
    number: "03",
    title: "CUSTOMIZATION",
    subtitle: "Built Around Your Ride",
    description:
      "Performance fine-tuning, component upgrades and personalized bicycle setups.",
    icon: SlidersHorizontal,
    link: null, // Deferred for Phase 1 launch (D08)
  },
  {
    number: "04",
    title: "MANUFACTURING",
    subtitle: "Engineered with Precision",
    description:
      "Bicycle component development, carbon-fibre fabrication and precision manufacturing.",
    icon: Factory,
    link: null, // Deferred for Phase 1 launch (D08)
  },
];

function Whatwedo() {
  return (
    <section
      className="whatwedo-section"
      id="whatwedo"
      aria-labelledby="whatwedo-title"
    >
      <div className="whatwedo-container">
        <div className="whatwedo-main">

          {/* Section heading */}
          <div className="whatwedo-heading">
            <span className="whatwedo-eyebrow">
              WHAT WE DO / 002
            </span>

            <h2 id="whatwedo-title">
              OUR DIVISIONS.
            </h2>

            <p>
              Four specialised divisions. One
              engineering-driven cycling destination.
            </p>
          </div>

          {/* Divisions list */}
          <div className="whatwedo-panels">
            {whatwedo.map((item, index) => {
              const Icon = item.icon;

              const content = (
                <>
                  <div className="whatwedo-header">
                    <span className="whatwedo-number">
                      {item.number}
                    </span>

                    <span className="whatwedo-label">
                      {item.title}
                    </span>

                    <span className="whatwedo-icon">
                      <Icon size={17} strokeWidth={1.6} />
                    </span>

                    {index !== whatwedo.length - 1 && (
                      <ArrowRight
                        size={13}
                        className="whatwedo-connector"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="whatwedo-content">
                    <h3>{item.subtitle}</h3>

                    <p>{item.description}</p>

                    <span
                      className={`whatwedo-explore ${
                        item.link ? "is-available" : ""
                      }`}
                    >
                      {item.link ? (
                        <>
                          EXPLORE SERVICES
                          <ArrowUpRight size={13} />
                        </>
                      ) : (
                        ""
                      )}
                    </span>
                  </div>
                </>
              );

              return item.link ? (
                <Link
                  to={item.link}
                  className="whatwedo-panel whatwedo-panel-active"
                  key={item.number}
                >
                  {content}
                </Link>
              ) : (
                <div
                  className="whatwedo-panel"
                  key={item.number}
                  aria-disabled="true"
                >
                  {content}
                </div>
              );
            })}
          </div>
        </div>

        {/* Divisions visual */}
        <div className="whatwedo-visual">
          <img
            src={divisionsWorkshop}
            alt="Matte-black carbon road bicycle in dark studio lighting representing FreeWheel Factory divisions"
            width={1200}
            height={848}
            loading="lazy"
            decoding="async"
            className="whatwedo-image"
          />

          <div className="whatwedo-image-overlay" />

          <div className="whatwedo-image-caption">
            <ShieldCheck size={17} strokeWidth={1.7} />
            <span>
              PRECISION. PERFORMANCE. PASSION.
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}

export default Whatwedo;
