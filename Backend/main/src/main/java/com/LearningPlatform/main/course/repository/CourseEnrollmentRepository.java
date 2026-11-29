package com.LearningPlatform.main.course.repository;

import com.LearningPlatform.main.course.model.CourseEnrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CourseEnrollmentRepository extends JpaRepository<CourseEnrollment, Integer> {

    List<CourseEnrollment> findByStudentId(Integer studentId);

    List<CourseEnrollment> findByCourseId(Integer courseId);

    boolean existsByStudent_IdAndCourse_Id(Long studentId, Integer courseId);
    boolean existsByStudentIdAndCourseId(Integer studentId, Integer courseId);

    // NEW
    Optional<CourseEnrollment> findByCourseIdAndStudentId(Integer courseId, Integer studentId);

    @Query("SELECT COUNT(DISTINCT ce.studentId) FROM CourseEnrollment ce WHERE ce.courseId IN :courseIds")
    int countUniqueStudentsByCourseIds(@Param("courseIds") List<Integer> courseIds);

    @Query("SELECT ce FROM CourseEnrollment ce JOIN FETCH ce.course WHERE ce.studentId = :studentId")
    List<CourseEnrollment> findWithCourseByStudentId(@Param("studentId") Integer studentId);
}