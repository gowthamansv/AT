import galleryWorkshop from "../../assets/images/gallery/gallery-workshop.webp";
import galleryTools from "../../assets/images/gallery/gallery-tools.webp";
import galleryDrivetrain from "../../assets/images/gallery/gallery-drivetrain.webp";
import galleryEngineering from "../../assets/images/gallery/gallery-engineering.webp";
import "./gallery.css";

function Gallery() {
  return (
    <section className="gallery-section">

      <div className="gallery-heading">
        <span>INSIDE FREEWHEEL / 003</span>
        <h2>BUILT FOR THE RIDE.</h2>
      </div>

      <div className="gallery-mosaic">

        <div className="mosaic-item mosaic-large">
          <img
            src={galleryWorkshop}
            alt="Bicycle service workbench with crankset, chain and organized repair tools"
            width={1200}
            height={800}
            loading="lazy"
            decoding="async"
            className="mosaic-img mosaic-img--workshop"
          />
          <div className="mosaic-overlay" aria-hidden="true" />
          <span>01</span>
        </div>

        <div className="mosaic-item mosaic-top">
          <img
            src={galleryTools}
            alt="Industrial workshop rack of precision pliers and hand tools"
            width={1200}
            height={675}
            loading="lazy"
            decoding="async"
            className="mosaic-img mosaic-img--tools"
          />
          <div className="mosaic-overlay" aria-hidden="true" />
          <span>02</span>
        </div>

        <div className="mosaic-item mosaic-bottom-one">
          <img
            src={galleryDrivetrain}
            alt="Close-up of bicycle rear derailleur, cassette and chain against a dark backdrop"
            width={800}
            height={800}
            loading="lazy"
            decoding="async"
            className="mosaic-img mosaic-img--drivetrain"
          />
          <div className="mosaic-overlay" aria-hidden="true" />
          <span>03</span>
        </div>

        <div className="mosaic-item mosaic-bottom-two">
          <img
            src={galleryEngineering}
            alt="Precision metallic bicycle chainrings arranged on a dark industrial surface"
            width={640}
            height={640}
            loading="lazy"
            decoding="async"
            className="mosaic-img mosaic-img--engineering"
          />
          <div className="mosaic-overlay" aria-hidden="true" />
          <span>04</span>
        </div>

      </div>

    </section>
  );
}

export default Gallery;
