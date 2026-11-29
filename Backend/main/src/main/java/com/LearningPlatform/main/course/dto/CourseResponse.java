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

//     0 - 100. Only filled for the student's course list (null, and omitted, for teachers).
    private Double progress;

// "completed / total" lessons. Only filled for the student's course list.
    private String videos;

//     Used by the teacher course list, which has no per-student progress.
    public CourseResponse(Integer id, String title, String description, int totalVideos) {
        this(id, title, description, totalVideos, null, null);
    }
}