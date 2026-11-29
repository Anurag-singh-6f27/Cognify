package com.LearningPlatform.main.analytics.access;

import com.LearningPlatform.main.auth.model.Role;
import com.LearningPlatform.main.auth.model.User;
import com.LearningPlatform.main.auth.util.CurrentUserProvider;
import com.LearningPlatform.main.course.model.Course;
import com.LearningPlatform.main.course.model.Video;
import com.LearningPlatform.main.course.repository.CourseEnrollmentRepository;
import com.LearningPlatform.main.course.repository.CourseRepository;
import com.LearningPlatform.main.course.repository.VideoRepository;
import com.LearningPlatform.main.exceptionHandling.exceptions.ForbiddenActionException;
import com.LearningPlatform.main.exceptionHandling.exceptions.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Objects;

/**
 * The one place that decides who may see which analytics.
 *
 *   caller is a TEACHER                      else 403
 *   course exists                            else 404
 *   course.teacher is the caller             else 403
 *   student enrolled in that course          else 404 (does not reveal who exists)
 *   video belongs to a course the caller owns else 404
 */
@Component
@RequiredArgsConstructor
public class AnalyticsAccessGuard {

    private final CurrentUserProvider currentUserProvider;
    private final CourseRepository courseRepository;
    private final VideoRepository videoRepository;
    private final CourseEnrollmentRepository enrollmentRepository;

    public User requireTeacher() {
        User user = currentUserProvider.get();
        if (user.getRole() != Role.TEACHER) {
            throw new ForbiddenActionException("Only teachers can view analytics");
        }
        return user;
    }

    /** All courses the caller owns. */
    public List<Course> ownedCourses() {
        return courseRepository.findByTeacher(requireTeacher());
    }

    public Course requireOwnedCourse(Integer courseId) {
        User teacher = requireTeacher();
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
        if (!isOwner(course, teacher)) {
            throw new ForbiddenActionException("You can only view analytics for your own courses");
        }
        return course;
    }

    /** The course must already have passed {@link #requireOwnedCourse}. */
    public void requireEnrolledStudent(Integer courseId, Long studentId) {
        if (!enrollmentRepository.existsByStudent_IdAndCourse_Id(studentId, courseId)) {
            throw new ResourceNotFoundException("Student not found in this course");
        }
    }

    /** A video of someone else's course is reported as missing, not forbidden. */
    public Video requireOwnedVideo(Integer videoId) {
        User teacher = requireTeacher();
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found"));
        if (!isOwner(video.getCourse(), teacher)) {
            throw new ResourceNotFoundException("Video not found");
        }
        return video;
    }

    /** Same video check, plus the video must be a lesson of the given course. */
    public Video requireVideoInCourse(Integer courseId, Integer videoId) {
        Video video = requireOwnedVideo(videoId);
        if (!Objects.equals(video.getCourse().getId(), courseId)) {
            throw new ResourceNotFoundException("Video not found");
        }
        return video;
    }

    private static boolean isOwner(Course course, User teacher) {
        return course.getTeacher() != null && Objects.equals(course.getTeacher().getId(), teacher.getId());
    }
}
