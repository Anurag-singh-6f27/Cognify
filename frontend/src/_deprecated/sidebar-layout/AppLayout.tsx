import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import { clearSession } from "../../shared/utils/session";

interface AppLayoutProps {
  children: React.ReactNode;
  role: "student" | "teacher";
}

export default function AppLayout({
  children,
  role,
}: AppLayoutProps) {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    clearSession();
    navigate("/");
  };

  return (
    <div className="flex h-screen bg-slate-950">
      {sidebarOpen && (
        <Sidebar
          role={role}
          onLogout={handleLogout}
          onCollapse={() => setSidebarOpen(false)}
        />
      )}

      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="
            fixed
            top-6
            left-6
            z-50
            w-10
            h-10
            rounded-full
            bg-gradient-to-r
            from-indigo-600
            to-cyan-500
            text-white
            shadow-lg
            hover:scale-110
            transition
          "
        >
          →
        </button>
      )}

      <main className="flex-1 overflow-y-auto bg-slate-950 p-8">
        {children}
      </main>
    </div>
  );
}