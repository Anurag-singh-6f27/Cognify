package com.LearningPlatform.main.videoprogress.model;

import com.fasterxml.jackson.annotation.JsonCreator;

public enum EventType {
    PLAY,
    PAUSE,
    PROGRESS;
    @JsonCreator
    public static EventType from(String value) {
        return EventType.valueOf(value.toUpperCase());
    }
}