package com.LearningPlatform.main.course.service;

import com.LearningPlatform.main.auth.model.Role;
import com.LearningPlatform.main.auth.model.User;
import com.LearningPlatform.main.auth.repository.UserRepository;
import com.LearningPlatform.main.course.dto.CourseResponse;
import com.LearningPlatform.main.course.dto.ProgressResponse;
import com.LearningPlatform.main.course.dto.TeacherDashboardResponse;
import com.LearningPlatform.main.course.model.Course;
import com.LearningPlatform.main.course.model.CourseEnrollment;
import com.LearningPlatform.main.course.model.CourseProgress;
import com.LearningPlatform.main.course.model.Video;
import com.LearningPlatform.main.course.repository.CourseEnrollmentRepository;
import com.LearningPlatform.main.course.repository.CourseProgressRepository;
import com.LearningPlatform.main.course.repository.CourseRepository;
import com.LearningPlatform.main.course.repository.VideoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final VideoRepository videoRepository;
    private final CourseEnrollmentRepository courseEnrollmentRepository;
    private final CourseProgressRepository courseProgressRepository;

    public Course createCourse(String title, String description) {

        User user = getCurrentUser();

        if (!user.getRole().equals(Role.TEACHER)) {
            throw new RuntimeException("Only teachers can create courses");
        }

        Course course = new Course();
        course.setTitle(title);
        course.setDescription(description);
        course.setTeacher(user); // ✅ FIXED
        course.setCreatedAt(LocalDateTime.now());

        return courseRepository.save(course);
    }

    public Video addVideo(Integer courseId, String title, String youtubeUrl, Integer orderIndex) {

        User user = getCurrentUser();

        if (!user.getRole().equals(Role.TEACHER)) {
            throw new RuntimeException("Only teachers can add videos");
        }

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        if (!course.getTeacher().getId().equals(user.getId())) {
            throw new RuntimeException("This course does not belong to you");
        }

        String videoId = extractVideoId(youtubeUrl);

        String thumbnailUrl =
                generateThumbnailUrl(videoId);

        Video video = new Video();

        video.setTitle(title);
        video.setYoutubeUrl(youtubeUrl);
        video.setThumbnailUrl(thumbnailUrl);

        video.setOrderIndex(orderIndex);
        video.setCourse(course);

        video.setCreatedAt(LocalDateTime.now());

        video.setDuration(300);


        System.out.println("VIDEO ID = " + videoId);

        return videoRepository.save(video);
    }

    private User getCurrentUser() {

        Authentication authentication = SecurityContextHolder
                .getContext()
                .getAuthentication();

        String email = authentication.getName(); // username from JWT

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public CourseEnrollment enrollStudent(Integer courseId, Integer studentId) {

        User user = getCurrentUser();

        if (!user.getRole().equals(Role.TEACHER)) {
            throw new RuntimeException("Only teachers can enroll students");
        }

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));


        if (!course.getTeacher().getId().equals(user.getId())) {
            throw new RuntimeException("You can only enroll students in your own course");
        }


        boolean alreadyEnrolled = courseEnrollmentRepository
                .existsByStudentIdAndCourseId(studentId, courseId);

        if (alreadyEnrolled) {
            throw new RuntimeException("Student is already enrolled in this course");
        }


        CourseEnrollment enrollment = new CourseEnrollment();
        enrollment.setStudentId(studentId);
        enrollment.setCourseId(courseId);
        enrollment.setAssignedAt(LocalDateTime.now());


        return courseEnrollmentRepository.save(enrollment);
    }

    public List<Course> getStudentCourses() {

        // 1. Get current user
        User user = getCurrentUser();

        // 2. Only STUDENT allowed
        if (!user.getRole().equals(Role.STUDENT)) {
            throw new RuntimeException("Only students can access their courses");
        }

        Integer studentId = user.getId().intValue();

        // 3. Get enrollments
        List<CourseEnrollment> enrollments =
                courseEnrollmentRepository.findByStudentId(studentId);

        // 4. Extract courseIds
        List<Integer> courseIds = enrollments.stream()
                .map(CourseEnrollment::getCourseId)
                .toList();

        // 5. Fetch courses
        return courseRepository.findAllById(courseIds);
    }

    public Course getCourseDetails(Integer courseId) {

        // 1. Get current user
        User user = getCurrentUser();

        // 2. Fetch course
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        Long userId = user.getId();

        // 3. Access control
        if (user.getRole().equals(Role.TEACHER)) {

            // Teacher → must own the course
            if (!course.getTeacher().getId().equals(userId)) {
                throw new RuntimeException("You are not allowed to view this course");
            }

        } else if (user.getRole().equals(Role.STUDENT)) {

            // Student → must be enrolled
            boolean enrolled = courseEnrollmentRepository
                    .existsByStudentIdAndCourseId(userId.intValue(), courseId);

            if (!enrolled) {
                throw new RuntimeException("You are not enrolled in this course");
            }

        } else {
            throw new RuntimeException("Unauthorized access");
        }

        // 4. Load videos (ordered)
        List<Video> videos = videoRepository
                .findByCourse_IdOrderByOrderIndexAsc(courseId);

        // 5. Attach videos to course
        course.setVideos(videos);

        return course;
    }

    public List<CourseResponse> getStudentCoursesV2() {

        User user = getCurrentUser();

        if (!user.getRole().equals(Role.STUDENT)) {
            throw new RuntimeException("Only students can access their courses");
        }

        Integer studentId = user.getId().intValue();

        List<CourseEnrollment> enrollments =
                courseEnrollmentRepository.findByStudentId(studentId);

        return enrollments.stream()
                .map(enrollment -> {
                    Course course = courseRepository.findById(enrollment.getCourseId())
                            .orElseThrow();
                    int totalVideos = videoRepository
                            .findByCourse_IdOrderByOrderIndexAsc(course.getId())
                            .size();

                    return new CourseResponse(
                            course.getId(),
                            course.getTitle(),
                            course.getDescription(),
                            totalVideos
                    );
                })
                .toList();
    }

    public List<ProgressResponse> getStudentProgress() {

        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        User student = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 🔹 Get all course progress directly (BEST APPROACH)
        List<CourseProgress> progressList =
                courseProgressRepository.findByStudent_Id(student.getId());

        return progressList.stream().map(progress -> {

            Course course = progress.getCourse();

            int completedVideos = progress.getVideosCompleted() != null
                    ? progress.getVideosCompleted()
                    : 0;

            int totalVideos = course.getVideos() != null
                    ? course.getVideos().size()
                    : 0;

            double percentage = progress.getCompletionPercentage() != null
                    ? progress.getCompletionPercentage()
                    : 0;

            long totalWatchTime = progress.getTotalWatchTime() != null
                    ? progress.getTotalWatchTime()
                    : 0;

            return new ProgressResponse(
                    course.getId(),
                    course.getTitle(),
                    completedVideos,
                    totalVideos,
                    percentage,
                    totalWatchTime
            );

        }).toList();
    }

    public List<Video> getCourseVideos(Integer courseId) {
        return videoRepository.findByCourse_IdOrderByOrderIndexAsc(courseId);
    }

    public List<CourseResponse> getTeacherCourses() {

        User user = getCurrentUser();

        if (!user.getRole().equals(Role.TEACHER)) {
            throw new RuntimeException("Only teachers can access their courses");
        }

        List<Course> courses = courseRepository.findByTeacher(user);

        return courses.stream()
                .map(course -> {
                    int totalVideos = videoRepository
                            .findByCourse_IdOrderByOrderIndexAsc(course.getId())
                            .size();

                    return new CourseResponse(
                            course.getId(),
                            course.getTitle(),
                            course.getDescription(),
                            totalVideos
                    );
                })
                .toList();
    }

    public TeacherDashboardResponse getDashboardStats() {

        User teacher = getCurrentUser();

        List<Course> courses =
                courseRepository.findByTeacher(teacher);

        List<Integer> courseIds = courses.stream()
                .map(Course::getId)
                .toList();

        long totalCourses = courses.size();

        if (courseIds.isEmpty()) {
            return new TeacherDashboardResponse(
                    0,
                    0,
                    0,
                    0
            );
        }

        long totalStudents =
                courseEnrollmentRepository
                        .countUniqueStudentsByCourseIds(courseIds);

        Double avgCompletion =
                courseProgressRepository
                        .getAverageCompletion(courseIds);

        Long totalWatchTime =
                courseProgressRepository
                        .getTotalWatchTime(courseIds);

        return new TeacherDashboardResponse(
                (int) totalCourses,
                totalStudents,
                avgCompletion == null ? 0 : avgCompletion,
                totalWatchTime == null ? 0 : totalWatchTime
        );
    }

    public void deleteVideo(Integer videoId) {
            Video video = videoRepository.findById(videoId)
                    .orElseThrow(() ->
                            new RuntimeException("Video not found"));
        videoRepository.delete(video);
    }

    private String extractVideoId(String youtubeUrl) {

        String regex =
                "(?:youtu\\.be/|youtube\\.com(?:/embed/|/v/|/watch\\?v=|/watch\\?.+&v=))([^?&\"'>]+)";

        Pattern pattern = Pattern.compile(regex);
        Matcher matcher = pattern.matcher(youtubeUrl);

        if (matcher.find()) {
            return matcher.group(1);
        }

        throw new RuntimeException("Invalid YouTube URL");
    }

    private String generateThumbnailUrl(String videoId) {
        return "https://img.youtube.com/vi/"
                + videoId
                + "/hqdefault.jpg";
    }
}