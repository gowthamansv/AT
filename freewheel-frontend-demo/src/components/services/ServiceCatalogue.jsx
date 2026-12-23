import { catalogue, serviceCategories, totalServices } from "../../data/services";
import ServiceImage from "./ServiceImage";

/* Image + figures LEFT | Text RIGHT (zigzags against the hero) */
function ServiceCatalogue() {
  return (
    <section id="catalogue" className="svc-catalogue">
      <div className="svc-catalogue-media" data-reveal>
        <ServiceImage src={catalogue.image} alt="Freewheel Factory workshop" />
        <div className="svc-stats">
          <div>
            <strong>{serviceCategories.length}</strong>
            <span>SERVICE CATEGORIES</span>
          </div>
          <div>
            <strong>{totalServices}+</strong>
            <span>SERVICES</span>
          </div>
        </div>
      </div>

      <div className="svc-catalogue-copy" data-reveal>
        <span className="svc-label">{catalogue.label}</span>
        <h2>
          {catalogue.heading[0]}
          <br />
          {catalogue.heading[1]}
        </h2>
        <p>{catalogue.description}</p>
      </div>
    </section>
  );
}

export default ServiceCatalogue;
