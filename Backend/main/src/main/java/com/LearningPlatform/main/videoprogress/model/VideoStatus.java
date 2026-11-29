package com.LearningPlatform.main.videoprogress.model;

/** Per-video lifecycle. COMPLETED is sticky: once set it never reverts. */
public enum VideoStatus {
    NOT_STARTED,
    IN_PROGRESS,
    COMPLETED
}
