import { Link } from "react-router-dom";
import divisionService from "../../assets/services/hero.webp";
import divisionCustomization from "../../assets/services/09-upgrades.webp";
import "./divisions.css";

const divisions = [
  // {
  //   number: "01",
  //   title: "SHOP",
  //   subtitle: "COMPONENTS & EQUIPMENT",
  //   description:
  //     "Explore bicycle components, accessories and cycling essentials through our online store.",
  //   link: null, // Deferred for Phase 1 launch (D08)
  // },
  {
    number: "01",
    title: "SERVICE",
    subtitle: "PROFESSIONAL BICYCLE CARE",
    description:
      "Professional bicycle inspection, maintenance, repairs and technical servicing.",
    image: divisionService,
    imageAlt:
      "Bicycle mechanic servicing a carbon road bicycle mounted on a workshop repair stand",
    imageWidth: 1920,
    imageHeight: 1080,
    imageClass: "division-image division-image--service",
    link: "/services",
  },
  {
    number: "02",
    title: "CUSTOMIZATION",
    subtitle: "BUILT AROUND YOUR RIDE",
    description:
      "Performance fine-tuning, component upgrades and personalized bicycle setups.",
    image: divisionCustomization,
    imageAlt:
      "Mechanic using a torque wrench to install and tune a custom carbon road bicycle cockpit",
    imageWidth: 1280,
    imageHeight: 720,
    imageClass: "division-image division-image--customization",
    link: null, // Deferred for Phase 1 launch (D08)
  },
  // {
  //   number: "04",
  //   title: "MANUFACTURING",
  //   subtitle: "ENGINEERED WITH PRECISION",
  //   description:
  //     "Bicycle component development, carbon-fibre fabrication and precision manufacturing.",
  //   link: null, // Deferred for Phase 1 launch (D08)
  // },
];

function Divisions() {
  return (
    <section className="divisions-section">

      <div className="divisions-heading">
        <span>WHAT WE DO / 002</span>
        <h2>OUR DIVISIONS.</h2>
        <p>
          Four specialised divisions. One engineering-driven
          cycling destination.
        </p>
      </div>

      <div className="divisions-panels">
        {divisions.map((division) => {
          const content = (
            <>
              <img
                src={division.image}
                alt={division.imageAlt}
                width={division.imageWidth}
                height={division.imageHeight}
                loading="lazy"
                decoding="async"
                className={division.imageClass}
              />
              <div className="division-overlay" aria-hidden="true" />

              <span className="division-number">
                {division.number}
              </span>

              <div className="division-content">
                <span className="division-subtitle">
                  {division.subtitle}
                </span>

                <h3>{division.title}</h3>

                <p>{division.description}</p>

                <span className="division-explore">
                  {division.link ? "EXPLORE DIVISION ↗" : ""}
                </span>
              </div>
            </>
          );

          return division.link ? (
            <Link
              to={division.link}
              className="division-panel"
              key={division.number}
            >
              {content}
            </Link>
          ) : (
            <div
              className="division-panel"
              key={division.number}
              aria-disabled="true"
            >
              {content}
            </div>
          );
        })}
      </div>

    </section>
  );
}

export default Divisions;
