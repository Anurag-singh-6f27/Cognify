package com.LearningPlatform.main.analytics.model;

/** Query projection of a lesson. Duration may be null on old rows. */
public record VideoMeta(Integer id, Integer courseId, String title, Integer orderIndex, Integer duration) {

    public int durationSec() {
        return duration == null ? 0 : Math.max(0, duration);
    }
}
