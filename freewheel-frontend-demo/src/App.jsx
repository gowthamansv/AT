import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/layout/navbar";
import Footer from "./components/layout/Footer";
import CartDrawer from "./components/shop/CartDrawer";
import { CartProvider } from "./context/CartContext";
import Home from "./pages/home";
import Shop from "./pages/shop";
import ProductDetails from "./pages/ProductDetails";
import Services from "./pages/services";

// Loaded on demand to keep the initial bundle small
const Customization = lazy(() => import("./pages/customization"));
const Manufacturing = lazy(() => import("./pages/manufacturing"));
// FWF Technical Hub (3D configurator) is paused — code kept in src/technical-hub, not routed.

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Navbar />
        <Suspense fallback={<div style={{ minHeight: "100vh", background: "#050505" }} />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/shop/:handle" element={<ProductDetails />} />
            <Route path="/services" element={<Services />} />
            <Route path="/customization" element={<Customization />} />
            <Route path="/manufacturing" element={<Manufacturing />} />
          </Routes>
        </Suspense>
        <Footer />
        <CartDrawer />
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
