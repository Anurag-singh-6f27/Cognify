import API from "./api";

/* =========================
   AUTH APIs
========================= */

// 🔐 LOGIN
export const loginUser = async (data: {
  email: string;
  password: string;
}) => {
  const res = await API.post("/auth/login", data);

  const token = res.data.token || res.data.accessToken;

  localStorage.setItem("token", token);
  localStorage.setItem("role", res.data.role);
  localStorage.setItem("userId", String(res.data.userId));
  localStorage.setItem("name", res.data.name);

  return res.data;
};

// 📝 REGISTER
export const registerUser = async (data: {
  name: string;
  email: string;
  password: string;
  role: "STUDENT" | "TEACHER";
}) => {
  const res = await API.post("/auth/register", data);
  return res.data;
};

// 🚪 LOGOUT
export const logoutUser = () => {
  localStorage.removeItem("token");
};


/* =========================
   COURSE APIs
========================= */

// 📚 GET STUDENT COURSES (v2 DTO)
export const getStudentCourses = async () => {
  const res = await API.get("/api/courses/student/v2");
  return res.data;
};

// 📖 GET COURSE DETAILS
export const getCourseDetails = async (courseId: number) => {
  const res = await API.get(`/api/courses/${courseId}`);
  return res.data;
};
export const getStudentProgress = async () => {
  const res = await API.get("/api/courses/student/progress");
  return res.data;
};




// 👨‍🏫 Teacher Courses
export const getTeacherCourses = async () => {
  const res = await API.get("/api/courses/teacher");
  return res.data;
};
export const getTeacherDashboard = async () => {
  const response = await API.get(
    "/api/courses/teacher/dashboard"
  );

  return response.data;
};

export const getCourseVideos = async (courseId: number) => {
  const res = await API.get(`/api/courses/${courseId}/videos`);
  return res.data;
};


export const createCourse = async (data: {
  title: string;
  description: string;
}) => {
  const res = await API.post("/api/courses", data);
  return res.data;
};

export const addVideo = async (
  courseId: number,
  data: {
    title: string;
    youtubeUrl: string;
    orderIndex: number;
  }
) => {
  const res = await API.post(
    `/api/courses/${courseId}/videos`,
    data
  );

  return res.data;
};


export const deleteVideo = async (
  videoId: number
) => {
  await API.delete(
    `/api/courses/videos/${videoId}`
  );
};