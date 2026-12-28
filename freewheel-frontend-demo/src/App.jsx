import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/layout/navbar";
import Footer from "./components/layout/Footer";
import { CartProvider } from "./context/CartContext";
import Home from "./pages/home";
import Services from "./pages/services";

// Phase 1 public launch scope (D08): only Home, Services, and safe booking preview are accessible.
// Deferred source code (Shop, Customization, Manufacturing, Client Portal) is preserved on disk
// and NOT deleted — direct access redirects cleanly to Home without flashing or API calls.
const Appointment = lazy(() => import("./pages/Appointment"));

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Navbar />
        <Suspense fallback={<div style={{ minHeight: "100vh", background: "#050505" }} />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<Services />} />
            <Route path="/appointment" element={<Appointment />} />

            {/* Deferred public routes redirected to Home (replace prevents back-button loops) */}
            <Route path="/shop" element={<Navigate to="/" replace />} />
            <Route path="/shop/*" element={<Navigate to="/" replace />} />
            <Route path="/customization" element={<Navigate to="/" replace />} />
            <Route path="/manufacturing" element={<Navigate to="/" replace />} />
            <Route path="/client" element={<Navigate to="/" replace />} />
            <Route path="/client/*" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <Footer />
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
