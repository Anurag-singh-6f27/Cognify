package com.LearningPlatform.main.videoprogress.engine;

import com.LearningPlatform.main.videoprogress.model.PlaybackState;
import com.LearningPlatform.main.videoprogress.model.VideoStatus;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Plain, framework-free copy of everything the engine reads and writes on a
 * video_progress row. The processor copies the entity in and out of this, which keeps
 * the rules unit-testable without Spring or a database.
 */
public class ProgressState {

    // position and state
    public int lastPositionSec;
    public PlaybackState state;
    public VideoStatus status = VideoStatus.NOT_STARTED;
    public boolean completed;
    public LocalDateTime firstWatchedAt;
    public LocalDateTime completedAt;

    // coverage (merged, sorted, half-open [start,end) in seconds)
    public List<int[]> watched = new ArrayList<>();
    public List<int[]> replay = new ArrayList<>();
    public List<int[]> jumps = new ArrayList<>();

    // totals
    public int totalWatchSec;
    public int uniqueWatchSec;
    public int replaySec;
    public int skippedSec;          // derived, not stored
    public double completionPct;

    // counters
    public int playCount;
    public int pauseCount;
    public int seekCount;
    public int forwardSeekCount;
    public int backwardSeekCount;
    public int bufferCount;
    public long bufferTotalMs;
    public int anomalyCount;

    // session control
    public String activeSessionId;
    public LocalDateTime sessionStartedAt;
    public int sessionCreditedSec;
    public int lastSeq;
    public Long lastClientTs;
    public LocalDateTime lastEventAt;
}
