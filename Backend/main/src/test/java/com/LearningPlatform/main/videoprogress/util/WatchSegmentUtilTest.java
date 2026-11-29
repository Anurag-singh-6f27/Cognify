package com.LearningPlatform.main.videoprogress.util;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class WatchSegmentUtilTest {

    // ------------------------------------------------------------------ helpers

    private static List<int[]> segs(int... flat) {
        List<int[]> list = new ArrayList<>();
        for (int i = 0; i < flat.length; i += 2) {
            list.add(new int[]{flat[i], flat[i + 1]});
        }
        return list;
    }

    private static void assertSegs(List<int[]> actual, int... expectedFlat) {
        assertEquals(Arrays.deepToString(segs(expectedFlat).toArray()),
                Arrays.deepToString(actual.toArray()));
    }

    // -------------------------------------------------------------------- merge

    @Test
    void merge_addsSeparateRange() {
        assertSegs(WatchSegmentUtil.merge(segs(0, 10), 20, 30), 0, 10, 20, 30);
    }

    @Test
    void merge_joinsOverlappingAndAdjacent() {
        assertSegs(WatchSegmentUtil.merge(segs(0, 10), 5, 15), 0, 15);
        assertSegs(WatchSegmentUtil.merge(segs(0, 10), 10, 20), 0, 20); // touching
    }

    @Test
    void merge_bridgesSeveralSegmentsAndHandlesOutOfOrder() {
        assertSegs(WatchSegmentUtil.merge(segs(0, 10, 20, 30, 40, 50), 5, 45), 0, 50);
        assertSegs(WatchSegmentUtil.merge(segs(40, 50), 0, 10), 0, 10, 40, 50);
    }

    @Test
    void merge_ignoresZeroLengthAndBackwardRanges() {
        assertSegs(WatchSegmentUtil.merge(segs(0, 10), 5, 5), 0, 10);
        assertSegs(WatchSegmentUtil.merge(segs(0, 10), 8, 3), 0, 10);
        assertTrue(WatchSegmentUtil.merge(segs(), 7, 7).isEmpty());
    }

    @Test
    void merge_doesNotMutateInput() {
        List<int[]> original = segs(0, 10);
        WatchSegmentUtil.merge(original, 5, 20);
        assertSegs(original, 0, 10);
    }

    // ------------------------------------------------------ totalWatched / invert

    @Test
    void totalWatched_sumsLengths() {
        assertEquals(0, WatchSegmentUtil.totalWatched(segs()));
        assertEquals(35, WatchSegmentUtil.totalWatched(segs(0, 10, 20, 45)));
    }

    @Test
    void invert_returnsGapsInsideDuration() {
        assertSegs(WatchSegmentUtil.invert(segs(10, 20, 30, 40), 50), 0, 10, 20, 30, 40, 50);
        assertSegs(WatchSegmentUtil.invert(segs(0, 50), 50));
        assertSegs(WatchSegmentUtil.invert(segs(), 50), 0, 50);
        assertSegs(WatchSegmentUtil.invert(segs(0, 10), 0));
    }

    // ---------------------------------------------------------------- intersect

    @Test
    void intersect_partialOverlap() {
        assertSegs(WatchSegmentUtil.intersect(segs(0, 10), 5, 20), 5, 10);
    }

    @Test
    void intersect_rangeSpanningSeveralSegments() {
        assertSegs(WatchSegmentUtil.intersect(segs(0, 10, 20, 30, 40, 50), 5, 45),
                5, 10, 20, 30, 40, 45);
    }

    @Test
    void intersect_rangeInsideOneSegment() {
        assertSegs(WatchSegmentUtil.intersect(segs(0, 100), 30, 40), 30, 40);
    }

    @Test
    void intersect_noOverlapTouchingAndEmpty() {
        assertSegs(WatchSegmentUtil.intersect(segs(0, 10), 10, 20));   // touching, half-open
        assertSegs(WatchSegmentUtil.intersect(segs(0, 10), 20, 30));
        assertSegs(WatchSegmentUtil.intersect(segs(0, 10), 5, 5));     // zero length
        assertSegs(WatchSegmentUtil.intersect(segs(0, 10), 8, 3));     // backwards
        assertSegs(WatchSegmentUtil.intersect(segs(), 0, 10));
    }

    @Test
    void measureOverlap_sumsOverlappingSeconds() {
        // [5,45) over [0,10] [20,30] [40,50] -> 5 + 10 + 5
        assertEquals(20, WatchSegmentUtil.measureOverlap(segs(0, 10, 20, 30, 40, 50), 5, 45));
        assertEquals(0, WatchSegmentUtil.measureOverlap(segs(0, 10), 10, 20));
        assertEquals(0, WatchSegmentUtil.measureOverlap(segs(0, 10), 5, 5));
    }

    // ----------------------------------------------------------------- mergeAll

    @Test
    void mergeAll_isUnionOfBothLists() {
        assertSegs(WatchSegmentUtil.mergeAll(segs(0, 10, 40, 50), segs(8, 20, 60, 70)),
                0, 20, 40, 50, 60, 70);
        assertSegs(WatchSegmentUtil.mergeAll(segs(), segs()));
        assertSegs(WatchSegmentUtil.mergeAll(segs(0, 5), segs()), 0, 5);
    }

    @Test
    void mergeAll_doesNotMutateInputs() {
        List<int[]> a = segs(0, 10);
        List<int[]> b = segs(5, 20);
        WatchSegmentUtil.mergeAll(a, b);
        assertSegs(a, 0, 10);
        assertSegs(b, 5, 20);
    }

    // ----------------------------------------------------------------- subtract

    @Test
    void subtract_nothingToCutReturnsOriginal() {
        assertSegs(WatchSegmentUtil.subtract(segs(10, 20), segs()), 10, 20);
        assertSegs(WatchSegmentUtil.subtract(segs(10, 20), segs(30, 40)), 10, 20);
    }

    @Test
    void subtract_fullyCoveredReturnsEmpty() {
        assertSegs(WatchSegmentUtil.subtract(segs(10, 20), segs(0, 30)));
        assertSegs(WatchSegmentUtil.subtract(segs(10, 20), segs(10, 20)));
    }

    @Test
    void subtract_cutFromEdgesAndMiddle() {
        assertSegs(WatchSegmentUtil.subtract(segs(10, 20), segs(0, 15)), 15, 20);
        assertSegs(WatchSegmentUtil.subtract(segs(10, 20), segs(15, 30)), 10, 15);
        assertSegs(WatchSegmentUtil.subtract(segs(0, 100), segs(20, 30, 60, 70)),
                0, 20, 30, 60, 70, 100);
    }

    @Test
    void subtract_multipleSegmentsInA() {
        assertSegs(WatchSegmentUtil.subtract(segs(0, 10, 20, 30), segs(5, 25)), 0, 5, 25, 30);
    }

    // --------------------------------------------------------------------- cap

    @Test
    void cap_leavesSmallListsAlone() {
        assertSegs(WatchSegmentUtil.cap(segs(0, 5, 10, 15), 5), 0, 5, 10, 15);
    }

    @Test
    void cap_closesSmallestGapsFirst() {
        // gaps: 5-10 = 5, 12-14 = 2, 20-40 = 20  -> the 2-second gap closes first
        assertSegs(WatchSegmentUtil.cap(segs(0, 5, 10, 12, 14, 20, 40, 50), 3),
                0, 5, 10, 20, 40, 50);
        assertSegs(WatchSegmentUtil.cap(segs(0, 5, 10, 12, 14, 20, 40, 50), 2),
                0, 20, 40, 50);
    }

    @Test
    void cap_doesNotMutateInput() {
        List<int[]> original = segs(0, 5, 10, 15, 20, 25);
        WatchSegmentUtil.cap(original, 1);
        assertSegs(original, 0, 5, 10, 15, 20, 25);
    }

    // ------------------------------------------- end-to-end metric scenarios

    /** Replaying a minute must raise total watch time but not unique watch time. */
    @Test
    void scenario_replayDoesNotRaiseUnique() {
        List<int[]> watched = segs();
        List<int[]> replay = segs();
        int total = 0;
        int replaySec = 0;

        // credit [0, 60)
        total += 60;
        watched = WatchSegmentUtil.merge(watched, 0, 60);

        // credit [30, 90): half of it was already watched
        replaySec += WatchSegmentUtil.measureOverlap(watched, 30, 90);
        replay = WatchSegmentUtil.mergeAll(replay, WatchSegmentUtil.intersect(watched, 30, 90));
        total += 60;
        watched = WatchSegmentUtil.merge(watched, 30, 90);

        assertEquals(120, total);
        assertEquals(90, WatchSegmentUtil.totalWatched(watched));
        assertEquals(30, replaySec);
        assertEquals(total - WatchSegmentUtil.totalWatched(watched), replaySec); // design invariant
        assertSegs(replay, 30, 60);
    }

    /** Skip ahead -> counts as skipped; go back and watch it -> no longer skipped. */
    @Test
    void scenario_skipThenWatchLaterIsNotSkipped() {
        List<int[]> watched = segs();
        List<int[]> jumps = segs();

        watched = WatchSegmentUtil.merge(watched, 0, 30);      // played 0-30
        jumps = WatchSegmentUtil.merge(jumps, 30, 100);        // jumped 30 -> 100
        watched = WatchSegmentUtil.merge(watched, 100, 120);   // played 100-120

        int skipped = WatchSegmentUtil.totalWatched(WatchSegmentUtil.subtract(jumps, watched));
        assertEquals(70, skipped);
        assertEquals(50, WatchSegmentUtil.totalWatched(watched));

        watched = WatchSegmentUtil.merge(watched, 30, 100);    // goes back, watches the gap
        skipped = WatchSegmentUtil.totalWatched(WatchSegmentUtil.subtract(jumps, watched));
        assertEquals(0, skipped);
        assertEquals(120, WatchSegmentUtil.totalWatched(watched));
    }

    /** Hand-checked partial case: jump [118,301), watched later [200,250). */
    @Test
    void scenario_partiallyWatchedJump() {
        List<int[]> watched = segs(0, 118, 200, 250);
        List<int[]> jumps = segs(118, 301);
        List<int[]> skipped = WatchSegmentUtil.subtract(jumps, watched);
        assertSegs(skipped, 118, 200, 250, 301);
        assertEquals(133, WatchSegmentUtil.totalWatched(skipped)); // 82 + 51
    }
}