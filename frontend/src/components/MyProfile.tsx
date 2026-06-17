import { X } from "lucide-react";

export default function MyProfile({
  isOpen,
  onClose,
  student,
}: any) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="w-[450px] bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">
            My Profile
          </h2>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X size={22} />
          </button>
        </div>

        <div className="flex flex-col items-center mb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 flex items-center justify-center text-white text-3xl font-bold mb-3">
            {student.name.charAt(0)}
          </div>

          <h3 className="text-xl text-white font-semibold">
            {student.name}
          </h3>

          <p className="text-slate-400">
            Student
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">Student ID</span>
            <span className="text-white">
              {student.id}
            </span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">Email</span>
            <span className="text-white">
              {student.email}
            </span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">Courses Enrolled</span>
            <span className="text-cyan-400">
              {student.coursesEnrolled}
            </span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">Completed Courses</span>
            <span className="text-green-400">
              {student.completedCourses}
            </span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">In Progress</span>
            <span className="text-yellow-400">
              {student.inProgressCourses}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-400">Overall Progress</span>
            <span className="text-cyan-400 font-semibold">
              {student.progress}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}