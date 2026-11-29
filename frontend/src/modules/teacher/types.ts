/** A course as returned by GET /api/courses/teacher. */
export interface TeacherCourse {
  id: number;
  title: string;
  description: string;
  totalVideos: number;
}
