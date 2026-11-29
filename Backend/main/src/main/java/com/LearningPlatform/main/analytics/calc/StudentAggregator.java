package com.LearningPlatform.main.analytics.calc;

import com.LearningPlatform.main.analytics.model.*;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * One student, one course: counts, completion, status and engagement flags.
 * The roster and the student drill-down both call this, so their totals cannot disagree.
 */
public final class StudentAggregator {

    private StudentAggregator() {
    }

    /**
     * @param totalVideos   lessons currently in the course
     * @param rows          the student's progress rows for lessons that are in the course
     * @param durationByVideo lesson durations in seconds, keyed by video id
     * @param enrolledAt    may be null on very old rows; day-based flags are skipped then
     */
    public static StudentSummary summarize(int totalVideos,
                                           List<VideoRow> rows,
                                           Map<Long, Integer> durationByVideo,
                                           LocalDateTime enrolledAt,
                                           LocalDateTime now,
                                           Thresholds t) {
        int completed = 0;
        int started = 0;
        double pctSum = 0;
        long watch = 0;
        long unique = 0;
        int anomalies = 0;
        int maxAnomalyOnOneVideo = 0;
        long skippedSec = 0;
        long startedDurationSec = 0;
        LocalDateTime lastActive = null;

        for (VideoRow r : rows) {
            if (r.completed()) {
                completed++;
            }
            if (r.started()) {
                started++;
                skippedSec += r.skippedSeconds();
                startedDurationSec += durationByVideo.getOrDefault(r.videoId(), 0);
            }
            pctSum += r.effectiveCompletion();
            watch += r.totalWatchSec();
            unique += r.uniqueWatchSec();
            anomalies += r.anomalyCount();
            maxAnomalyOnOneVideo = Math.max(maxAnomalyOnOneVideo, r.anomalyCount());
            if (r.lastEventAt() != null && (lastActive == null || r.lastEventAt().isAfter(lastActive))) {
                lastActive = r.lastEventAt();
            }
        }

        // Unstarted lessons count as 0, so divide by every lesson in the course.
        double completion = totalVideos > 0 ? Num.round1(pctSum / totalVideos) : 0;

        CourseStatus status;
        if (started == 0) {
            status = CourseStatus.NOT_STARTED;
        } else if (totalVideos > 0 && completed >= totalVideos) {
            status = CourseStatus.COMPLETED;
        } else {
            status = CourseStatus.IN_PROGRESS;
        }

        List<Flag> flags = new ArrayList<>();
        if (totalVideos > 0) {
            long enrolledDays = enrolledAt == null ? -1 : Duration.between(enrolledAt, now).toDays();

            if (started == 0 && enrolledDays >= t.notStartedDays()) {
                flags.add(Flag.NOT_STARTED);
            }
            if (lastActive != null && status != CourseStatus.COMPLETED
                    && Duration.between(lastActive, now).toDays() >= t.stalledDays()) {
                flags.add(Flag.STALLED);
            }
            if (enrolledDays >= t.lowCompletionDays() && completion < t.lowCompletionPct()) {
                flags.add(Flag.LOW_COMPLETION);
            }
            if (startedDurationSec > 0 && skippedSec >= t.skipHeavyRatio() * startedDurationSec) {
                flags.add(Flag.SKIP_HEAVY);
            }
            if (maxAnomalyOnOneVideo >= t.anomalyLimit()) {
                flags.add(Flag.UNUSUAL_ACTIVITY);
            }
        }

        return new StudentSummary(completed, started, totalVideos, completion, status,
                watch, unique, lastActive, anomalies, List.copyOf(flags));
    }
}
