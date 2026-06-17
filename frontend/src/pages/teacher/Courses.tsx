import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTeacherCourses } from "../../services/authService";
import {
  BookOpen,
  Users,
  Plus,
  MoreVertical,
  PlayCircle,
} from "lucide-react";

interface Course {
  id: number;
  title: string;
  description: string;
  totalVideos: number;
}

export default function TeacherCourses() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const data = await getTeacherCourses();
      setCourses(data);
    } catch (error) {
      console.error("Failed to load courses", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            My Courses
          </h1>
          <p className="text-slate-500 mt-1">
            Manage and track all your learning content
          </p>
        </div>

        <button
          onClick={() => navigate("/teacher/create")}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl hover:bg-indigo-700 transition"
        >
          <Plus size={18} />
          Create Course
        </button>
      </div>

      {/* SEARCH BAR */}
      <div className="mb-8">
        <input
          type="text"
          placeholder="Search courses..."
          className="w-full md:w-96 px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* LOADING */}
      {loading ? (
        <div className="text-center py-20 text-slate-500">
          Loading courses...
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white rounded-2xl border p-12 text-center">
          <BookOpen
            size={48}
            className="mx-auto text-slate-300 mb-4"
          />

          <h3 className="text-xl font-semibold mb-2">
            No Courses Yet
          </h3>

          <p className="text-slate-500 mb-6">
            Create your first course to start teaching.
          </p>

          <button
            onClick={() => navigate("/teacher/create")}
            className="bg-indigo-600 text-white px-5 py-3 rounded-xl hover:bg-indigo-700"
          >
            Create Course
          </button>
        </div>
      ) : (
        <>
          {/* COURSE COUNT */}
          <p className="text-sm text-slate-500 mb-4">
            {courses.length} Courses
          </p>

          {/* GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-2xl overflow-hidden border shadow-sm hover:shadow-lg transition"
              >
                {/* THUMBNAIL */}
                <div className="h-48 bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500 relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <BookOpen
                      size={60}
                      className="text-white/90"
                    />
                  </div>

                  <button className="absolute top-3 right-3 bg-white rounded-lg p-2 shadow">
                    <MoreVertical size={16} />
                  </button>
                </div>

                {/* CONTENT */}
                <div className="p-5">
                  <h3 className="font-bold text-lg text-slate-900 line-clamp-2">
                    {course.title}
                  </h3>

                  {/* STATS */}
                  <div className="flex items-center gap-4 mt-4 text-sm text-slate-600">
                    <div className="flex items-center gap-1">
                      <PlayCircle size={16} />
                      {course.totalVideos} Videos
                    </div>

                    <div className="flex items-center gap-1">
                      <Users size={16} />
                      Coming Soon
                    </div>
                  </div>

              
                  <div className="mt-6">
                    <button
                      onClick={() =>
                        navigate(`/teacher/course/${course.id}`)
                      }
                      className="w-full bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700 transition font-medium"
                    >
                      Go To Course
                    </button>
                  </div>
                  </div>
                </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}