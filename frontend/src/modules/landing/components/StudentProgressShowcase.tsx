import { motion } from "framer-motion";
import { Clock, Award, BarChart3 } from "lucide-react";

export default function StudentProgressShowcase() {
  const coursesProgress = [
    { title: "Full-Stack React & Cloud Architecture", progress: 85, videosCompleted: 17, totalVideos: 20, watchTime: "12h 15m" },
    { title: "Modern TypeScript Deep Dive", progress: 60, videosCompleted: 6, totalVideos: 10, watchTime: "5h 40m" },
    { title: "PostgreSQL & Database Optimization", progress: 100, videosCompleted: 14, totalVideos: 14, watchTime: "9h 10m" },
  ];

  return (
    <section id="students" className="py-20 md:py-28 relative overflow-hidden bg-slate-50/70 border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          
          {/* Left Column: Realistic Dashboard Preview (Alternating layout) */}
          <motion.div
            initial={{ opacity: 0, x: -14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-70px" }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-7 order-2 lg:order-1"
          >
            <div className="rounded-3xl p-3 sm:p-4 bg-gradient-to-b from-slate-200/90 via-slate-100/60 to-white/95 shadow-2xl border border-slate-200/80">
              
              {/* Browser Bar */}
              <div className="flex items-center justify-between pb-3 px-2 border-b border-slate-200/60 mb-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="px-3 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] text-slate-500 font-mono">
                  app.cognify.edu/progress
                </div>
                <span className="text-[10px] text-purple-600 font-semibold">Student Portal</span>
              </div>

              {/* Progress UI View */}
              <div className="bg-slate-900 rounded-2xl p-5 text-white">
                
                {/* Stats Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                  <div className="bg-slate-800/80 border border-slate-700/70 rounded-xl p-3">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Watch Time</span>
                    <p className="text-base sm:text-lg font-bold text-white mt-1">27h 05m</p>
                  </div>
                  <div className="bg-slate-800/80 border border-slate-700/70 rounded-xl p-3">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Avg Completion</span>
                    <p className="text-base sm:text-lg font-bold text-cyan-400 mt-1">81%</p>
                  </div>
                  <div className="bg-slate-800/80 border border-slate-700/70 rounded-xl p-3">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Enrolled</span>
                    <p className="text-base sm:text-lg font-bold text-white mt-1">3 Courses</p>
                  </div>
                  <div className="bg-slate-800/80 border border-slate-700/70 rounded-xl p-3">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Completed</span>
                    <p className="text-base sm:text-lg font-bold text-emerald-400 mt-1">1 Course</p>
                  </div>
                </div>

                {/* Progress Details Table */}
                <div className="bg-slate-800/60 border border-slate-700/70 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3 text-xs text-slate-400 border-b border-slate-700/60 pb-2">
                    <span className="font-semibold text-slate-300">Course Breakdown</span>
                    <span>Progress %</span>
                  </div>

                  <div className="space-y-4">
                    {coursesProgress.map((course, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-white font-medium truncate max-w-[240px] sm:max-w-none">
                            {course.title}
                          </span>
                          <span className={`font-semibold ${course.progress === 100 ? "text-emerald-400" : "text-cyan-400"}`}>
                            {course.progress}%
                          </span>
                        </div>

                        {/* Progress line */}
                        <div className="w-full h-2 bg-slate-700/60 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              course.progress === 100
                                ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                                : "bg-gradient-to-r from-cyan-400 to-indigo-500 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
                            }`}
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span>{course.videosCompleted} / {course.totalVideos} videos finished</span>
                          <span>Watch: {course.watchTime}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          </motion.div>

          {/* Right Column: Context & Copy */}
          <motion.div
            initial={{ opacity: 0, x: 14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-70px" }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5 space-y-6 order-1 lg:order-2"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full landing-badge text-xs font-semibold text-purple-700">
              <span className="w-2 h-2 rounded-full bg-purple-600" />
              <span>Student Motivation</span>
            </div>

            <h2 className="landing-heading text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Real-time progress indicators that <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">drive completion</span>.
            </h2>

            <p className="text-base text-slate-600 leading-relaxed font-normal">
              Students stay engaged when progress is visible. Cognify continuously captures watched lessons, calculates percentage milestones, and summarizes total learning time so learners always know their next step.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0 mt-0.5">
                  <BarChart3 size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Per-Course Progress Metrics</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Automated percentage increments as students watch and complete sequential lectures.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0 mt-0.5">
                  <Clock size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Total Learning Duration</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Cumulative time logs across all enrolled classes provide immediate motivation.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0 mt-0.5">
                  <Award size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Finished Course Milestones</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Instant certification-ready completion indicators when 100% of material is covered.</p>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
