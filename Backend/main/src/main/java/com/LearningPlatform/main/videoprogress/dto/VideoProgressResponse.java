package com.LearningPlatform.main.videoprogress.dto;

import com.LearningPlatform.main.videoprogress.model.VideoStatus;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/**
 * Full snapshot returned after every event and by GET /progress/video/{id}, so the UI
 * never has to guess. Serialised as "completed" (Jackson strips the "is" from isCompleted()).
 */
@Getter
@Setter
@Builder
public class VideoProgressResponse {

    private Long videoId;
    private VideoStatus status;
    private boolean completed;

    private double completionPercentage;
    private int uniqueWatchSeconds;
    private int totalWatchSeconds;
    private int replaySeconds;
    private int skippedSeconds;
    private int lastPositionSeconds;

    private int playCount;
    private int pauseCount;
    private int seekCount;
    private int forwardSeekCount;
    private int backwardSeekCount;
    private int bufferCount;
    private long bufferTotalMs;

    private List<SegmentDto> watchedSegments;
    private List<SegmentDto> skippedSegments;
    private List<SegmentDto> replaySegments;
}
