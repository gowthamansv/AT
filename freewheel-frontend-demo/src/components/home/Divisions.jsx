import { Link } from "react-router-dom";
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
    link: "/services",
  },
  {
    number: "02",
    title: "CUSTOMIZATION",
    subtitle: "BUILT AROUND YOUR RIDE",
    description:
      "Performance fine-tuning, component upgrades and personalized bicycle setups.",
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
