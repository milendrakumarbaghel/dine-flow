import ThemeToggle from "../components/ui/ThemeToggle";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ScanLine,
  UtensilsCrossed,
  BellRing,
  LayoutDashboard,
  Menu as MenuIcon,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import { lazy, Suspense, useEffect, useState } from "react";
const HeroScene = lazy(() => import("../components/three/HeroScene"));
const features = [
  [
    "01",
    "A menu worth exploring",
    "Give every dish the space it deserves, with vivid photography and a layout that feels effortless.",
  ],
  [
    "02",
    "A better way to order",
    "Guests scan, choose, and send orders directly from their table. No account required.",
  ],
  [
    "03",
    "Everything in one place",
    "Keep your menu, tables, QR codes, and incoming orders in sync.",
  ],
];
export default function Landing() {
  const [open, setOpen] = useState(false);
  const [scene, setScene] = useState(false);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = matchMedia("(max-width: 750px)").matches;
    if (reduced || small) return;
    const canvas = document.createElement("canvas");
    try {
      if (!(canvas.getContext("webgl2") || canvas.getContext("webgl"))) return;
    } catch {
      return;
    }
    const target = document.querySelector(".hero-art");
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => setScene(entry.isIntersecting),
      { rootMargin: "100px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup = () => {};
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([g, st]) => {
        const gsap = g.default;
        gsap.registerPlugin(st.ScrollTrigger);
        const ctx = gsap.context(() => {
          gsap.utils.toArray<HTMLElement>(".feature-graphic").forEach((el) =>
            gsap.from(el, {
              y: 25,
              opacity: 0,
              duration: 0.6,
              scrollTrigger: { trigger: el, start: "top 85%" },
            }),
          );
        });
        cleanup = () => ctx.revert();
      },
    );
    return () => cleanup();
  }, []);
  return (
    <>
      <header className="site-header">
        <Link className="brand" to="/">
          <span className="brand-icon">
            <UtensilsCrossed size={20} />
          </span>
          DineFlow<span className="brand-dot">.</span>
        </Link>
        <nav className={open ? "nav open" : "nav"}>
          <a href="#features" onClick={() => setOpen(false)}>
            Features
          </a>
          <a href="#how" onClick={() => setOpen(false)}>
            How it works
          </a>
          <Link to="/login">Log in</Link>
          <Link className="button small" to="/register">
            Get started <ArrowRight size={16} />
          </Link>
        </nav>
        <ThemeToggle />
        <button
          className="icon-button mobile-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <MenuIcon />}
        </button>
      </header>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="eyebrow"
            >
              <span className="eyebrow-line" /> THE FUTURE OF DINING IS HERE
            </motion.div>
            <motion.h1
              className="text-balance"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              Scan.
              <br />
              <em>Order.</em>
              <br />
              Enjoy.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              A beautiful digital menu and effortless QR ordering experience for
              the restaurants people love.
            </motion.p>
            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Link className="button" to="/register">
                Get started <ArrowRight size={18} />
              </Link>
              <a className="text-link" href="#how">
                See how it works <ArrowRight size={16} />
              </a>
            </motion.div>
            <div className="hero-note">
              <span className="note-icon">
                <ScanLine size={18} />
              </span>{" "}
              Seamless from the first scan to the last bite.
            </div>
          </div>
          <div
            className={scene ? "hero-art scene-active" : "hero-art"}
            aria-label="Illustration of a plated meal and digital menu"
          >
            {scene && (
              <Suspense fallback={null}>
                <HeroScene />
              </Suspense>
            )}
            <div className="art-circle" />
            <div className="plate">
              <div className="plate-inner">
                <span className="leaf leaf-a" />
                <span className="leaf leaf-b" />
                <span className="food food-a" />
                <span className="food food-b" />
                <span className="food food-c" />
              </div>
            </div>
            <div className="phone">
              <div className="phone-notch" />
              <div className="phone-content">
                <span className="phone-label">THE MENU</span>
                <strong>
                  Good food,
                  <br />
                  great moments.
                </strong>
                <span className="phone-food" />
                <div className="phone-row">
                  <span>Signature bowl</span>
                  <span>₹349</span>
                </div>
                <div className="phone-line" />
                <div className="phone-line short" />
              </div>
            </div>
            <div className="float-card">
              <span className="float-check">✓</span>
              <div>
                <strong>Order received</strong>
                <small>Table 04 · Just now</small>
              </div>
            </div>
            <div className="hero-caption">
              GOOD FOOD. BETTER FLOW. <span>↗</span>
            </div>
          </div>
        </section>
        <section className="promise-strip">
          <span>Designed for the way people dine today</span>
          <div>
            <span>01 / SCAN</span>
            <span>02 / EXPLORE</span>
            <span>03 / ORDER</span>
            <span>04 / ENJOY</span>
          </div>
        </section>
        <section className="section features" id="features">
          <div className="section-heading">
            <div>
              <span className="eyebrow">THE PLATFORM</span>
              <h2>
                Thoughtful details.
                <br />
                <em>Better service.</em>
              </h2>
            </div>
            <p>
              Everything you need to make ordering feel natural for guests and
              effortless for your team.
            </p>
          </div>
          <div className="feature-grid">
            {features.map(([n, t, d], i) => (
              <article className={"feature-card feature-" + i} key={n}>
                <span className="feature-number">{n} /</span>
                <div className="feature-graphic">
                  {i === 0 ? (
                    <UtensilsCrossed size={58} />
                  ) : i === 1 ? (
                    <ScanLine size={58} />
                  ) : (
                    <LayoutDashboard size={58} />
                  )}
                </div>
                <h3>{t}</h3>
                <p>{d}</p>
                <ArrowRight size={20} />
              </article>
            ))}
          </div>
        </section>
        <section className="section how" id="how">
          <div>
            <span className="eyebrow">SIMPLE BY DESIGN</span>
            <h2>
              From your kitchen
              <br />
              to their fingertips.
            </h2>
            <p>Set up in a few simple steps. Your guests take it from there.</p>
            <Link className="button" to="/register">
              Start your restaurant <ArrowRight size={18} />
            </Link>
          </div>
          <div className="steps">
            {[
              [ScanLine, "01", "Create your restaurant"],
              [UtensilsCrossed, "02", "Build your digital menu"],
              [ScanLine, "03", "Place QR codes on tables"],
              [BellRing, "04", "Receive orders instantly"],
            ].map(([Icon, n, t]) => (
              <div className="step" key={String(n)}>
                <span>{n as string}</span>
                <div>
                  <Icon size={22} />
                  <strong>{t as string}</strong>
                </div>
                <ArrowRight size={18} />
              </div>
            ))}
          </div>
        </section>
        <section className="closing">
          <span className="eyebrow">READY WHEN YOU ARE</span>
          <h2>
            Make every table
            <br />
            <em>your best table.</em>
          </h2>
          <Link className="button light" to="/register">
            Get started <ArrowRight size={18} />
          </Link>
        </section>
      </main>
      <footer>
        <Link className="brand" to="/">
          DineFlow<span className="brand-dot">.</span>
        </Link>
        <span>Made for better dining experiences.</span>
        <span>© {new Date().getFullYear()} DineFlow</span>
      </footer>
    </>
  );
}
