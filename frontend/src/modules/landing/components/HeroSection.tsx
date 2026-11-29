import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform, useMotionValue, useSpring, useInView } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  TrendingUp,
  Clock,
  Award,
  Play,
  Flame,
  BarChart3,
  Search,
  CalendarDays,
  Target,
} from "lucide-react";
import HeroScene from "../scene/HeroScene";
import CountUp from "./CountUp";
import { EASE, TRAVEL, fadeUp, stagger, headlineLine } from "../motion/presets";
import { useIsMobile } from "../motion/useIsMobile";

export default function HeroSection() {
  const navigate = useNavigate();
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [showScene, setShowScene] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const dashRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const finePointer = useRef(false);

  // Dashboard contents/counters/bars start when the preview is actually on screen.
  const dashInView = useInView(dashRef, { once: true, amount: 0.15 });
  // The WebGL scene only renders while the hero is visible.
  const heroVisible = useInView(sectionRef, { amount: 0 });

  // Pointer parallax: motion values + springs, so mouse movement never triggers a React render.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  // Heavier, slower springs than before: the page should follow the cursor, not chase it.
  const sx = useSpring(mx, { stiffness: 30, damping: 22, mass: 0.9 });
  const sy = useSpring(my, { stiffness: 30, damping: 22, mass: 0.9 });
  const sceneX = useTransform(sx, [-1, 1], [-6, 6]);
  const sceneY = useTransform(sy, [-1, 1], [-4, 4]);
  const cardAX = useTransform(sx, [-1, 1], [3, -3]);
  const cardAY = useTransform(sy, [-1, 1], [2, -2]);
  const cardBX = useTransform(sx, [-1, 1], [-3, 3]);
  const cardBY = useTransform(sy, [-1, 1], [-2, 2]);
  // Headline tilt: at most ~2deg, which is enough for the extrusion to read as real depth.
  const titleRotY = useTransform(sx, [-1, 1], [-2, 2]);
  const titleRotX = useTransform(sy, [-1, 1], [1.5, -1.5]);

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!finePointer.current || reducedMotion) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onPointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  // Subtle scroll-driven parallax for the dashboard presentation
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const mockupY = useTransform(scrollYProgress, [0, 1], [0, 20]);

  useEffect(() => {
    // Detect reduced motion preference
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", listener);

    finePointer.current = window.matchMedia("(pointer: fine)").matches;

    // Detect WebGL capability
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      setWebglSupported(Boolean(gl));
    } catch {
      setWebglSupported(false);
    }

    // Decorative 3D scene is desktop-only: don't mount a WebGL canvas where it is hidden.
    const desktop = window.matchMedia("(min-width: 1024px)");
    setShowScene(desktop.matches);
    const onDesktop = (e: MediaQueryListEvent) => setShowScene(e.matches);
    desktop.addEventListener("change", onDesktop);

    return () => {
      mediaQuery.removeEventListener("change", listener);
      desktop.removeEventListener("change", onDesktop);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      onPointerMove={isMobile ? undefined : onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative pt-28 pb-20 md:pt-36 md:pb-28 overflow-hidden landing-grid-pattern"
    >
      {/* Background ambient radial illumination */}
      <div className="landing-ambient-glow" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* CENTERED HERO HEADLINE & VALUE PROPOSITION */}
        <div className="max-w-4xl mx-auto text-center space-y-5 mb-12 sm:mb-14">

          {/* AI-Powered Badge */}
          <motion.div
            initial={{ opacity: 0, y: TRAVEL.sm }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full landing-badge text-xs font-bold tracking-wide uppercase"
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>Video-First Learning Platform</span>
          </motion.div>

          {/* Oversized Headline: shallow 3D extrusion (see .landing-3d in landing.css), tilt-up entrance, tiny pointer tilt */}
          <motion.div
            style={reducedMotion || isMobile ? undefined : { rotateX: titleRotX, rotateY: titleRotY, transformPerspective: 1100 }}
            className="will-change-transform"
          >
            <motion.h1
              initial="hidden"
              animate="show"
              variants={stagger(0.22, 0.3)}
              className="landing-heading landing-h1 font-extrabold l-text"
            >
              {/* Each line is two fixed chunks (no breaking inside a chunk on desktop), so the only possible break is
                  between them: "Transform the Way You / Learn." and "Learn Smarter with / Cognify." */}
              <span className="landing-line">
                <motion.span variants={headlineLine} className="block">
                  <span className="landing-3d landing-3d--solid lg:whitespace-nowrap" data-text="Transform the Way You">
                    <span className="landing-3d-face landing-3d-face--solid">Transform the Way You</span>
                  </span>{" "}
                  <span className="landing-3d landing-3d--solid lg:whitespace-nowrap" data-text="Learn.">
                    <span className="landing-3d-face landing-3d-face--solid">Learn.</span>
                  </span>
                </motion.span>
              </span>
              <span className="landing-line">
                <motion.span variants={headlineLine} className="block">
                  <span className="landing-3d landing-3d--grad lg:whitespace-nowrap" data-text="Learn Smarter with">
                    <span className="landing-3d-face landing-gradient-text landing-gradient-anim">Learn Smarter with</span>
                  </span>{" "}
                  <span className="landing-3d landing-3d--grad lg:whitespace-nowrap" data-text="Cognify.">
                    <span className="landing-3d-face landing-gradient-text landing-gradient-anim">Cognify.</span>
                  </span>
                </motion.span>
              </span>
            </motion.h1>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: isMobile ? TRAVEL.sm : TRAVEL.md }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.95, ease: EASE }}
            className="text-base sm:text-lg md:text-xl l-text-2 max-w-2xl mx-auto font-normal leading-relaxed"
          >
            Turn video lectures into structured courses. Teachers see how each lesson is actually watched, and students get a focused place to study and track their progress.
          </motion.p>

          {/* Call to Actions */}
          <motion.div
            initial="hidden"
            animate="show"
            variants={stagger(0.12, 1.15)}
            className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5"
          >
            <motion.div variants={fadeUp(isMobile ? TRAVEL.sm : TRAVEL.md)} className="w-full sm:w-auto">
              <button
                onClick={() => navigate("/register")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl font-bold text-base landing-btn-primary group"
              >
                <span>Start Learning Free</span>
                <ArrowRight size={18} className="landing-arrow" />
              </button>
            </motion.div>

            <motion.div variants={fadeUp(isMobile ? TRAVEL.sm : TRAVEL.md)} className="w-full sm:w-auto">
              <a
                href="#showcase"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-semibold landing-btn-secondary text-sm"
              >
                <span>Explore Platform Tour</span>
              </a>
            </motion.div>
          </motion.div>

          {/* Capabilities (no unverified statistics) */}
          <motion.ul
            initial="hidden"
            animate="show"
            variants={stagger(0.1, 1.45)}
            className="pt-2 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm l-muted font-medium"
          >
            {["YouTube lessons in sequence", "Per-lesson watch tracking", "Separate teacher and student portals"].map((item) => (
              <motion.li key={item} variants={fadeUp(TRAVEL.sm)} className="flex items-center gap-2">
                <CheckCircle2 size={15} className="l-fg-ok shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </motion.li>
            ))}
          </motion.ul>

        </div>

        {/* FULL PRODUCT DASHBOARD SHOWCASE (Accurately reflecting Cognify's actual student dashboard) */}
        <div className="relative max-w-5xl mx-auto pt-6 sm:pt-8">

          {/* DECORATIVE 3D SCENE: desktop only, sits behind the dashboard and never intercepts input */}
          {showScene && webglSupported && (
            <motion.div
              aria-hidden="true"
              style={reducedMotion ? undefined : { x: sceneX, y: sceneY }}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 0.7, scale: 1 }}
              transition={{ duration: 1.6, delay: 1.3, ease: EASE }}
              className="absolute -top-28 -right-24 xl:-right-44 w-48 h-48 xl:w-56 xl:h-56 z-0 pointer-events-none"
            >
              <HeroScene reducedMotion={reducedMotion} paused={!heroVisible} />
            </motion.div>
          )}

          {/* MAIN DASHBOARD CONTAINER */}
          <motion.div
            ref={dashRef}
            initial={{ opacity: 0, scale: 0.985, y: isMobile ? TRAVEL.md : TRAVEL.lg + 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.9, ease: EASE }}
            className="relative z-10"
          >
            <motion.div
              style={reducedMotion || isMobile ? {} : { y: mockupY }}
              className="relative rounded-3xl p-3 sm:p-5 landing-frame"
            >
              {/* Top Browser Chrome Bar */}
              <div className="flex items-center justify-between pb-3 px-2 border-b l-border mb-3.5">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="hidden sm:flex items-center gap-1.5 ml-3 px-3 py-1 rounded-md landing-addr text-[11px] font-mono">
                    <Search size={11} className="l-muted" />
                    <span className="text-emerald-500 font-bold">●</span> app.cognify.edu/courses
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider landing-badge px-2.5 py-0.5 rounded-full">
                    Sample data
                  </span>
                </div>
              </div>

              {/* Inner Dashboard Body with Real SaaS Depth */}
              <div data-inview={dashInView} className="landing-dash bg-slate-900 rounded-2xl p-4 sm:p-6 text-white shadow-inner border border-slate-800/80">

                {/* Dashboard Hero Banner (Matching Student Dashboard.tsx Gradient Hero) */}
                <div className="relative overflow-hidden rounded-2xl p-5 mb-5 bg-gradient-to-r from-indigo-600 via-indigo-700 to-cyan-600 shadow-lg shadow-indigo-500/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="relative z-10 min-w-0">
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                      Good morning
                    </span>
                    <h3 className="text-lg sm:text-2xl font-bold tracking-tight text-white mt-0.5">
                      Welcome back, Alex
                    </h3>
                    <p className="text-xs sm:text-sm text-indigo-100/90 mt-1 max-w-xl">
                      You have 2 courses in progress. Complete Lesson 4 to keep your study momentum!
                    </p>
                  </div>

                  <button
                    onClick={() => navigate("/login")}
                    className="relative z-10 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-700 text-xs sm:text-sm font-semibold shadow-md hover:bg-slate-50 transition shrink-0 self-start sm:self-auto cursor-pointer"
                  >
                    <Play size={14} fill="currentColor" />
                    <span>Continue: Cloud Architecture</span>
                    <ArrowRight size={14} />
                  </button>
                </div>

                {/* 4 Telemetry Stat Cards Matching Cognify's Actual Metric Pipeline */}
                <div className="landing-stats grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                  <div className="bg-slate-800/70 border border-slate-700/60 rounded-xl p-3.5 transition-colors hover:bg-slate-800">
                    <div className="flex items-center justify-between text-slate-400 mb-1.5">
                      <span className="text-[11px] font-medium">Enrolled Courses</span>
                      <BookOpen size={16} className="text-purple-400" />
                    </div>
                    <p className="text-lg font-bold text-white">
                      <CountUp to={4} start={dashInView} delay={0.45} duration={0.9} format={(v) => `${Math.round(v)} Active`} />
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">2 in progress · 2 done</p>
                  </div>

                  <div className="bg-slate-800/70 border border-slate-700/60 rounded-xl p-3.5 transition-colors hover:bg-slate-800">
                    <div className="flex items-center justify-between text-slate-400 mb-1.5">
                      <span className="text-[11px] font-medium">Avg Completion</span>
                      <GraduationCap size={16} className="text-emerald-400" />
                    </div>
                    <p className="text-lg font-bold text-emerald-400">
                      <CountUp to={76} start={dashInView} delay={0.5} format={(v) => `${Math.round(v)}%`} />
                    </p>
                    <div className="w-full bg-slate-700/60 h-1.5 rounded-full overflow-hidden mt-2">
                      <div className="landing-grow bg-emerald-400 h-full w-[76%]" />
                    </div>
                  </div>

                  <div className="bg-slate-800/70 border border-slate-700/60 rounded-xl p-3.5 transition-colors hover:bg-slate-800">
                    <div className="flex items-center justify-between text-slate-400 mb-1.5">
                      <span className="text-[11px] font-medium">Learning Time</span>
                      <Clock size={16} className="text-cyan-400" />
                    </div>
                    <p className="text-lg font-bold text-white">
                      <CountUp to={1122} start={dashInView} delay={0.55} duration={1.4} format={(v) => `${Math.floor(Math.round(v) / 60)}h ${String(Math.round(v) % 60).padStart(2, "0")}m`} />
                    </p>
                    <p className="text-[10px] text-cyan-400 mt-1 flex items-center gap-1">
                      <TrendingUp size={11} /> Total watch time
                    </p>
                  </div>

                  <div className="bg-slate-800/70 border border-slate-700/60 rounded-xl p-3.5 transition-colors hover:bg-slate-800">
                    <div className="flex items-center justify-between text-slate-400 mb-1.5">
                      <span className="text-[11px] font-medium">Study Planner Goal</span>
                      <Target size={16} className="text-indigo-400" />
                    </div>
                    <p className="text-lg font-bold text-white">
                      <CountUp to={8} start={dashInView} delay={0.6} duration={1} format={(v) => `${Math.round(v)}h / 10h`} />
                    </p>
                    <p className="text-[10px] text-indigo-300 mt-1 flex items-center gap-1">
                      <CalendarDays size={11} /> 80% weekly goal met
                    </p>
                  </div>
                </div>

                {/* In-Progress Curriculum Course Preview */}
                <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 sm:p-5 relative overflow-hidden transition-all duration-200 hover:border-slate-600">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <div className="flex items-start sm:items-center gap-3.5">
                      <div className="w-12 h-12 rounded-xl bg-indigo-600/25 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 shadow-sm">
                        <BookOpen size={22} />
                      </div>
                      <div>
                        <span className="text-[10px] text-cyan-400 font-semibold uppercase tracking-wider block">
                          Active Curriculum
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-white">
                          Full-Stack React & Cloud Architecture
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Lesson 4: State Management Patterns &middot; 18 of 23 lessons completed
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-bold text-cyan-300 bg-cyan-950/70 border border-cyan-800/60 px-3 py-1 rounded-lg shadow-xs self-start sm:self-auto">
                      <CountUp to={78} start={dashInView} delay={0.7} duration={1.2} format={(v) => `${Math.round(v)}% complete`} />
                    </span>
                  </div>

                  {/* Progress Bar Container with Glow */}
                  <div className="w-full h-2.5 bg-slate-700/50 rounded-full overflow-hidden p-0.5">
                    <div
                      className="landing-grow h-full rounded-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500 shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                      style={{ width: "78%" }}
                    />
                  </div>
                </div>

              </div>

              {/* FLOATING NOTIFICATION CARDS: outer = pointer parallax, middle = entrance, inner = CSS float */}
              <motion.div
                style={reducedMotion || isMobile ? undefined : { x: cardAX, y: cardAY }}
                className="absolute -bottom-5 left-2 sm:-left-6 z-20 max-w-[240px]"
              >
                <motion.div
                  initial={{ opacity: 0, x: -12, y: 8 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ duration: 1, delay: 1.7, ease: EASE }}
                >
                  <div className="landing-float landing-float-card rounded-2xl p-3 sm:p-3.5 flex items-center gap-3">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl l-tile-ok flex items-center justify-center shrink-0">
                      <CheckCircle2 size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-bold l-text leading-tight">Lesson completed</p>
                      <p className="text-[11px] l-muted leading-tight mt-0.5">State Management Patterns</p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              <motion.div
                style={reducedMotion || isMobile ? undefined : { x: cardBX, y: cardBY }}
                className="absolute -top-8 sm:-top-5 right-2 sm:-right-4 z-20"
              >
                <motion.div
                  initial={{ opacity: 0, x: 12, y: -8 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ duration: 1, delay: 1.9, ease: EASE }}
                >
                  <div className="landing-float landing-float-card rounded-2xl px-3.5 py-2 flex items-center gap-2.5" style={{ ["--float-delay" as string]: "0.8s" }}>
                    <div className="w-7 h-7 rounded-lg l-tile-warn flex items-center justify-center">
                      <Flame size={15} />
                    </div>
                    <div>
                      <p className="text-xs font-bold l-text leading-tight">7-day streak</p>
                      <p className="text-[10px] l-accent font-semibold leading-tight">Keep it going!</p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>

            </motion.div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}