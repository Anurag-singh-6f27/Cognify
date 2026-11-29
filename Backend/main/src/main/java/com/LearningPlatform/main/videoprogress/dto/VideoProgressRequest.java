package com.LearningPlatform.main.videoprogress.dto;

import com.LearningPlatform.main.videoprogress.model.EventType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VideoProgressRequest {

    /** The backend Video.id (NOT the YouTube id). */
    @NotNull(message = "Video ID is required")
    @Positive(message = "Video ID must be a positive number")
    private Long videoId;

    /** UUID created by the browser each time the player mounts. */
    @NotBlank(message = "Session ID is required")
    @Size(max = 64, message = "Session ID is too long")
    private String sessionId;

    /** Increases by 1 for every event in a session. */
    @NotNull(message = "Sequence number is required")
    @Min(value = 1, message = "Sequence number must be at least 1")
    private Integer seq;

    @NotNull(message = "Event type is required and must be one of PLAY, PAUSE, PROGRESS, SEEK, BUFFER, ENDED")
    private EventType eventType;

    /** Playback position in seconds (where playback is, or where a SEEK landed). */
    @NotNull(message = "Current time is required")
    @Min(value = 0, message = "Current time cannot be negative")
    private Integer currentTime;

    /** SEEK only: where playback was just before the jump. */
    @Min(value = 0, message = "From time cannot be negative")
    private Integer fromTime;

    /** Client clock in ms. Only compared with the previous event, never trusted as absolute time. */
    @NotNull(message = "Client timestamp is required")
    private Long clientTs;

    /** BUFFER only: how long the stall lasted. */
    @Min(value = 0, message = "Buffer duration cannot be negative")
    private Long bufferMs;

    /** Informational for now; the server credits against the maximum YouTube speed. */
    private Double playbackRate;

    /** Phase 4 (background-tab time). Accepted and ignored. */
    private Boolean hidden;
}
