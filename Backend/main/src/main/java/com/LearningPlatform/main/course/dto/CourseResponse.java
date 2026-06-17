package com.LearningPlatform.main.course.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class CourseResponse {
    private Integer id;
    private String title;
    private String description;

    private int totalVideos;
}