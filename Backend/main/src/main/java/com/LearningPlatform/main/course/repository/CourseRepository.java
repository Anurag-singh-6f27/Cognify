package com.LearningPlatform.main.course.repository;

import com.LearningPlatform.main.auth.model.User;
import com.LearningPlatform.main.course.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Integer> {

    List<Course> findByTeacherId(Integer teacherId);
    List<Course> findByTeacher(User teacher);
}
