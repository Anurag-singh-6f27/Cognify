import { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { LogOut } from "lucide-react";

import { studentMenu } from "../../modules/student/menu";
import { teacherMenu } from "../../modules/teacher/menu";

import logoText from "../../assets/brand/sidebarlogo.png";
import MyProfile from "../components/MyProfile";

interface SidebarProps {
  role: "student" | "teacher";
  onLogout: () => void;
  onCollapse: () => void;
}

export default function Sidebar({
  role,
  onLogout,
  onCollapse,
}: SidebarProps) {
  const [showProfile, setShowProfile] = useState(false);

  const menu = useMemo(
    () => (role === "student" ? studentMenu : teacherMenu),
    [role]
  );

  const userName =
    localStorage.getItem("name") ||
    (role === "teacher" ? "Teacher" : "Student");

  const profileData = {
    id:
      role === "teacher"
        ? "TEACHER"
        : localStorage.getItem("studentId") || "STUDENT",

    name: userName,

    email:
      localStorage.getItem("email") ||
      "Not Available",

    coursesEnrolled: 0,

    completedCourses: 0,

    inProgressCourses: 0,

    progress: 0,
  };

  return (
    <>
      <aside className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col justify-between relative">

        {/* Collapse Button */}

        <button
          onClick={onCollapse}
          className="
            absolute
            -right-4
            top-6
            z-20
            w-8
            h-8
            rounded-full
            bg-gradient-to-r
            from-indigo-600
            to-cyan-500
            text-white
            font-bold
            shadow-lg
            hover:scale-110
            transition-all
            duration-300
          "
        >
          ←
        </button>

        {/* ===================== TOP ===================== */}

        <div>

          <div className="px-4 pt-6 pb-4">

            <img
              src={logoText}
              alt="Cognify"
              className="w-full max-w-[190px] object-contain"
            />

          </div>

          <div className="px-5 pb-2">

            <p className="text-xs uppercase tracking-widest text-slate-500">

              {role === "teacher"
                ? "Teacher Portal"
                : "Student Portal"}

            </p>

          </div>

          <nav className="mt-3 flex flex-col gap-3 px-4">

            {menu.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-4 rounded-xl transition-all duration-300 ${
                      isActive
                        ? "bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-lg"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`
                  }
                >
                  <Icon size={20} />

                  <span className="font-medium text-lg">
                    {item.title}
                  </span>

                </NavLink>
              );
            })}

          </nav>

        </div>

        {/* ===================== BOTTOM ===================== */}

        <div className="p-5 border-t border-slate-800">

          <button
            onClick={() => setShowProfile(true)}
            className="
              w-full
              flex
              items-center
              gap-3
              mb-5
              p-3
              rounded-xl
              hover:bg-slate-800
              transition-all
              duration-300
            "
          >

            <div
              className="
                w-11
                h-11
                rounded-full
                bg-gradient-to-r
                from-indigo-600
                to-cyan-500
                flex
                items-center
                justify-center
                text-white
                font-bold
                text-lg
                shadow-lg
              "
            >
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="text-left">

              <p className="text-white font-semibold text-lg">

                {userName}

              </p>

              <p className="text-slate-400 text-sm">

                {role === "teacher"
                  ? "Teacher"
                  : "Student"}

              </p>

            </div>

          </button>

          <button
            onClick={onLogout}
            className="
              group
              w-full
              flex
              items-center
              justify-center
              gap-2
              py-3
              rounded-xl
              bg-slate-800
              border
              border-slate-700
              text-slate-300
              font-medium
              hover:bg-red-500/10
              hover:border-red-500/40
              hover:text-red-400
              hover:shadow-lg
              transition-all
              duration-300
            "
          >

            <LogOut size={18} />

            Logout

          </button>

        </div>

      </aside>

      {/* Student profile only for now */}

      {role === "student" && (
        <MyProfile
          isOpen={showProfile}
          onClose={() => setShowProfile(false)}
          student={profileData}
        />
      )}
    </>
  );
}