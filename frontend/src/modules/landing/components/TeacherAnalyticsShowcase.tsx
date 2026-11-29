import { motion } from "framer-motion";
import { TrendingUp, CheckCircle2, Pause, SkipForward } from "lucide-react";

export default function TeacherAnalyticsShowcase() {
  return (
    <section id="curriculum" className="py-20 md:py-28 relative overflow-hidden bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          
          {/* Left Column: Context & Copy */}
          <motion.div
            initial={{ opacity: 0, x: -14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-70px" }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full landing-badge text-xs font-semibold text-indigo-700">
              <span className="w-2 h-2 rounded-full bg-indigo-600" />
              <span>Deep Retention Insights</span>
            </div>

            <h2 className="landing-heading text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Actionable video analytics with <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-800 bg-clip-text text-transparent">second-by-second</span> heatmaps.
            </h2>

            <p className="text-base text-slate-600 leading-relaxed font-normal">
              Forget guessing whether your students actually understood the lesson. Cognify’s unique segment analysis records watched, paused, and skipped timeline intervals for every enrolled learner.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 mt-0.5">
                  <TrendingUp size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Drill-Down Student Telemetry</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Inspect individual student watch behavior: exact timestamps, repeated sections, and total watch seconds.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 mt-0.5">
                  <Pause size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Pause & Skip Frequency</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Identify lecture sections where students pause frequently or skip ahead to optimize your pedagogy.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 mt-0.5">
                  <CheckCircle2 size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Verified Course Completion</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Verify true curriculum mastery before certifying or accrediting students.</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Realistic Segment Bar Analytics Preview */}
          <motion.div
            initial={{ opacity: 0, x: 14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-70px" }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-7"
          >
            <div className="rounded-3xl p-3 sm:p-4 bg-gradient-to-b from-slate-200/90 via-slate-100/60 to-white/95 shadow-2xl border border-slate-200/80">
              
              {/* Browser bar */}
              <div className="flex items-center justify-between pb-3 px-2 border-b border-slate-200/60 mb-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="px-3 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] text-slate-500 font-mono">
                  app.cognify.edu/teacher/course/42/student/104
                </div>
                <span className="text-[10px] text-indigo-600 font-semibold">Live Analytics</span>
              </div>

              {/* Student Analytics Deep Dive UI */}
              <div className="bg-slate-900 rounded-2xl p-5 text-white">
                
                {/* Header Profile */}
                <div className="flex items-center gap-3.5 pb-4 border-b border-slate-800">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-sm font-bold shadow-md">
                    S
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>Sarah Jenkins</span>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                        89% Complete
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400">sarah.j@example.com • Distributed Systems & Microservices</p>
                  </div>
                </div>

                {/* Video Breakdown Mockup with Segment Bar */}
                <div className="mt-4 p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Video 02</span>
                      <h4 className="text-sm font-semibold text-white">Asynchronous Side Effects with Middleware</h4>
                    </div>
                    <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                      <CheckCircle2 size={13} /> Completed
                    </span>
                  </div>

                  {/* Segment Bar Visualization */}
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5 font-mono">
                      <span>00:00</span>
                      <span className="text-indigo-400">Watched: 18m 30s / 21m 05s</span>
                      <span>21:05</span>
                    </div>

                    {/* Segment track */}
                    <div className="w-full h-4 bg-slate-700/60 rounded-lg overflow-hidden flex relative p-0.5 gap-0.5">
                      <div className="h-full bg-indigo-500 rounded-sm w-[45%]" title="Watched (00:00 - 09:30)" />
                      <div className="h-full bg-rose-500/80 rounded-sm w-[8%]" title="Skipped (09:30 - 11:15)" />
                      <div className="h-full bg-indigo-500 rounded-sm w-[35%]" title="Watched (11:15 - 18:35)" />
                      <div className="h-full bg-slate-600 rounded-sm w-[12%]" title="Unwatched (18:35 - 21:05)" />
                    </div>

                    {/* Segment legend */}
                    <div className="flex items-center gap-4 mt-2 text-[10px] text-slate-400">
                      <div className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-indigo-500" />
                        <span>Watched</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-rose-500" />
                        <span>Skipped</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-slate-600" />
                        <span>Unwatched</span>
                      </div>
                    </div>
                  </div>

                  {/* Interaction Stats */}
                  <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-700/60 text-center">
                    <div className="p-2 rounded-lg bg-slate-800/60">
                      <span className="text-[10px] text-slate-400 block">Completion</span>
                      <span className="text-xs font-bold text-white">88%</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-800/60">
                      <span className="text-[10px] text-slate-400 block">Watched</span>
                      <span className="text-xs font-bold text-white">18m 30s</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-800/60">
                      <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                        <Pause size={10} /> Pauses
                      </span>
                      <span className="text-xs font-bold text-white">4</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-800/60">
                      <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                        <SkipForward size={10} /> Skips
                      </span>
                      <span className="text-xs font-bold text-white">1</span>
                    </div>
                  </div>

                </div>

              </div>

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
