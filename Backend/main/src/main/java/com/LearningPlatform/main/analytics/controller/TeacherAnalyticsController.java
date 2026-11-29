package com.LearningPlatform.main.analytics.controller;

import com.LearningPlatform.main.analytics.dto.AnalyticsDtos.*;
import com.LearningPlatform.main.analytics.service.TeacherAnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Teacher analytics. TEACHER role only; ownership is enforced inside the service by the guard. */
@RestController
@RequestMapping("/api/analytics")
@PreAuthorize("hasRole('TEACHER')")
@RequiredArgsConstructor
public class TeacherAnalyticsController {

    private final TeacherAnalyticsService service;

    /** 6.1 All of the teacher's courses with their rosters, in one request. */
    @GetMapping("/rosters")
    public Rosters rosters() {
        return service.rosters();
    }

    /** 6.2 One entry per enrolled student of the course. */
    @GetMapping("/courses/{courseId}")
    public List<RosterEntry> courseRoster(@PathVariable Integer courseId) {
        return service.courseRoster(courseId);
    }

    /** 6.3 Course summary plus one entry per lesson for one student. */
    @GetMapping("/courses/{courseId}/students/{studentId}")
    public StudentCourseAnalytics studentDetail(@PathVariable Integer courseId, @PathVariable Long studentId) {
        return service.studentDetail(courseId, studentId);
    }

    /** 6.4 Per-lesson cohort statistics and the funnel. */
    @GetMapping("/courses/{courseId}/videos")
    public CourseVideos courseVideos(@PathVariable Integer courseId) {
        return service.courseVideos(courseId);
    }

    /** 6.5 Watched / replayed / skipped / stop shares across the lesson's timeline. */
    @GetMapping("/videos/{videoId}/heatmap")
    public Heatmap heatmap(@PathVariable Integer videoId) {
        return service.heatmap(videoId);
    }

    /** 6.6 One student's discrete events on one lesson, oldest first. */
    @GetMapping("/courses/{courseId}/students/{studentId}/videos/{videoId}/timeline")
    public Timeline timeline(@PathVariable Integer courseId,
                             @PathVariable Long studentId,
                             @PathVariable Integer videoId) {
        return service.timeline(courseId, studentId, videoId);
    }
}
