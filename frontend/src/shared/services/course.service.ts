/**
 * Course API calls used by BOTH students and teachers.
 */
import API from "./api";

// 📖 GET COURSE DETAILS
export const getCourseDetails = async (courseId: number) => {
  const res = await API.get(`/api/courses/${courseId}`);
  return res.data;
};

export const getCourseVideos = async (courseId: number) => {
  const res = await API.get(`/api/courses/${courseId}/videos`);
  return res.data;
};
