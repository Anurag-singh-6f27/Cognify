import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { EASE, VIEWPORT, fadeUp, stagger, revealOnView } from "../motion/presets";
import { useIsMobile } from "../motion/useIsMobile";
import type { KeyboardEvent } from "react";
import {
  BookOpen,
  PlayCircle,
  BarChart2,
  Layers,
  Sparkles,
  Plus,
  CheckCircle2,
  Clock,
  Video,
  Users,
  Search,
  Pause,
  SkipForward,
  Trash2,
  Play,
  TrendingUp,
  ArrowRight,
} from "lucide-react";

type ShowcaseTab = "courses" | "learning" | "analytics";

const TABS = [
  {
    id: "courses" as ShowcaseTab,
    label: "Course Management",
    icon: BookOpen,
    badge: "Educator Suite",
    tagline: "Publish Curricula & Organize Sequential Videos",
    description:
      "Manage course structure, attach YouTube video lectures in a set order, and enroll students from a searchable roster.",
    previewPath: "app.cognify.edu/teacher/course/42",
    bullets: [
      { icon: Video, title: "Sequential Video Ingestion", desc: "Attach YouTube lectures with ordered index numbering." },
      { icon: Users, title: "Searchable Roster", desc: "Find and enroll students by email." },
      { icon: CheckCircle2, title: "Centralized Management", desc: "Overview, Videos, Students, and Analytics tabs in one place." },
    ],
  },
  {
    id: "learning" as ShowcaseTab,
    label: "Student Learning",
    icon: PlayCircle,
    badge: "Student Hub",
    tagline: "Distraction-Free Theater Player & Lesson Queue",
    description:
      "A clean video learning environment with lesson-by-lesson navigation, cumulative watch time, and completion progress.",
    previewPath: "app.cognify.edu/course/42",
    bullets: [
      { icon: Play, title: "Theater Player", desc: "Distraction-free viewer that moves through lessons in order." },
      { icon: Clock, title: "Cumulative Watch Time", desc: "Total learning time across your enrolled courses." },
      { icon: TrendingUp, title: "Progress Bars", desc: "Completion percentage updates as you finish lessons." },
    ],
  },
  {
    id: "analytics" as ShowcaseTab,
    label: "Video Analytics",
    icon: BarChart2,
    badge: "Watch Analytics",
    tagline: "Per-Student Playback Timelines",
    description:
      "Drill into a student to see a timeline of watched spans, skipped intervals, and pause points for each lecture.",
    previewPath: "app.cognify.edu/teacher/course/42/student/104",
    bullets: [
      { icon: TrendingUp, title: "Segment Timeline Bars", desc: "Color-coded watched vs. skipped video intervals." },
      { icon: Pause, title: "Pause & Seek Counts", desc: "See how often a student paused or jumped around a lecture." },
      { icon: CheckCircle2, title: "Engagement Check", desc: "See how much of each lecture a student actually watched." },
    ],
  },
];

/* Previews are plain functions so each tab always renders its own mockup. */
const CoursesPreview = () => (
                      <div className="bg-slate-900 rounded-2xl p-4 sm:p-5 text-white space-y-3.5">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-800">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Course Management</span>
                            <h4 className="text-sm sm:text-base font-bold text-white">Full-Stack Cloud Architecture & Distributed APIs</h4>
                            <p className="text-xs text-slate-400 mt-0.5">3 lessons published • 42 enrolled learners</p>
                          </div>
                          <button className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-xs font-semibold text-white shadow-sm shrink-0">
                            <Plus size={13} /> Add Video
                          </button>
                        </div>

                        {/* Course Tabs Mockup */}
                        <div className="flex items-center gap-2 pb-1 border-b border-slate-800/80 text-xs overflow-x-auto">
                          <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 font-medium text-[11px]">Overview</span>
                          <span className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-semibold text-[11px] shadow-sm">
                            Videos (3)
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 font-medium text-[11px]">Students (42)</span>
                          <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 font-medium text-[11px]">Analytics</span>
                        </div>

                        {/* Video Playlist Rows */}
                        <div className="space-y-2">
                          <div className="landing-hoverrow p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2.5">
                              <div className="w-6 h-6 rounded-md bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                                <Play size={12} />
                              </div>
                              <div>
                                <p className="font-semibold text-white text-xs">01. Distributed Consensus & Raft Protocol</p>
                                <p className="text-[10px] text-slate-400 font-mono">youtube.com/watch?v=raft_intro</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <span className="text-slate-400 font-mono text-[11px]">18:24</span>
                              <div className="p-1 rounded text-slate-500 hover:text-red-400 cursor-pointer">
                                <Trash2 size={12} />
                              </div>
                            </div>
                          </div>

                          <div className="landing-hoverrow p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2.5">
                              <div className="w-6 h-6 rounded-md bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                                <Play size={12} />
                              </div>
                              <div>
                                <p className="font-semibold text-white text-xs">02. Event-Driven Architecture with Kafka Streams</p>
                                <p className="text-[10px] text-slate-400 font-mono">youtube.com/watch?v=kafka_stream</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <span className="text-slate-400 font-mono text-[11px]">22:15</span>
                              <div className="p-1 rounded text-slate-500 hover:text-red-400 cursor-pointer">
                                <Trash2 size={12} />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Quick Add Video Bar */}
                        <div className="p-2.5 rounded-xl bg-slate-800/40 border border-dashed border-slate-700 flex items-center justify-between text-xs text-slate-400">
                          <div className="flex items-center gap-2">
                            <Search size={13} className="text-slate-500" />
                            <span className="text-[11px]">Paste YouTube URL to append video...</span>
                          </div>
                          <span className="text-indigo-400 font-medium text-[11px]">Order: #3</span>
                        </div>
                      </div>
);

const LearningPreview = () => (
                      <div className="bg-slate-900 rounded-2xl p-4 sm:p-5 text-white space-y-3.5">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                          {/* Player Frame */}
                          <div className="lg:col-span-8 bg-slate-950 rounded-xl overflow-hidden border border-slate-800 relative flex flex-col justify-between min-h-[200px] p-4">
                            <div className="flex items-center justify-between text-[11px] text-slate-400">
                              <span className="text-cyan-400 font-semibold">Playing Lesson 3</span>
                              <span>HD 1080p • Theater Player</span>
                            </div>
                            <div className="text-center py-3">
                              <div className="w-11 h-11 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 mx-auto flex items-center justify-center text-white shadow-lg mb-1.5">
                                <PlayCircle size={22} />
                              </div>
                              <h5 className="text-xs sm:text-sm font-bold text-white">Building High-Performance GraphQL Services</h5>
                              <p className="text-[10px] text-slate-400 mt-0.5">Duration: 19:45 • Lesson progress</p>
                            </div>
                            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                              <div className="landing-grow bg-gradient-to-r from-cyan-400 to-indigo-500 h-full w-[65%]" />
                            </div>
                          </div>

                          {/* Playlist Sidebar */}
                          <div className="lg:col-span-4 bg-slate-800/70 border border-slate-700/70 rounded-xl p-2.5 space-y-1.5">
                            <span className="text-xs font-bold text-slate-300 block mb-1">Lesson Queue</span>
                            <div className="p-2 rounded-lg bg-indigo-600/30 border border-indigo-500/40 text-xs">
                              <p className="font-semibold text-white text-[11px]">3. Building GraphQL Services</p>
                              <p className="text-[10px] text-cyan-300">In Progress • 65%</p>
                            </div>
                            <div className="p-2 rounded-lg bg-slate-800 text-xs text-slate-300">
                              <p className="font-semibold text-[11px]">4. Caching & Edge Resolution</p>
                              <p className="text-[10px] text-slate-400">Next Up • 14:10</p>
                            </div>
                            <div className="p-2 rounded-lg bg-slate-800 text-xs text-slate-400">
                              <p className="font-semibold text-[11px]">5. Schema Federation</p>
                              <p className="text-[10px] text-slate-500">26:00</p>
                            </div>
                          </div>
                        </div>

                        {/* Aggregate Metrics Bar */}
                        <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-slate-800 text-center text-xs">
                          <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-700/60">
                            <span className="text-[10px] text-slate-400 block">Overall Progress</span>
                            <span className="text-xs sm:text-sm font-bold text-cyan-400">78%</span>
                          </div>
                          <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-700/60">
                            <span className="text-[10px] text-slate-400 block">Watch Duration</span>
                            <span className="text-xs sm:text-sm font-bold text-white">18h 42m</span>
                          </div>
                          <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-700/60">
                            <span className="text-[10px] text-slate-400 block">Active Streak</span>
                            <span className="text-xs sm:text-sm font-bold text-emerald-400">7 Days</span>
                          </div>
                        </div>
                      </div>
);

const AnalyticsPreview = () => (
                      <div className="bg-slate-900 rounded-2xl p-4 sm:p-5 text-white space-y-3.5">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pb-2.5 border-b border-slate-800">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-xs">
                              D
                            </div>
                            <div>
                              <h4 className="text-xs sm:text-sm font-bold text-white">David Chen (david.chen@edu.com)</h4>
                              <p className="text-[10px] text-slate-400">Cloud Architecture & Distributed APIs</p>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 w-fit">
                            92% watched
                          </span>
                        </div>

                        {/* Video Breakdown */}
                        <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-white text-[11px]">Video 03: Event-Driven Kafka Microservices</span>
                            <span className="text-indigo-400 font-mono text-[10px]">19m 45s Total</span>
                          </div>

                          {/* Segment Heatmap Track */}
                          <div>
                            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1 font-mono">
                              <span>00:00</span>
                              <span className="text-indigo-400">Watched: 18m 10s / 19m 45s</span>
                              <span>19:45</span>
                            </div>

                            <div className="w-full h-3.5 bg-slate-700/60 rounded-lg overflow-hidden flex relative p-0.5 gap-0.5">
                              <div className="landing-grow h-full bg-indigo-500 rounded-sm w-[52%]" title="Watched (00:00 - 10:15)" />
                              <div className="landing-grow h-full bg-rose-500/85 rounded-sm w-[6%]" title="Skipped (10:15 - 11:25)" />
                              <div className="landing-grow h-full bg-indigo-500 rounded-sm w-[38%]" title="Watched (11:25 - 18:50)" />
                              <div className="landing-grow h-full bg-slate-600 rounded-sm w-[4%]" title="Unwatched (18:50 - 19:45)" />
                            </div>

                            {/* Legend */}
                            <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-400">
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

                          {/* Telemetry Stats */}
                          <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-700/60 text-center text-xs">
                            <div className="p-1.5 rounded bg-slate-800/80">
                              <span className="text-[10px] text-slate-400 block">Watch Duration</span>
                              <span className="font-bold text-white text-[11px]">18m 10s</span>
                            </div>
                            <div className="p-1.5 rounded bg-slate-800/80">
                              <span className="text-[10px] text-slate-400 block">Completion</span>
                              <span className="font-bold text-emerald-400 text-[11px]">92%</span>
                            </div>
                            <div className="p-1.5 rounded bg-slate-800/80">
                              <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                                <Pause size={9} /> Pauses
                              </span>
                              <span className="font-bold text-white text-[11px]">3</span>
                            </div>
                            <div className="p-1.5 rounded bg-slate-800/80">
                              <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                                <SkipForward size={9} /> Skips
                              </span>
                              <span className="font-bold text-white text-[11px]">1</span>
                            </div>
                          </div>
                        </div>
                      </div>
);

const PREVIEWS: Record<ShowcaseTab, () => JSX.Element> = {
  courses: CoursesPreview,
  learning: LearningPreview,
  analytics: AnalyticsPreview,
};

export default function ProductShowcase() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("courses");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isMobile = useIsMobile();
  const rise = fadeUp(isMobile ? 8 : 14);
  // Charts/bars/blocks in the previews animate the first time this section is actually seen.
  const sectionRef = useRef<HTMLElement>(null);
  const seen = useInView(sectionRef, { once: true, amount: 0.25 });
  const currentTab = TABS.find((t) => t.id === activeTab)!;

  // WAI-ARIA tabs: arrows/Home/End move between tabs and focus follows.
  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (index + TABS.length - 1) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    else return;
    e.preventDefault();
    setActiveTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="showcase" ref={sectionRef} data-inview={seen} className="landing-section relative overflow-hidden l-bg border-t l-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <motion.div {...revealOnView} variants={stagger(0.1)} className="text-center max-w-2xl mx-auto mb-8 md:mb-10">
          <motion.div variants={rise} className="inline-flex items-center gap-2 px-3 py-1 rounded-full landing-badge text-xs font-semibold mb-2.5">
            <Sparkles size={13} aria-hidden="true" />
            <span>Interactive Platform Tour</span>
          </motion.div>
          <motion.h2 variants={rise} className="landing-heading landing-h2 font-extrabold l-text">Built for genuine learning outcomes</motion.h2>
          <motion.p variants={rise} className="mt-2 text-sm sm:text-base l-text-2 leading-relaxed">
            Explore the core pillars of teacher control and student focus across Cognify.
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* LEFT: tabs + description */}
          <motion.div
            initial={{ opacity: 0, x: isMobile ? 0 : -14, y: isMobile ? 10 : 0 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.9, ease: EASE }}
            className="lg:col-span-5 flex flex-col gap-3.5"
          >
            <div
              className="flex p-1.5 rounded-2xl l-card gap-1.5 overflow-x-auto no-scrollbar"
              role="tablist"
              aria-label="Product Showcase Categories"
            >
              {TABS.map((tab, i) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={isActive}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => onTabKeyDown(e, i)}
                    className="landing-tab flex-1 min-w-[132px] sm:min-w-0 flex items-center justify-center gap-1.5 py-2.5 px-2.5 xl:px-3 rounded-xl text-xs xl:text-[13px] font-semibold whitespace-nowrap"
                  >
                    <Icon size={14} className="shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div
              key={currentTab.id}
              className="landing-fade-in landing-glass-card rounded-2xl p-5 sm:p-6 flex-1 flex flex-col justify-between"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider l-accent block mb-2">
                  {currentTab.badge}
                </span>
                <h3 className="text-lg sm:text-xl font-bold l-text landing-heading mb-2 leading-snug">
                  {currentTab.tagline}
                </h3>
                <p className="text-sm l-text-2 leading-relaxed mb-4">{currentTab.description}</p>

                <ul className="space-y-2 pt-3 border-t l-border">
                  {currentTab.bullets.map((bullet) => {
                    const BulletIcon = bullet.icon;
                    return (
                      <li key={bullet.title} className="landing-bullet flex items-start gap-2.5 p-2.5 rounded-xl l-inset text-xs">
                        <div className="w-7 h-7 rounded-lg l-tile-indigo flex items-center justify-center shrink-0">
                          <BulletIcon size={14} aria-hidden="true" />
                        </div>
                        <div>
                          <span className="font-semibold l-text block leading-tight">{bullet.title}</span>
                          <span className="l-muted leading-snug block mt-0.5 text-[12px]">{bullet.desc}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-4 pt-3 border-t l-border flex items-center justify-between text-xs l-accent font-semibold">
                <span>Preview uses sample data</span>
                <ArrowRight size={14} aria-hidden="true" />
              </div>
            </div>
          </motion.div>

          {/* RIGHT: preview window. All previews share one grid cell so height never jumps. */}
          <motion.div
            initial={{ opacity: 0, x: isMobile ? 0 : 14, y: isMobile ? 10 : 0 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.9, delay: 0.12, ease: EASE }}
            className="lg:col-span-7 flex flex-col"
          >
            <div className="rounded-3xl p-3 sm:p-4 landing-frame h-full flex flex-col">
              <div className="flex items-center justify-between gap-2 pb-2.5 px-2 border-b l-border mb-3 shrink-0">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="px-3 py-0.5 rounded-md landing-addr text-[10px] font-mono flex items-center gap-1 min-w-0">
                  <span className="text-emerald-500">●</span>
                  <span className="truncate">{currentTab.previewPath}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold l-muted">
                  <Layers size={11} className="l-fg-indigo" aria-hidden="true" />
                  <span className="hidden sm:inline">Sample data</span>
                </div>
              </div>

              <div className="landing-preview-stack flex-1 items-center">
                {TABS.map((tab) => {
                  const Preview = PREVIEWS[tab.id];
                  const isActive = activeTab === tab.id;
                  return (
                    <div
                      key={tab.id}
                      id={`panel-${tab.id}`}
                      role="tabpanel"
                      aria-labelledby={`tab-${tab.id}`}
                      aria-hidden={!isActive}
                      data-active={isActive}
                      className="landing-preview w-full"
                    >
                      <Preview />
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
