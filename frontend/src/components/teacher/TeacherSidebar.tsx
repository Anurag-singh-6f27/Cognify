import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  LogOut,
} from "lucide-react";

export default function TeacherSidebar({ onLogout }: any) {
  const teacherName =
    localStorage.getItem("name") || "Teacher";

  const role =
    localStorage.getItem("role") || "TEACHER";

  return (
    <div className="w-64 bg-white border-r flex flex-col justify-between">
      {/* Top Section */}
      <div>
        <h1 className="text-xl font-bold p-4 text-indigo-600">
          Cognify
        </h1>

        <p className="text-sm text-gray-400 px-4 -mt-2">
          Teacher Portal
        </p>

        <nav className="mt-6 flex flex-col gap-2 px-3">
          <NavLink
            to="/teacher/dashboard"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>

          <NavLink
            to="/teacher/courses"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            <BookOpen size={18} />
            My Courses
          </NavLink>

          <NavLink
            to="/teacher/create"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            <PlusCircle size={18} />
            Create Course
          </NavLink>
        </nav>
      </div>

      {/* Bottom Profile Section */}
      <div className="p-4 border-t">
        <div className="mb-3">
          <p className="text-sm font-medium text-gray-700">
            {teacherName}
          </p>

          <p className="text-xs text-gray-400">
            {role}
          </p>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 text-red-500 hover:text-red-600 transition-colors"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </div>
  );
}