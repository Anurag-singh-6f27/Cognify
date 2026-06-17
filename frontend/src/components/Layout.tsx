import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token || role !== "STUDENT") {
      navigate("/");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="flex h-screen bg-slate-950">
      {/* Sidebar */}
      {sidebarOpen && (
        <Sidebar
          onLogout={handleLogout}
          onCollapse={() => setSidebarOpen(false)}
        />
      )}

      {/* Show Sidebar Button */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="
            fixed
            top-6
            left-6
            z-50
            px-4
            py-2
            rounded-xl
            bg-gradient-to-r
            from-indigo-600
            to-cyan-500
            text-white
            font-semibold
            shadow-lg
            hover:scale-105
            transition-all
            duration-300
          "
        >
          →
        </button>
      )}

      {/* Main Content */}
      <main
        className={`flex-1 overflow-y-auto bg-slate-950 p-8 transition-all duration-300`}
      >
        {children}
      </main>
    </div>
  );
}