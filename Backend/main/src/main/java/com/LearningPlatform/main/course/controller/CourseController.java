package com.LearningPlatform.main.course.controller;

import com.LearningPlatform.main.course.dto.*;
import com.LearningPlatform.main.course.model.Course;
import com.LearningPlatform.main.course.model.CourseEnrollment;
import com.LearningPlatform.main.course.model.Video;
import com.LearningPlatform.main.course.service.CourseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
@Validated
public class CourseController {

    private final CourseService courseService;

    // 🔹 Create Course
    @PostMapping
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Course> createCourse(
            @Valid @RequestBody CreateCourseRequest request) {

        Course course = courseService.createCourse(
                request.getTitle(),
                request.getDescription()
        );

        return ResponseEntity.ok(course);
    }

    // 🔹 Add Video
    @PostMapping("/{courseId}/videos")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Video> addVideo(
            @PathVariable Integer courseId,
            @Valid @RequestBody AddVideoRequest request) {

        Video video = courseService.addVideo(
                courseId,
                request.getTitle(),
                request.getYoutubeUrl(),
                request.getOrderIndex()
        );

        return ResponseEntity.ok(video);
    }

    @DeleteMapping("/videos/{videoId}")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Void> deleteVideo(
            @PathVariable Integer videoId
    ){
        courseService.deleteVideo(videoId);
        return ResponseEntity.ok().build();
    }

    // 🔹 Enroll Student
    @PostMapping("/{courseId}/enroll")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<CourseEnrollment> enrollStudent(
            @PathVariable Integer courseId,
            @Valid @RequestBody EnrollmentRequest request) {

        CourseEnrollment enrollment = courseService.enrollStudent(
                courseId,
                request.getStudentId()
        );

        return ResponseEntity.ok(enrollment);
    }

    @GetMapping("/teacher")
    public List<CourseResponse> getTeacherCourses() {
        return courseService.getTeacherCourses();
    }

    @GetMapping("/student")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<Course>> getStudentCourses() {
        return ResponseEntity.ok(courseService.getStudentCourses());
    }

    // 🔹 Get Course Details
    @GetMapping("/{courseId}")
    @PreAuthorize("hasAnyRole('STUDENT','TEACHER')")
    public ResponseEntity<Course> getCourseDetails(@PathVariable Integer courseId) {
        return ResponseEntity.ok(courseService.getCourseDetails(courseId));
    }

    @GetMapping("/student/v2")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<CourseResponse>> getStudentCoursesV2() {
        return ResponseEntity.ok(courseService.getStudentCoursesV2());
    }

    @GetMapping("/student/progress")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<ProgressResponse>> getStudentProgress() {
        return ResponseEntity.ok(courseService.getStudentProgress());
    }
    @GetMapping("/{courseId}/videos")
    @PreAuthorize("hasAnyRole('STUDENT','TEACHER')")
    public ResponseEntity<List<Video>> getCourseVideos(@PathVariable Integer courseId) {
        return ResponseEntity.ok(courseService.getCourseVideos(courseId));
    }
    @GetMapping("/teacher/dashboard")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<TeacherDashboardResponse> getDashboardStats() {

        return ResponseEntity.ok(
                courseService.getDashboardStats()
        );
    }
}