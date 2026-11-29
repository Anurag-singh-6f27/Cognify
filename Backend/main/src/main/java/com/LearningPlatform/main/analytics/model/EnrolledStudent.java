package com.LearningPlatform.main.analytics.model;

import java.time.LocalDateTime;

/** Query projection: one enrollment joined with the student's name and email. */
public record EnrolledStudent(Integer studentId, String name, String email,
                              LocalDateTime assignedAt, Integer courseId) {
}
