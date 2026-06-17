package com.LearningPlatform.main.videoprogress.service;

import com.LearningPlatform.main.auth.model.Role;
import com.LearningPlatform.main.auth.model.User;
import com.LearningPlatform.main.auth.repository.UserRepository;
import com.LearningPlatform.main.course.model.Video;
import com.LearningPlatform.main.course.repository.CourseEnrollmentRepository;
import com.LearningPlatform.main.course.repository.VideoRepository;
import com.LearningPlatform.main.videoprogress.dto.VideoProgressRequest;
import com.LearningPlatform.main.videoprogress.dto.VideoProgressResponse;
import com.LearningPlatform.main.videoprogress.model.EventType;
import com.LearningPlatform.main.videoprogress.model.VideoProgress;
import com.LearningPlatform.main.videoprogress.repository.VideoProgressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class VideoProgressService {

    private final VideoProgressRepository videoProgressRepository;
    private final VideoRepository videoRepository;
    private final UserRepository userRepository;
    private final CourseEnrollmentRepository courseEnrollmentRepository;

    private static final int MAX_ALLOWED_DELTA = 40;

    public VideoProgressResponse updateProgress(VideoProgressRequest request) {

        User user = getCurrentUser();

        if (!user.getRole().equals(Role.STUDENT)) {
            throw new RuntimeException("Only students can track progress");
        }
        Long studentId = user.getId();
        Long videoId = request.getVideoId();

        Video video = videoRepository.findById(videoId.intValue())
                .orElseThrow(() -> new RuntimeException("Video not found"));

        int videoDuration = video.getDuration();

        if (videoDuration <= 0) {
            throw new RuntimeException("Invalid video duration");
        }

        Integer courseId = video.getCourse().getId();

        boolean enrolled = courseEnrollmentRepository
                .existsByStudentIdAndCourseId(studentId.intValue(), courseId);

        if (!enrolled) {
            throw new RuntimeException("You are not enrolled in this course");
        }
        VideoProgress progress = videoProgressRepository
                .findByStudentIdAndVideoId(studentId, videoId)
                .orElseGet(() -> VideoProgress.builder()
                        .studentId(studentId)
                        .videoId(videoId)
                        .watchedDuration(0)
                        .completionPercentage(0)
                        .lastWatchedTimestamp(0)
                        .playCount(0)
                        .pauseCount(0)
                        .isCompleted(false)
                        .firstWatchedAt(LocalDateTime.now())
                        .updatedAt(LocalDateTime.now())
                        .build()
                );

        EventType eventType = request.getEventType();
        int currentTime = request.getCurrentTime();


        switch (eventType) {

            case PLAY:
                progress.setPlayCount(progress.getPlayCount() + 1);
                break;
            case PAUSE:
                progress.setPauseCount(progress.getPauseCount() + 1);
                break;
            case PROGRESS:
                int lastTime = progress.getLastWatchedTimestamp();
                int delta = currentTime - lastTime;

                if (delta > 0) {
                    int safeDelta = Math.min(delta, MAX_ALLOWED_DELTA);
                    int newDuration = progress.getWatchedDuration() + safeDelta;
                    if (newDuration > videoDuration) {
                        newDuration = videoDuration;
                    }
                    progress.setWatchedDuration(newDuration);
                }
                progress.setLastWatchedTimestamp(currentTime);
                break;

            default:
                throw new IllegalArgumentException("Invalid event type");
        }

        float completion = ((float) progress.getWatchedDuration() / videoDuration) * 100;


        if (completion > 100) {
            completion = 100;
        }
        progress.setCompletionPercentage(completion);
        if (completion >= 90) {
            progress.setCompleted(true);
        }
        progress.setUpdatedAt(LocalDateTime.now());
        videoProgressRepository.save(progress);
        return mapToResponse(progress);
    }

    public VideoProgressResponse getVideoProgress(Long videoId) {
        // 🔹 1. Get current user
        User user = getCurrentUser();
        if (!user.getRole().equals(Role.STUDENT)) {
            throw new RuntimeException("Only students can access progress");
        }
        Long studentId = user.getId();
        // 🔹 2. Fetch video
        Video video = videoRepository.findById(videoId.intValue())
                .orElseThrow(() -> new RuntimeException("Video not found"));

        // 🔐 3. Enrollment validation
        boolean enrolled = courseEnrollmentRepository
                .existsByStudentIdAndCourseId(
                        studentId.intValue(),
                        video.getCourse().getId()
                );
        if (!enrolled) {
            throw new RuntimeException("You are not enrolled in this course");
        }
        // 🔹 4. Get progress
        VideoProgress progress = videoProgressRepository
                .findByStudentIdAndVideoId(studentId, videoId)
                .orElse(null);
        // 🔹 5. Return response
        return progress == null ? emptyResponse() : mapToResponse(progress);
    }

    private User getCurrentUser() {

        Authentication authentication = SecurityContextHolder
                .getContext()
                .getAuthentication();

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    private VideoProgressResponse mapToResponse(VideoProgress progress) {
        return VideoProgressResponse.builder()
                .watchedDuration(progress.getWatchedDuration())
                .completionPercentage(progress.getCompletionPercentage())
                .isCompleted(progress.isCompleted())
                .lastWatchedTimestamp(progress.getLastWatchedTimestamp())
                .build();
    }
    private VideoProgressResponse emptyResponse() {
        return VideoProgressResponse.builder()
                .watchedDuration(0)
                .completionPercentage(0)
                .isCompleted(false)
                .lastWatchedTimestamp(0)
                .build();
    }
}