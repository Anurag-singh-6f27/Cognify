package com.LearningPlatform.main.analytics.dto;

import com.LearningPlatform.main.videoprogress.dto.SegmentDto;

import java.util.List;

/**
 * Response shapes for the teacher analytics API. Timestamps are ISO-8601 UTC strings with
 * a Z suffix. Field names that the frontend already uses are kept; everything new is additive.
 */
public final class AnalyticsDtos {

    private AnalyticsDtos() {
    }

    // ---------------------------------------------------------------- roster (6.1, 6.2)

    public record RosterEntry(
            Long studentId,
            String studentName,
            String studentEmail,
            int videosCompleted,
            int videosStarted,
            int totalVideos,
            double completionPercentage,
            String status,
            long totalWatchTimeSeconds,
            long uniqueWatchSeconds,
            String lastAccessed,
            String enrolledAt,
            int anomalyCount,
            List<String> flags) {
    }

    public record CourseRoster(Integer courseId, String title, int totalVideos, List<RosterEntry> roster) {
    }

    public record Rosters(List<CourseRoster> courses) {
    }

    // ----------------------------------------------------------- student detail (6.3)

    public record VideoAnalytics(
            Integer videoId,
            String videoTitle,
            Integer orderIndex,
            int videoDurationSeconds,
            int watchedDurationSeconds,
            double completionPercentage,
            int lastPositionSeconds,
            int playCount,
            int pauseCount,
            int seekCount,
            boolean completed,
            List<SegmentDto> watchedSegments,
            List<SegmentDto> skippedSegments,
            // additions
            String status,
            int replaySeconds,
            int skippedSeconds,
            List<SegmentDto> replaySegments,
            int totalWatchSeconds,
            int forwardSeekCount,
            int backwardSeekCount,
            int bufferCount,
            long bufferTotalMs,
            int anomalyCount,
            String firstWatchedAt,
            String completedAt) {
    }

    public record StudentCourseAnalytics(
            Long studentId,
            String studentName,
            String studentEmail,
            Integer courseId,
            String courseTitle,
            int videosCompleted,
            int videosStarted,
            int totalVideos,
            double courseCompletionPercentage,
            String status,
            long totalWatchTimeSeconds,
            long uniqueWatchSeconds,
            String lastAccessed,
            String enrolledAt,
            int anomalyCount,
            List<String> flags,
            List<VideoAnalytics> videos) {
    }

    // ------------------------------------------------------------ course videos (6.4)

    public record StopBucket(int start, int end, double share) {
    }

    public record VideoStat(
            Integer videoId,
            String title,
            Integer orderIndex,
            int durationSeconds,
            int started,
            int completed,
            double completionRate,
            double starterCompletionRate,
            double avgCompletion,
            double avgWatchSeconds,
            double replayRatio,
            double skipRatio,
            double seeksPerViewer,
            double forwardSeeksPerViewer,
            double backwardSeeksPerViewer,
            StopBucket topStopBucket,
            // funnel: how many fewer students started / completed this lesson than the previous one
            int startedDropFromPrevious,
            int completedDropFromPrevious,
            List<String> hints) {
    }

    public record CourseVideos(Integer courseId, int enrolled, List<VideoStat> videos) {
    }

    // ---------------------------------------------------------------- heatmap (6.5)

    public record HeatBucket(
            int start,
            int end,
            double watched,
            double replayed,
            double skipped,
            double stops,
            int watchedCount,
            int replayedCount,
            int skippedCount,
            int stopCount) {
    }

    public record Heatmap(
            Integer videoId,
            int durationSeconds,
            int bucketSeconds,
            int enrolled,
            int started,
            boolean reliable,
            List<String> hints,
            List<HeatBucket> buckets) {
    }

    // --------------------------------------------------------------- timeline (6.6)

    public record TimelineEvent(String type, int positionSec, Integer fromSec, String at) {
    }

    public record Timeline(
            Integer courseId,
            Long studentId,
            Integer videoId,
            List<TimelineEvent> events,
            boolean truncated,
            int retentionDays,
            String retentionNote) {
    }
}
