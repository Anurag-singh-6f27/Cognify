package com.LearningPlatform.main.videoprogress.util;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * VideoProgress stores its watched segments as a JSON string (e.g. "[[0,8],[15,20]]")
 * in a single TEXT column rather than a separate child table — the list is small,
 * always read/written as a whole, and this avoids a join for every progress update.
 */
public final class SegmentJson {

    private SegmentJson() {
    }

    public static String write(ObjectMapper mapper, List<int[]> segments) {
        try {
            return mapper.writeValueAsString(segments);
        } catch (Exception e) {
            return "[]";
        }
    }

    public static List<int[]> read(ObjectMapper mapper, String json) {
        if (json == null || json.isBlank()) {
            return new ArrayList<>();
        }
        try {
            int[][] arr = mapper.readValue(json, new TypeReference<int[][]>() {});
            List<int[]> result = new ArrayList<>(arr.length);
            result.addAll(Arrays.asList(arr));
            return result;
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }
}
