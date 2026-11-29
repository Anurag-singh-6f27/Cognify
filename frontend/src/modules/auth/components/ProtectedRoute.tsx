import { Navigate } from "react-router-dom";

type Props = {
  children: React.ReactNode;
  role?: "STUDENT" | "TEACHER";
};

export default function ProtectedRoute({ children, role }: Props) {
  const userRole = localStorage.getItem("role");

  // ❌ Not logged in
  if (!userRole) {
    return <Navigate to="/" />;
  }

  // ❌ Wrong role trying to access route
  if (role && userRole !== role) {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
}