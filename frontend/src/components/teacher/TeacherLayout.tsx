import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import TeacherSidebar from "./TeacherSidebar";

export default function TeacherLayout({ children }: any) {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    // ❌ Not logged in OR not teacher
    if (!token || role !== "TEACHER") {
      navigate("/");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="flex h-screen bg-gray-50">

      {/* Sidebar with logout */}
      <TeacherSidebar onLogout={handleLogout} />

      <div className="flex-1 p-6 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}