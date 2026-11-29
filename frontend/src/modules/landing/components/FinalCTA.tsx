import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
import { EASE, VIEWPORT, fadeUp, stagger } from "../motion/presets";
import { useIsMobile } from "../motion/useIsMobile";

const POINTS = ["Enroll students by search", "YouTube lecture support", "Per-lesson watch metrics"];

export default function FinalCTA() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const bannerRef = useRef<HTMLDivElement>(null);
  // Drives the drifting gradient: it only runs while the banner is on screen.
  const onScreen = useInView(bannerRef, { amount: 0.2 });
  const rise = fadeUp(isMobile ? 8 : 14, 0.9);

  return (
    <section className="landing-section relative overflow-hidden l-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          ref={bannerRef}
          data-inview={onScreen}
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT}
          variants={{
            hidden: { opacity: 0, y: isMobile ? 10 : 18, scale: 0.99 },
            show: { opacity: 1, y: 0, scale: 1, transition: { duration: 1, ease: EASE, staggerChildren: 0.12, delayChildren: 0.3 } },
          }}
          className="landing-cta relative rounded-3xl p-8 sm:p-12 lg:p-14 overflow-hidden"
        >
          {/* Slow colour drift (transform-only radial gradients, no blur filter) */}
          <div className="landing-cta-drift" aria-hidden="true" />

          <div className="relative z-10 max-w-3xl mx-auto text-center space-y-5">
            <motion.div variants={rise} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-xs font-semibold text-indigo-200">
              <Sparkles size={14} className="text-indigo-300" aria-hidden="true" />
              <span>Transform Your Classroom Today</span>
            </motion.div>

            <motion.h2 variants={rise} className="landing-heading landing-h2 font-extrabold text-white">
              Make every learning experience count.
            </motion.h2>

            <motion.p variants={rise} className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Bring structured teaching, focused learning, and meaningful progress tracking together with Cognify.
            </motion.p>

            <motion.div variants={rise} className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => navigate("/register")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-semibold landing-btn-primary"
              >
                <span>Get Started Free</span>
                <ArrowRight size={18} className="landing-arrow" aria-hidden="true" />
              </button>

              <button
                onClick={() => navigate("/login")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-semibold bg-white/5 hover:bg-white/10 border border-white/15 hover:border-white/30 text-slate-100 transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] cursor-pointer"
              >
                <span>Explore Platform</span>
              </button>
            </motion.div>

            <motion.ul variants={rise} className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-300">
              {POINTS.map((p) => (
                <li key={p} className="flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-400" aria-hidden="true" />
                  <span>{p}</span>
                </li>
              ))}
            </motion.ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
