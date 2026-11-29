import { useEffect, useRef } from "react";
import { MotionConfig } from "framer-motion";
import LandingNavbar from "../components/LandingNavbar";
import HeroSection from "../components/HeroSection";
import PlatformIntro from "../components/PlatformIntro";
import ProductShowcase from "../components/ProductShowcase";
import HowCognifyWorks from "../components/HowCognifyWorks";
import FinalCTA from "../components/FinalCTA";
import CompleteFooter from "../components/CompleteFooter";
import { useLandingTheme } from "../theme/useLandingTheme";
import "../styles/landing.css";

export default function LandingPage() {
  const { preference, resolved, setPreference } = useLandingTheme();

  // Briefly enable colour transitions around a theme change (not on first paint, not during normal use).
  const rootRef = useRef<HTMLDivElement>(null);
  const firstTheme = useRef(true);
  useEffect(() => {
    if (firstTheme.current) {
      firstTheme.current = false;
      return;
    }
    const el = rootRef.current;
    if (!el) return;
    el.classList.add("landing-theme-transition");
    const t = window.setTimeout(() => el.classList.remove("landing-theme-transition"), 500);
    return () => window.clearTimeout(t);
  }, [resolved]);

  // Smooth anchor scrolling only while this page is mounted.
  useEffect(() => {
    document.documentElement.classList.add("landing-smooth");
    return () => document.documentElement.classList.remove("landing-smooth");
  }, []);

  return (
    // reducedMotion="user" makes every framer-motion transform respect prefers-reduced-motion.
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className="landing-root min-h-screen selection:bg-indigo-500 selection:text-white"
        data-theme={resolved}
      >
        <LandingNavbar preference={preference} onThemeChange={setPreference} />

        <main>
          <HeroSection />
          <PlatformIntro />
          <ProductShowcase />
          <HowCognifyWorks />
          <FinalCTA />
        </main>

        <CompleteFooter />
      </div>
    </MotionConfig>
  );
}
