package com.LearningPlatform.main.analytics.repository;

import com.LearningPlatform.main.videoprogress.model.WatchEvent;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.Repository;

import java.util.List;

public interface AnalyticsEventRepository extends Repository<WatchEvent, Long> {

    /** Oldest first. The page size bounds the result. */
    List<WatchEvent> findByStudentIdAndVideoIdOrderByServerTsAscIdAsc(Long studentId, Long videoId, Pageable page);
}
