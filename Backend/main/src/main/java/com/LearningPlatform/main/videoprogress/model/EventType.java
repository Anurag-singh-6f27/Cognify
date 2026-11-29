package com.LearningPlatform.main.videoprogress.model;

import com.fasterxml.jackson.annotation.JsonCreator;

/**
 * Playback events sent by the browser.
 *
 *  PLAY      first start, or resume after a pause
 *  PAUSE     playback stopped by the student
 *  PROGRESS  heartbeat while playing (not stored in watch_event)
 *  SEEK      the student jumped (carries fromTime and currentTime)
 *  BUFFER    a stall ended (carries bufferMs)
 *  ENDED     the player reached the end. This does NOT complete the lesson by itself;
 *            the server decides completion from unique watch time.
 *  COMPLETE  legacy alias of ENDED
 */
public enum EventType {
    PLAY,
    PAUSE,
    PROGRESS,
    SEEK,
    BUFFER,
    ENDED,
    COMPLETE;

    /** Unknown values become null so bean validation answers 400 instead of a 500. */
    @JsonCreator
    public static EventType from(String value) {
        if (value == null) {
            return null;
        }
        try {
            return EventType.valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
