package com.LearningPlatform.main.analytics.calc;

import com.LearningPlatform.main.analytics.model.Thresholds;
import com.LearningPlatform.main.analytics.model.VideoRow;
import com.LearningPlatform.main.videoprogress.model.PlaybackState;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Where inside a lesson students watch, replay, skip and stop.
 *
 * The lesson is cut into buckets of max(5, ceil(duration / 100)) seconds. A student counts
 * for a bucket when their segments cover at least half of it, so one touched second does
 * not light a bucket up. The sweep uses a difference array: a run of fully covered buckets
 * costs two writes however long it is, and only the (at most two) partly covered edge
 * buckets of each segment are looked at individually.
 */
public final class HeatmapCalculator {

    private HeatmapCalculator() {
    }

    public record Bucket(int start, int end,
                         int watchedCount, int replayedCount, int skippedCount, int stopCount,
                         double watched, double replayed, double skipped, double stops) {
    }

    public record Result(int durationSeconds, int bucketSeconds, int started, boolean reliable,
                         List<Bucket> buckets, List<String> hints) {
    }

    public static int bucketSeconds(int durationSec) {
        return Math.max(5, (int) Math.ceil(durationSec / 100.0));
    }

    public static int bucketCount(int durationSec) {
        if (durationSec <= 0) {
            return 0;
        }
        int bs = bucketSeconds(durationSec);
        return (durationSec + bs - 1) / bs;
    }

    public static Result compute(int durationSec, List<VideoRow> rows, Thresholds t) {
        int bs = bucketSeconds(durationSec);
        int n = bucketCount(durationSec);

        int[] watchedDiff = new int[n + 1];
        int[] replayDiff = new int[n + 1];
        int[] skippedDiff = new int[n + 1];
        int[] stops = new int[n];
        int started = 0;

        for (VideoRow r : rows) {
            if (!r.started()) {
                continue;
            }
            started++;
            if (n == 0) {
                continue;
            }
            sweep(r.watched(), durationSec, bs, n, watchedDiff);
            sweep(r.replay(), durationSec, bs, n, replayDiff);
            sweep(r.skippedSegments(), durationSec, bs, n, skippedDiff);

            if (!r.completed()) {
                stops[stopBucket(r.lastPositionSec(), durationSec, bs, n)]++;
            }
        }

        List<Bucket> buckets = new ArrayList<>(n);
        int w = 0;
        int rp = 0;
        int sk = 0;
        for (int b = 0; b < n; b++) {
            w += watchedDiff[b];
            rp += replayDiff[b];
            sk += skippedDiff[b];
            int start = b * bs;
            int end = Math.min(durationSec, start + bs);
            buckets.add(new Bucket(start, end, w, rp, sk, stops[b],
                    Num.round3(Num.div(w, started)),
                    Num.round3(Num.div(rp, started)),
                    Num.round3(Num.div(sk, started)),
                    Num.round3(Num.div(stops[b], started))));
        }

        List<String> hints = new ArrayList<>();
        if (durationLooksWrong(durationSec, rows, t)) {
            hints.add("CHECK_DURATION");
        }

        return new Result(durationSec, bs, started, started >= t.smallCohort(), buckets, hints);
    }

    /** How many non-completers stopped in each bucket (the bucket holding their last position). */
    public static int[] stopCounts(int durationSec, List<VideoRow> rows) {
        int bs = bucketSeconds(durationSec);
        int n = bucketCount(durationSec);
        int[] stops = new int[n];
        if (n == 0) {
            return stops;
        }
        for (VideoRow r : rows) {
            if (r.started() && !r.completed()) {
                stops[stopBucket(r.lastPositionSec(), durationSec, bs, n)]++;
            }
        }
        return stops;
    }

    /**
     * The stored duration is probably wrong when it is missing, when a watched range runs past
     * it, or when students reach the end of the player but nobody completes.
     */
    public static boolean durationLooksWrong(int durationSec, List<VideoRow> rows, Thresholds t) {
        if (durationSec <= 0) {
            return true;
        }
        int started = 0;
        int completed = 0;
        int ended = 0;
        for (VideoRow r : rows) {
            if (!r.started()) {
                continue;
            }
            started++;
            if (r.completed()) {
                completed++;
            }
            if (r.state() == PlaybackState.ENDED) {
                ended++;
            }
            for (int[] seg : r.watched()) {
                if (seg[1] > durationSec) {
                    return true;
                }
            }
        }
        return started >= t.smallCohort() && completed == 0 && ended * 2 >= started;
    }

    // ---------------------------------------------------------------- internals

    private static int stopBucket(int lastPositionSec, int durationSec, int bs, int n) {
        int pos = Math.max(0, Math.min(lastPositionSec, durationSec));
        return Math.min(n - 1, pos / bs);
    }

    /**
     * Adds +1 to the difference array for every bucket that this student's segments cover by
     * at least half. Segments are merged and non-overlapping, so a bucket fully covered by one
     * segment is touched by no other; only edge buckets can be shared and those are summed
     * in a small per-student map before the half test.
     */
    private static void sweep(List<int[]> segments, int durationSec, int bs, int n, int[] diff) {
        Map<Integer, Integer> edge = null;

        for (int[] seg : segments) {
            int s = Math.max(0, seg[0]);
            int e = Math.min(durationSec, seg[1]);
            if (e <= s) {
                continue;
            }
            int first = s / bs;
            int last = Math.min(n - 1, (e - 1) / bs);

            if (edge == null) {
                edge = new HashMap<>();
            }
            addEdge(edge, first, s, e, bs, durationSec);
            if (last != first) {
                addEdge(edge, last, s, e, bs, durationSec);
            }
            // Buckets strictly between first and last are fully covered by this segment.
            if (last - first >= 2) {
                diff[first + 1]++;
                diff[last]--;
            }
        }

        if (edge == null) {
            return;
        }
        for (Map.Entry<Integer, Integer> en : edge.entrySet()) {
            int b = en.getKey();
            int bStart = b * bs;
            int bLen = Math.min(durationSec, bStart + bs) - bStart;
            if (en.getValue() * 2 >= bLen) {
                diff[b]++;
                diff[b + 1]--;
            }
        }
    }

    private static void addEdge(Map<Integer, Integer> edge, int b, int s, int e, int bs, int durationSec) {
        int bStart = b * bs;
        int bEnd = Math.min(durationSec, bStart + bs);
        int covered = Math.min(e, bEnd) - Math.max(s, bStart);
        if (covered > 0) {
            edge.merge(b, covered, Integer::sum);
        }
    }
}
