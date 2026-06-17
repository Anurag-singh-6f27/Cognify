import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import Login from "./pages/Login";
import Register from "./pages/Register";

import Layout from "./components/Layout";
import MyCourses from "./pages/MyCourses";
import Progress from "./pages/Progress";
import CourseDetail from "./pages/CourseDetail";
import Assignments from "./pages/Assignments";
import StudyPlanner from "./pages/StudyPlanner";

// TEACHER
import TeacherLayout from "./components/teacher/TeacherLayout";
import Dashboard from "./pages/teacher/Dashboard";
import TeacherCourses from "./pages/teacher/Courses";
import CreateCourse from "./pages/teacher/CreateCourse";
import CourseManage from "./pages/teacher/CourseManage";
import StudentAnalytics from "./pages/teacher/StudentAnalytics";
import AddVideos from "./pages/teacher/AddVideos";

// 🔐 PROTECTION
import ProtectedRoute from "./components/ProtectedRoute";

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>

        {/* AUTH */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ================= STUDENT ROUTES ================= */}
        <Route
          path="/courses"
          element={
            <ProtectedRoute role="STUDENT">
              <Layout>
                <MyCourses />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/progress"
          element={
            <ProtectedRoute role="STUDENT">
              <Layout>
                <Progress />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/course/:id"
          element={
            <ProtectedRoute role="STUDENT">
              <Layout>
                <CourseDetail />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/assignments"
          element={
            <ProtectedRoute role="STUDENT">
              <Layout>
                <Assignments />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/study-planner"
          element={
            <ProtectedRoute role="STUDENT">
              <Layout>
                <StudyPlanner />
              </Layout>
            </ProtectedRoute>
          }
        />
        {/* ================= TEACHER ROUTES ================= */}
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
          path="/teacher/student/:id"
          element={
            <ProtectedRoute role="TEACHER">
              <TeacherLayout>
                <StudentAnalytics />
              </TeacherLayout>
            </ProtectedRoute>
          }
        />

      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}