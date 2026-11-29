package com.LearningPlatform.main.videoprogress.service;

import com.LearningPlatform.main.videoprogress.repository.WatchEventRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/**
 * Nightly cleanup of the append-only watch_event log. Aggregates in video_progress are not
 * touched; only the per-event timeline older than the retention window goes.
 *
 *   cognify.analytics.event-retention-days=90   (default)
 *   cognify.analytics.retention-cron=0 30 3 * * *  (default: 03:30 server time)
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class WatchEventRetentionJob {

    private final WatchEventRepository watchEventRepository;

    @Value("${cognify.analytics.event-retention-days:90}")
    private int retentionDays;

    @Scheduled(cron = "${cognify.analytics.retention-cron:0 30 3 * * *}")
    public void purgeOldEvents() {
        LocalDateTime cutoff = LocalDateTime.now().minusDays(retentionDays);
        int removed = watchEventRepository.deleteOlderThan(cutoff);
        if (removed > 0) {
            log.info("Retention: deleted {} watch events older than {} days", removed, retentionDays);
        }
    }
}
