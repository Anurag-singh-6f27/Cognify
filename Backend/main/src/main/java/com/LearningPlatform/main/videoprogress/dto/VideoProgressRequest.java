package com.LearningPlatform.main.videoprogress.dto;

import com.LearningPlatform.main.videoprogress.model.EventType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VideoProgressRequest {

    @NotNull(message = "Video ID is required")
    @Positive(message = "Video ID must be a positive number")
    private Long videoId;

    @NotNull(message = "Current time is required")
    @Min(value = 0, message = "Current time cannot be negative")
    private Integer currentTime;

    @NotNull(message = "Event type is required")
    private EventType eventType;
}