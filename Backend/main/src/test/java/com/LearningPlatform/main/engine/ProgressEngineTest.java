package com.LearningPlatform.main.engine;

import com.LearningPlatform.main.exceptionHandling.exceptions.BadRequestException;
import com.LearningPlatform.main.exceptionHandling.exceptions.ConflictException;
import com.LearningPlatform.main.videoprogress.engine.ProgressEngine;
import com.LearningPlatform.main.videoprogress.engine.ProgressEvent;
import com.LearningPlatform.main.videoprogress.engine.ProgressState;
import com.LearningPlatform.main.videoprogress.model.EventType;
import com.LearningPlatform.main.videoprogress.model.PlaybackState;
import com.LearningPlatform.main.videoprogress.model.VideoStatus;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Scripted sessions against the pure engine. A tiny simulator owns a virtual clock so
 * every test controls how much "real" time passes between events.
 */
class ProgressEngineTest {

    /** Virtual player + clock. advance() moves the server clock and the client clock together. */
    private static final class Sim {
        final ProgressState s = new ProgressState();
        final int duration;
        LocalDateTime now = LocalDateTime.of(2026, 1, 1, 10, 0, 0);
        long clientMs = 1_000_000L;
        int seq = 0;
        String session = "A";

        Sim(int duration) {
            this.duration = duration;
        }

        void advance(double seconds) {
            now = now.plusNanos((long) (seconds * 1_000_000_000L));
            clientMs += (long) (seconds * 1000);
        }

        ProgressEngine.Result send(EventType type, int pos) {
            return send(type, pos, null, null);
        }

        ProgressEngine.Result send(EventType type, int pos, Integer from, Long bufferMs) {
            return ProgressEngine.apply(
                    s, new ProgressEvent(session, ++seq, type, pos, from, clientMs, bufferMs), duration, now);
        }

        /** Plays normally from the current position for `seconds`, one heartbeat per 10s. */
        void watch(int seconds) {
            int played = 0;
            while (played < seconds) {
                int step = Math.min(10, seconds - played);
                advance(step);
                send(EventType.PROGRESS, s.lastPositionSec + step);
                played += step;
            }
        }
    }

    private static String segs(java.util.List<int[]> list) {
        return Arrays.deepToString(list.toArray());
    }

    // ------------------------------------------------------------ scripted session

    /** play 30s, seek forward, watch 20s, pause, resume, watch 10s: every metric checked. */
    @Test
    void scriptedSession_everyMetric() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.watch(30);                                   // watched [0,30)

        sim.advance(0.5);
        sim.send(EventType.SEEK, 100, 30, null);         // jump 30 -> 100
        sim.watch(20);                                   // watched [100,120)

        sim.advance(1);
        sim.send(EventType.PAUSE, 121);                  // +1s
        sim.advance(30);
        sim.send(EventType.PLAY, 121);                   // resume, no seek
        sim.watch(10);                                   // [121,131)

        ProgressState s = sim.s;
        assertEquals("[[0, 30], [100, 131]]", segs(s.watched));
        assertEquals(61, s.uniqueWatchSec);
        assertEquals(61, s.totalWatchSec);
        assertEquals(0, s.replaySec);
        assertEquals(70, s.skippedSec);
        assertEquals("[[30, 100]]", segs(s.jumps));
        assertEquals(1, s.seekCount);
        assertEquals(1, s.forwardSeekCount);
        assertEquals(0, s.backwardSeekCount);
        assertEquals(2, s.playCount);
        assertEquals(1, s.pauseCount);
        assertEquals(0, s.anomalyCount);
        assertEquals(131, s.lastPositionSec);
        assertEquals(PlaybackState.PLAYING, s.state);
        assertEquals(VideoStatus.IN_PROGRESS, s.status);
        assertEquals(61 * 100.0 / 600, s.completionPct, 0.0001);
        assertFalse(s.completed);
    }

    // ------------------------------------------------------------------ anti-cheat

    @Test
    void antiCheat_burstClaimingMinutesInSecondsCreditsOnlyAllowance() {
        Sim sim = new Sim(1800);
        sim.send(EventType.PLAY, 0);

        // five heartbeats, one second apart, claiming 25 minutes of playback
        for (int i = 1; i <= 5; i++) {
            sim.advance(1);
            sim.send(EventType.PROGRESS, i * 300);
        }

        // session budget after 5 real seconds = 5 * 2 (max speed) + 2 slack = 12
        assertEquals(12, sim.s.totalWatchSec);
        assertEquals(5, sim.s.anomalyCount);
        assertFalse(sim.s.completed);
        assertEquals(VideoStatus.IN_PROGRESS, sim.s.status);
    }

    @Test
    void skippingToTheEndDoesNotCompleteALesson() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.advance(1);
        sim.send(EventType.SEEK, 590, 1, null);
        sim.advance(1);
        sim.send(EventType.ENDED, 600);

        assertEquals(PlaybackState.ENDED, sim.s.state);
        assertFalse(sim.s.completed);
        assertEquals(VideoStatus.IN_PROGRESS, sim.s.status);
        assertTrue(sim.s.completionPct < 10);
    }

    @Test
    void legacyCompleteEventBehavesLikeEndedAndNeverForcesCompletion() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.advance(2);
        sim.send(EventType.COMPLETE, 600);

        assertEquals(PlaybackState.ENDED, sim.s.state);
        assertFalse(sim.s.completed);
        assertNotCompleted(sim.s);
    }

    @Test
    void throttledBackgroundTabIsStillCreditedFairly() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.advance(60);                          // one heartbeat after a full minute
        sim.send(EventType.PROGRESS, 60);

        assertEquals(60, sim.s.totalWatchSec);
        assertEquals(0, sim.s.anomalyCount);
    }

    @Test
    void doubleSpeedPlaybackIsAccepted() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.advance(10);
        sim.send(EventType.PROGRESS, 20);         // 20s of video in 10s of real time

        assertEquals(20, sim.s.totalWatchSec);
        assertEquals(0, sim.s.anomalyCount);
    }

    @Test
    void rewindingEarnsNothing() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.watch(30);
        sim.advance(5);
        sim.send(EventType.PROGRESS, 10);         // position went backwards

        assertEquals(30, sim.s.totalWatchSec);
        assertEquals(10, sim.s.lastPositionSec);
        assertEquals(0, sim.s.anomalyCount);
    }

    // ------------------------------------------------------------- completion rule

    @Test
    void completesAtThresholdAndStaysCompleted() {
        Sim sim = new Sim(100);
        sim.send(EventType.PLAY, 0);
        sim.watch(80);
        assertFalse(sim.s.completed);
        assertEquals(VideoStatus.IN_PROGRESS, sim.s.status);

        sim.watch(10);                            // 90 / 100 = 90%
        assertTrue(sim.s.completed);
        assertEquals(VideoStatus.COMPLETED, sim.s.status);
        assertTrue(sim.s.completedAt != null);

        // going back to the start never un-completes it
        sim.advance(1);
        sim.send(EventType.SEEK, 0, 90, null);
        sim.send(EventType.PAUSE, 0);
        assertTrue(sim.s.completed);
        assertEquals(VideoStatus.COMPLETED, sim.s.status);
    }

    @Test
    void replayingTheSameMinuteDoesNotRaiseCompletion() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.watch(60);

        sim.advance(0.5);
        sim.send(EventType.SEEK, 0, 60, null);     // back to the start
        sim.watch(60);                             // watch the same minute again

        ProgressState s = sim.s;
        assertEquals(60, s.uniqueWatchSec);
        assertEquals(120, s.totalWatchSec);
        assertEquals(60, s.replaySec);
        assertEquals(10.0, s.completionPct, 0.0001);
        assertEquals("[[0, 60]]", segs(s.replay));
        assertEquals(1, s.backwardSeekCount);
        assertEquals(0, s.skippedSec);
    }

    @Test
    void skippedSectionWatchedLaterIsNoLongerSkipped() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.watch(30);
        sim.advance(0.5);
        sim.send(EventType.SEEK, 100, 30, null);
        sim.watch(20);                             // [100,120)
        assertEquals(70, sim.s.skippedSec);

        sim.advance(0.5);
        sim.send(EventType.SEEK, 30, 120, null);   // go back and watch what was skipped
        sim.watch(70);                             // [30,100)
        assertEquals(0, sim.s.skippedSec);
        assertEquals(120, sim.s.uniqueWatchSec);
        assertEquals("[[0, 120]]", segs(sim.s.watched));
    }

    // --------------------------------------------------- sessions, ordering, duplicates

    @Test
    void duplicateAndLateEventsAreIgnored() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.advance(10);
        sim.send(EventType.PROGRESS, 10);
        int total = sim.s.totalWatchSec;

        // the same seq arrives again (a retry), and so does an older one
        ProgressEvent dup = new ProgressEvent("A", sim.seq, EventType.PROGRESS, 10, null, sim.clientMs, null);
        ProgressEvent old = new ProgressEvent("A", 1, EventType.PLAY, 0, null, sim.clientMs, null);

        assertEquals(ProgressEngine.Result.DUPLICATE, ProgressEngine.apply(sim.s, dup, 600, sim.now));
        assertEquals(ProgressEngine.Result.DUPLICATE, ProgressEngine.apply(sim.s, old, 600, sim.now));
        assertEquals(total, sim.s.totalWatchSec);
        assertEquals(1, sim.s.playCount);
    }

    @Test
    void secondTabIsRejectedWhileTheFirstIsActive() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.advance(5);

        ProgressEvent other = new ProgressEvent("B", 1, EventType.PLAY, 0, null, sim.clientMs, null);
        assertThrows(ConflictException.class, () -> ProgressEngine.apply(sim.s, other, 600, sim.now));
        assertEquals("A", sim.s.activeSessionId);
    }

    @Test
    void newSessionTakesOverAfterTheActiveOneIsSilent() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.advance(31);                           // active session silent for > 30s

        ProgressEvent other = new ProgressEvent("B", 1, EventType.PLAY, 0, null, sim.clientMs, null);
        assertEquals(ProgressEngine.Result.APPLIED, ProgressEngine.apply(sim.s, other, 600, sim.now));
        assertEquals("B", sim.s.activeSessionId);
        assertEquals(0, sim.s.sessionCreditedSec);

        // the old tab is now the one that gets rejected
        sim.advance(2);
        ProgressEvent stale = new ProgressEvent("A", 99, EventType.PROGRESS, 10, null, sim.clientMs, null);
        assertThrows(ConflictException.class, () -> ProgressEngine.apply(sim.s, stale, 600, sim.now));
    }

    // -------------------------------------------------------------- other event types

    @Test
    void bufferEventsAreCountedAndCapped() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.advance(3);
        sim.send(EventType.BUFFER, 0, null, 400_000L);   // 400s, capped to 5 min

        assertEquals(1, sim.s.bufferCount);
        assertEquals(300_000L, sim.s.bufferTotalMs);
        assertEquals(0, sim.s.totalWatchSec);
        assertEquals(0, sim.s.lastPositionSec);
    }

    @Test
    void seekWithoutFromTimeIsRejected() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.advance(1);
        assertThrows(BadRequestException.class, () -> sim.send(EventType.SEEK, 50));
    }

    @Test
    void tinyJumpsAreNotSeeks() {
        Sim sim = new Sim(600);
        sim.send(EventType.PLAY, 0);
        sim.watch(10);
        sim.advance(0.2);
        sim.send(EventType.SEEK, 12, 10, null);          // 2 seconds: within tolerance

        assertEquals(0, sim.s.seekCount);
        assertEquals(12, sim.s.lastPositionSec);
    }

    @Test
    void positionsAreClampedToTheVideoLength() {
        Sim sim = new Sim(100);
        sim.send(EventType.PLAY, 0);
        sim.advance(5);
        sim.send(EventType.PROGRESS, 99_999);

        assertTrue(sim.s.lastPositionSec <= 100);
        assertTrue(sim.s.completionPct <= 100.0);
    }

    @Test
    void zeroDurationVideoIsRejected() {
        Sim sim = new Sim(0);
        assertThrows(BadRequestException.class, () -> sim.send(EventType.PLAY, 0));
    }

    // --------------------------------------------------------------------- helpers

    private static void assertNotCompleted(ProgressState s) {
        assertTrue(s.status != VideoStatus.COMPLETED);
    }
}
