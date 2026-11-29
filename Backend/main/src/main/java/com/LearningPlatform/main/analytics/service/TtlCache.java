package com.LearningPlatform.main.analytics.service;

import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;

/**
 * Tiny time-based cache in front of the heavier cohort queries (30 s is enough at classroom
 * scale). Only ever hold data that has already passed the access guard, and key it by the
 * resource, never by the caller.
 */
final class TtlCache<K, V> {

    private record Entry<V>(V value, long expiresAt) {
    }

    private static final int MAX_ENTRIES = 500;

    private final ConcurrentHashMap<K, Entry<V>> map = new ConcurrentHashMap<>();
    private final long ttlMs;

    TtlCache(long ttlMs) {
        this.ttlMs = ttlMs;
    }

    V get(K key, Supplier<V> loader) {
        long now = System.currentTimeMillis();
        Entry<V> hit = map.get(key);
        if (hit != null && hit.expiresAt() > now) {
            return hit.value();
        }
        V value = loader.get();
        if (map.size() >= MAX_ENTRIES) {
            map.entrySet().removeIf(e -> e.getValue().expiresAt() <= now);
            if (map.size() >= MAX_ENTRIES) {
                map.clear();
            }
        }
        map.put(key, new Entry<>(value, now + ttlMs));
        return value;
    }
}
