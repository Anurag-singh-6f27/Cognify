package com.LearningPlatform.main.videoprogress.repository;

import com.LearningPlatform.main.videoprogress.model.VideoProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VideoProgressRepository extends JpaRepository<VideoProgress, Long> {

    Optional<VideoProgress> findByStudentIdAndVideoId(Long studentId, Long videoId);
}