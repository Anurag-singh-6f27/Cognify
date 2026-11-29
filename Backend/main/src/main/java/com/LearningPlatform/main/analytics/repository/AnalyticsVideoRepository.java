package com.LearningPlatform.main.analytics.repository;

import com.LearningPlatform.main.analytics.model.VideoMeta;
import com.LearningPlatform.main.course.model.Video;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface AnalyticsVideoRepository extends Repository<Video, Integer> {

    /** Every lesson of the given courses in one query, in lesson order. */
    @Query("""
            select new com.LearningPlatform.main.analytics.model.VideoMeta(
                   v.id, v.course.id, v.title, v.orderIndex, v.duration)
            from Video v
            where v.course.id in :courseIds
            order by v.course.id, v.orderIndex, v.id
            """)
    List<VideoMeta> findMeta(@Param("courseIds") Collection<Integer> courseIds);
}
