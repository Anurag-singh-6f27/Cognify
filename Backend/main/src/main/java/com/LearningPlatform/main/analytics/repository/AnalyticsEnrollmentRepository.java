package com.LearningPlatform.main.analytics.repository;

import com.LearningPlatform.main.analytics.model.EnrolledStudent;
import com.LearningPlatform.main.course.model.CourseEnrollment;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface AnalyticsEnrollmentRepository extends Repository<CourseEnrollment, Integer> {

    /**
     * Starts from enrollments so students who never started still appear. Joins through the
     * mapped association, so the Integer student_id / Long user id mismatch never meets a
     * comparison in the query.
     */
    @Query("""
            select new com.LearningPlatform.main.analytics.model.EnrolledStudent(
                   e.studentId, u.name, u.email, e.assignedAt, e.courseId)
            from CourseEnrollment e join e.student u
            where e.courseId in :courseIds
            order by u.name, e.studentId
            """)
    List<EnrolledStudent> findEnrolled(@Param("courseIds") Collection<Integer> courseIds);
}
