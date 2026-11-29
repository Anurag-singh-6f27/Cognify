package com.LearningPlatform.main.auth.service;

import com.LearningPlatform.main.auth.config.YoutubeProperties;
import com.LearningPlatform.main.auth.dto.YoutubeVideoInfo;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
public class YoutubeService {

    private final YoutubeProperties youtubeProperties;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public YoutubeVideoInfo getVideoInfo(String videoId) {

        try {

            String url =
                    "https://www.googleapis.com/youtube/v3/videos"
                            + "?part=snippet,contentDetails"
                            + "&id=" + videoId
                            + "&key=" + youtubeProperties.getApiKey();

            RestTemplate restTemplate = new RestTemplate();

            String response =
                    restTemplate.getForObject(url, String.class);

            JsonNode root =
                    objectMapper.readTree(response);

            JsonNode item =
                    root.get("items").get(0);

            JsonNode snippet =
                    item.get("snippet");

            JsonNode contentDetails =
                    item.get("contentDetails");

            String title =
                    snippet.get("title").asText();

            String description =
                    snippet.get("description").asText();

            String channelTitle =
                    snippet.get("channelTitle").asText();

            String thumbnailUrl =
                    snippet.get("thumbnails")
                            .get("high")
                            .get("url")
                            .asText();

            String isoDuration =
                    contentDetails.get("duration").asText();

            Integer durationSeconds =
                    parseDuration(isoDuration);

            return new YoutubeVideoInfo(
                    videoId,
                    title,
                    description,
                    thumbnailUrl,
                    channelTitle,
                    durationSeconds
            );

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to fetch YouTube metadata"
            );
        }
    }

    private Integer parseDuration(String duration) {

        duration = duration.replace("PT", "");

        int hours = 0;
        int minutes = 0;
        int seconds = 0;

        if (duration.contains("H")) {
            String[] parts = duration.split("H");
            hours = Integer.parseInt(parts[0]);
            duration = parts[1];
        }

        if (duration.contains("M")) {
            String[] parts = duration.split("M");
            minutes = Integer.parseInt(parts[0]);
            duration = parts.length > 1
                    ? parts[1]
                    : "";
        }

        if (duration.contains("S")) {
            seconds =
                    Integer.parseInt(
                            duration.replace("S", "")
                    );
        }

        return (hours * 3600)
                + (minutes * 60)
                + seconds;
    }
}