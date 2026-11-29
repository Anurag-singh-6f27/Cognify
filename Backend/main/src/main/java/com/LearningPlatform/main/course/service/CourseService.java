package com.LearningPlatform.main.course.service;

import com.LearningPlatform.main.auth.dto.YoutubeVideoInfo;
import com.LearningPlatform.main.course.dto.StudentDto;
import com.LearningPlatform.main.auth.model.Role;
import com.LearningPlatform.main.auth.model.User;
import com.LearningPlatform.main.auth.repository.UserRepository;
import com.LearningPlatform.main.auth.service.YoutubeService;
import com.LearningPlatform.main.course.dto.CourseResponse;
import com.LearningPlatform.main.course.dto.ProgressResponse;
import com.LearningPlatform.main.course.dto.TeacherDashboardResponse;
import com.LearningPlatform.main.course.model.Course;
import com.LearningPlatform.main.course.model.CourseEnrollment;
import com.LearningPlatform.main.course.model.Video;
import com.LearningPlatform.main.course.repository.CourseEnrollmentRepository;
import com.LearningPlatform.main.course.repository.CourseRepository;
import com.LearningPlatform.main.course.repository.VideoRepository;
import com.LearningPlatform.main.exceptionHandling.exceptions.ForbiddenActionException;
import com.LearningPlatform.main.exceptionHandling.exceptions.ResourceNotFoundException;
import com.LearningPlatform.main.videoprogress.model.VideoProgress;
import com.LearningPlatform.main.videoprogress.model.VideoStatus;
import com.LearningPlatform.main.videoprogress.repository.VideoProgressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final VideoRepository videoRepository;
    private final CourseEnrollmentRepository courseEnrollmentRepository;
    private final VideoProgressRepository videoProgressRepository;
    private final YoutubeService youtubeService;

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

    public Video addVideo(Integer courseId, String youtubeUrl, Integer orderIndex) {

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

        YoutubeVideoInfo youtubeInfo =
                youtubeService.getVideoInfo(videoId);

        Video video = new Video();

        video.setVideoId(videoId);

        video.setYoutubeUrl(youtubeUrl);

        video.setTitle(
                youtubeInfo.getTitle()
        );

        video.setDescription(
                youtubeInfo.getDescription()
        );

        video.setChannelTitle(
                youtubeInfo.getChannelTitle()
        );

        video.setThumbnailUrl(
                youtubeInfo.getThumbnailUrl()
        );

        video.setDuration(
                youtubeInfo.getDuration()
        );

        video.setOrderIndex(orderIndex);

        video.setCourse(course);

        video.setCreatedAt(LocalDateTime.now());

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

    public List<StudentDto> getEnrolledStudents(Integer courseId) {

        User teacher = getCurrentUser();

        if (!teacher.getRole().equals(Role.TEACHER)) {
            throw new RuntimeException("Only teachers can view enrolled students");
        }

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        if (!course.getTeacher().getId().equals(teacher.getId())) {
            throw new RuntimeException("You can only view students of your own course");
        }

        List<CourseEnrollment> enrollments =
                courseEnrollmentRepository.findByCourseId(courseId);

        return enrollments.stream()
                .map(enrollment -> {

                    User student = userRepository.findById(
                                    Long.valueOf(enrollment.getStudentId()))
                            .orElseThrow(() ->
                                    new RuntimeException("Student not found"));

                    return StudentDto.builder()
                            .id(student.getId().intValue())
                            .name(student.getName())
                            .email(student.getEmail())
                            .build();

                })
                .toList();
    }

    public List<StudentDto> searchStudents(String query) {

        User teacher = getCurrentUser();

        if (!teacher.getRole().equals(Role.TEACHER)) {
            throw new RuntimeException("Only teachers can search students");
        }

        return userRepository.searchStudents(query)
                .stream()
                .map(student -> StudentDto.builder()
                        .id(student.getId().intValue())
                        .name(student.getName())
                        .email(student.getEmail())
                        .build())
                .toList();
    }

    public void removeStudent(Integer courseId, Integer studentId) {

        User teacher = getCurrentUser();

        if (!teacher.getRole().equals(Role.TEACHER)) {
            throw new RuntimeException("Only teachers can remove students");
        }

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        if (!course.getTeacher().getId().equals(teacher.getId())) {
            throw new RuntimeException("You can only modify your own course");
        }

        CourseEnrollment enrollment =
                courseEnrollmentRepository
                        .findByCourseIdAndStudentId(courseId, studentId)
                        .orElseThrow(() ->
                                new RuntimeException("Student is not enrolled"));

        courseEnrollmentRepository.delete(enrollment);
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

        // 3 queries in total, however many courses: enrollments (with course), video counts, progress.
        List<CourseEnrollment> enrollments =
                courseEnrollmentRepository.findWithCourseByStudentId(user.getId().intValue());

        Map<Integer, Long> counts = videoCounts(
                enrollments.stream().map(CourseEnrollment::getCourseId).toList());
        Map<Integer, double[]> byCourse = progressByCourse(user.getId());

        return enrollments.stream()
                .map(enrollment -> {
                    Course course = enrollment.getCourse();
                    int totalVideos = counts.getOrDefault(course.getId(), 0L).intValue();
                    double[] agg = byCourse.getOrDefault(course.getId(), new double[3]);

                    double percentage = totalVideos > 0 ? agg[1] / totalVideos : 0;

                    return new CourseResponse(
                            course.getId(),
                            course.getTitle(),
                            course.getDescription(),
                            totalVideos,
                            Math.round(percentage * 10) / 10.0,
                            (int) agg[0] + " / " + totalVideos
                    );
                })
                .toList();
    }

    /**
     * Per-course numbers for one student, derived from video_progress (never stored twice):
     * courseId -> [completedLessons, sumOfLessonPercent, totalWatchSeconds].
     * A completed lesson counts as 100% so a finished course reads 100%.
     */
    private Map<Integer, double[]> progressByCourse(Long studentId) {
        Map<Integer, double[]> byCourse = new HashMap<>();

        for (VideoProgress vp : videoProgressRepository.findByStudentId(studentId)) {
            if (vp.getCourseId() == null) {
                continue;
            }
            boolean completed = vp.getStatus() == VideoStatus.COMPLETED || vp.isCompleted();

            double[] agg = byCourse.computeIfAbsent(vp.getCourseId(), k -> new double[3]);
            if (completed) {
                agg[0] += 1;
            }
            agg[1] += completed ? 100.0 : vp.getCompletionPercentage();
            agg[2] += vp.getTotalWatchSec();
        }
        return byCourse;
    }

    /** courseId -> number of videos, for many courses in one query. */
    private Map<Integer, Long> videoCounts(List<Integer> courseIds) {
        Map<Integer, Long> counts = new HashMap<>();
        if (courseIds.isEmpty()) {
            return counts;
        }
        for (Object[] row : videoRepository.countByCourseIds(courseIds)) {
            counts.put(((Number) row[0]).intValue(), ((Number) row[1]).longValue());
        }
        return counts;
    }

    public List<ProgressResponse> getStudentProgress() {

        User student = getCurrentUser();

        // Start from enrollments so enrolled-but-untouched courses appear too.
        List<CourseEnrollment> enrollments =
                courseEnrollmentRepository.findWithCourseByStudentId(student.getId().intValue());

        Map<Integer, double[]> byCourse = progressByCourse(student.getId());
        Map<Integer, Long> counts = videoCounts(
                enrollments.stream().map(CourseEnrollment::getCourseId).toList());

        return enrollments.stream()
                .map(enrollment -> {
                    Course course = enrollment.getCourse();
                    int totalVideos = counts.getOrDefault(course.getId(), 0L).intValue();
                    double[] agg = byCourse.getOrDefault(course.getId(), new double[3]);

                    // Unstarted videos count as 0, so divide by ALL videos in the course.
                    double percentage = totalVideos > 0 ? agg[1] / totalVideos : 0;

                    return new ProgressResponse(
                            course.getId(),
                            course.getTitle(),
                            (int) agg[0],
                            totalVideos,
                            percentage,
                            (long) agg[2]
                    );
                })
                .toList();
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

        Object[] sums = videoProgressRepository.sumForCourses(courseIds).getFirst();
        Object[] done = videoProgressRepository.sumCompletedForCourses(courseIds, VideoStatus.COMPLETED).getFirst();
        long totalWatchTime = ((Number) sums[1]).longValue();

        // a completed lesson counts as 100% (swap its stored percent for 100)
        double completionSum = ((Number) sums[0]).doubleValue()
                - ((Number) done[1]).doubleValue()
                + 100.0 * ((Number) done[0]).longValue();

        // every enrolled student x every video, so students who never started pull the average down
        long possible = 0;
        for (Integer courseId : courseIds) {
            possible += (long) courseEnrollmentRepository.findByCourseId(courseId).size()
                    * videoRepository.countByCourse_Id(courseId);
        }
        double avgCompletion = possible > 0 ? completionSum / possible : 0;

        return new TeacherDashboardResponse(
                (int) totalCourses,
                totalStudents,
                avgCompletion,
                totalWatchTime
        );
    }

    @Transactional
    public void deleteVideo(Integer videoId) {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found"));

        // Only the teacher who owns the course may delete its videos.
        User caller = getCurrentUser();
        if (caller.getRole() != Role.TEACHER
                || video.getCourse().getTeacher() == null
                || !video.getCourse().getTeacher().getId().equals(caller.getId())) {
            throw new ForbiddenActionException("You can only delete videos from your own courses");
        }

        videoProgressRepository.deleteByVideoId(videoId.longValue());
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