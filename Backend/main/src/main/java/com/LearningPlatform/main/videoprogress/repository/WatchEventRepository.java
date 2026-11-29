package com.LearningPlatform.main.videoprogress.repository;

import com.LearningPlatform.main.videoprogress.model.WatchEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

public interface WatchEventRepository extends JpaRepository<WatchEvent, Long> {

    /** Timeline of one student's discrete events on one video, oldest first. */
    List<WatchEvent> findByStudentIdAndVideoIdOrderByServerTsAsc(Long studentId, Long videoId);

    /** Retention: removes events older than the cutoff. Uses the server_ts index. */
    @Transactional
    @Modifying
    @Query("delete from WatchEvent w where w.serverTs < :cutoff")
    int deleteOlderThan(@Param("cutoff") LocalDateTime cutoff);
}
