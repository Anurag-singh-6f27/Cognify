package com.LearningPlatform.main.videoprogress.model;

/** Last known player state, as reconstructed by the server from events. */
public enum PlaybackState {
    PLAYING,
    PAUSED,
    BUFFERING,
    ENDED
}
