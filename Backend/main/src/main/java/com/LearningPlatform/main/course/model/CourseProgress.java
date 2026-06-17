package com.LearningPlatform.main.course.model;

import com.LearningPlatform.main.auth.model.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "course_progress",
        uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "course_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // 🔥 STUDENT RELATION
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    // 🔥 COURSE RELATION
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    // 📊 ANALYTICS
    @Column(name = "completion_percentage")
    private Double completionPercentage;

    @Column(name = "total_watch_time")
    private Integer totalWatchTime;

    @Column(name = "videos_completed")
    private Integer videosCompleted;

    @Column(name = "last_accessed")
    private LocalDateTime lastAccessed;

    @Column(name = "last_updated")
    private LocalDateTime lastUpdated;
}