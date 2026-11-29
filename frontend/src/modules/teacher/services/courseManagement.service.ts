/**
 * Teacher API calls for managing their own courses and videos, plus the dashboard.
 */
import API from "../../../shared/services/api";
import { cached, invalidate, peek, teacherKeys } from "./cache";

// 👨‍🏫 Teacher Courses
export const getTeacherCourses = (force = false) =>
  cached(
    teacherKeys.courses,
    async () => {
      const res = await API.get("/api/courses/teacher");
      return res.data;
    },
    force
  );

export const getTeacherDashboard = (force = false) =>
  cached(
    teacherKeys.dashboard,
    async () => {
      const response = await API.get("/api/courses/teacher/dashboard");
      return response.data;
    },
    force
  );

/** Last known data (even if stale) so pages can render instantly. */
export const peekTeacherCourses = <T = any[]>() => peek<T>(teacherKeys.courses);
export const peekTeacherDashboard = <T = any>() => peek<T>(teacherKeys.dashboard);

export const createCourse = async (data: {
  title: string;
  description: string;
}) => {
  const res = await API.post("/api/courses", data);
  invalidate(teacherKeys.courses, teacherKeys.dashboard);
  return res.data;
};

export const addVideo = async (
  courseId: number,
  data: {
    youtubeUrl: string;
    orderIndex: number;
  }
) => {
  const res = await API.post(
    `/api/courses/${courseId}/videos`,
    data
  );

  // Video counts changed: course list, dashboard totals and every roster are now stale.
  invalidateAfterVideoChange();

  return res.data;
};


export const deleteVideo = async (
  videoId: number
) => {
  await API.delete(
    `/api/courses/videos/${videoId}`
  );

  invalidateAfterVideoChange();
};

function invalidateAfterVideoChange() {
  invalidate(
    teacherKeys.courses,
    teacherKeys.dashboard,
    "roster:",
    "video-stats:",
    "heatmap:",
    "timeline:",
    "student-analytics:"
  );
}
