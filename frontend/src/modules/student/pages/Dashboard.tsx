import { useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import clsx from "clsx";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flame,
  GraduationCap,
  PlayCircle,
  RefreshCw,
  Target,
} from "lucide-react";

import SectionCard from "../../../shared/components/ui/SectionCard";
import StatCard from "../../../shared/components/ui/StatCard";
import ProgressBar from "../../../shared/components/ui/ProgressBar";
import SkeletonBlock from "../../../shared/components/ui/SkeletonBlock";
import { BarList, DonutChart } from "../../../shared/components/charts";
import { greeting } from "../../../shared/utils/greeting";
import { formatWatchTime } from "../../../shared/utils/formatDuration";

import { useStudentDashboard, num } from "../hooks/useStudentDashboard";
import { courseState, mergeCourses, type CourseItem } from "../utils/progress";

/* ------------------------------------------------------------------ */
/* planner data (saved in this browser by the Study Planner page)      */
/* ------------------------------------------------------------------ */

interface PlannerSession {
  id: string;
  title: string;
  courseTitle?: string;
  date: string;
  time: string;
  minutes: number;
  done: boolean;
}

const pad = (n: number) => String(n).padStart(2, "0");
const toKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const weekKeysOf = (d: Date) => {
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    return toKey(day);
  });
};

const readPlanner = (): { sessions: PlannerSession[]; goalHours: number } => {
  try {
    const raw = JSON.parse(localStorage.getItem("cognify:planner:sessions") || "[]");
    const goal = Number(localStorage.getItem("cognify:planner:goalHours"));
    return {
      sessions: Array.isArray(raw) ? raw : [],
      goalHours: goal >= 1 && goal <= 60 ? goal : 10,
    };
  } catch {
    return { sessions: [], goalHours: 10 };
  }
};

const formatMinutes = (m: number) => {
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r}m`;
  return r === 0 ? `${h}h` : `${h}h ${r}m`;
};

const to12h = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return `${(h % 12) || 12}:${pad(m || 0)} ${h >= 12 ? "PM" : "AM"}`;
};

/* ------------------------------------------------------------------ */
/* small pieces                                                        */
/* ------------------------------------------------------------------ */

function InlineError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="cg-surface-2 flex flex-col items-center gap-3 rounded-2xl px-6 py-8 text-center">
      <AlertTriangle size={28} className="text-amber-400" />
      <p className="cg-text-2 text-sm">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="cg-focus inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold text-cyan-500 hover:underline"
      >
        <RefreshCw size={14} />
        Try again
      </button>
    </div>
  );
}

function SoftEmpty({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="cg-surface-2 flex flex-col items-center rounded-2xl px-6 py-8 text-center">
      <span className="cg-text-3 mb-3">{icon}</span>
      <p className="cg-text font-semibold">{title}</p>
      <p className="cg-text-3 mt-1 text-sm">{text}</p>
    </div>
  );
}

function CourseThumb({ image }: { image: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl">
      {image && !failed ? (
        <img
          src={image}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="cg-gradient cg-on-accent flex h-full w-full items-center justify-center">
          <BookOpen size={22} className="opacity-90" />
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* page                                                                */
/* ------------------------------------------------------------------ */

export default function Dashboard() {
  const navigate = useNavigate();
  const { courses, progress, coursesStatus, progressStatus, reload } =
    useStudentDashboard();

  const firstName = localStorage.getItem("name")?.split(" ")[0] ?? "there";
  const planner = useMemo(readPlanner, []);

  const loading = coursesStatus === "loading" || progressStatus === "loading";
  const coursesFailed = coursesStatus === "error";
  const progressFailed = progressStatus === "error";

  /* Merge both sources into one list; use whichever is available. */
  const items: CourseItem[] = useMemo(
    () => mergeCourses(courses, progress),
    [courses, progress]
  );

  /* Headline numbers. */
  const hasData = items.length > 0;
  const states = items.map((i) => courseState(i.percent));
  const metrics = {
    enrolled: items.length,
    inProgress: states.filter((s) => s === "in-progress").length,
    completed: states.filter((s) => s === "completed").length,
    notStarted: states.filter((s) => s === "not-started").length,
    avg: items.length
      ? Math.round(items.reduce((sum, i) => sum + i.percent, 0) / items.length)
      : 0,
    lessonsDone: items.reduce((sum, i) => sum + i.done, 0),
    lessonsTotal: items.reduce((sum, i) => sum + i.total, 0),
    watch: items.reduce((sum, i) => sum + i.watch, 0),
  };
  // Watch time only comes from the progress endpoint.
  const watchKnown = progressStatus === "ok";

  const dash = "—";

  /* What to resume: in-progress first (furthest along), then not started. */
  const continueItems = [...items]
    .filter((i) => courseState(i.percent) !== "completed")
    .sort((a, b) => {
      const rank = (x: CourseItem) => (courseState(x.percent) === "in-progress" ? 0 : 1);
      return rank(a) - rank(b) || b.percent - a.percent;
    })
    .slice(0, 3);

  const heroTarget = continueItems[0];

  const heroText = !hasData
    ? "Your learning overview will show up here."
    : metrics.inProgress > 0
    ? `You have ${metrics.inProgress} course${metrics.inProgress === 1 ? "" : "s"} in progress. Keep the momentum going!`
    : metrics.completed === metrics.enrolled
    ? "You've completed every course. Amazing work!"
    : "Pick a course and start your learning journey.";

  /* Planner widget. */
  const todayKey = toKey(new Date());
  const weekKeys = weekKeysOf(new Date());
  const weekDoneMin = planner.sessions
    .filter((s) => weekKeys.includes(s.date) && s.done)
    .reduce((sum, s) => sum + num(s.minutes), 0);
  const goalMin = planner.goalHours * 60;
  const goalPct = Math.min(100, Math.round((weekDoneMin / goalMin) * 100));
  const todaySessions = planner.sessions
    .filter((s) => s.date === todayKey)
    .sort((a, b) => a.time.localeCompare(b.time));

  /* ---------------- loading skeleton ---------------- */
  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonBlock className="h-44" />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
        </div>
        <div className="grid gap-6 xl:grid-cols-4">
          <SkeletonBlock className="h-72 xl:col-span-3" />
          <SkeletonBlock className="h-72" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ---------------- Hero ---------------- */}
      <section className="cg-gradient cg-on-accent relative overflow-hidden rounded-3xl p-6 shadow-xl shadow-indigo-500/20 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium opacity-90">{greeting()}</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-2 max-w-xl text-sm opacity-90 sm:text-base">{heroText}</p>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(heroTarget ? `/course/${heroTarget.id}` : "/courses")
            }
            className="cg-focus inline-flex max-w-full shrink-0 items-center justify-center gap-3 rounded-2xl bg-white px-5 py-3.5 text-sm font-semibold text-indigo-700 shadow-lg transition-transform hover:scale-[1.02]"
          >
            <PlayCircle size={20} className="shrink-0" />
            <span className="truncate">
              {heroTarget
                ? `${heroTarget.percent > 0 ? "Continue" : "Start"}: ${heroTarget.title}`
                : "Browse my courses"}
            </span>
            <ArrowRight size={18} className="shrink-0" />
          </button>
        </div>
      </section>

      {/* ---------------- Partial-failure notice ---------------- */}
      {(coursesFailed || progressFailed) && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-amber-400" />
            <p className="cg-text-2 text-sm">
              {coursesFailed && progressFailed
                ? "We couldn't reach the server, so some numbers are unavailable right now."
                : coursesFailed
                ? "Your course list couldn't be loaded. Showing the progress we have."
                : "Detailed progress couldn't be loaded. Showing what we have for now."}
            </p>
          </div>
          <button
            type="button"
            onClick={reload}
            className="cg-focus inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold text-amber-400 hover:underline"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {/* ---------------- Key metrics ---------------- */}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Enrolled Courses"
          value={hasData ? metrics.enrolled : dash}
          accent="purple"
          icon={<BookOpen size={22} />}
          footer={
            <p className="cg-text-3 text-xs">
              {hasData
                ? `${metrics.inProgress} in progress · ${metrics.completed} completed`
                : "No data yet"}
            </p>
          }
        />
        <StatCard
          title="Average Completion"
          value={hasData ? `${metrics.avg}%` : dash}
          accent="emerald"
          icon={<GraduationCap size={22} />}
          footer={<ProgressBar value={hasData ? metrics.avg : 0} label="Average completion" />}
        />
        <StatCard
          title="Learning Time"
          value={watchKnown ? formatWatchTime(metrics.watch) : dash}
          accent="brand"
          icon={<Clock size={22} />}
          footer={
            <p className="cg-text-3 text-xs">
              {watchKnown ? "Total time watched" : "Not available right now"}
            </p>
          }
        />
        <StatCard
          title="Lessons Completed"
          value={hasData ? metrics.lessonsDone : dash}
          accent="cyan"
          icon={<CheckCircle2 size={22} />}
          footer={
            <p className="cg-text-3 text-xs">
              {hasData ? `of ${metrics.lessonsTotal} lessons` : "No data yet"}
            </p>
          }
        />
      </div>

      {/* ---------------- Continue learning + planner ---------------- */}
      <div className="grid gap-6 xl:grid-cols-4">
        <div className="xl:col-span-3">
          <SectionCard
            title="Continue learning"
            subtitle="Pick up where you left off"
            className="h-full"
          >
            {coursesFailed && !hasData ? (
              <InlineError
                message="We couldn't load your courses."
                onRetry={reload}
              />
            ) : !hasData ? (
              <SoftEmpty
                icon={<BookOpen size={32} />}
                title="No courses yet"
                text="When a teacher enrolls you, your courses will show up here."
              />
            ) : continueItems.length === 0 ? (
              <SoftEmpty
                icon={<CheckCircle2 size={32} />}
                title="You're all caught up"
                text="Every course is complete. Great job!"
              />
            ) : (
              <ul className="space-y-3">
                {continueItems.map((c) => (
                  <li
                    key={c.id}
                    className="cg-surface-2 flex flex-col gap-4 rounded-2xl p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <CourseThumb image={c.image} />

                      <div className="min-w-0 flex-1">
                        <p className="cg-text truncate font-semibold">{c.title}</p>
                        <p className="cg-text-3 mt-0.5 text-xs">
                          {c.done} / {c.total} lessons · {c.percent}%
                        </p>
                        <ProgressBar
                          value={c.percent}
                          label={`${c.title} progress`}
                          className="mt-2"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/course/${c.id}`)}
                      className="cg-gradient cg-on-accent cg-focus shrink-0 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-md shadow-indigo-500/25 transition-transform hover:scale-[1.02]"
                    >
                      {c.percent > 0 ? "Resume" : "Start"}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>

        {/* Weekly goal + today's sessions */}
        <SectionCard title="This week" subtitle="Your study plan" className="h-full">
          <div className="flex items-center gap-2.5">
            <span className="cg-gradient-soft flex h-10 w-10 items-center justify-center rounded-xl text-cyan-500">
              <Target size={20} />
            </span>
            <div>
              <p className="cg-text font-bold">
                {formatMinutes(weekDoneMin)}{" "}
                <span className="cg-text-3 text-sm font-medium">
                  / {planner.goalHours}h goal
                </span>
              </p>
              <p className="cg-text-3 text-xs">{goalPct}% of weekly goal</p>
            </div>
          </div>
          <ProgressBar value={goalPct} label="Weekly study goal" className="mt-3" />

          <div className="cg-border-t mt-5 pt-4">
            <p className="cg-text-2 mb-3 text-xs font-semibold uppercase tracking-wide">
              Today
            </p>

            {todaySessions.length === 0 ? (
              <p className="cg-text-3 text-sm">Nothing planned for today.</p>
            ) : (
              <ul className="space-y-2">
                {todaySessions.slice(0, 3).map((s) => (
                  <li key={s.id} className="flex items-center gap-2.5 text-sm">
                    <span
                      className={clsx(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2",
                        s.done
                          ? "border-indigo-500 bg-indigo-500 text-white"
                          : "border-slate-500"
                      )}
                    >
                      {s.done && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={clsx(
                          "block truncate font-medium",
                          s.done ? "cg-text-3 line-through" : "cg-text"
                        )}
                      >
                        {s.title}
                      </span>
                      <span className="cg-text-3 text-xs">{to12h(s.time)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              onClick={() => navigate("/study-planner")}
              className="cg-focus mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cyan-500 hover:underline"
            >
              <CalendarDays size={16} />
              Open planner
            </button>
          </div>
        </SectionCard>
      </div>

      {/* ---------------- Charts ---------------- */}
      <div className="grid gap-6 xl:grid-cols-4">
        <div className="xl:col-span-2">
          <SectionCard
            title="Course progress"
            subtitle="How far you are in each course"
            className="h-full"
          >
            {!hasData ? (
              <SoftEmpty
                icon={<GraduationCap size={32} />}
                title="No progress yet"
                text="Start a course to see your progress here."
              />
            ) : (
              <BarList
                max={100}
                items={items.map((i) => ({
                  id: i.id,
                  label: i.title,
                  value: i.percent,
                  display: `${i.percent}%`,
                }))}
              />
            )}
          </SectionCard>
        </div>

        <SectionCard title="Course status" subtitle="Where each course stands" className="h-full">
          {!hasData ? (
            <SoftEmpty
              icon={<BookOpen size={32} />}
              title="Nothing to show"
              text="Your enrolled courses will be summarised here."
            />
          ) : (
            <DonutChart
              centerValue={metrics.enrolled}
              centerLabel={metrics.enrolled === 1 ? "course" : "courses"}
              segments={[
                { label: "Completed", value: metrics.completed, color: "#10b981" },
                { label: "In progress", value: metrics.inProgress, color: "#6366f1" },
                { label: "Not started", value: metrics.notStarted, color: "#94a3b8" },
              ]}
            />
          )}
        </SectionCard>

        <SectionCard title="Time spent" subtitle="Your most-watched courses" className="h-full">
          {progressFailed ? (
            <InlineError message="Watch time couldn't be loaded." onRetry={reload} />
          ) : !items.some((i) => i.watch > 0) ? (
            <SoftEmpty
              icon={<Clock size={32} />}
              title="No watch time yet"
              text="Watch a lesson and your time will appear here."
            />
          ) : (
            <BarList
              max={Math.max(1, ...items.map((i) => i.watch))}
              items={[...items]
                .filter((i) => i.watch > 0)
                .sort((a, b) => b.watch - a.watch)
                .slice(0, 5)
                .map((i) => ({
                  id: i.id,
                  label: i.title,
                  value: i.watch,
                  display: formatWatchTime(i.watch),
                }))}
            />
          )}
        </SectionCard>
      </div>

      {/* ---------------- Coming soon (waiting on backend) ---------------- */}
      <div className="grid gap-6 xl:grid-cols-4">
        <div className="xl:col-span-2">
          <SectionCard
            title="Assignments due"
            subtitle="Upcoming deadlines"
            className="h-full"
          >
            <SoftEmpty
              icon={<ClipboardList size={32} />}
              title="Coming soon"
              text="Assignment deadlines will appear here once they're available."
            />
          </SectionCard>
        </div>

        <div className="xl:col-span-2">
          <SectionCard
            title="Study streak"
            subtitle="Days in a row you've learned"
            className="h-full"
          >
            <SoftEmpty
              icon={<Flame size={32} />}
              title="Coming soon"
              text="Your daily streak will be tracked here soon."
            />
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
