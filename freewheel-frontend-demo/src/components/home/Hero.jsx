import bikeBlueprint from "../../assets/bike-blueprint.png";
import "./hero.css";
function Hero() {
  return (
    <section className="hero">
      {/* Blueprint Background */}
      <div className="hero-blueprint">
        <img
          src={bikeBlueprint}
          alt="Downhill bicycle technical engineering blueprint"
        />
      </div>

      {/* Technical Overlay */}
      <div className="hero-technical hero-technical-left">
        <span>PERFORMANCE</span>
        <span>ENGINEERING</span>
        <span>PRECISION</span>
      </div>

      <div className="hero-technical hero-technical-right">
        <span>FRAME DESIGN</span>
        <span>BIKE SYSTEMS</span>
        <span>TECHNICAL SERVICE</span>
      </div>

      {/* Main Brand */}
      <div className="hero-content">
        <div className="hero-content">
        <h1>
         FREEWHEEL
         <br />
         FACTORY
         </h1>

     <p className="hero-eyebrow">
         INTERNATIONAL BICYCLE SERVICE & PERFORMANCE CENTER
     </p>
    </div>
 
      </div>

      {/* Bottom Information */}
      <div className="hero-bottom">
        <span>RIDE · SERVICE · INNOVATE</span>
        <span>BUILT AROUND THE RIDER</span>
      </div>

      {/* Scroll Indicator */}
      <div className="hero-scroll">
        <span>SCROLL TO EXPLORE</span>
        <div className="hero-scroll-line"></div>
      </div>
    </section>
  );
}

export default Hero;
