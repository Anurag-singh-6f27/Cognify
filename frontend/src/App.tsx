import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

// LANDING (loaded on demand: it ships the 3D scene)
const LandingPage = lazy(() => import("./modules/landing/pages/LandingPage"));

// AUTH
import AuthLayout from "./modules/auth/components/AuthLayout";
import Login from "./modules/auth/pages/Login";
import Register from "./modules/auth/pages/Register";
import OAuthCallback from "./modules/auth/pages/OAuthCallback";

// THEME
import { ThemeProvider } from "./shared/theme/ThemeProvider";

// STUDENT
import MyCourses from "./modules/student/pages/MyCourses";
import StudentDashboard from "./modules/student/pages/Dashboard";
import Progress from "./modules/student/pages/Progress";
import CourseDetail from "./modules/student/pages/CourseDetail";
import Assignments from "./modules/student/pages/Assignments";
import StudyPlanner from "./modules/student/pages/StudyPlanner";
import StudentLayout from "./modules/student/components/StudentLayout";

// TEACHER
import Dashboard from "./modules/teacher/pages/Dashboard";
import TeacherCourses from "./modules/teacher/pages/Courses";
import CreateCourse from "./modules/teacher/pages/CreateCourse";
import CourseManage from "./modules/teacher/pages/CourseManage";
import StudentAnalytics from "./modules/teacher/pages/StudentAnalytics";
import AddVideos from "./modules/teacher/pages/AddVideos";
import Students from "./modules/teacher/pages/Students";
import Analytics from "./modules/teacher/pages/Analytics";
import TeacherLayout from "./modules/teacher/components/TeacherLayout";

// AUTH
import ProtectedRoute from "./modules/auth/components/ProtectedRoute";

/** Starts every page at the top (but lets #anchor links on the landing page scroll to their section). */
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status" aria-label="Loading">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-300 border-t-indigo-500" />
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  // /login and /register share one persistent layout (AuthLayout) so its panels can
  // slide between sides instead of remounting. Every other page keys by path.
  const routesKey =
    location.pathname === "/login" || location.pathname === "/register"
      ? "auth"
      : location.pathname;

  return (
    <Suspense fallback={<RouteFallback />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={routesKey}>
          {/* ================= LANDING (what visitors see first) ================= */}

          <Route path="/" element={<LandingPage />} />

          {/* ================= AUTH ================= */}

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          <Route path="/oauth/callback" element={<OAuthCallback />} />

          {/* ================= STUDENT ================= */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="STUDENT">
                <StudentLayout>
                  <StudentDashboard />
                </StudentLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses"
            element={
              <ProtectedRoute role="STUDENT">
                <StudentLayout>
                  <MyCourses />
                </StudentLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/progress"
            element={
              <ProtectedRoute role="STUDENT">
                <StudentLayout>
                  <Progress />
                </StudentLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/course/:id"
            element={
              <ProtectedRoute role="STUDENT">
                <StudentLayout>
                  <CourseDetail />
                </StudentLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/assignments"
            element={
              <ProtectedRoute role="STUDENT">
                <StudentLayout>
                  <Assignments />
                </StudentLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/study-planner"
            element={
              <ProtectedRoute role="STUDENT">
                <StudentLayout>
                  <StudyPlanner />
                </StudentLayout>
              </ProtectedRoute>
            }
          />

          {/* ================= TEACHER ================= */}

          <Route
            path="/teacher/dashboard"
            element={
              <ProtectedRoute role="TEACHER">
                <TeacherLayout>
                  <Dashboard />
                </TeacherLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/courses"
            element={
              <ProtectedRoute role="TEACHER">
                <TeacherLayout>
                  <TeacherCourses />
                </TeacherLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/create"
            element={
              <ProtectedRoute role="TEACHER">
                <TeacherLayout>
                  <CreateCourse />
                </TeacherLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/course/:id"
            element={
              <ProtectedRoute role="TEACHER">
                <TeacherLayout>
                  <CourseManage />
                </TeacherLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/course/:id/videos"
            element={
              <ProtectedRoute role="TEACHER">
                <TeacherLayout>
                  <AddVideos />
                </TeacherLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/course/:courseId/student/:studentId"
            element={
              <ProtectedRoute role="TEACHER">
                <TeacherLayout>
                  <StudentAnalytics />
                </TeacherLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/students"
            element={
              <ProtectedRoute role="TEACHER">
                <TeacherLayout>
                  <Students />
                </TeacherLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/analytics"
            element={
              <ProtectedRoute role="TEACHER">
                <TeacherLayout>
                  <Analytics />
                </TeacherLayout>
              </ProtectedRoute>
            }
          />

          {/* Anything else goes back to the landing page */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AnimatedRoutes />
      </BrowserRouter>
    </ThemeProvider>
  );
}