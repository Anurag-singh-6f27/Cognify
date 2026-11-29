package com.LearningPlatform.main.videoprogress.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/** GET /progress/course/{courseId}: every lesson snapshot plus the course summary. */
@Getter
@Setter
@Builder
public class CourseProgressResponse {

    private Integer courseId;
    private int totalVideos;
    private int completedVideos;

    /** Average completion % over ALL videos in the course; unstarted videos count as 0. */
    private double averageCompletion;

    private long totalWatchSeconds;

    /** One snapshot per video, in lesson order (unstarted videos get an empty snapshot). */
    private List<VideoProgressResponse> videos;
}
