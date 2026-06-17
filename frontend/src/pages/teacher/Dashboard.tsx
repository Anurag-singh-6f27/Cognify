import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  getTeacherCourses,
  getTeacherDashboard,
} from "../../services/authService";

interface Course {
  id: number;
  title: string;
  description: string;
  totalVideos: number;
}

interface DashboardStats {
  totalCourses: number;
  totalStudents: number;
  avgCompletion: number;
  totalWatchTime: number;
}

export default function Dashboard() {
  const navigate = useNavigate();

  const teacherName =
    localStorage.getItem("name")?.split(" ")[0] || "Teacher";

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState<DashboardStats>({
    totalCourses: 0,
    totalStudents: 0,
    avgCompletion: 0,
    totalWatchTime: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [coursesData, dashboardData] = await Promise.all([
        getTeacherCourses(),
        getTeacherDashboard(),
      ]);

      setCourses(coursesData);
      setStats(dashboardData);
    } catch (error) {
      console.error("Failed to load dashboard", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold">
            Welcome back, {teacherName}
          </h1>

          <p className="text-gray-500 text-sm">
            Here's what's happening with your courses today
          </p>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border">
          <p className="text-gray-500 text-sm">Total Courses</p>
          <h2 className="text-xl font-bold mt-2">
            {stats.totalCourses}
          </h2>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border">
          <p className="text-gray-500 text-sm">Total Students</p>
          <h2 className="text-xl font-bold mt-2">
            {stats.totalStudents}
          </h2>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border">
          <p className="text-gray-500 text-sm">Avg Completion</p>
          <h2 className="text-xl font-bold mt-2">
            {stats.avgCompletion.toFixed(1)}%
          </h2>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border">
          <p className="text-gray-500 text-sm">Watch Time</p>
          <h2 className="text-xl font-bold mt-2">
            {Math.floor(stats.totalWatchTime / 60)} min
          </h2>
        </div>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border h-64 flex items-center justify-center text-gray-400">
          Student Enrollment Growth (Coming Soon)
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border h-64 flex items-center justify-center text-gray-400">
          Weekly Watch Time (Coming Soon)
        </div>
      </div>

      {/* MY COURSES */}
      <div className="bg-white p-6 rounded-xl shadow-sm border mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">
            My Courses
          </h2>

          <button
            onClick={() => navigate("/teacher/create")}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            + Create Course
          </button>
        </div>

        {loading ? (
          <div className="text-center py-10 text-gray-500">
            Loading courses...
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            No courses created yet
          </div>
        ) : (
          <div className="space-y-4">
            {courses.map((course) => (
              <div
                key={course.id}
                className="grid grid-cols-3 items-center border rounded-xl p-4"
              >
                {/* LEFT */}
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {course.title}
                  </h3>

                  <p className="text-sm text-gray-500">
                    {course.totalVideos} Videos
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    {course.description}
                  </p>
                </div>

                {/* CENTER */}
                <div className="px-6">
                  <p className="text-sm text-gray-500 mb-1">
                    Analytics Coming Soon
                  </p>

                  <div className="w-full bg-gray-200 h-2 rounded-full">
                    <div
                      className="bg-indigo-600 h-2 rounded-full"
                      style={{ width: "0%" }}
                    />
                  </div>
                </div>

                {/* RIGHT */}
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() =>
                      navigate(`/teacher/course/${course.id}`)
                    }
                    className="px-4 py-1 border rounded-md text-sm hover:bg-gray-100"
                  >
                    Manage
                  </button>

                  <button
                    onClick={() =>
                      navigate(
                        `/teacher/course/${course.id}/videos`
                      )
                    }
                    className="px-4 py-1 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700"
                  >
                    Add Videos
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QUICK ACTIONS */}
      <div className="bg-white p-6 rounded-xl shadow-sm border flex justify-between items-center">
        <div>
          <h3 className="font-semibold">Quick Actions</h3>

          <p className="text-sm text-gray-500">
            Common tasks to manage your platform
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => navigate("/teacher/create")}
            className="px-4 py-2 border rounded-lg"
          >
            New Course
          </button>

          <button className="px-4 py-2 border rounded-lg">
            Bulk Upload
          </button>

          <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg">
            View Analytics
          </button>
        </div>
      </div>
    </div>
  );
}