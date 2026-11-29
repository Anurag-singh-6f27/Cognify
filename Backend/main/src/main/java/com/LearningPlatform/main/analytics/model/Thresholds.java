package com.LearningPlatform.main.analytics.model;

/** Flag and heatmap thresholds. Values come from configuration; these are the defaults. */
public record Thresholds(
        int notStartedDays,
        int stalledDays,
        double lowCompletionPct,
        int lowCompletionDays,
        double skipHeavyRatio,
        int anomalyLimit,
        int smallCohort,
        int dropOffMinStoppers,
        double dropOffShare) {

    public static Thresholds defaults() {
        return new Thresholds(7, 14, 30.0, 14, 0.40, 5, 3, 3, 0.40);
    }
}
