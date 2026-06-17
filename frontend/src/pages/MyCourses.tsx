import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getStudentCourses } from "../services/authService";

type Course = {
  id: number;
  title: string;
  description: string;
  progress?: number;
  videos?: string;
  image?: string;
  totalVideos: number;
};

export default function MyCourses() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await getStudentCourses();

        const formatted = data.map((c: any) => ({
          id: c.id,
          title: c.title,
          description: c.description,
          progress: c.progress ?? 0,
          videos: c.videos ?? "0 / 0",
          image:
            c.image ||
            "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600",
          totalVideos: c.totalVideos ?? 0,
        }));

        setCourses(formatted);
      } catch (error) {
        console.error("Failed to load courses", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <p className="text-white text-lg font-medium">
          Loading courses...
        </p>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* PAGE TITLE */}
      <h1 className="text-4xl font-bold text-white mb-8">
        My Courses
      </h1>

      {/* EMPTY STATE */}
      {courses.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center">
          <h2 className="text-xl font-semibold mb-2">
            No courses yet 📚
          </h2>

          <p className="text-gray-500 mb-5">
            You are not enrolled in any courses.
          </p>

          <button
            onClick={() => navigate("/courses")}
            className="px-5 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition"
          >
            Explore Courses
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-slate-800 border border-slate-700 rounded-2xl shadow-lg overflow-hidden"
            >
              {/* COURSE IMAGE */}
              <img
                src={course.image}
                alt={course.title}
                className="h-52 w-full object-cover"
              />

              <div className="p-5">
                {/* TITLE */}
                <h2 className="text-2xl font-semibold text-white mb-2">
                  {course.title}
                </h2>

                {/* DESCRIPTION */}
               <p className="text-slate-300 mb-4">
                  {course.description}
                </p>

                {/* VIDEO COUNT */}
               <p className="text-sm font-medium text-slate-300 mb-2">
                      Videos: 0 / {course.totalVideos}
                    </p>

                {/* PROGRESS BAR */}
                    <div className="mb-5">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-slate-400">
                          Progress
                        </span>

                        <span className="text-xs font-semibold text-cyan-400">
                          {course.progress || 0}%
                        </span>
                      </div>

                      <div className="w-full h-3 bg-slate-700/50 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(34,211,238,0.6)]"
                          style={{ width: `${course.progress || 0}%` }}
                        />
                      </div>
                    </div>

                {/* BUTTON */}
                <button
                  onClick={() =>
                    navigate(`/course/${course.id}`)
                  }
                  className="w-full py-3 rounded-xl text-white font-medium bg-gradient-to-r from-indigo-600 to-indigo-500 hover:opacity-90 transition"
                >
                  Continue Learning
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}