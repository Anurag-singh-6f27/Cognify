package com.LearningPlatform.main.videoprogress.dto;

/**
 * A watched (or skipped) interval, in seconds, e.g. {start: 0, end: 480} for 0:00-8:00.
 */
public record SegmentDto(int start, int end) {

    public static SegmentDto of(int[] segment) {
        return new SegmentDto(segment[0], segment[1]);
    }
}
