package com.LearningPlatform.main.videoprogress.util;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * Pure helper for the interval maths behind video tracking. All values are whole
 * seconds and every segment is the half-open range [start, end).
 *
 * Invariant for every List<int[]> passed in or returned: segments are sorted by start,
 * non-overlapping and non-adjacent (i.e. already merged). Every method here keeps that
 * invariant, and none of them mutates its inputs.
 *
 * Metric mapping (see the design doc, section 3):
 *   watched segments   = merge(...) of every credited range
 *   unique watch time  = totalWatched(watched)
 *   replay duration    = measureOverlap(watched, range) of each credited range
 *   replay segments    = intersect(watched, range), merged with mergeAll(...)
 *   skipped duration   = totalWatched(subtract(jumpSegments, watched))
 */
public final class WatchSegmentUtil {

    private WatchSegmentUtil() {
    }

    // ---------------------------------------------------------------- existing API

    /**
     * Merges [start, end) into the existing sorted, non-overlapping segment list.
     * Returns a new list; does not mutate the input.
     */
    public static List<int[]> merge(List<int[]> existing, int start, int end) {
        if (end <= start) {
            return existing;
        }

        List<int[]> all = new ArrayList<>(existing.size() + 1);
        for (int[] seg : existing) {
            all.add(new int[]{seg[0], seg[1]});
        }
        all.add(new int[]{start, end});
        all.sort(Comparator.comparingInt(a -> a[0]));

        List<int[]> merged = new ArrayList<>(all.size());
        int[] current = all.get(0);
        for (int i = 1; i < all.size(); i++) {
            int[] next = all.get(i);
            if (next[0] <= current[1]) {
                current[1] = Math.max(current[1], next[1]);
            } else {
                merged.add(current);
                current = next;
            }
        }
        merged.add(current);
        return merged;
    }

    /** Total distinct seconds covered (segments are already non-overlapping). */
    public static int totalWatched(List<int[]> segments) {
        int total = 0;
        for (int[] seg : segments) {
            total += (seg[1] - seg[0]);
        }
        return total;
    }

    /** The gaps between segments within [0, totalDuration] — i.e. what was skipped. */
    public static List<int[]> invert(List<int[]> segments, int totalDuration) {
        List<int[]> gaps = new ArrayList<>();
        if (totalDuration <= 0) {
            return gaps;
        }
        int cursor = 0;
        for (int[] seg : segments) {
            if (seg[0] > cursor) {
                gaps.add(new int[]{cursor, seg[0]});
            }
            cursor = Math.max(cursor, seg[1]);
        }
        if (cursor < totalDuration) {
            gaps.add(new int[]{cursor, totalDuration});
        }
        return gaps;
    }

    // ------------------------------------------------------------------ new in Step 1

    /**
     * The parts of [start, end) that are already covered by {@code segments}.
     * Used for replay: credit(from, to) overlaps the watched list, and what overlaps
     * is replayed time. Returns an empty list when nothing overlaps.
     */
    public static List<int[]> intersect(List<int[]> segments, int start, int end) {
        List<int[]> result = new ArrayList<>();
        if (end <= start) {
            return result;
        }
        for (int[] seg : segments) {
            if (seg[0] >= end) {
                break; // sorted: nothing further can overlap
            }
            int lo = Math.max(seg[0], start);
            int hi = Math.min(seg[1], end);
            if (hi > lo) {
                result.add(new int[]{lo, hi});
            }
        }
        return result;
    }

    /** Length of {@link #intersect}: how many seconds of [start, end) are already covered. */
    public static int measureOverlap(List<int[]> segments, int start, int end) {
        return totalWatched(intersect(segments, start, end));
    }

    /**
     * Union of two merged lists. Used to fold the overlap pieces of each credited
     * range into the replay segments.
     */
    public static List<int[]> mergeAll(List<int[]> a, List<int[]> b) {
        List<int[]> result = a;
        for (int[] seg : b) {
            result = merge(result, seg[0], seg[1]);
        }
        return copyOf(result);
    }

    /**
     * {@code a} minus {@code b}: the parts of a that b does not cover.
     * Skipped duration = subtract(jumpSegments, watchedSegments), so jumping ahead
     * and later watching the jumped-over part does not count as skipped.
     */
    public static List<int[]> subtract(List<int[]> a, List<int[]> b) {
        List<int[]> result = new ArrayList<>();
        for (int[] seg : a) {
            int cursor = seg[0];
            for (int[] cut : b) {
                if (cut[1] <= cursor) {
                    continue;           // cut is entirely before what is left of seg
                }
                if (cut[0] >= seg[1]) {
                    break;              // cut (and all later ones) are after seg
                }
                if (cut[0] > cursor) {
                    result.add(new int[]{cursor, cut[0]});
                }
                cursor = Math.max(cursor, cut[1]);
                if (cursor >= seg[1]) {
                    break;
                }
            }
            if (cursor < seg[1]) {
                result.add(new int[]{cursor, seg[1]});
            }
        }
        return result;
    }

    /**
     * Keeps a segment list at or below {@code maxRanges} by repeatedly closing the
     * smallest gap. Whole-second data means gaps under one second are already merged by
     * {@link #merge}, so this is only a safety net against a pathological session
     * (hundreds of tiny jumps) bloating the JSON column.
     *
     * Trade-off: closing a gap makes the list cover slightly more than was really seen.
     * With a cap of about 200 this is only reachable by deliberate abuse.
     */
    public static List<int[]> cap(List<int[]> segments, int maxRanges) {
        List<int[]> result = copyOf(segments);
        while (maxRanges > 0 && result.size() > maxRanges) {
            int best = 0;
            int bestGap = Integer.MAX_VALUE;
            for (int i = 0; i < result.size() - 1; i++) {
                int gap = result.get(i + 1)[0] - result.get(i)[1];
                if (gap < bestGap) {
                    bestGap = gap;
                    best = i;
                }
            }
            result.get(best)[1] = result.get(best + 1)[1];
            result.remove(best + 1);
        }
        return result;
    }

    private static List<int[]> copyOf(List<int[]> segments) {
        List<int[]> copy = new ArrayList<>(segments.size());
        for (int[] seg : segments) {
            copy.add(new int[]{seg[0], seg[1]});
        }
        return copy;
    }
}
