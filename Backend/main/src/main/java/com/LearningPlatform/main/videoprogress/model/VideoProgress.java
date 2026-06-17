package com.LearningPlatform.main.videoprogress.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "video_progress",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"student_id", "video_id"})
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

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "video_id", nullable = false)
    private Long videoId;

    @Column(name = "watched_duration")
    private int watchedDuration;

    @Column(name = "completion_percentage")
    private float completionPercentage;

    @Column(name = "last_watched_timestamp")
    private int lastWatchedTimestamp;

    @Column(name = "play_count")
    private int playCount;

    @Column(name = "pause_count")
    private int pauseCount;

    @Column(name = "is_completed")
    private boolean isCompleted;

    @Column(name = "first_watched_at")
    private LocalDateTime firstWatchedAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}