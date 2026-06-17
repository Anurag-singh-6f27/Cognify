package com.LearningPlatform.main.course.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ProgressResponse {

    private Integer courseId;
    private String courseTitle;

    private int completedVideos;
    private int totalVideos;

    private double progressPercentage;

    private long totalWatchTime; // seconds (convert in frontend)
}