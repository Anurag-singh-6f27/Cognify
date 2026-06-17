package com.LearningPlatform.main.course.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class TeacherDashboardResponse {

    private int totalCourses;

    private long totalStudents;

    private double avgCompletion;

    private long totalWatchTime;
}