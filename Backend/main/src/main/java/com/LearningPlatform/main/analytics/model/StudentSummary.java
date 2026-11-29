package com.LearningPlatform.main.analytics.model;

import java.time.LocalDateTime;
import java.util.List;

/** One student's numbers for one course. Used by both the roster and the drill-down. */
public record StudentSummary(
        int videosCompleted,
        int videosStarted,
        int totalVideos,
        double completionPercentage,
        CourseStatus status,
        long totalWatchSeconds,
        long uniqueWatchSeconds,
        LocalDateTime lastActive,
        int anomalyCount,
        List<Flag> flags) {
}
