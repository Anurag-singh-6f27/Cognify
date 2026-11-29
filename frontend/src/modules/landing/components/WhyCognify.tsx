import { motion } from "framer-motion";
import {
  Link2,
  Tv,
  Activity,
  LineChart,
  UserCheck,
  CheckCircle,
  Sparkles,
} from "lucide-react";

export default function WhyCognify() {
  const differentiators = [
    {
      icon: Link2,
      title: "One Connected Ecosystem",
      description:
        "Teachers publish and manage curricula while students immediately receive sequential lessons without switching tools or learning fragmented interfaces.",
      accent: "text-indigo-600",
      bg: "bg-indigo-50",
      border: "border-indigo-100",
    },
    {
      icon: Tv,
      title: "Structured Video-Based Learning",
      description:
        "Embed video lectures from standard video platforms like YouTube with ordered index numbering, clean duration breakdowns, and uninterrupted playback.",
      accent: "text-purple-600",
      bg: "bg-purple-50",
      border: "border-purple-100",
    },
    {
      icon: Activity,
      title: "Transparent Progress Tracking",
      description:
        "Students track aggregate watch times and individual course completion percentages dynamically as lessons are marked completed.",
      accent: "text-cyan-600",
      bg: "bg-cyan-50",
      border: "border-cyan-100",
    },
    {
      icon: LineChart,
      title: "Actionable Engagement Analytics",
      description:
        "Teachers inspect visual segment bars displaying second-by-second watched, paused, and skipped lecture intervals for every single enrolled student.",
      accent: "text-violet-600",
      bg: "bg-violet-50",
      border: "border-violet-100",
    },
    {
      icon: UserCheck,
      title: "Simplified Enrollment Management",
      description:
        "Live student search lets instructors locate and onboard students into classes with single-click actions, instantly populating class rosters.",
      accent: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-100",
    },
  ];

  return (
    <section id="why" className="py-20 md:py-28 relative overflow-hidden bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full landing-badge text-xs font-semibold text-indigo-700 mb-4"
          >
            <Sparkles size={14} className="text-indigo-600" />
            <span>The Cognify Advantage</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="landing-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight"
          >
            What makes Cognify different?
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed font-normal"
          >
            Built around the realities of video instruction: making sure courses are easy to manage and student attention is genuinely tracked.
          </motion.p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {differentiators.map((diff, index) => {
            const Icon = diff.icon;
            return (
              <motion.div
                key={diff.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                whileHover={{ y: -3, transition: { duration: 0.4 } }}
                className="landing-glass-card rounded-2xl p-7 border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl ${diff.bg} ${diff.border} border flex items-center justify-center ${diff.accent} mb-5 shadow-sm`}>
                    <Icon size={24} />
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 landing-heading mb-2.5">
                    {diff.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {diff.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                  <CheckCircle size={14} />
                  <span>Platform Native</span>
                </div>
              </motion.div>
            );
          })}

          {/* Quick Highlight Box to balance 3x2 grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 5 * 0.08 }}
            whileHover={{ y: -3, transition: { duration: 0.4 } }}
            className="rounded-2xl p-7 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 text-white shadow-xl hover:shadow-2xl transition-shadow duration-200 flex flex-col justify-between cursor-default"
          >
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-indigo-200 block mb-3">
                No LMS Bloat
              </span>
              <h3 className="text-xl font-bold landing-heading mb-3 text-white">
                Focused purely on video learning and verified student retention.
              </h3>
              <p className="text-xs text-indigo-100/90 leading-relaxed">
                No overcomplicated plugins or brittle setup. Publish your course, add videos, invite students, and watch analytics unfold in real time.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-indigo-400/30 flex items-center justify-between text-xs font-medium text-indigo-200">
              <span>Ready in minutes</span>
              <span className="font-semibold text-white">100% Focused &rarr;</span>
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
}

