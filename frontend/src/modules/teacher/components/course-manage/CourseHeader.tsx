import { ArrowLeft, Pencil } from "lucide-react";
import { useNavigate } from "react-router-dom";

import PrimaryButton from "../../../../shared/components/ui/PrimaryButton";

interface CourseHeaderProps {
  title: string;
  description: string;
}

export default function CourseHeader({
  title,
  description,
}: CourseHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
      <div className="flex items-start gap-4">
        <button
          onClick={() => navigate("/teacher/courses")}
          className="
            mt-1
            rounded-xl
            border
            border-slate-700
            bg-slate-900
            p-3
            text-slate-300
            transition
            hover:border-cyan-500
            hover:text-cyan-400
          "
        >
          <ArrowLeft size={18} />
        </button>

        <div>
          <h1 className="text-3xl font-bold text-white">
            {title}
          </h1>

          <p className="mt-2 text-slate-400">
            {description}
          </p>
        </div>
      </div>

      <PrimaryButton
        variant="secondary"
        leftIcon={<Pencil size={18} />}
      >
        Edit Course
      </PrimaryButton>
    </div>
  );
}