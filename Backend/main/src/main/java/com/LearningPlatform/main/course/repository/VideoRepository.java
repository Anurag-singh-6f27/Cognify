package com.LearningPlatform.main.course.repository;

import com.LearningPlatform.main.course.model.Video;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface VideoRepository extends JpaRepository<Video, Integer> {
    List<Video> findByCourse_IdOrderByOrderIndexAsc(Integer courseId);

    @Query("SELECT v.course.id, COUNT(v) FROM Video v WHERE v.course.id IN :courseIds GROUP BY v.course.id")
    List<Object[]> countByCourseIds(@Param("courseIds") List<Integer> courseIds);

    long countByCourse_Id(Integer courseId);
    void deleteById(Integer id);
}
