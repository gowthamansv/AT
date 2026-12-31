import clientDownhill from "../../assets/images/gallery/client-downhill-berm.webp";
import clientPeloton from "../../assets/images/gallery/client-road-peloton.webp";
import clientTrail from "../../assets/images/gallery/client-trail-ride.webp";
import clientRidge from "../../assets/images/gallery/client-ridge-descent.webp";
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
            src={clientDownhill}
            alt="Downhill mountain bike racer cornering through a dusty wooded berm"
            width={1200}
            height={675}
            loading="lazy"
            decoding="async"
            className="mosaic-img mosaic-img--downhill"
          />
          <div className="mosaic-overlay" aria-hidden="true" />
          <span>01</span>
        </div>

        <div className="mosaic-item mosaic-top">
          <img
            src={clientPeloton}
            alt="Road cyclists riding in peloton formation along an open rural road"
            width={1024}
            height={585}
            loading="lazy"
            decoding="async"
            className="mosaic-img mosaic-img--peloton"
          />
          <div className="mosaic-overlay" aria-hidden="true" />
          <span>02</span>
        </div>

        <div className="mosaic-item mosaic-bottom-one">
          <img
            src={clientTrail}
            alt="Mountain biker navigating a wet forest trail through tall evergreens"
            width={736}
            height={1104}
            loading="lazy"
            decoding="async"
            className="mosaic-img mosaic-img--trail"
          />
          <div className="mosaic-overlay" aria-hidden="true" />
          <span>03</span>
        </div>

        <div className="mosaic-item mosaic-bottom-two">
          <img
            src={clientRidge}
            alt="Mountain biker descending a rocky mountain ridge under an open sky"
            width={650}
            height={350}
            loading="lazy"
            decoding="async"
            className="mosaic-img mosaic-img--ridge"
          />
          <div className="mosaic-overlay" aria-hidden="true" />
          <span>04</span>
        </div>

      </div>

    </section>
  );
}

export default Gallery;
