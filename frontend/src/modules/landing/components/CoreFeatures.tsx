import { motion } from "framer-motion";
import { BookOpen, PlayCircle, BarChart2, LineChart, Sparkles } from "lucide-react";

export default function CoreFeatures() {
  const features = [
    {
      id: "course-mgmt",
      title: "Smart Course Management",
      category: "Content Pipeline",
      description:
        "Orchestrate curricula with intuitive ordering, YouTube video linking, and streamlined multi-student enrollment controls.",
      icon: BookOpen,
      gradient: "from-indigo-600 to-blue-500",
      accentBg: "bg-indigo-50",
      accentBorder: "border-indigo-100",
      accentText: "text-indigo-600",
      glowColor: "rgba(99, 102, 241, 0.15)",
    },
    {
      id: "interactive-video",
      title: "Interactive Video Learning",
      category: "Learner Experience",
      description:
        "Distraction-free theater player with dynamic lesson playlists, duration breakdowns, and active progress tracking.",
      icon: PlayCircle,
      gradient: "from-purple-600 to-indigo-500",
      accentBg: "bg-purple-50",
      accentBorder: "border-purple-100",
      accentText: "text-purple-600",
      glowColor: "rgba(147, 51, 234, 0.15)",
    },
    {
      id: "progress-tracking",
      title: "Student Progress Tracking",
      category: "Retention & Goals",
      description:
        "Real-time visual progress bars, aggregate watch durations, completed module statistics, and personalized progress views.",
      icon: BarChart2,
      gradient: "from-cyan-500 to-blue-600",
      accentBg: "bg-cyan-50",
      accentBorder: "border-cyan-100",
      accentText: "text-cyan-600",
      glowColor: "rgba(6, 182, 212, 0.15)",
    },
    {
      id: "teacher-analytics",
      title: "Teacher Analytics",
      category: "Instructional Insights",
      description:
        "Granular student watch-time analysis with segmented playback heatmaps showing seeks, pauses, and skipped lecture sections.",
      icon: LineChart,
      gradient: "from-violet-600 to-fuchsia-600",
      accentBg: "bg-violet-50",
      accentBorder: "border-violet-100",
      accentText: "text-violet-600",
      glowColor: "rgba(139, 92, 246, 0.15)",
    },
  ];

  return (
    <section id="features" className="py-20 md:py-28 relative overflow-hidden bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full landing-badge text-xs font-semibold text-indigo-700 mb-4"
          >
            <Sparkles size={14} className="text-indigo-600" />
            <span>Core Capabilities</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="landing-heading text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight"
          >
            Built for modern online education
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed font-normal"
          >
            A tailored toolkit designed to turn video lectures into measurable, high-retention learning milestones.
          </motion.p>
        </div>

        {/* 4 Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -3, transition: { duration: 0.4 } }}
                className="landing-glass-card rounded-2xl p-7 flex flex-col justify-between group relative overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300"
              >
                {/* Glow accent on hover */}
                <div
                  className="absolute -top-12 -right-12 w-28 h-28 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ background: feature.glowColor }}
                />

                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-12 h-12 rounded-xl ${feature.accentBg} ${feature.accentBorder} border flex items-center justify-center ${feature.accentText} shadow-sm group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon size={24} />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      0{index + 1}
                    </span>
                  </div>

                  <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 block mb-1">
                    {feature.category}
                  </span>

                  <h3 className="text-lg font-bold text-slate-900 landing-heading mb-2.5">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100/80 flex items-center text-xs font-semibold text-slate-500 group-hover:text-indigo-600 transition-colors">
                  <span>Learn more</span>
                  <span className="ml-1 transition-transform group-hover:translate-x-1">&rarr;</span>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

