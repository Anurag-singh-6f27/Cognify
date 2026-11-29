import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  BookOpen,
  BarChart2,
  ClipboardList,
  CalendarDays,
  LogOut,
} from "lucide-react";

import logoText from "../assets/brand/sidebarlogo.png";
import MyProfile from "../shared/components/MyProfile";

export default function Sidebar({
  onLogout,
  onCollapse,
}: any) {
  const [showProfile, setShowProfile] = useState(false);

  const student = {
    id: "STU001",
    name: "John Doe",
    email: "john.doe@gmail.com",
    coursesEnrolled: 4,
    completedCourses: 1,
    inProgressCourses: 3,
    progress: 42,
  };

  return (
    <>
      <aside className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col justify-between relative">
        {/* Collapse Button */}
        <button
          onClick={onCollapse}
          className="absolute -right-4 top-6 z-20
                     w-8 h-8 rounded-full
                     bg-gradient-to-r from-indigo-600 to-cyan-500
                     text-white font-bold
                     shadow-lg hover:scale-110
                     transition-all duration-300"
        >
          ←
        </button>

        {/* Top Section */}
        <div>
          <div className="px-4 pt-6 pb-4">
            <img
              src={logoText}
              alt="Cognify"
              className="w-full max-w-[190px] h-auto object-contain"
            />
          </div>

          <nav className="mt-4 flex flex-col gap-3 px-4">
            <NavLink
              to="/courses"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-4 rounded-xl transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-lg"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <BookOpen size={20} />
              <span className="font-medium text-lg">
                My Courses
              </span>
            </NavLink>

            <NavLink
              to="/progress"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-4 rounded-xl transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-lg"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <BarChart2 size={20} />
              <span className="font-medium text-lg">
                Progress
              </span>
            </NavLink>

            <NavLink
              to="/assignments"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-4 rounded-xl transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-lg"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <ClipboardList size={20} />
              <span className="font-medium text-lg">
                Assignments
              </span>
            </NavLink>

            <NavLink
              to="/study-planner"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-4 rounded-xl transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-lg"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <CalendarDays size={20} />
              <span className="font-medium text-lg">
                Study Planner
              </span>
            </NavLink>
          </nav>
        </div>

        {/* Bottom */}
        <div className="p-5 border-t border-slate-800">
          <button
            onClick={() => setShowProfile(true)}
            className="w-full flex items-center gap-3 mb-5 p-3 rounded-xl hover:bg-slate-800 transition-all duration-300"
          >
            <div className="w-11 h-11 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 flex items-center justify-center text-white font-bold text-lg shadow-lg">
              👤
            </div>

            <div className="text-left">
              <p className="text-white font-semibold text-lg">
                My Profile
              </p>

              <p className="text-slate-400 text-sm">
                View Details
              </p>
            </div>
          </button>

          <button
            onClick={onLogout}
            className="group w-full flex items-center justify-center gap-2 py-3 rounded-xl
                       bg-slate-800 border border-slate-700
                       text-slate-300 font-medium
                       hover:bg-red-500/10 hover:border-red-500/40
                       hover:text-red-400 hover:shadow-lg
                       transition-all duration-300"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <MyProfile
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        student={student}
      />
    </>
  );
}