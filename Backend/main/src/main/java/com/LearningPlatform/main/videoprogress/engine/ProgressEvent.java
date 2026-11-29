package com.LearningPlatform.main.videoprogress.engine;

import com.LearningPlatform.main.videoprogress.model.EventType;

/** One validated playback event, decoupled from the HTTP DTO so the engine stays pure. */
public record ProgressEvent(
        String sessionId,
        int seq,
        EventType type,
        int position,        // currentTime, seconds
        Integer from,        // SEEK only: where playback was just before the jump
        Long clientTs,       // ms, only ever compared with the previous event clientTs
        Long bufferMs        // BUFFER only
) {
}
