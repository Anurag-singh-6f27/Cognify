package com.LearningPlatform.main.analytics.calc;

import com.LearningPlatform.main.analytics.model.Thresholds;
import com.LearningPlatform.main.analytics.model.VideoMeta;
import com.LearningPlatform.main.analytics.model.VideoRow;

import java.util.ArrayList;
import java.util.List;

/** Per-lesson numbers across the whole cohort, plus the lesson funnel. */
public final class CohortCalculator {

    private CohortCalculator() {
    }

    public record StopBucket(int start, int end, double share) {
    }

    public record VideoStat(Integer videoId, String title, Integer orderIndex, int durationSeconds,
                            int started, int completed,
                            double completionRate, double starterCompletionRate,
                            double avgCompletion, double avgWatchSeconds,
                            double replayRatio, double skipRatio,
                            double seeksPerViewer, double forwardSeeksPerViewer, double backwardSeeksPerViewer,
                            StopBucket topStopBucket, List<String> hints) {
    }

    /**
     * @param enrolled students enrolled in the course (the completion-rate denominator)
     * @param rows     progress rows for this lesson only
     */
    public static VideoStat compute(VideoMeta video, int enrolled, List<VideoRow> rows, Thresholds t) {
        int duration = video.durationSec();
        int started = 0;
        int completed = 0;
        double completionSum = 0;
        long watchSum = 0;
        long replaySum = 0;
        double skipRatioSum = 0;
        long seeks = 0;
        long fwd = 0;
        long bwd = 0;

        for (VideoRow r : rows) {
            if (!r.started()) {
                continue;
            }
            started++;
            if (r.completed()) {
                completed++;
            }
            completionSum += r.completionPct();
            watchSum += r.totalWatchSec();
            replaySum += r.replaySec();
            skipRatioSum += Num.div(r.skippedSeconds(), duration);
            seeks += r.seekCount();
            fwd += r.forwardSeekCount();
            bwd += r.backwardSeekCount();
        }

        // Where do people who did not finish stop?
        StopBucket top = null;
        List<String> hints = new ArrayList<>();
        int nonCompleters = started - completed;

        if (duration > 0 && nonCompleters > 0) {
            int[] stops = HeatmapCalculator.stopCounts(duration, rows);
            int bs = HeatmapCalculator.bucketSeconds(duration);
            int best = -1;
            for (int b = 0; b < stops.length; b++) {
                if (stops[b] > 0 && (best < 0 || stops[b] > stops[best])) {
                    best = b;
                }
            }
            if (best >= 0) {
                top = new StopBucket(best * bs, Math.min(duration, best * bs + bs),
                        Num.round3(Num.div(stops[best], started)));
                if (nonCompleters >= t.dropOffMinStoppers()
                        && Num.div(stops[best], nonCompleters) >= t.dropOffShare()) {
                    hints.add("DROP_OFF_SPIKE");
                }
            }
        }
        if (HeatmapCalculator.durationLooksWrong(duration, rows, t)) {
            hints.add("CHECK_DURATION");
        }

        return new VideoStat(video.id(), video.title(), video.orderIndex(), duration,
                started, completed,
                Num.round1(Num.div(completed * 100.0, enrolled)),
                Num.round1(Num.div(completed * 100.0, started)),
                Num.round1(Num.div(completionSum, started)),
                Num.round1(Num.div(watchSum, started)),
                Num.round2(Num.div(replaySum, watchSum)),
                Num.round2(Num.div(skipRatioSum, started)),
                Num.round1(Num.div(seeks, started)),
                Num.round1(Num.div(fwd, started)),
                Num.round1(Num.div(bwd, started)),
                top, List.copyOf(hints));
    }
}
