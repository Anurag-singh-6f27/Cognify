package com.LearningPlatform.main.videoprogress.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class VideoProgressResponse {

    private int watchedDuration;
    private float completionPercentage;
    private boolean isCompleted;
    private int lastWatchedTimestamp;
}