package com.LearningPlatform.main.analytics.repository;

import com.LearningPlatform.main.videoprogress.model.VideoProgress;
import org.springframework.data.repository.Repository;

import java.util.Collection;
import java.util.List;

/** Read-only view of video_progress for the teacher side. Declares no save or delete. */
public interface AnalyticsProgressRepository extends Repository<VideoProgress, Long> {

    List<VideoProgress> findByCourseIdIn(Collection<Integer> courseIds);

    List<VideoProgress> findByCourseId(Integer courseId);

    List<VideoProgress> findByVideoId(Long videoId);

    List<VideoProgress> findByStudentIdAndCourseId(Long studentId, Integer courseId);
}
