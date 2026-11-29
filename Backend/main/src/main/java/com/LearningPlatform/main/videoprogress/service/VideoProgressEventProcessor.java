package com.LearningPlatform.main.videoprogress.service;

import com.LearningPlatform.main.course.model.Video;
import com.LearningPlatform.main.course.repository.CourseEnrollmentRepository;
import com.LearningPlatform.main.course.repository.VideoRepository;
import com.LearningPlatform.main.exceptionHandling.exceptions.BadRequestException;
import com.LearningPlatform.main.exceptionHandling.exceptions.ForbiddenActionException;
import com.LearningPlatform.main.exceptionHandling.exceptions.ResourceNotFoundException;
import com.LearningPlatform.main.videoprogress.dto.CourseProgressResponse;
import com.LearningPlatform.main.videoprogress.dto.SegmentDto;
import com.LearningPlatform.main.videoprogress.dto.VideoProgressRequest;
import com.LearningPlatform.main.videoprogress.dto.VideoProgressResponse;
import com.LearningPlatform.main.videoprogress.engine.ProgressEngine;
import com.LearningPlatform.main.videoprogress.engine.ProgressEvent;
import com.LearningPlatform.main.videoprogress.engine.ProgressState;
import com.LearningPlatform.main.videoprogress.model.EventType;
import com.LearningPlatform.main.videoprogress.model.VideoProgress;
import com.LearningPlatform.main.videoprogress.model.VideoStatus;
import com.LearningPlatform.main.videoprogress.model.WatchEvent;
import com.LearningPlatform.main.videoprogress.repository.VideoProgressRepository;
import com.LearningPlatform.main.videoprogress.repository.WatchEventRepository;
import com.LearningPlatform.main.videoprogress.util.SegmentJson;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * One database transaction per event. All rules live in {@link ProgressEngine}; this
 * class loads and validates, copies the row in and out of the engine, and writes the
 * audit log. Optimistic-lock and first-insert races surface from here as exceptions and
 * are retried by {@link VideoProgressService}, which must stay OUTSIDE this transaction.
 */
@Service
@RequiredArgsConstructor
public class VideoProgressEventProcessor {

    private final VideoProgressRepository videoProgressRepository;
    private final WatchEventRepository watchEventRepository;
    private final VideoRepository videoRepository;
    private final CourseEnrollmentRepository courseEnrollmentRepository;
    private final ObjectMapper objectMapper;

    // ------------------------------------------------------------------ write path

    @Transactional
    public VideoProgressResponse process(Long studentId, VideoProgressRequest request, LocalDateTime now) {

        Long videoId = request.getVideoId();
        Video video = loadVideo(videoId);
        int duration = durationOf(video);
        Integer courseId = video.getCourse().getId();
        requireEnrolled(studentId, courseId);

        // First-ever event: insert immediately so a concurrent insert fails HERE (unique
        // constraint) and the caller retries against the row that won the race.
        VideoProgress row = videoProgressRepository.findByStudentIdAndVideoId(studentId, videoId)
                .orElseGet(() -> videoProgressRepository.saveAndFlush(VideoProgress.builder()
                        .studentId(studentId)
                        .videoId(videoId)
                        .courseId(courseId)
                        .segmentsJson("[]")
                        .updatedAt(now)
                        .build()));

        ProgressState state = toState(row);

        ProgressEvent event = new ProgressEvent(
                request.getSessionId(),
                request.getSeq(),
                request.getEventType(),
                request.getCurrentTime(),
                request.getFromTime(),
                request.getClientTs(),
                request.getBufferMs());

        ProgressEngine.Result result = ProgressEngine.apply(state, event, duration, now);

        if (result == ProgressEngine.Result.DUPLICATE) {
            return toResponse(videoId, state); // a retry or late event: nothing to change
        }

        applyToRow(row, state, courseId, now);
        videoProgressRepository.save(row);
        logDiscreteEvent(studentId, request, duration, now);

        return toResponse(videoId, state);
    }

    // ------------------------------------------------------------------- read path

    @Transactional(readOnly = true)
    public VideoProgressResponse snapshot(Long studentId, Long videoId) {
        Video video = loadVideo(videoId);
        requireEnrolled(studentId, video.getCourse().getId());

        return videoProgressRepository.findByStudentIdAndVideoId(studentId, videoId)
                .map(row -> toResponse(videoId, toState(row)))
                .orElseGet(() -> emptyResponse(videoId));
    }

    @Transactional(readOnly = true)
    public CourseProgressResponse courseSnapshot(Long studentId, Integer courseId) {
        requireEnrolled(studentId, courseId);

        List<Video> videos = videoRepository.findByCourse_IdOrderByOrderIndexAsc(courseId);

        Map<Long, VideoProgress> rows = new HashMap<>();
        for (VideoProgress vp : videoProgressRepository.findByStudentIdAndCourseId(studentId, courseId)) {
            rows.put(vp.getVideoId(), vp);
        }

        List<VideoProgressResponse> snapshots = new ArrayList<>(videos.size());
        int completed = 0;
        double completionSum = 0;
        long watchSeconds = 0;

        for (Video video : videos) {
            Long videoId = video.getId().longValue();
            VideoProgress row = rows.get(videoId);

            if (row == null) {
                snapshots.add(emptyResponse(videoId));
                continue;
            }
            ProgressState state = toState(row);
            snapshots.add(toResponse(videoId, state));

            if (state.status == VideoStatus.COMPLETED) {
                completed++;
            }
            completionSum += ProgressEngine.effectiveCompletion(state.status, state.completionPct);
            watchSeconds += state.totalWatchSec;
        }

        return CourseProgressResponse.builder()
                .courseId(courseId)
                .totalVideos(videos.size())
                .completedVideos(completed)
                .averageCompletion(videos.isEmpty() ? 0 : completionSum / videos.size())
                .totalWatchSeconds(watchSeconds)
                .videos(snapshots)
                .build();
    }

    // ------------------------------------------------------------------ validation

    private Video loadVideo(Long videoId) {
        return videoRepository.findById(videoId.intValue())
                .orElseThrow(() -> new ResourceNotFoundException("Video not found"));
    }

    private int durationOf(Video video) {
        Integer duration = video.getDuration();
        if (duration == null || duration <= 0) {
            throw new BadRequestException("Invalid video duration");
        }
        return duration;
    }

    private void requireEnrolled(Long studentId, Integer courseId) {
        if (!courseEnrollmentRepository.existsByStudent_IdAndCourse_Id(studentId, courseId)) {
            throw new ForbiddenActionException("You are not enrolled in this course");
        }
    }

    // ------------------------------------------------------------- audit log (events)

    /** Heartbeats are not stored; every other event is one append-only row. */
    private void logDiscreteEvent(Long studentId, VideoProgressRequest request, int duration, LocalDateTime now) {
        EventType type = request.getEventType() == EventType.COMPLETE ? EventType.ENDED : request.getEventType();
        if (type == EventType.PROGRESS) {
            return;
        }
        watchEventRepository.save(WatchEvent.builder()
                .studentId(studentId)
                .videoId(request.getVideoId())
                .sessionId(request.getSessionId())
                .type(type.name())
                .positionSec(Math.max(0, Math.min(request.getCurrentTime(), duration)))
                .fromSec(type == EventType.SEEK && request.getFromTime() != null
                        ? Math.max(0, Math.min(request.getFromTime(), duration))
                        : null)
                .clientTs(request.getClientTs())
                .serverTs(now)
                .build());
    }

    // ------------------------------------------------------- entity <-> engine state

    private ProgressState toState(VideoProgress p) {
        ProgressState s = new ProgressState();

        s.lastPositionSec = p.getLastWatchedTimestamp();
        s.state = p.getState();
        s.completed = p.isCompleted();
        s.status = p.getStatus() != null ? p.getStatus() : VideoStatus.NOT_STARTED;
        if (s.completed) {
            s.status = VideoStatus.COMPLETED; // rows written before status existed
        }
        s.firstWatchedAt = p.getFirstWatchedAt();
        s.completedAt = p.getCompletedAt();

        s.watched = SegmentJson.read(objectMapper, p.getSegmentsJson());
        s.replay = SegmentJson.read(objectMapper, p.getReplaySegmentsJson());
        s.jumps = SegmentJson.read(objectMapper, p.getJumpSegmentsJson());

        s.totalWatchSec = p.getTotalWatchSec();
        s.uniqueWatchSec = p.getWatchedDuration();
        s.replaySec = p.getReplaySec();
        s.completionPct = p.getCompletionPercentage();

        s.playCount = p.getPlayCount();
        s.pauseCount = p.getPauseCount();
        s.seekCount = p.getSeekCount();
        s.forwardSeekCount = p.getForwardSeekCount();
        s.backwardSeekCount = p.getBackwardSeekCount();
        s.bufferCount = p.getBufferCount();
        s.bufferTotalMs = p.getBufferTotalMs();
        s.anomalyCount = p.getAnomalyCount();

        s.activeSessionId = p.getActiveSessionId();
        s.sessionStartedAt = p.getSessionStartedAt();
        s.sessionCreditedSec = p.getSessionCreditedSec();
        s.lastSeq = p.getLastSeq();
        s.lastClientTs = p.getLastClientTs();
        s.lastEventAt = p.getLastEventAt();

        s.skippedSec = ProgressEngine.skippedSeconds(s);
        return s;
    }

    private void applyToRow(VideoProgress p, ProgressState s, Integer courseId, LocalDateTime now) {
        p.setCourseId(courseId);

        p.setLastWatchedTimestamp(s.lastPositionSec);
        p.setState(s.state);
        p.setStatus(s.status);
        p.setCompleted(s.completed);
        p.setFirstWatchedAt(s.firstWatchedAt);
        p.setCompletedAt(s.completedAt);

        p.setSegmentsJson(SegmentJson.write(objectMapper, s.watched));
        p.setReplaySegmentsJson(SegmentJson.write(objectMapper, s.replay));
        p.setJumpSegmentsJson(SegmentJson.write(objectMapper, s.jumps));

        p.setTotalWatchSec(s.totalWatchSec);
        p.setWatchedDuration(s.uniqueWatchSec);
        p.setReplaySec(s.replaySec);
        p.setCompletionPercentage((float) s.completionPct);

        p.setPlayCount(s.playCount);
        p.setPauseCount(s.pauseCount);
        p.setSeekCount(s.seekCount);
        p.setForwardSeekCount(s.forwardSeekCount);
        p.setBackwardSeekCount(s.backwardSeekCount);
        p.setBufferCount(s.bufferCount);
        p.setBufferTotalMs(s.bufferTotalMs);
        p.setAnomalyCount(s.anomalyCount);

        p.setActiveSessionId(s.activeSessionId);
        p.setSessionStartedAt(s.sessionStartedAt);
        p.setSessionCreditedSec(s.sessionCreditedSec);
        p.setLastSeq(s.lastSeq);
        p.setLastClientTs(s.lastClientTs);
        p.setLastEventAt(s.lastEventAt);

        p.setUpdatedAt(now);
    }

    // --------------------------------------------------------------------- mapping

    private VideoProgressResponse toResponse(Long videoId, ProgressState s) {
        return VideoProgressResponse.builder()
                .videoId(videoId)
                .status(s.status)
                .completed(s.completed)
                .completionPercentage(s.completionPct)
                .uniqueWatchSeconds(s.uniqueWatchSec)
                .totalWatchSeconds(s.totalWatchSec)
                .replaySeconds(s.replaySec)
                .skippedSeconds(s.skippedSec)
                .lastPositionSeconds(s.lastPositionSec)
                .playCount(s.playCount)
                .pauseCount(s.pauseCount)
                .seekCount(s.seekCount)
                .forwardSeekCount(s.forwardSeekCount)
                .backwardSeekCount(s.backwardSeekCount)
                .bufferCount(s.bufferCount)
                .bufferTotalMs(s.bufferTotalMs)
                .watchedSegments(s.watched.stream().map(SegmentDto::of).toList())
                .skippedSegments(ProgressEngine.skippedSegments(s).stream().map(SegmentDto::of).toList())
                .replaySegments(s.replay.stream().map(SegmentDto::of).toList())
                .build();
    }

    private VideoProgressResponse emptyResponse(Long videoId) {
        return toResponse(videoId, new ProgressState());
    }
}
