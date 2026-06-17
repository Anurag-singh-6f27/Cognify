import { ClipboardList } from "lucide-react";

export default function Assignments() {
  return (
    <div className="p-10">
      <h1 className="text-5xl font-bold text-white mb-8">
        Assignments
      </h1>

      <div className="bg-slate-800/80 border border-slate-700 rounded-3xl p-10 min-h-[500px] flex flex-col items-center justify-center">
        <ClipboardList
          size={64}
          className="text-cyan-400 mb-4"
        />

        <h2 className="text-3xl font-semibold text-white mb-2">
          No Assignments Yet
        </h2>

        <p className="text-slate-400 text-lg">
          Upcoming assignments will appear here.
        </p>
      </div>
    </div>
  );
}