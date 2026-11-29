import { BookOpen } from "lucide-react";

import EmptyState from "../../../../shared/components/ui/EmptyState";
import type { CourseRosterEntry } from "../../services/analytics.service";
import TeacherCourseCard from "./TeacherCourseCard";
import type { TeacherCourse } from "./TeacherCourseCard";

interface Props {
  courses: TeacherCourse[];
  /** Student roster per course id (filled in as the analytics load). */
  rosters?: Record<number, CourseRosterEntry[]>;
  statsLoading?: boolean;
}

export default function CourseGrid({ courses, rosters, statsLoading }: Props) {
  if (courses.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen size={52} />}
        title="No courses found"
        description="Use “Create Course” in the top bar to start teaching."
      />
    );
  }

  return (
    <div
      className="grid gap-8"
      // Fixed-width cards (max 23.5rem) that wrap, instead of stretching across the page.
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 18rem), 23.5rem))" }}
    >
      {courses.map((course) => {
        const roster = rosters?.[course.id];
        const avg =
          roster && roster.length > 0
            ? roster.reduce((sum, s) => sum + (s.completionPercentage || 0), 0) /
              roster.length
            : roster
            ? 0
            : undefined;

        return (
          <TeacherCourseCard
            key={course.id}
            course={course}
            students={roster?.length}
            avgCompletion={avg}
            statsLoading={statsLoading}
          />
        );
      })}
    </div>
  );
}