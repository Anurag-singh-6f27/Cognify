package com.LearningPlatform.main.analytics.service;

import com.LearningPlatform.main.analytics.model.VideoRow;
import com.LearningPlatform.main.videoprogress.model.VideoProgress;
import com.LearningPlatform.main.videoprogress.model.VideoStatus;
import com.LearningPlatform.main.videoprogress.util.SegmentJson;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/** Copies a video_progress entity into the framework-free row the calculators use. */
@Component
@RequiredArgsConstructor
class VideoRowMapper {

    private final ObjectMapper objectMapper;

    VideoRow toRow(VideoProgress p) {
        VideoStatus status = p.getStatus() != null ? p.getStatus() : VideoStatus.NOT_STARTED;
        if (p.isCompleted()) {
            status = VideoStatus.COMPLETED; // rows written before status existed
        }
        return new VideoRow(
                p.getStudentId(),
                p.getVideoId(),
                status,
                p.getState(),
                p.getCompletionPercentage(),
                p.getTotalWatchSec(),
                p.getWatchedDuration(),
                p.getReplaySec(),
                p.getPlayCount(),
                p.getPauseCount(),
                p.getSeekCount(),
                p.getForwardSeekCount(),
                p.getBackwardSeekCount(),
                p.getBufferCount(),
                p.getBufferTotalMs(),
                p.getAnomalyCount(),
                p.getLastWatchedTimestamp(),
                SegmentJson.read(objectMapper, p.getSegmentsJson()),
                SegmentJson.read(objectMapper, p.getReplaySegmentsJson()),
                SegmentJson.read(objectMapper, p.getJumpSegmentsJson()),
                p.getFirstWatchedAt(),
                p.getCompletedAt(),
                p.getLastEventAt());
    }
}
