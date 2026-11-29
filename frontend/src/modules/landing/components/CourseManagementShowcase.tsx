import { motion } from "framer-motion";
import { Plus, Video, Users, Trash2, Play, CheckCircle2, Search } from "lucide-react";

export default function CourseManagementShowcase() {
  const sampleVideos = [
    { id: 1, title: "01. Introduction to State Machines & Reducers", duration: "14:20", url: "youtube.com/watch?v=..." },
    { id: 2, title: "02. Asynchronous Side Effects with Middleware", duration: "21:05", url: "youtube.com/watch?v=..." },
    { id: 3, title: "03. Real-Time Telemetry & WebSocket Synchronization", duration: "18:45", url: "youtube.com/watch?v=..." },
  ];

  return (
    <section id="teachers" className="py-20 md:py-28 relative overflow-hidden bg-white">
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
              <span>Educator Workflow</span>
            </div>

            <h2 className="landing-heading text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Create, curate and enroll in <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">minutes</span>.
            </h2>

            <p className="text-base text-slate-600 leading-relaxed font-normal">
              Managing complex video curricula shouldn't require clunky LMS overhead. Cognify provides teachers with intuitive creation wizards, seamless YouTube lecture ingestion, and instant student roster search.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 mt-0.5">
                  <Video size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Ordered Lesson Playlists</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Define sequence indices, preview embedded lectures, and reorder modules effortlessly.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 mt-0.5">
                  <Users size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Fast Student Roster Enrollment</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Instant name or email query allows teachers to onboard students with one click.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 mt-0.5">
                  <CheckCircle2 size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Centralized Course Tabs</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Overview, Videos, Students, Analytics, and Settings all grouped in one responsive view.</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Realistic Dashboard Preview Mockup */}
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
                  app.cognify.edu/teacher/course/42
                </div>
                <span className="text-[10px] text-indigo-600 font-semibold">Teacher Suite</span>
              </div>

              {/* Course Manage UI Preview */}
              <div className="bg-slate-900 rounded-2xl p-5 text-white">
                
                {/* Course Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-800">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Published Course</span>
                    <h3 className="text-lg font-bold text-white">Advanced Distributed Systems & Microservices</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Curriculum orchestration and video content</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-xs font-semibold text-white shadow-md">
                      <Plus size={14} /> Add Video
                    </button>
                  </div>
                </div>

                {/* Sub-Tabs */}
                <div className="flex items-center gap-2 mt-4 pb-3 border-b border-slate-800/80 text-xs overflow-x-auto">
                  <span className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 font-medium cursor-pointer">Overview</span>
                  <span className="px-3 py-1 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-semibold cursor-pointer shadow-sm">
                    Videos (3)
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 font-medium cursor-pointer">Students (28)</span>
                  <span className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 font-medium cursor-pointer">Analytics</span>
                </div>

                {/* Video Table List */}
                <div className="mt-4 space-y-2.5">
                  {sampleVideos.map((vid) => (
                    <div
                      key={vid.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 hover:border-slate-600 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                          <Play size={14} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">{vid.title}</p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">{vid.url}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-400 font-mono">{vid.duration}</span>
                        <div className="p-1 rounded text-slate-500 hover:text-red-400 cursor-pointer transition">
                          <Trash2 size={13} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Quick Add Video Pill Mockup */}
                <div className="mt-4 p-3 rounded-xl bg-slate-800/40 border border-dashed border-slate-700 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Search size={14} className="text-slate-500" />
                    <span>Paste YouTube URL to append next video index...</span>
                  </div>
                  <span className="text-indigo-400 font-medium">Order: #4</span>
                </div>

              </div>

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

