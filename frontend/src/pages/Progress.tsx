import { useEffect, useState } from "react";
import { getStudentProgress } from "../services/authService";

export default function Progress() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    try {
      const res = await getStudentProgress();
      setData(res);
    } catch (err) {
      console.error(err);
    }
  };

  const totalCourses = data.length;

  const avgCompletion =
    totalCourses === 0
      ? 0
      : Math.round(
          data.reduce(
            (acc, c) => acc + c.progressPercentage,
            0
          ) / totalCourses
        );

  const totalWatchTime = data.reduce(
    (acc, c) => acc + c.totalWatchTime,
    0
  );

  const completedCourses = data.filter(
    (c) => c.progressPercentage === 100
  ).length;

  const formatTime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return `${h}h ${m}m`;
  };

  return (
    <div className="p-8">
      {/* PAGE TITLE */}
      <h1 className="text-4xl font-bold text-white mb-8">
        My Progress
      </h1>

      {/* TOP CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Watch Time"
          value={formatTime(totalWatchTime)}
        />

        <StatCard
          title="Avg Completion"
          value={`${avgCompletion}%`}
        />

        <StatCard
          title="Enrolled Courses"
          value={totalCourses}
        />

        <StatCard
          title="Completed Courses"
          value={completedCourses}
        />
      </div>

      {/* DETAILS SECTION */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-6">
          Course Progress Details
        </h2>

        {/* TABLE HEADER */}
        <div className="grid grid-cols-4 text-sm text-slate-400 border-b border-slate-700 pb-4 mb-4">
          <span>Course Name</span>
          <span>Progress</span>
          <span>Videos Completed</span>
          <span>Watch Time</span>
        </div>

        {/* EMPTY STATE */}
        {data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="text-5xl mb-4">📊</div>

            <h3 className="text-xl font-semibold text-white mb-2">
              No Progress Yet
            </h3>

            <p className="text-slate-400">
              Start learning a course to track your progress.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {data.map((course) => (
              <div
                key={course.courseId}
                className="grid grid-cols-4 items-center gap-6 py-4 border-b border-slate-700 last:border-0"
              >
                {/* COURSE */}
                <div>
                  <p className="text-white font-medium">
                    {course.courseTitle}
                  </p>
                </div>

                {/* PROGRESS */}
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-xs text-slate-400">
                      Progress
                    </span>

                    <span className="text-xs font-semibold text-cyan-400">
                      {Math.round(course.progressPercentage)}%
                    </span>
                  </div>

                  <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(34,211,238,0.6)]"
                      style={{
                        width: `${course.progressPercentage}%`,
                      }}
                    />
                  </div>
                </div>

                {/* VIDEOS */}
                <div className="text-slate-300">
                  {course.completedVideos} /{" "}
                  {course.totalVideos}
                </div>

                {/* WATCH TIME */}
                <div className="text-slate-300">
                  {formatTime(course.totalWatchTime)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* STAT CARD */
function StatCard({
  title,
  value,
}: {
  title: string;
  value: string | number;
}) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-lg p-6">
      <p className="text-slate-400 text-sm mb-2">
        {title}
      </p>

      <h2 className="text-3xl font-bold text-white">
        {value}
      </h2>
    </div>
  );
}