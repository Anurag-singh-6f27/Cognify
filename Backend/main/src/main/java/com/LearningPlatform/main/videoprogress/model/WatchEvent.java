package com.LearningPlatform.main.videoprogress.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Append-only log of discrete playback events (PLAY, PAUSE, SEEK, BUFFER, ENDED).
 * Heartbeats (PROGRESS) are NOT stored. Used for audit, per-student timelines and
 * recomputing metrics if a rule changes. Intended retention: about 90 days.
 *
 * {@code type} is a plain string on purpose. A Java enum with @Enumerated can make
 * Hibernate add a CHECK constraint that ddl-auto=update never refreshes, so adding
 * an event type later would start failing inserts.
 */
@Entity
@Table(
        name = "watch_event",
        indexes = {
                @Index(name = "idx_watch_event_student_video_ts", columnList = "student_id, video_id, server_ts"),
                @Index(name = "idx_watch_event_server_ts", columnList = "server_ts")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WatchEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "video_id", nullable = false)
    private Long videoId;

    @Column(name = "session_id", nullable = false, length = 64)
    private String sessionId;

    // EventType name: PLAY / PAUSE / SEEK / BUFFER / ENDED
    @Column(name = "type", nullable = false, length = 16)
    private String type;

    // Where playback was (or landed, for SEEK) in seconds.
    @Column(name = "position_sec", nullable = false)
    private int positionSec;

    // SEEK only: where playback was just before the jump.
    @Column(name = "from_sec")
    private Integer fromSec;

    // Client-reported timestamp in ms. Informational; never trusted as absolute time.
    @Column(name = "client_ts")
    private Long clientTs;

    @Column(name = "server_ts", nullable = false)
    private LocalDateTime serverTs;
}
