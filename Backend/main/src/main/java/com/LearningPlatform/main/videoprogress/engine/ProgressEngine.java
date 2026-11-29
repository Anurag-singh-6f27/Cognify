package com.LearningPlatform.main.videoprogress.engine;

import com.LearningPlatform.main.exceptionHandling.exceptions.BadRequestException;
import com.LearningPlatform.main.exceptionHandling.exceptions.ConflictException;
import com.LearningPlatform.main.videoprogress.model.EventType;
import com.LearningPlatform.main.videoprogress.model.PlaybackState;
import com.LearningPlatform.main.videoprogress.model.VideoStatus;
import com.LearningPlatform.main.videoprogress.util.WatchSegmentUtil;

import java.time.Duration;
import java.time.LocalDateTime;

/**
 * All the tracking rules from the design, with no Spring or database in sight.
 *
 * The browser only reports what the player did. This class decides how much of it
 * counts:
 *  - credit(): a student cannot gain more watch time than real elapsed time allows;
 *  - one active session per video, with seq ordering so retries never double count;
 *  - completion is decided here from UNIQUE watch time. ENDED never completes a lesson.
 *
 * Positions and durations are whole seconds; segments are half-open [start, end).
 */
public final class ProgressEngine {

    /** Unique watch time (as % of the video) at which a lesson becomes COMPLETED. */
    public static final double COMPLETION_THRESHOLD_PCT = 90.0;
    /** YouTube's fastest playback speed. Credit never exceeds real time x this. */
    public static final double MAX_RATE = 2.0;
    /** Extra seconds allowed per event and per session for jitter and rounding. */
    public static final int SLACK_SEC = 2;
    /** Position differences up to this many seconds are not treated as a seek. */
    public static final int SEEK_TOLERANCE_SEC = 2;
    /** A different session may take over once the active one has been silent this long. */
    public static final int SESSION_TAKEOVER_SEC = 30;
    public static final long MAX_BUFFER_MS = 5 * 60 * 1000L;
    /** Upper bound on ranges kept per segment list (watched, replay, jumps). */
    public static final int MAX_RANGES = 200;

    public enum Result {
        APPLIED,
        /** seq was not newer than the last accepted one; nothing changed. */
        DUPLICATE
    }

    private ProgressEngine() {
    }

    public static Result apply(ProgressState s, ProgressEvent e, int durationSec, LocalDateTime now) {

        if (durationSec <= 0) {
            throw new BadRequestException("Invalid video duration");
        }
        if (e.type() == null) {
            throw new BadRequestException("Event type is required");
        }
        if (e.clientTs() == null) {
            throw new BadRequestException("Client timestamp is required");
        }

        // ---- session handling -------------------------------------------------------
        if (!e.sessionId().equals(s.activeSessionId)) {
            boolean activeIsRecent = s.activeSessionId != null
                    && s.lastEventAt != null
                    && Duration.between(s.lastEventAt, now).getSeconds() < SESSION_TAKEOVER_SEC;
            if (activeIsRecent) {
                throw new ConflictException("This lesson is playing in another tab");
            }
            s.activeSessionId = e.sessionId();
            s.sessionStartedAt = now;
            s.sessionCreditedSec = 0;
            s.lastSeq = 0;
            s.lastClientTs = null;
        }

        // ---- ordering and idempotency -----------------------------------------------
        if (e.seq() <= s.lastSeq) {
            return Result.DUPLICATE;
        }

        int pos = clamp(e.position(), durationSec);
        EventType type = e.type() == EventType.COMPLETE ? EventType.ENDED : e.type();

        switch (type) {
            case PLAY -> {
                if (Math.abs(pos - s.lastPositionSec) > SEEK_TOLERANCE_SEC) {
                    recordSeek(s, s.lastPositionSec, pos);
                }
                s.state = PlaybackState.PLAYING;
                s.playCount++;
                s.lastPositionSec = pos;
            }
            case PROGRESS -> {
                s.state = PlaybackState.PLAYING; // recovers a lost PLAY
                credit(s, s.lastPositionSec, pos, e.clientTs(), now);
                s.lastPositionSec = pos;
            }
            case PAUSE -> {
                credit(s, s.lastPositionSec, pos, e.clientTs(), now);
                s.state = PlaybackState.PAUSED;
                s.pauseCount++;
                s.lastPositionSec = pos;
            }
            case SEEK -> {
                if (e.from() == null) {
                    throw new BadRequestException("fromTime is required for SEEK events");
                }
                int from = clamp(e.from(), durationSec);
                credit(s, s.lastPositionSec, from, e.clientTs(), now); // time watched before the jump
                recordSeek(s, from, pos);
                s.lastPositionSec = pos;
            }
            case BUFFER -> {
                long ms = e.bufferMs() == null ? 0 : Math.max(0, Math.min(e.bufferMs(), MAX_BUFFER_MS));
                s.bufferCount++;
                s.bufferTotalMs += ms;
            }
            case ENDED -> {
                credit(s, s.lastPositionSec, pos, e.clientTs(), now);
                s.state = PlaybackState.ENDED;
                s.lastPositionSec = pos;
            }
            default -> throw new BadRequestException("Invalid event type");
        }

        s.lastSeq = e.seq();
        s.lastEventAt = now;
        s.lastClientTs = e.clientTs();

        recompute(s, durationSec, now);
        return Result.APPLIED;
    }

    // -------------------------------------------------------------------- credit

    /**
     * The anti-cheat core. Credits at most the real playback time that could have
     * happened, so "20 minutes of watching in 5 seconds" earns only the allowance.
     */
    private static void credit(ProgressState s, int from, int to, long clientTs, LocalDateTime now) {
        if (to <= from) {
            return; // rewinding (or standing still) earns nothing
        }
        int len = to - from;

        // time since the previous event, as measured by the client's own clock
        long wallMs = s.lastClientTs == null ? 0 : Math.max(0, clientTs - s.lastClientTs);
        long allowed = (long) Math.floor(wallMs / 1000.0 * MAX_RATE) + SLACK_SEC;

        // time since the session started, as measured by OUR clock, minus what is already paid out
        long sessionMs = Math.max(0, Duration.between(s.sessionStartedAt, now).toMillis());
        long budget = (long) Math.floor(sessionMs / 1000.0 * MAX_RATE) + SLACK_SEC - s.sessionCreditedSec;

        int credited = (int) Math.max(0, Math.min(len, Math.min(allowed, budget)));
        if (credited < len) {
            s.anomalyCount++; // the client claimed more than real time allows
        }
        if (credited == 0) {
            return;
        }

        int segEnd = from + credited;
        s.totalWatchSec += credited;
        s.replay = WatchSegmentUtil.mergeAll(s.replay, WatchSegmentUtil.intersect(s.watched, from, segEnd));
        s.watched = WatchSegmentUtil.merge(s.watched, from, segEnd);
        s.sessionCreditedSec += credited;
    }

    // ---------------------------------------------------------------------- seek

    private static void recordSeek(ProgressState s, int from, int to) {
        if (Math.abs(to - from) <= SEEK_TOLERANCE_SEC) {
            return; // too small to count as a seek
        }
        s.seekCount++;
        if (to > from) {
            s.forwardSeekCount++;
            s.jumps = WatchSegmentUtil.merge(s.jumps, from, to);
        } else {
            s.backwardSeekCount++;
        }
    }

    // ----------------------------------------------------------------- recompute

    private static void recompute(ProgressState s, int durationSec, LocalDateTime now) {
        s.watched = WatchSegmentUtil.cap(s.watched, MAX_RANGES);
        s.replay = WatchSegmentUtil.cap(s.replay, MAX_RANGES);
        s.jumps = WatchSegmentUtil.cap(s.jumps, MAX_RANGES);

        s.uniqueWatchSec = WatchSegmentUtil.totalWatched(s.watched);
        s.replaySec = Math.max(0, s.totalWatchSec - s.uniqueWatchSec);
        s.skippedSec = skippedSeconds(s);
        s.completionPct = Math.min(100.0, s.uniqueWatchSec * 100.0 / durationSec);

        if (s.firstWatchedAt == null && s.uniqueWatchSec > 0) {
            s.firstWatchedAt = now;
        }

        // COMPLETED is sticky: once reached it never reverts.
        if (s.status != VideoStatus.COMPLETED) {
            if (s.completionPct >= COMPLETION_THRESHOLD_PCT) {
                s.status = VideoStatus.COMPLETED;
                s.completed = true;
                s.completedAt = now;
            } else if (s.uniqueWatchSec > 0) {
                s.status = VideoStatus.IN_PROGRESS;
            } else {
                s.status = VideoStatus.NOT_STARTED;
            }
        }
    }

    /**
     * What a lesson contributes when completion is averaged over a course. A lesson
     * completes at {@link #COMPLETION_THRESHOLD_PCT} (90%), so a student who finishes every
     * lesson would otherwise average 90-95% and never reach 100. A completed lesson counts
     * as 100 here; the raw per-lesson percentage is not changed. Student and teacher
     * screens both use this so they always show the same course percentage.
     */
    public static double effectiveCompletion(VideoStatus status, double rawPct) {
        return status == VideoStatus.COMPLETED ? 100.0 : Math.max(0.0, Math.min(100.0, rawPct));
    }

    /** Skipped = jumped-over ranges the student never watched afterwards. */
    public static int skippedSeconds(ProgressState s) {
        return WatchSegmentUtil.totalWatched(skippedSegments(s));
    }

    public static java.util.List<int[]> skippedSegments(ProgressState s) {
        return WatchSegmentUtil.subtract(s.jumps, s.watched);
    }

    private static int clamp(int value, int durationSec) {
        return Math.max(0, Math.min(value, durationSec));
    }
}
