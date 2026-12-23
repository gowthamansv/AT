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
          <span>01</span>
        </div>

        <div className="mosaic-item mosaic-top">
          <span>02</span>
        </div>

        <div className="mosaic-item mosaic-bottom-one">
          <span>03</span>
        </div>

        <div className="mosaic-item mosaic-bottom-two">
          <span>04</span>
        </div>

      </div>

    </section>
  );
}

export default Gallery;