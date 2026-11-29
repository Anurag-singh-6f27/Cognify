import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Minus,
  Plus,
  Target,
  Trash2,
} from "lucide-react";

import PageHeader from "../../../shared/components/ui/PageHeader";
import PrimaryButton from "../../../shared/components/ui/PrimaryButton";
import SectionCard from "../../../shared/components/ui/SectionCard";

import { useStudentProgress } from "../hooks/useStudentProgress";

/* ------------------------------------------------------------------ */
/* types + storage                                                     */
/* ------------------------------------------------------------------ */

interface StudySession {
  id: string;
  title: string;
  courseTitle: string; // "" = general study
  date: string; // YYYY-MM-DD (local)
  time: string; // HH:MM
  minutes: number;
  done: boolean;
}

// No planner API yet -> sessions + goal live in this browser only.
const SESSIONS_KEY = "cognify:planner:sessions";
const GOAL_KEY = "cognify:planner:goalHours";

const loadSessions = (): StudySession[] => {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const loadGoal = (): number => {
  try {
    const n = Number(localStorage.getItem(GOAL_KEY));
    return n >= 1 && n <= 60 ? n : 10;
  } catch {
    return 10;
  }
};

/* ------------------------------------------------------------------ */
/* date helpers (all local time)                                       */
/* ------------------------------------------------------------------ */

const pad = (n: number) => String(n).padStart(2, "0");

const toKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Monday of the week containing `d`. */
const startOfWeek = (d: Date) => {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = (copy.getDay() + 6) % 7; // Mon = 0
  copy.setDate(copy.getDate() - diff);
  return copy;
};

const addDays = (d: Date, n: number) => {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
};

const formatMinutes = (m: number) => {
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r}m`;
  return r === 0 ? `${h}h` : `${h}h ${r}m`;
};

const to12h = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${pad(m)} ${suffix}`;
};

const endTime = (time: string, minutes: number) => {
  const [h, m] = time.split(":").map(Number);
  const total = (h * 60 + m + minutes) % (24 * 60);
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
};

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const DURATIONS = [15, 30, 45, 60, 90, 120];

const inputClass =
  "cg-surface-2 cg-text cg-focus h-11 w-full rounded-xl px-3.5 text-sm outline-none";

/* ------------------------------------------------------------------ */
/* page                                                                */
/* ------------------------------------------------------------------ */

export default function StudyPlanner() {
  const { data: courses } = useStudentProgress();

  const [sessions, setSessions] = useState<StudySession[]>(loadSessions);
  const [goalHours, setGoalHours] = useState<number>(loadGoal);

  const today = useMemo(() => new Date(), []);
  const todayKey = toKey(today);

  const [weekStart, setWeekStart] = useState(() => startOfWeek(today));
  const [selectedKey, setSelectedKey] = useState(todayKey);

  // add-session form
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [time, setTime] = useState("18:00");
  const [minutes, setMinutes] = useState(60);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    } catch {
      /* storage unavailable - ignore */
    }
  }, [sessions]);

  useEffect(() => {
    try {
      localStorage.setItem(GOAL_KEY, String(goalHours));
    } catch {
      /* storage unavailable - ignore */
    }
  }, [goalHours]);

  /* ---- derived ---- */

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );
  const weekKeys = useMemo(() => weekDays.map(toKey), [weekDays]);

  const weekSessions = sessions.filter((s) => weekKeys.includes(s.date));
  const plannedMin = weekSessions.reduce((sum, s) => sum + s.minutes, 0);
  const doneMin = weekSessions
    .filter((s) => s.done)
    .reduce((sum, s) => sum + s.minutes, 0);
  const goalMin = goalHours * 60;
  const goalPercent = Math.min(100, Math.round((doneMin / goalMin) * 100));

  const todaySessions = sessions.filter((s) => s.date === todayKey);
  const todayDone = todaySessions.filter((s) => s.done).length;

  const daySessions = sessions
    .filter((s) => s.date === selectedKey)
    .sort((a, b) => a.time.localeCompare(b.time));

  const selectedDate = new Date(`${selectedKey}T00:00:00`);

  const weekLabel = `${weekDays[0].toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })} – ${weekDays[6].toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;

  const isCurrentWeek = weekKeys.includes(todayKey);

  /* ---- actions ---- */

  const shiftWeek = (delta: number) => {
    const nextStart = addDays(weekStart, delta * 7);
    setWeekStart(nextStart);
    // keep the same weekday selected in the new week
    const idx = Math.max(0, weekKeys.indexOf(selectedKey));
    setSelectedKey(toKey(addDays(nextStart, idx)));
  };

  const goToToday = () => {
    setWeekStart(startOfWeek(today));
    setSelectedKey(todayKey);
  };

  const addSession = () => {
    if (!title.trim()) {
      setFormError("Give your session a name.");
      return;
    }
    setFormError("");

    setSessions((prev) => [
      ...prev,
      {
        id: newId(),
        title: title.trim(),
        courseTitle: course,
        date: selectedKey,
        time,
        minutes,
        done: false,
      },
    ]);
    setTitle("");
  };

  const toggleDone = (id: string) =>
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s))
    );

  const removeSession = (id: string) =>
    setSessions((prev) => prev.filter((s) => s.id !== id));

  return (
    <div>
      <PageHeader
        title="Study Planner"
        subtitle="Plan your learning and stay on track."
      />

      {/* ---------------- Stats ---------------- */}
      <div className="mb-6 grid gap-6 md:grid-cols-3">
        {/* Weekly goal */}
        <div className="cg-card p-5">
          <div className="flex h-10 items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="cg-gradient-soft flex h-10 w-10 items-center justify-center rounded-xl text-cyan-500">
                <Target size={20} />
              </span>
              <div>
                <p className="cg-text-3 text-xs uppercase tracking-wide">
                  Weekly goal
                </p>
                <p className="cg-text text-lg font-bold">{goalHours} hours</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Decrease weekly goal"
                disabled={goalHours <= 1}
                onClick={() => setGoalHours((g) => Math.max(1, g - 1))}
                className="cg-surface-2 cg-hover-surface cg-focus cg-text-2 flex h-8 w-8 items-center justify-center rounded-lg disabled:opacity-40"
              >
                <Minus size={14} />
              </button>
              <button
                type="button"
                aria-label="Increase weekly goal"
                disabled={goalHours >= 60}
                onClick={() => setGoalHours((g) => Math.min(60, g + 1))}
                className="cg-surface-2 cg-hover-surface cg-focus cg-text-2 flex h-8 w-8 items-center justify-center rounded-lg disabled:opacity-40"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <div className="cg-surface-2 mt-4 h-2 overflow-hidden rounded-full">
            <div
              className="cg-gradient h-full rounded-full transition-all duration-500"
              style={{ width: `${goalPercent}%` }}
            />
          </div>
          <p className="cg-text-2 mt-2 text-xs">
            {formatMinutes(doneMin)} done of {goalHours}h · {goalPercent}%
          </p>
        </div>

        {/* Planned this week */}
        <div className="cg-card p-5">
          <div className="flex h-10 items-center gap-2.5">
            <span className="cg-gradient-soft flex h-10 w-10 items-center justify-center rounded-xl text-cyan-500">
              <Clock size={20} />
            </span>
            <div>
              <p className="cg-text-3 text-xs uppercase tracking-wide">
                Planned this week
              </p>
              <p className="cg-text text-lg font-bold">
                {formatMinutes(plannedMin)}
              </p>
            </div>
          </div>

          <div className="cg-surface-2 mt-4 h-2 overflow-hidden rounded-full">
            <div
              className="cg-gradient h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.round((plannedMin / goalMin) * 100))}%` }}
            />
          </div>
          <p className="cg-text-2 mt-2 text-xs">
            {weekSessions.length === 0
              ? "No sessions planned for this week yet."
              : `${weekSessions.length} session${weekSessions.length === 1 ? "" : "s"
              } · ${weekSessions.filter((s) => s.done).length} completed`}
          </p>
        </div>

        {/* Today */}
        <div className="cg-card p-5">
          <div className="flex h-10 items-center gap-2.5">
            <span className="cg-gradient-soft flex h-10 w-10 items-center justify-center rounded-xl text-cyan-500">
              <CheckCircle2 size={20} />
            </span>
            <div>
              <p className="cg-text-3 text-xs uppercase tracking-wide">Today</p>
              <p className="cg-text text-lg font-bold">
                {todayDone}/{todaySessions.length} sessions
              </p>
            </div>
          </div>

          <div className="cg-surface-2 mt-4 h-2 overflow-hidden rounded-full">
            <div
              className="cg-gradient h-full rounded-full transition-all duration-500"
              style={{
                width: `${todaySessions.length
                  ? Math.round((todayDone / todaySessions.length) * 100)
                  : 0
                  }%`,
              }}
            />
          </div>
          <p className="cg-text-2 mt-2 text-xs">
            {todaySessions.length === 0
              ? "Nothing planned for today."
              : todayDone === todaySessions.length
                ? "All done for today — great work!"
                : `${todaySessions.length - todayDone} left to go.`}
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* ---------------- Calendar + day list ---------------- */}
        <div className="cg-card min-w-0 overflow-hidden xl:col-span-2">
          {/* week navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
            <div className="flex items-center gap-2">
              <CalendarDays size={18} className="text-cyan-500" />
              <h2 className="cg-text font-bold">{weekLabel}</h2>
            </div>

            <div className="flex items-center gap-2">
              {!isCurrentWeek && (
                <button
                  type="button"
                  onClick={goToToday}
                  className="cg-focus rounded-lg px-3 py-1.5 text-xs font-semibold text-cyan-500 hover:underline"
                >
                  Today
                </button>
              )}
              <button
                type="button"
                aria-label="Previous week"
                onClick={() => shiftWeek(-1)}
                className="cg-surface-2 cg-hover-surface cg-focus cg-text-2 flex h-8 w-8 items-center justify-center rounded-lg"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                aria-label="Next week"
                onClick={() => shiftWeek(1)}
                className="cg-surface-2 cg-hover-surface cg-focus cg-text-2 flex h-8 w-8 items-center justify-center rounded-lg"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* week strip */}
          <div className="grid grid-cols-7 gap-1.5 px-3 py-4 sm:gap-2 sm:px-5">
            {weekDays.map((d) => {
              const key = toKey(d);
              const active = key === selectedKey;
              const isToday = key === todayKey;
              const count = sessions.filter((s) => s.date === key).length;
              const allDone =
                count > 0 &&
                sessions.filter((s) => s.date === key).every((s) => s.done);

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  aria-pressed={active}
                  className={clsx(
                    "cg-focus flex flex-col items-center gap-1 rounded-2xl px-1 py-3 transition-all duration-300",
                    active
                      ? "cg-gradient cg-on-accent shadow-lg shadow-indigo-500/25"
                      : "cg-surface-2 cg-hover-surface",
                    isToday && !active && "ring-1 ring-cyan-500/60"
                  )}
                >
                  <span
                    className={clsx(
                      "text-[11px] font-semibold uppercase tracking-wide",
                      !active && "cg-text-3"
                    )}
                  >
                    {d.toLocaleDateString(undefined, { weekday: "short" })}
                  </span>
                  <span className={clsx("text-lg font-bold", !active && "cg-text")}>
                    {d.getDate()}
                  </span>
                  <span
                    className={clsx(
                      "h-1.5 w-1.5 rounded-full",
                      count === 0
                        ? "bg-transparent"
                        : allDone
                          ? "bg-emerald-400"
                          : active
                            ? "bg-white"
                            : "bg-cyan-500"
                    )}
                  />
                </button>
              );
            })}
          </div>

          {/* selected day */}
          <div className="cg-border-t px-5 py-5">
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <h3 className="cg-text text-lg font-bold">
                {selectedKey === todayKey
                  ? "Today"
                  : selectedDate.toLocaleDateString(undefined, {
                    weekday: "long",
                  })}
                <span className="cg-text-3 ml-2 text-sm font-medium">
                  {selectedDate.toLocaleDateString(undefined, {
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </h3>
              {daySessions.length > 0 && (
                <span className="cg-text-3 text-xs">
                  {formatMinutes(daySessions.reduce((s, x) => s + x.minutes, 0))}{" "}
                  planned
                </span>
              )}
            </div>

            {daySessions.length === 0 ? (
              <div className="cg-surface-2 rounded-2xl px-6 py-10 text-center">
                <CalendarDays size={36} className="cg-text-3 mx-auto mb-3" />
                <p className="cg-text font-semibold">No sessions planned</p>
                <p className="cg-text-3 mt-1 text-sm">
                  Add a study session for this day using the form.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {daySessions.map((s) => (
                  <li
                    key={s.id}
                    className="cg-surface-2 flex items-center gap-3 rounded-2xl p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => toggleDone(s.id)}
                      aria-label={
                        s.done ? "Mark session as not done" : "Mark session as done"
                      }
                      aria-pressed={s.done}
                      className={clsx(
                        "cg-focus flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors",
                        s.done
                          ? "border-indigo-500 bg-indigo-500 text-white"
                          : "border-slate-500 hover:border-cyan-500"
                      )}
                    >
                      {s.done && <Check size={14} strokeWidth={3} />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={clsx(
                          "truncate text-sm font-semibold",
                          s.done ? "cg-text-3 line-through" : "cg-text"
                        )}
                      >
                        {s.title}
                      </p>
                      <p className="cg-text-3 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {to12h(s.time)} – {to12h(endTime(s.time, s.minutes))}
                        </span>
                        <span>{formatMinutes(s.minutes)}</span>
                        {s.courseTitle && (
                          <span className="truncate text-cyan-500">
                            {s.courseTitle}
                          </span>
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label={`Delete ${s.title}`}
                      onClick={() => removeSession(s.id)}
                      className="cg-focus cg-text-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* ---------------- Add session ---------------- */}
        <div className="flex flex-col [&>*]:flex-1">
          <SectionCard
            title="Plan a session"
            subtitle={selectedDate.toLocaleDateString(undefined, {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          >
            <form
              className="space-y-4"
              onSubmit={(e) => e.preventDefault()}
            >
              <div>
                <label
                  htmlFor="session-title"
                  className="cg-text-2 mb-1.5 block text-xs font-semibold"
                >
                  What will you study?
                </label>
                <input
                  id="session-title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder="e.g. React Hooks practice"
                  className={inputClass}
                />
                {formError && (
                  <p className="mt-1.5 text-xs text-red-400">{formError}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="session-course"
                  className="cg-text-2 mb-1.5 block text-xs font-semibold"
                >
                  Course (optional)
                </label>
                <select
                  id="session-course"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className={inputClass}
                >
                  <option value="">General study</option>
                  {courses.map((c) => (
                    <option key={c.courseId} value={c.courseTitle}>
                      {c.courseTitle}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="session-time"
                    className="cg-text-2 mb-1.5 block text-xs font-semibold"
                  >
                    Start time
                  </label>
                  <input
                    id="session-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value || "18:00")}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="session-duration"
                    className="cg-text-2 mb-1.5 block text-xs font-semibold"
                  >
                    Duration
                  </label>
                  <select
                    id="session-duration"
                    value={minutes}
                    onChange={(e) => setMinutes(Number(e.target.value))}
                    className={inputClass}
                  >
                    {DURATIONS.map((m) => (
                      <option key={m} value={m}>
                        {formatMinutes(m)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="[&>button]:w-full">
                <PrimaryButton leftIcon={<Plus size={18} />} onClick={addSession}>
                  Add to planner
                </PrimaryButton>
              </div>
            </form>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}