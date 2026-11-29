import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { EASE, VIEWPORT, fadeUp, stagger, revealOnView } from "../motion/presets";
import { useIsMobile } from "../motion/useIsMobile";
import { PlusCircle, GraduationCap, LineChart, Sparkles, ArrowRight } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Create Courses & Organize Lessons",
    subtitle: "For Instructors",
    description:
      "Teachers define course titles and descriptions, then attach YouTube video lessons in a set order with their durations.",
    icon: PlusCircle,
    tile: "l-tile-indigo",
  },
  {
    number: "02",
    title: "Enroll & Learn Without Friction",
    subtitle: "For Students",
    description:
      "Students open a clean theater-mode player, move through lessons in sequence, and follow their progress bar at their own pace.",
    icon: GraduationCap,
    tile: "l-tile-purple",
  },
  {
    number: "03",
    title: "Review Watch Activity & Progress",
    subtitle: "Unified Analytics",
    description:
      "Instructors see timeline bars of watched, skipped, and paused segments for each student, while students track their own completion.",
    icon: LineChart,
    tile: "l-tile-cyan",
  },
];

export default function HowCognifyWorks() {
  const gridRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const isMobile = useIsMobile();
  const rise = fadeUp(isMobile ? 8 : 14);

  // The connector is drawn by scroll position: it reaches the last step as that card nears the middle of the screen.
  const { scrollYProgress } = useScroll({ target: gridRef, offset: ["start 85%", "center 55%"] });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="how-it-works" className="landing-section relative overflow-hidden l-bg-2 border-t l-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <motion.div {...revealOnView} variants={stagger(0.1)} className="text-center max-w-2xl mx-auto mb-12">
          <motion.div variants={rise} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full landing-badge text-xs font-semibold mb-3">
            <Sparkles size={14} aria-hidden="true" />
            <span>Simple 3-Step Flow</span>
          </motion.div>
          <motion.h2 variants={rise} className="landing-heading landing-h2 font-extrabold l-text">How Cognify Works</motion.h2>
          <motion.p variants={rise} className="mt-3 text-base sm:text-lg l-text-2 leading-relaxed">
            From course setup to measured progress, in three steps.
          </motion.p>
        </motion.div>

        {/* Steps. Equal-height cards; line draws across when the row scrolls into view. */}
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {/* Faint track + scroll-drawn fill, so the path is visible before it is "walked" */}
          <div aria-hidden="true" className="hidden md:block absolute top-[46px] left-[16.66%] right-[16.66%] h-0.5 rounded-full z-0 pointer-events-none l-border border-t" />
          <motion.div
            aria-hidden="true"
            style={{ scaleX: reduce ? 1 : lineScale, transformOrigin: "left center" }}
            className="hidden md:block absolute top-[46px] left-[16.66%] right-[16.66%] h-0.5 rounded-full z-0 pointer-events-none bg-gradient-to-r from-indigo-400/80 via-purple-400/80 to-cyan-400/80"
          />

          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: isMobile ? 8 : 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.9, delay: isMobile ? 0 : index * 0.14, ease: EASE }}
                className="relative z-10"
              >
                <div className="landing-lift landing-glass-card rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`landing-icon w-11 h-11 rounded-xl ${step.tile} flex items-center justify-center`}>
                        <Icon size={22} aria-hidden="true" />
                      </div>
                      <span className="text-xl font-extrabold l-faint font-mono" aria-hidden="true">
                        {step.number}
                      </span>
                    </div>

                    <span className="text-[11px] font-bold uppercase tracking-wider l-accent block mb-1">{step.subtitle}</span>
                    <h3 className="text-base sm:text-lg font-bold l-text landing-heading mb-2">{step.title}</h3>
                    <p className="text-sm l-text-2 leading-relaxed">{step.description}</p>
                  </div>

                  <div className="mt-5 pt-3 border-t l-border flex items-center gap-1 text-xs font-semibold l-accent">
                    <span>Step {index + 1} of 3</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
