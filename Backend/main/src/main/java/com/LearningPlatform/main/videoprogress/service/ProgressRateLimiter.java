package com.LearningPlatform.main.videoprogress.service;

import com.LearningPlatform.main.exceptionHandling.exceptions.TooManyRequestsException;
import org.springframework.stereotype.Component;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Small in-memory token bucket per (student, video): about 2 requests per second with a
 * short burst allowance, enough for PAUSE + SEEK + PLAY fired together by a seek-bar drag.
 * Per-instance only; put a shared limiter in front if the API is ever scaled out.
 */
@Component
public class ProgressRateLimiter {

    private static final double CAPACITY = 8;
    private static final double REFILL_PER_SECOND = 2;
    private static final long IDLE_PURGE_NANOS = 10L * 60 * 1_000_000_000L;

    private static final class Bucket {
        double tokens = CAPACITY;
        long lastNanos = System.nanoTime();
    }

    private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();
    private final AtomicInteger calls = new AtomicInteger();

    public void check(Long studentId, Long videoId) {
        Bucket bucket = buckets.computeIfAbsent(studentId + ":" + videoId, k -> new Bucket());

        synchronized (bucket) {
            long now = System.nanoTime();
            double refill = (now - bucket.lastNanos) / 1_000_000_000.0 * REFILL_PER_SECOND;
            bucket.tokens = Math.min(CAPACITY, bucket.tokens + refill);
            bucket.lastNanos = now;

            if (bucket.tokens < 1) {
                throw new TooManyRequestsException("Too many progress updates. Slow down and retry.");
            }
            bucket.tokens -= 1;
        }

        if (calls.incrementAndGet() % 2048 == 0) {
            long cutoff = System.nanoTime() - IDLE_PURGE_NANOS;
            buckets.values().removeIf(b -> b.lastNanos < cutoff);
        }
    }
}
