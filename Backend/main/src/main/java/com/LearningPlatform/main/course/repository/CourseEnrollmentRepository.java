package com.LearningPlatform.main.course.repository;

import com.LearningPlatform.main.course.model.CourseEnrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;


public interface CourseEnrollmentRepository extends JpaRepository<CourseEnrollment, Integer> {
    List<CourseEnrollment> findByStudentId(Integer studentId);

    boolean existsByStudentIdAndCourseId(Integer studentId, Integer courseId);

    List<CourseEnrollment> findByCourseId(Integer courseId);

    @Query("SELECT COUNT(DISTINCT ce.studentId) FROM CourseEnrollment ce WHERE ce.courseId IN :courseIds")
    int countUniqueStudentsByCourseIds(@Param("courseIds") List<Integer> courseIds);
}
