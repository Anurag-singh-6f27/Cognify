package com.LearningPlatform.main.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class YoutubeVideoInfo {

    private String videoId;

    private String title;

    private String description;

    private String thumbnailUrl;

    private String channelTitle;

    private Integer duration;
}