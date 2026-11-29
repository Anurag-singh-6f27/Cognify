/**
 * Teacher API calls for managing the students enrolled in a course.
 */
import API from "../../../shared/services/api";
import { cached, invalidate, teacherKeys } from "./cache";

export interface Student {
  id: number;
  name: string;
  email: string;
}

// 👥 Get enrolled students
export const getEnrolledStudents = (
  courseId: number,
  force = false
): Promise<Student[]> =>
  cached(
    teacherKeys.enrolled(courseId),
    async () => {
      const res = await API.get(`/api/courses/${courseId}/students`);
      return res.data;
    },
    force
  );

/** Enrolment changed: this course's student list + roster and the dashboard totals are stale. */
function invalidateAfterEnrollmentChange(courseId: number) {
  invalidate(
    teacherKeys.enrolled(courseId),
    teacherKeys.roster(courseId),
    teacherKeys.rostersAll,
    teacherKeys.videoStats(courseId),
    "heatmap:", // heatmaps are per video; drop them all rather than look up this course's videos
    "timeline:",
    `student-analytics:${courseId}:`,
    teacherKeys.dashboard
  );
}

// 🔍 Search students
export const searchStudents = async (
  query: string
): Promise<Student[]> => {
  const res = await API.get(
    `/api/courses/students/search`,
    {
      params: { query },
    }
  );

  return res.data;
};

// ➕ Enroll student
export const enrollStudent = async (
  courseId: number,
  studentId: number
) => {
  const res = await API.post(
    `/api/courses/${courseId}/enroll`,
    {
      studentId,
    }
  );

  invalidateAfterEnrollmentChange(courseId);

  return res.data;
};

// ❌ Remove student
export const removeStudent = async (
  courseId: number,
  studentId: number
) => {
  await API.delete(
    `/api/courses/${courseId}/students/${studentId}`
  );

  invalidateAfterEnrollmentChange(courseId);
};
