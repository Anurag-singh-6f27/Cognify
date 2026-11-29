package com.LearningPlatform.main.videoprogress.repository;

import com.LearningPlatform.main.videoprogress.model.VideoProgress;
import com.LearningPlatform.main.videoprogress.model.VideoStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface VideoProgressRepository extends JpaRepository<VideoProgress, Long> {

    Optional<VideoProgress> findByStudentIdAndVideoId(Long studentId, Long videoId);

    List<VideoProgress> findByStudentIdAndVideoIdIn(Long studentId, List<Long> videoIds);

    List<VideoProgress> findByStudentIdAndCourseId(Long studentId, Integer courseId);

    /** Keeps progress rows from outliving a deleted video. */
    @Transactional
    void deleteByVideoId(Long videoId);

    /** Every lesson the student has touched, across all courses (one small query). */
    List<VideoProgress> findByStudentId(Long studentId);

    /** [sumOfCompletionPercent, totalWatchSeconds] across every student of these courses. */
    @Query("""
            select coalesce(sum(vp.completionPercentage), 0.0),
                   coalesce(sum(vp.totalWatchSec), 0)
            from VideoProgress vp
            where vp.courseId in :courseIds
            """)
    List<Object[]> sumForCourses(@Param("courseIds") List<Integer> courseIds);

    /** [completedLessonCount, sumOfCompletionPercent of those lessons] for these courses. */
    @Query("""
            select count(vp), coalesce(sum(vp.completionPercentage), 0.0)
            from VideoProgress vp
            where vp.courseId in :courseIds and vp.status = :completed
            """)
    List<Object[]> sumCompletedForCourses(@Param("courseIds") List<Integer> courseIds,
                                          @Param("completed") VideoStatus completed);
}
