import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
const Admin = lazy(() => import("./pages/Admin"));
const Landing = lazy(() => import("./pages/Landing"));
const Auth = lazy(() => import("./pages/Auth"));
const Owner = lazy(() => import("./pages/Owner"));
const Menu = lazy(() => import("./pages/Menu"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Track = lazy(() => import("./pages/Track"));
export default function App() {
  return (
    <Suspense
      fallback={
        <div className="screen-center">
          <span className="orb" /> Loading DineFlow…
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
        <Route path="/owner/*" element={<Owner />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/m/:slug" element={<Menu />} />
        <Route path="/m/:slug/checkout" element={<Checkout />} />
        <Route path="/order/:token" element={<Track />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Suspense>
  );
}
