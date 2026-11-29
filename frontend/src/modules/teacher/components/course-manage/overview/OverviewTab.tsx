import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Users,
  Clock,
  TrendingUp,
  Calendar,
  User,
  Plus,
  Pencil,
  ImagePlus,
} from "lucide-react";

import StatCard from "../../../../../shared/components/ui/StatCard";
import SectionCard from "../../../../../shared/components/ui/SectionCard";
import PrimaryButton from "../../../../../shared/components/ui/PrimaryButton";
import { getCourseAnalytics, type CourseRosterEntry } from "../../../services/analytics.service";
import { formatWatchTime } from "../../../../../shared/utils/formatDuration";
import ThumbnailPicker from "../../../../../shared/components/ThumbnailPicker";
import {
  getCourseThumbnailKey,
  getThumbnailUrl,
  saveCourseThumbnail,
} from "../../../../../shared/utils/courseThumbnails";

interface OverviewTabProps {
  courseId: number;

  course: {
    title: string;
    description: string;
    /** ISO string from the API (or [y, m, d, ...] if the server sends arrays) */
    createdAt?: string | number[] | null;
  };

  totalVideos: number;

  onAddVideo: () => void;

  onEditCourse: () => void;

  onManageStudents: () => void;
}

/** "28 Nov 2026", or "--" when the date is missing or unreadable. */
function formatCreated(value: string | number[] | null | undefined) {
  if (!value) return "--";

  const date = Array.isArray(value)
    ? new Date(value[0], (value[1] ?? 1) - 1, value[2] ?? 1)
    : new Date(value);

  return Number.isNaN(date.getTime())
    ? "--"
    : date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export default function OverviewTab({
  courseId,
  course,
  totalVideos,
  onAddVideo,
  onEditCourse,
  onManageStudents,
}: OverviewTabProps) {
  // Thumbnail: a file name from src/assets/thumbnails, kept in this browser (see courseThumbnails.ts)
  const [thumbKey, setThumbKey] = useState<string | null>(() =>
    getCourseThumbnailKey(courseId)
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const thumbUrl = getThumbnailUrl(thumbKey);

  const changeThumbnail = (key: string | null) => {
    setThumbKey(key);
    saveCourseThumbnail(courseId, key);
  };

  // Real numbers for the stat cards: the same roster the Analytics tab uses (cached).
  const [roster, setRoster] = useState<CourseRosterEntry[] | null>(null);
  const [rosterFailed, setRosterFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setRoster(null);
    setRosterFailed(false);

    getCourseAnalytics(courseId)
      .then((data) => active && setRoster(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error("Failed to load course stats", err);
        if (active) setRosterFailed(true);
      });

    return () => {
      active = false;
    };
  }, [courseId]);

  const stats = useMemo(() => {
    if (rosterFailed) return { students: "--", completion: "--", watch: "--" };
    if (roster === null) return { students: "…", completion: "…", watch: "…" };
    if (roster.length === 0) return { students: "0", completion: "--", watch: "--" };

    const avg =
      roster.reduce((sum, r) => sum + (r.completionPercentage ?? 0), 0) / roster.length;
    const seconds = roster.reduce((sum, r) => sum + (r.totalWatchTimeSeconds ?? 0), 0);

    return {
      students: String(roster.length),
      completion: `${Math.round(avg)}%`,
      watch: formatWatchTime(seconds),
    };
  }, [roster, rosterFailed]);

  // Same rule as the course cards: no videos yet means Draft.
  const isDraft = totalVideos === 0;

  return (
    <div className="space-y-8">

      {/* Stats */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

        <StatCard
          title="Videos"
          value={totalVideos}
          icon={<BookOpen size={22} />}
        />

        <StatCard
          title="Students"
          value={stats.students}
          icon={<Users size={22} />}
        />

        <StatCard
          title="Completion"
          value={stats.completion}
          icon={<TrendingUp size={22} />}
        />

        <StatCard
          title="Watch Time"
          value={stats.watch}
          icon={<Clock size={22} />}
        />

      </div>

      {/* Course Information */}

      <SectionCard title="Course Information">

        <div className="grid md:grid-cols-2 gap-8">

          <div>

            {/* Thumbnail */}

            <h3 className="text-sm uppercase tracking-wide text-slate-500">
              Thumbnail
            </h3>

            <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">

              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                aria-label={thumbUrl ? "Change thumbnail" : "Choose a thumbnail"}
                className="cg-surface-2 cg-border cg-focus flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border-dashed sm:w-60"
              >
                {thumbUrl ? (
                  <img
                    src={thumbUrl}
                    alt="Course thumbnail"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImagePlus size={32} className="cg-text-3" />
                )}
              </button>

              <div className="flex flex-wrap gap-3">
                <PrimaryButton
                  type="button"
                  variant="outline"
                  leftIcon={<ImagePlus size={18} />}
                  onClick={() => setPickerOpen(true)}
                >
                  {thumbUrl ? "Change thumbnail" : "Add thumbnail"}
                </PrimaryButton>

                {thumbUrl && (
                  <PrimaryButton
                    type="button"
                    variant="outline"
                    onClick={() => changeThumbnail(null)}
                  >
                    Remove
                  </PrimaryButton>
                )}
              </div>

            </div>

            <ThumbnailPicker
              open={pickerOpen}
              selected={thumbKey}
              onSelect={changeThumbnail}
              onClose={() => setPickerOpen(false)}
            />

            <h3 className="mt-8 text-sm uppercase tracking-wide text-slate-500">
              Description
            </h3>

            <p className="mt-2 text-slate-300 leading-7">
              {course.description ||
                "No description available."}
            </p>

          </div>

          <div className="space-y-5">

            <div className="flex items-center gap-3">

              <User size={18} className="text-cyan-400" />

              <div>

                <p className="text-xs text-slate-500">
                  Teacher
                </p>

                <p className="text-white">
                  You
                </p>

              </div>

            </div>

            <div className="flex items-center gap-3">

              <Calendar
                size={18}
                className="text-cyan-400"
              />

              <div>

                <p className="text-xs text-slate-500">
                  Created
                </p>

                <p className="text-white">
                  {formatCreated(course.createdAt)}
                </p>

              </div>

            </div>

            <div className="flex items-center gap-3">

              <BookOpen
                size={18}
                className="text-cyan-400"
              />

              <div>

                <p className="text-xs text-slate-500">
                  Status
                </p>

                <p className={isDraft ? "text-amber-400" : "text-emerald-400"}>
                  {isDraft ? "Draft" : "Published"}
                </p>

              </div>

            </div>

          </div>

        </div>

      </SectionCard>

      {/* Quick Actions */}

      <SectionCard title="Quick Actions">

        <div className="flex flex-wrap gap-4">

          <PrimaryButton
            leftIcon={<Plus size={18} />}
            onClick={onAddVideo}
          >
            Add Video
          </PrimaryButton>

          <PrimaryButton
            variant="secondary"
            leftIcon={<Users size={18} />}
            onClick={onManageStudents}
          >
            Manage Students
          </PrimaryButton>

          <PrimaryButton
            variant="outline"
            leftIcon={<Pencil size={18} />}
            onClick={onEditCourse}
          >
            Edit Course
          </PrimaryButton>

        </div>

      </SectionCard>

    </div>
  );
}