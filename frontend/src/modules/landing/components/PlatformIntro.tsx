import { motion } from "framer-motion";
import { EASE, VIEWPORT, fadeUp, stagger, revealOnView } from "../motion/presets";
import { useIsMobile } from "../motion/useIsMobile";
import { Sparkles, GraduationCap, Presentation } from "lucide-react";

const PANELS = [
  {
    key: "teacher",
    tile: "l-tile-indigo",
    dot: "bg-indigo-500",
    labelClass: "l-accent",
    Icon: Presentation,
    eyebrow: "Educator Suite",
    title: "Teacher Command Center",
    body: "Publish structured courses, order your video lectures, enroll students from a searchable roster, and review watch-segment timelines to see where students paused or skipped.",
    bullets: [
      "Add YouTube lectures to a course and set their order",
      "Searchable roster management and one-click student enrollment",
      "Segmented watch bars showing pauses, seeks, and skips",
    ],
    footer: "Educator Portal",
    cta: "Explore Workflow",
    from: -24,
  },
  {
    key: "student",
    tile: "l-tile-purple",
    dot: "bg-purple-500",
    labelClass: "l-fg-purple",
    Icon: GraduationCap,
    eyebrow: "Learner Suite",
    title: "Focused Student Hub",
    body: "Study in a distraction-free course player with lesson-by-lesson progress. Your dashboard tracks total watch time, course completion, and study streaks.",
    bullets: [
      "Clean theater mode with sequential lessons",
      "Progress recalculated across all your courses",
      "Aggregated watch time and study streaks",
    ],
    footer: "Student Portal",
    cta: "Explore Learning",
    from: 24,
  },
];

export default function PlatformIntro() {
  const isMobile = useIsMobile();
  const rise = fadeUp(isMobile ? 8 : 14);
  const bullet = fadeUp(isMobile ? 6 : 8);
  return (
    <section id="platform" className="landing-section relative overflow-hidden l-bg-2 border-y l-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header: badge, heading, copy reveal in sequence */}
        <motion.div {...revealOnView} variants={stagger(0.1)} className="text-center max-w-3xl mx-auto mb-12">
          <motion.div
            variants={rise}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full landing-badge text-xs font-semibold mb-3"
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>Platform Overview</span>
          </motion.div>

          <motion.h2 variants={rise} className="landing-heading landing-h2 font-extrabold l-text">
            Everything you need to <span className="landing-gradient-text">teach smarter</span> and learn better.
          </motion.h2>

          <motion.p variants={rise} className="mt-3 text-base sm:text-lg l-text-2 leading-relaxed">
            Cognify connects structured course delivery with focused student study. Teachers organize the
            curriculum and review engagement; students work through it at their own pace.
          </motion.p>
        </motion.div>

        {/* Teacher + student panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {PANELS.map(({ key, tile, dot, labelClass, Icon, eyebrow, title, body, bullets, footer, cta, from }, i) => (
            <motion.div
              key={key}
              initial="hidden"
              whileInView="show"
              viewport={VIEWPORT}
              variants={{
                hidden: { opacity: 0, x: isMobile ? 0 : Math.sign(from) * 14, y: isMobile ? 10 : 0 },
                show: { opacity: 1, x: 0, y: 0, transition: { duration: 0.9, ease: EASE, delay: isMobile ? 0 : i * 0.1, staggerChildren: 0.1, delayChildren: 0.3 } },
              }}
            >
              <div className="landing-lift landing-glass-card rounded-3xl p-7 sm:p-9 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-4 mb-5">
                    <div className={`landing-icon w-14 h-14 rounded-2xl ${tile} flex items-center justify-center shrink-0`}>
                      <Icon size={26} aria-hidden="true" />
                    </div>
                    <div>
                      <span className={`text-xs uppercase font-bold tracking-wider ${labelClass}`}>{eyebrow}</span>
                      <h3 className="text-xl sm:text-2xl font-bold l-text landing-heading">{title}</h3>
                    </div>
                  </div>

                  <p className="l-text-2 text-sm sm:text-base leading-relaxed mb-6">{body}</p>

                  <ul className="space-y-2.5 text-sm l-text-2 font-medium">
                    {bullets.map((b) => (
                      <motion.li key={b} variants={bullet} className="flex items-start gap-2.5">
                        <span className={`w-2 h-2 rounded-full ${dot} mt-1.5 shrink-0`} />
                        <span>{b}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-5 border-t l-border flex items-center justify-between text-xs">
                  <span className="font-semibold l-text-2">{footer}</span>
                  <a href="#showcase" className={`${labelClass} landing-link-nudge font-semibold inline-flex items-center gap-1`}>
                    {cta} &rarr;
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
