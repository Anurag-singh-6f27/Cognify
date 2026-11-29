package com.LearningPlatform.main.course.repository;

import com.LearningPlatform.main.course.model.CourseProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface CourseProgressRepository extends JpaRepository<CourseProgress, Integer> {

    List<CourseProgress> findByStudent_Id(Long studentId);

    Optional<CourseProgress> findByStudent_IdAndCourse_Id(Long studentId, Integer courseId);

    @Query("""
        SELECT AVG(cp.completionPercentage)
        FROM CourseProgress cp
        WHERE cp.course.id IN :courseIds
    """)
    Double getAverageCompletion(List<Integer> courseIds);

    @Query("""
        SELECT COALESCE(SUM(cp.totalWatchTime),0)
        FROM CourseProgress cp
        WHERE cp.course.id IN :courseIds
    """)
    Long getTotalWatchTime(List<Integer> courseIds);
}