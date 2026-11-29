import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { fadeUp, stagger, revealOnView } from "../motion/presets";
import { useIsMobile } from "../motion/useIsMobile";
import logoMark from "../../../assets/brand/logo-mark.png";

export default function CompleteFooter() {
  const currentYear = new Date().getFullYear();
  const isMobile = useIsMobile();
  const rise = fadeUp(isMobile ? 6 : 10);

  const columns = [
    {
      title: "Platform",
      links: [
        { label: "Overview", href: "#platform" },
        { label: "Interactive Showcase", href: "#showcase" },
        { label: "How It Works", href: "#how-it-works" },
      ],
    },
    {
      title: "Account",
      links: [
        { label: "Sign In", to: "/login" },
        { label: "Get Started Free", to: "/register" },
        { label: "Student Portal", to: "/login" },
        { label: "Teacher Portal", to: "/login" },
      ],
    },
    {
      title: "Information",
      links: [
        { label: "About Cognify", href: "#platform" },
        { label: "Video Analytics", href: "#showcase" },
        { label: "Contact Support", href: "mailto:support@cognify.edu" },
      ],
    },
  ];

  return (
    <footer className="landing-footer pt-14 pb-10 l-text-2">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div {...revealOnView} variants={stagger(0.09)} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b l-border">
          <motion.div variants={rise} className="lg:col-span-2 space-y-3">
            <Link to="/" className="group inline-flex items-center gap-2.5">
              <img src={logoMark} alt="" className="h-8 w-8 object-contain transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3" />
              <span className="landing-heading text-2xl font-bold tracking-tight l-text">Cognify</span>
            </Link>
            <p className="text-sm l-muted leading-relaxed max-w-sm">
              A course platform that connects teacher-led video curricula with focused student study and per-lesson watch analytics.
            </p>
            <p className="text-xs l-muted">Teachers and learners in one workspace.</p>
          </motion.div>

          {columns.map((col) => (
            <motion.div key={col.title} variants={rise} className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider l-text">{col.title}</h4>
              <ul className="space-y-2 text-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {"to" in link ? (
                      <Link to={link.to!} className="l-link landing-link-nudge">{link.label}</Link>
                    ) : (
                      <a href={link.href} className="l-link landing-link-nudge">{link.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>

        <motion.div {...revealOnView} variants={rise} className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs l-muted">
          <p>© {currentYear} Cognify EdTech. All rights reserved.</p>
          {/* These three had no destination in the original and were styled as links; left as plain text until pages exist. */}
          <div className="flex items-center gap-6">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>System Status</span>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
