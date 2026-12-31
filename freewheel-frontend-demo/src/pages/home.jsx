import Hero from "../components/home/Hero";
import BrandIntro from "../components/home/BrandIntro";
import Divisions from "../components/home/Divisions";
import Whatwedo from "../components/home/whatwedo";
import Gallery from "../components/home/gallery";

function Home() {
  return (
    <>
      <Hero />
      <BrandIntro />
      <Divisions />
      {/* <Whatwedo /> */}
      <Gallery/>
    </>
  );
}

export default Home;