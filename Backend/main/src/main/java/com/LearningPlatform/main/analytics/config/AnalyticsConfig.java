package com.LearningPlatform.main.analytics.config;

import com.LearningPlatform.main.analytics.model.Thresholds;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Flag thresholds live in application properties, not code. Every key is optional.
 *
 *   cognify.analytics.not-started-days=7
 *   cognify.analytics.stalled-days=14
 *   cognify.analytics.low-completion-pct=30
 *   cognify.analytics.low-completion-days=14
 *   cognify.analytics.skip-heavy-ratio=0.40
 *   cognify.analytics.anomaly-limit=5
 *   cognify.analytics.small-cohort=3
 *   cognify.analytics.drop-off-min-stoppers=3
 *   cognify.analytics.drop-off-share=0.40
 */
@Configuration
public class AnalyticsConfig {

    @Bean
    public Thresholds analyticsThresholds(
            @Value("${cognify.analytics.not-started-days:7}") int notStartedDays,
            @Value("${cognify.analytics.stalled-days:14}") int stalledDays,
            @Value("${cognify.analytics.low-completion-pct:30}") double lowCompletionPct,
            @Value("${cognify.analytics.low-completion-days:14}") int lowCompletionDays,
            @Value("${cognify.analytics.skip-heavy-ratio:0.40}") double skipHeavyRatio,
            @Value("${cognify.analytics.anomaly-limit:5}") int anomalyLimit,
            @Value("${cognify.analytics.small-cohort:3}") int smallCohort,
            @Value("${cognify.analytics.drop-off-min-stoppers:3}") int dropOffMinStoppers,
            @Value("${cognify.analytics.drop-off-share:0.40}") double dropOffShare) {
        return new Thresholds(notStartedDays, stalledDays, lowCompletionPct, lowCompletionDays,
                skipHeavyRatio, anomalyLimit, smallCohort, dropOffMinStoppers, dropOffShare);
    }
}
