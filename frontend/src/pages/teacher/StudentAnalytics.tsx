import { useParams } from "react-router-dom";
import StatCard from "../../components/StatCard";

export default function StudentAnalytics() {
  const { id } = useParams();

  const student = {
    name: "Alice Johnson",
    email: "alice@example.com",
    progress: 85,
    videosWatched: "36/42",
    watchTime: "14h 20m",
    avgWatch: "92%",
  };

  return (
    <div className="p-6">

      {/* HEADER */}
      <h1 className="text-2xl font-bold">{student.name}</h1>
      <p className="text-gray-500">{student.email}</p>

      {/* STATS */}
      <div className="grid grid-cols-4 gap-4 mt-6">
        <StatCard title="Overall Progress" value={`${student.progress}%`} />
        <StatCard title="Videos Watched" value={student.videosWatched} />
        <StatCard title="Total Watch Time" value={student.watchTime} />
        <StatCard title="Avg Watch %" value={student.avgWatch} />
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-2 gap-6 mt-6">
        <div className="bg-white p-4 rounded-xl border">
          Videos Completed per Week (chart)
        </div>
        <div className="bg-white p-4 rounded-xl border">
          Watch Time per Week (chart)
        </div>
      </div>

      {/* ACTIVITY */}
      <div className="bg-white p-4 rounded-xl border mt-6">
        <h2 className="font-semibold mb-4">Recent Activity</h2>

        <div className="space-y-3">
          <div className="flex justify-between">
            <span>Introduction to React Hooks</span>
            <span className="text-green-500">Completed</span>
          </div>

          <div className="flex justify-between">
            <span>Understanding useState</span>
            <span className="text-green-500">Completed</span>
          </div>
        </div>
      </div>

    </div>
  );
}