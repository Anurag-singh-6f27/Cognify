package com.LearningPlatform.main.videoprogress.service;

import com.LearningPlatform.main.auth.model.Role;
import com.LearningPlatform.main.auth.model.User;
import com.LearningPlatform.main.auth.util.CurrentUserProvider;
import com.LearningPlatform.main.exceptionHandling.exceptions.ForbiddenActionException;
import com.LearningPlatform.main.exceptionHandling.exceptions.TooManyRequestsException;
import com.LearningPlatform.main.videoprogress.dto.CourseProgressResponse;
import com.LearningPlatform.main.videoprogress.dto.VideoProgressRequest;
import com.LearningPlatform.main.videoprogress.dto.VideoProgressResponse;
import jakarta.persistence.OptimisticLockException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

/**
 * Entry point for video tracking. Deliberately NOT @Transactional: each attempt runs in
 * its own transaction inside {@link VideoProgressEventProcessor}, so a lost optimistic
 * lock (two events for the same row) or a first-insert race can be retried cleanly.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class VideoProgressService {

    private static final int MAX_ATTEMPTS = 3;

    private final VideoProgressEventProcessor processor;
    private final CurrentUserProvider currentUserProvider;
    private final ProgressRateLimiter rateLimiter;

    public VideoProgressResponse updateProgress(VideoProgressRequest request) {
        User student = currentStudent("Only students can track progress");
        rateLimiter.check(student.getId(), request.getVideoId());

        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            try {
                return processor.process(student.getId(), request, LocalDateTime.now());
            } catch (OptimisticLockingFailureException | OptimisticLockException | DataIntegrityViolationException ex) {
                // Another event for the same student and video won the race. Re-read and retry.
                log.debug("Progress update collided (attempt {}/{}): {}", attempt, MAX_ATTEMPTS, ex.getClass().getSimpleName());
            }
        }

        log.warn("Progress update still colliding after {} attempts (student={}, video={})",
                MAX_ATTEMPTS, student.getId(), request.getVideoId());
        throw new TooManyRequestsException("Progress is being updated from several places. Please retry.");
    }

    public VideoProgressResponse getVideoProgress(Long videoId) {
        User student = currentStudent("Only students can access progress");
        return processor.snapshot(student.getId(), videoId);
    }

    public CourseProgressResponse getCourseProgress(Integer courseId) {
        User student = currentStudent("Only students can access progress");
        return processor.courseSnapshot(student.getId(), courseId);
    }

    private User currentStudent(String message) {
        User user = currentUserProvider.get();
        if (!user.getRole().equals(Role.STUDENT)) {
            throw new ForbiddenActionException(message);
        }
        return user;
    }
}
