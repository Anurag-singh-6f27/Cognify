import { Mail, Trash2, User, BarChart3 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import PrimaryButton from "../../../../../shared/components/ui/PrimaryButton";

export interface CourseStudent {
  id: number;
  name: string;
  email: string;
}

interface StudentCardProps {
  student: CourseStudent;
  courseId: number;
  onRemove: (student: CourseStudent) => void;
}

export default function StudentCard({
  student,
  courseId,
  onRemove,
}: StudentCardProps) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-700 bg-slate-900 p-5 transition hover:border-indigo-500 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-600">
          <User size={22} className="text-white" />
        </div>

        <div>
          <h3 className="text-lg font-semibold text-white">
            {student.name}
          </h3>

          <div className="mt-1 flex items-center gap-2 text-sm text-slate-400">
            <Mail size={15} />
            {student.email}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <PrimaryButton
          variant="secondary"
          leftIcon={<BarChart3 size={16} />}
          onClick={() =>
            navigate(`/teacher/course/${courseId}/student/${student.id}`)
          }
        >
          View Analytics
        </PrimaryButton>

        <PrimaryButton
          variant="danger"
          leftIcon={<Trash2 size={16} />}
          onClick={() => onRemove(student)}
        >
          Remove
        </PrimaryButton>
      </div>
    </div>
  );
}