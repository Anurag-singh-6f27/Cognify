package com.LearningPlatform.main.videoprogress.controllers;

import com.LearningPlatform.main.videoprogress.dto.CourseProgressResponse;
import com.LearningPlatform.main.videoprogress.dto.VideoProgressRequest;
import com.LearningPlatform.main.videoprogress.dto.VideoProgressResponse;
import com.LearningPlatform.main.videoprogress.service.VideoProgressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/progress")
@RequiredArgsConstructor
public class VideoProgressController {

    private final VideoProgressService videoProgressService;


    @PostMapping("/video")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<VideoProgressResponse> updateProgress(
            @Valid @RequestBody VideoProgressRequest request
    ) {
        return ResponseEntity.ok(videoProgressService.updateProgress(request));
    }


    @GetMapping("/video/{videoId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<VideoProgressResponse> getVideoProgress(@PathVariable Long videoId) {
        return ResponseEntity.ok(videoProgressService.getVideoProgress(videoId));
    }


    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<CourseProgressResponse> getCourseProgress(@PathVariable Integer courseId) {
        return ResponseEntity.ok(videoProgressService.getCourseProgress(courseId));
    }
}
