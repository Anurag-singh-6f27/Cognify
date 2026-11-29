package com.LearningPlatform.main.analytics.service;

import com.LearningPlatform.main.analytics.access.AnalyticsAccessGuard;
import com.LearningPlatform.main.analytics.calc.CohortCalculator;
import com.LearningPlatform.main.analytics.calc.HeatmapCalculator;
import com.LearningPlatform.main.analytics.calc.StudentAggregator;
import com.LearningPlatform.main.analytics.dto.AnalyticsDtos.*;
import com.LearningPlatform.main.analytics.model.*;
import com.LearningPlatform.main.analytics.repository.*;
import com.LearningPlatform.main.course.model.Course;
import com.LearningPlatform.main.course.model.Video;
import com.LearningPlatform.main.exceptionHandling.exceptions.ResourceNotFoundException;
import com.LearningPlatform.main.videoprogress.dto.SegmentDto;
import com.LearningPlatform.main.videoprogress.model.VideoProgress;
import com.LearningPlatform.main.videoprogress.model.WatchEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Teacher-side video analytics. Everything is derived on read from video_progress,
 * watch_event, enrollments, courses and videos. This class never writes.
 *
 * Every public method starts with the {@link AnalyticsAccessGuard}; the 30 second caches sit
 * behind that check and are keyed by resource, so one teacher can never be served another's data.
 */
@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class TeacherAnalyticsService {

    public static final int TIMELINE_CAP = 500;
    public static final int RETENTION_DAYS = 90;
    private static final long CACHE_MS = 30_000;

    private final AnalyticsAccessGuard guard;
    private final AnalyticsProgressRepository progressRepository;
    private final AnalyticsEnrollmentRepository enrollmentRepository;
    private final AnalyticsVideoRepository videoRepository;
    private final AnalyticsEventRepository eventRepository;
    private final VideoRowMapper rowMapper;
    private final Thresholds thresholds;

    private final TtlCache<Integer, CourseVideos> courseVideosCache = new TtlCache<>(CACHE_MS);
    private final TtlCache<Integer, Heatmap> heatmapCache = new TtlCache<>(CACHE_MS);

    // ------------------------------------------------------------------ 6.1 / 6.2

    /** Every course the teacher owns, in one call. */
    public Rosters rosters() {
        List<Course> courses = guard.ownedCourses();
        LocalDateTime now = LocalDateTime.now();

        List<CourseRoster> out = new ArrayList<>(courses.size());
        for (CourseBundle b : load(courses)) {
            out.add(new CourseRoster(b.course.getId(), b.course.getTitle(), b.videos.size(), roster(b, now)));
        }
        return new Rosters(out);
    }

    /** One entry per enrolled student, including students who never started. */
    public List<RosterEntry> courseRoster(Integer courseId) {
        Course course = guard.requireOwnedCourse(courseId);
        return roster(load(List.of(course)).get(0), LocalDateTime.now());
    }

    // ------------------------------------------------------------------------ 6.3

    public StudentCourseAnalytics studentDetail(Integer courseId, Long studentId) {
        Course course = guard.requireOwnedCourse(courseId);
        guard.requireEnrolledStudent(courseId, studentId);

        List<VideoMeta> videos = videoRepository.findMeta(List.of(courseId));
        EnrolledStudent student = enrollmentRepository.findEnrolled(List.of(courseId)).stream()
                .filter(e -> e.studentId().longValue() == studentId)
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Student not found in this course"));

        Set<Long> inCourse = videos.stream().map(v -> v.id().longValue()).collect(Collectors.toSet());
        Map<Long, VideoRow> rows = new HashMap<>();
        for (VideoProgress vp : progressRepository.findByStudentIdAndCourseId(studentId, courseId)) {
            if (inCourse.contains(vp.getVideoId())) {
                rows.put(vp.getVideoId(), rowMapper.toRow(vp));
            }
        }

        StudentSummary sum = StudentAggregator.summarize(
                videos.size(), new ArrayList<>(rows.values()), durations(videos),
                student.assignedAt(), LocalDateTime.now(), thresholds);

        List<VideoAnalytics> perVideo = new ArrayList<>(videos.size());
        for (VideoMeta v : videos) {
            perVideo.add(videoAnalytics(v, rows.get(v.id().longValue())));
        }

        return new StudentCourseAnalytics(
                studentId, student.name(), student.email(), courseId, course.getTitle(),
                sum.videosCompleted(), sum.videosStarted(), sum.totalVideos(),
                sum.completionPercentage(), sum.status().name(),
                sum.totalWatchSeconds(), sum.uniqueWatchSeconds(),
                iso(sum.lastActive()), iso(student.assignedAt()),
                sum.anomalyCount(), flagNames(sum), perVideo);
    }

    // ------------------------------------------------------------------------ 6.4

    public CourseVideos courseVideos(Integer courseId) {
        Course course = guard.requireOwnedCourse(courseId);
        return courseVideosCache.get(course.getId(), () -> computeCourseVideos(course));
    }

    private CourseVideos computeCourseVideos(Course course) {
        CourseBundle b = load(List.of(course)).get(0);
        int enrolled = b.students.size();

        // rows grouped per video (only enrolled students' rows are in the bundle)
        Map<Long, List<VideoRow>> byVideo = new HashMap<>();
        for (List<VideoRow> studentRows : b.rowsByStudent.values()) {
            for (VideoRow r : studentRows) {
                byVideo.computeIfAbsent(r.videoId(), k -> new ArrayList<>()).add(r);
            }
        }

        List<VideoStat> out = new ArrayList<>(b.videos.size());
        VideoStat prev = null;
        for (VideoMeta v : b.videos) {
            CohortCalculator.VideoStat s = CohortCalculator.compute(
                    v, enrolled, byVideo.getOrDefault(v.id().longValue(), List.of()), thresholds);

            int startedDrop = prev == null ? 0 : Math.max(0, prev.started() - s.started());
            int completedDrop = prev == null ? 0 : Math.max(0, prev.completed() - s.completed());

            VideoStat dto = new VideoStat(
                    s.videoId(), s.title(), s.orderIndex(), s.durationSeconds(),
                    s.started(), s.completed(),
                    s.completionRate(), s.starterCompletionRate(),
                    s.avgCompletion(), s.avgWatchSeconds(),
                    s.replayRatio(), s.skipRatio(),
                    s.seeksPerViewer(), s.forwardSeeksPerViewer(), s.backwardSeeksPerViewer(),
                    s.topStopBucket() == null ? null
                            : new StopBucket(s.topStopBucket().start(), s.topStopBucket().end(), s.topStopBucket().share()),
                    startedDrop, completedDrop, s.hints());
            out.add(dto);
            prev = dto;
        }
        return new CourseVideos(course.getId(), enrolled, out);
    }

    // ------------------------------------------------------------------------ 6.5

    public Heatmap heatmap(Integer videoId) {
        Video video = guard.requireOwnedVideo(videoId);
        return heatmapCache.get(video.getId(), () -> computeHeatmap(video));
    }

    private Heatmap computeHeatmap(Video video) {
        Integer courseId = video.getCourse().getId();
        int duration = video.getDuration() == null ? 0 : Math.max(0, video.getDuration());

        Set<Long> enrolledIds = enrollmentRepository.findEnrolled(List.of(courseId)).stream()
                .map(e -> e.studentId().longValue())
                .collect(Collectors.toSet());

        List<VideoRow> rows = new ArrayList<>();
        for (VideoProgress vp : progressRepository.findByVideoId(video.getId().longValue())) {
            if (enrolledIds.contains(vp.getStudentId())) {
                rows.add(rowMapper.toRow(vp));
            }
        }

        HeatmapCalculator.Result r = HeatmapCalculator.compute(duration, rows, thresholds);

        List<HeatBucket> buckets = new ArrayList<>(r.buckets().size());
        for (HeatmapCalculator.Bucket b : r.buckets()) {
            buckets.add(new HeatBucket(b.start(), b.end(), b.watched(), b.replayed(), b.skipped(), b.stops(),
                    b.watchedCount(), b.replayedCount(), b.skippedCount(), b.stopCount()));
        }
        return new Heatmap(video.getId(), duration, r.bucketSeconds(), enrolledIds.size(),
                r.started(), r.reliable(), r.hints(), buckets);
    }

    // ------------------------------------------------------------------------ 6.6

    public Timeline timeline(Integer courseId, Long studentId, Integer videoId) {
        guard.requireOwnedCourse(courseId);
        guard.requireEnrolledStudent(courseId, studentId);
        guard.requireVideoInCourse(courseId, videoId);

        List<WatchEvent> found = eventRepository.findByStudentIdAndVideoIdOrderByServerTsAscIdAsc(
                studentId, videoId.longValue(), PageRequest.of(0, TIMELINE_CAP + 1));

        boolean truncated = found.size() > TIMELINE_CAP;
        List<WatchEvent> page = truncated ? found.subList(0, TIMELINE_CAP) : found;

        // Session ids and client timestamps are deliberately not exposed.
        List<TimelineEvent> events = page.stream()
                .map(e -> new TimelineEvent(e.getType(), e.getPositionSec(), e.getFromSec(), iso(e.getServerTs())))
                .toList();

        return new Timeline(courseId, studentId, videoId, events, truncated, RETENTION_DAYS,
                "Event history is kept for " + RETENTION_DAYS + " days. Older events have been deleted, "
                        + "so earlier sessions may not appear here."
                        + (truncated ? " Only the first " + TIMELINE_CAP + " events are shown." : ""));
    }

    // ------------------------------------------------------------------ internals

    /** Everything needed to compute rosters for a set of courses, loaded in 3 queries. */
    private record CourseBundle(Course course,
                                List<VideoMeta> videos,
                                List<EnrolledStudent> students,
                                Map<Long, List<VideoRow>> rowsByStudent,
                                Map<Long, Integer> durations) {
    }

    private List<CourseBundle> load(List<Course> courses) {
        if (courses.isEmpty()) {
            return List.of();
        }
        List<Integer> ids = courses.stream().map(Course::getId).toList();

        Map<Integer, List<VideoMeta>> videosByCourse = videoRepository.findMeta(ids).stream()
                .collect(Collectors.groupingBy(VideoMeta::courseId, LinkedHashMap::new, Collectors.toList()));
        Map<Integer, List<EnrolledStudent>> studentsByCourse = enrollmentRepository.findEnrolled(ids).stream()
                .collect(Collectors.groupingBy(EnrolledStudent::courseId, LinkedHashMap::new, Collectors.toList()));

        Map<Integer, Set<Long>> lessonIds = new HashMap<>();
        videosByCourse.forEach((cid, list) ->
                lessonIds.put(cid, list.stream().map(v -> v.id().longValue()).collect(Collectors.toSet())));
        Map<Integer, Set<Long>> enrolledIds = new HashMap<>();
        studentsByCourse.forEach((cid, list) ->
                enrolledIds.put(cid, list.stream().map(s -> s.studentId().longValue()).collect(Collectors.toSet())));

        // Progress rows, kept only when the student is still enrolled and the lesson still exists.
        Map<Integer, Map<Long, List<VideoRow>>> rowsByCourse = new HashMap<>();
        for (VideoProgress vp : progressRepository.findByCourseIdIn(ids)) {
            Integer courseId = vp.getCourseId();
            if (!lessonIds.getOrDefault(courseId, Set.of()).contains(vp.getVideoId())) {
                continue;
            }
            if (!enrolledIds.getOrDefault(courseId, Set.of()).contains(vp.getStudentId())) {
                continue; // removed student: history is kept in the table but not reported
            }
            rowsByCourse.computeIfAbsent(courseId, k -> new HashMap<>())
                    .computeIfAbsent(vp.getStudentId(), k -> new ArrayList<>())
                    .add(rowMapper.toRow(vp));
        }

        List<CourseBundle> out = new ArrayList<>(courses.size());
        for (Course c : courses) {
            List<VideoMeta> vids = videosByCourse.getOrDefault(c.getId(), List.of());
            out.add(new CourseBundle(c, vids,
                    studentsByCourse.getOrDefault(c.getId(), List.of()),
                    rowsByCourse.getOrDefault(c.getId(), Map.of()),
                    durations(vids)));
        }
        return out;
    }

    private List<RosterEntry> roster(CourseBundle b, LocalDateTime now) {
        List<RosterEntry> out = new ArrayList<>(b.students.size());
        for (EnrolledStudent s : b.students) {
            long sid = s.studentId().longValue();
            StudentSummary sum = StudentAggregator.summarize(
                    b.videos.size(), b.rowsByStudent.getOrDefault(sid, List.of()),
                    b.durations, s.assignedAt(), now, thresholds);

            out.add(new RosterEntry(
                    sid, s.name(), s.email(),
                    sum.videosCompleted(), sum.videosStarted(), sum.totalVideos(),
                    sum.completionPercentage(), sum.status().name(),
                    sum.totalWatchSeconds(), sum.uniqueWatchSeconds(),
                    iso(sum.lastActive()), iso(s.assignedAt()),
                    sum.anomalyCount(), flagNames(sum)));
        }
        return out;
    }

    private VideoAnalytics videoAnalytics(VideoMeta v, VideoRow r) {
        if (r == null) {
            return new VideoAnalytics(v.id(), v.title(), v.orderIndex(), v.durationSec(),
                    0, 0, 0, 0, 0, 0, false, List.of(), List.of(),
                    "NOT_STARTED", 0, 0, List.of(), 0, 0, 0, 0, 0, 0, null, null);
        }
        return new VideoAnalytics(v.id(), v.title(), v.orderIndex(), v.durationSec(),
                r.uniqueWatchSec(), r.completionPct(), r.lastPositionSec(),
                r.playCount(), r.pauseCount(), r.seekCount(), r.completed(),
                segments(r.watched()), segments(r.skippedSegments()),
                r.status().name(), r.replaySec(), r.skippedSeconds(), segments(r.replay()),
                r.totalWatchSec(), r.forwardSeekCount(), r.backwardSeekCount(),
                r.bufferCount(), r.bufferTotalMs(), r.anomalyCount(),
                iso(r.firstWatchedAt()), iso(r.completedAt()));
    }

    private static List<SegmentDto> segments(List<int[]> list) {
        return list.stream().map(SegmentDto::of).toList();
    }

    private static List<String> flagNames(StudentSummary sum) {
        return sum.flags().stream().map(Flag::name).toList();
    }

    private static Map<Long, Integer> durations(List<VideoMeta> videos) {
        Map<Long, Integer> map = new HashMap<>();
        for (VideoMeta v : videos) {
            map.put(v.id().longValue(), v.durationSec());
        }
        return map;
    }

    /**
     * The entities store LocalDateTime in the server's zone. Teachers can be elsewhere, so the
     * API hands out UTC instants with a Z and lets the browser do the local conversion.
     */
    static String iso(LocalDateTime t) {
        if (t == null) {
            return null;
        }
        return DateTimeFormatter.ISO_INSTANT.format(
                t.atZone(ZoneId.systemDefault()).toInstant().truncatedTo(ChronoUnit.SECONDS));
    }
}
