package com.LearningPlatform.main.analytics.model;

import com.LearningPlatform.main.videoprogress.engine.ProgressEngine;
import com.LearningPlatform.main.videoprogress.engine.ProgressState;
import com.LearningPlatform.main.videoprogress.model.PlaybackState;
import com.LearningPlatform.main.videoprogress.model.VideoStatus;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Framework-free copy of one video_progress row, as the analytics maths needs it.
 * Keeping the calculators off the JPA entity makes them unit-testable with plain javac.
 */
public record VideoRow(
        long studentId,
        long videoId,
        VideoStatus status,
        PlaybackState state,
        double completionPct,
        int totalWatchSec,
        int uniqueWatchSec,
        int replaySec,
        int playCount,
        int pauseCount,
        int seekCount,
        int forwardSeekCount,
        int backwardSeekCount,
        int bufferCount,
        long bufferTotalMs,
        int anomalyCount,
        int lastPositionSec,
        List<int[]> watched,
        List<int[]> replay,
        List<int[]> jumps,
        LocalDateTime firstWatchedAt,
        LocalDateTime completedAt,
        LocalDateTime lastEventAt) {

    /** Credited playback exists. Same rule as the roster's "videos started". */
    public boolean started() {
        return status != VideoStatus.NOT_STARTED;
    }

    public boolean completed() {
        return status == VideoStatus.COMPLETED;
    }

    /** Jumped-over ranges never watched afterwards, from the same helper the student side uses. */
    public List<int[]> skippedSegments() {
        ProgressState s = new ProgressState();
        s.watched = watched;
        s.jumps = jumps;
        return ProgressEngine.skippedSegments(s);
    }

    public int skippedSeconds() {
        ProgressState s = new ProgressState();
        s.watched = watched;
        s.jumps = jumps;
        return ProgressEngine.skippedSeconds(s);
    }

    /** What this row contributes to a course average: a completed lesson counts as 100%. */
    public double effectiveCompletion() {
        return ProgressEngine.effectiveCompletion(status, completionPct);
    }
}
