package com.LearningPlatform.main.videoprogress.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * One row per (student, video). Server-computed aggregate of how the student watched.
 *
 * Column mapping to the design doc (existing columns keep their names so the current
 * service keeps working until Step 4 rewrites it):
 *   watched_duration        = unique_watch_sec
 *   completion_percentage   = completion_pct
 *   last_watched_timestamp  = last_position_sec
 *   segments_json           = watched_segments
 *   is_completed            = completed flag (status = COMPLETED is the source of truth later)
 *   first_watched_at        = started_at
 *
 * Every NEW column has a database default, so Hibernate's ddl-auto=update can add it to a
 * table that already has rows without NULLs breaking primitive fields.
 */
@Entity
@Table(
        name = "video_progress",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = {"student_id", "video_id"})
        },
        indexes = {
                @Index(name = "idx_video_progress_course", columnList = "course_id"),
                @Index(name = "idx_video_progress_student_course", columnList = "student_id, course_id"),
                // The unique (student_id, video_id) index leads with student_id, so per-video
                // queries (teacher heatmap and cohort stats) need their own.
                @Index(name = "idx_video_progress_video", columnList = "video_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VideoProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Optimistic locking. Null on a brand-new entity; Hibernate sets 0 on first insert.
    @Version
    @Column(name = "version", columnDefinition = "bigint default 0")
    private Long version;

    // ------------------------------------------------------------------ identity

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "video_id", nullable = false)
    private Long videoId;

    // Denormalised from Video.course so course-level queries need no join.
    // Nullable until Step 4 starts filling it in.
    @Column(name = "course_id")
    private Integer courseId;

    // ------------------------------------------------------- position and state

    @Enumerated(EnumType.STRING)
    @Column(name = "state", columnDefinition = "varchar(16)")
    private PlaybackState state;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, columnDefinition = "varchar(16) default 'NOT_STARTED'")
    @Builder.Default
    private VideoStatus status = VideoStatus.NOT_STARTED;

    @Column(name = "last_watched_timestamp")
    private int lastWatchedTimestamp;

    @Column(name = "first_watched_at")
    private LocalDateTime firstWatchedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    // ------------------------------------------------------------------ coverage

    // Merged, non-overlapping watched intervals in seconds, e.g. "[[0,480],[900,1200]]".
    @Column(name = "segments_json", columnDefinition = "TEXT")
    private String segmentsJson;

    // Ranges watched more than once (rewatch heatmap).
    @Column(name = "replay_segments_json", columnDefinition = "TEXT default '[]'")
    @Builder.Default
    private String replaySegmentsJson = "[]";

    // Ranges jumped over by forward seeks. skipped = jump - watched.
    @Column(name = "jump_segments_json", columnDefinition = "TEXT default '[]'")
    @Builder.Default
    private String jumpSegmentsJson = "[]";

    // -------------------------------------------------------------------- totals

    // Unique watch time (length of the watched segments).
    @Column(name = "watched_duration")
    private int watchedDuration;

    // All credited playback including repeats. Always >= watchedDuration.
    @Column(name = "total_watch_sec", nullable = false, columnDefinition = "integer default 0")
    private int totalWatchSec;

    // total_watch_sec - watched_duration.
    @Column(name = "replay_sec", nullable = false, columnDefinition = "integer default 0")
    private int replaySec;

    @Column(name = "completion_percentage")
    private float completionPercentage;

    @Column(name = "is_completed")
    private boolean isCompleted;

    // ------------------------------------------------------------------ counters

    @Column(name = "play_count")
    private int playCount;

    @Column(name = "pause_count")
    private int pauseCount;

    @Column(name = "seek_count")
    private int seekCount;

    @Column(name = "forward_seek_count", nullable = false, columnDefinition = "integer default 0")
    private int forwardSeekCount;

    @Column(name = "backward_seek_count", nullable = false, columnDefinition = "integer default 0")
    private int backwardSeekCount;

    @Column(name = "buffer_count", nullable = false, columnDefinition = "integer default 0")
    private int bufferCount;

    @Column(name = "buffer_total_ms", nullable = false, columnDefinition = "bigint default 0")
    private long bufferTotalMs;

    // Times a client claimed more playback than real time allows.
    @Column(name = "anomaly_count", nullable = false, columnDefinition = "integer default 0")
    private int anomalyCount;

    // ----------------------------------------------------------- session control

    @Column(name = "active_session_id", length = 64)
    private String activeSessionId;

    @Column(name = "session_started_at")
    private LocalDateTime sessionStartedAt;

    // Seconds credited so far in the active session (bounded by real elapsed time).
    @Column(name = "session_credited_sec", nullable = false, columnDefinition = "integer default 0")
    private int sessionCreditedSec;

    // Highest seq accepted in the active session. Events with seq <= this are ignored.
    @Column(name = "last_seq", nullable = false, columnDefinition = "integer default 0")
    private int lastSeq;

    // Client timestamp (ms) of the last accepted event; only used relative to the next one.
    @Column(name = "last_client_ts")
    private Long lastClientTs;

    // Server time of the last accepted event.
    @Column(name = "last_event_at")
    private LocalDateTime lastEventAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
