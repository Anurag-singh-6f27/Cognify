import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X, ArrowRight } from "lucide-react";
import logoMark from "../../../assets/brand/logo-mark.png";
import ThemeToggle from "./ThemeToggle";
import type { ThemePreference } from "../theme/useLandingTheme";

const NAV_LINKS = [
  { label: "Overview", href: "#platform" },
  { label: "Product Showcase", href: "#showcase" },
  { label: "How It Works", href: "#how-it-works" },
];

interface LandingNavbarProps {
  preference: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
}

export default function LandingNavbar({ preference, onThemeChange }: LandingNavbarProps) {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section that crosses the middle of the viewport.
  useEffect(() => {
    const targets = NAV_LINKS.map((l) => document.getElementById(l.href.slice(1))).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
          // Scrolled back above the first section (hero): clear the highlight.
          else if (entry.boundingClientRect.top > 0) {
            setActiveId((cur) => (cur === entry.target.id ? "" : cur));
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, []);

  // Escape closes the mobile menu; a wider viewport resets it.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileMenuOpen(false);
    const onResize = () => window.innerWidth >= 768 && setMobileMenuOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [mobileMenuOpen]);

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.25, 0.8, 0.25, 1] }}
      className="landing-nav fixed top-0 left-0 right-0 z-50"
      data-solid={scrolled || mobileMenuOpen}
    >
      {/* Background fades in as one layer (opacity only) instead of toggling blur/shadow classes */}
      <div className="landing-nav-bg" aria-hidden="true" />
      <div className={`relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-[padding] duration-300 ${scrolled ? "py-3" : "py-4 md:py-5"}`}>
        <div className="flex items-center justify-between gap-3">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 group" aria-label="Cognify home">
            <img
              src={logoMark}
              alt=""
              className="h-9 w-9 object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="landing-heading text-2xl font-bold tracking-tight l-text">Cognify</span>
          </Link>

          {/* Desktop links */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                aria-current={activeId === link.href.slice(1) ? "true" : undefined}
                className="landing-nav-link"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right cluster: theme + actions (+ hamburger on mobile) */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle preference={preference} onChange={onThemeChange} />

            <div className="hidden md:flex items-center gap-3">
              <Link to="/login" className="px-3 py-2 text-sm font-medium l-link">
                Sign In
              </Link>
              <button
                onClick={() => navigate("/register")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold landing-btn-primary"
              >
                <span>Get Started</span>
                <ArrowRight size={15} className="landing-arrow" />
              </button>
            </div>

            <button
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="md:hidden p-2 rounded-lg l-link transition-colors"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="landing-mobile-menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div id="landing-mobile-menu" className="relative md:hidden landing-drawer landing-fade-in px-4 pt-2 pb-6">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={activeId === link.href.slice(1) ? "true" : undefined}
                className="landing-drawer-link text-base"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 pt-4 border-t l-border flex flex-col gap-2.5">
            <Link
              to="/login"
              className="w-full text-center py-2.5 rounded-xl landing-btn-secondary text-sm font-semibold"
            >
              Sign In
            </Link>
            <button
              onClick={() => navigate("/register")}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold landing-btn-primary"
            >
              <span>Get Started Free</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
    </motion.header>
  );
}
