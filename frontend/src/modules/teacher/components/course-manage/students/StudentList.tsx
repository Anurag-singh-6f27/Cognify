import EmptyState from "../../../../../shared/components/ui/EmptyState";
import { Users } from "lucide-react";

import StudentCard, {
  type CourseStudent,
} from "./StudentCard";

interface StudentListProps {
  students: CourseStudent[];
  courseId: number;
  onRemove: (student: CourseStudent) => void;
}

export default function StudentList({
  students,
  courseId,
  onRemove,
}: StudentListProps) {
  if (students.length === 0) {
    return (
      <EmptyState
        icon={<Users size={52} />}
        title="No Students Enrolled"
        description="Enroll students into this course to start tracking their learning progress."
      />
    );
  }

  return (
    <div className="space-y-4">
      {students.map((student) => (
        <StudentCard
          key={student.id}
          student={student}
          courseId={courseId}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}