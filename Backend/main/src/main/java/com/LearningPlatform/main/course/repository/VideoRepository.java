package com.LearningPlatform.main.course.repository;

import com.LearningPlatform.main.course.model.Video;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VideoRepository extends JpaRepository<Video, Integer> {
    List<Video> findByCourse_IdOrderByOrderIndexAsc(Integer courseId);

    void deleteById(Integer id);
}
