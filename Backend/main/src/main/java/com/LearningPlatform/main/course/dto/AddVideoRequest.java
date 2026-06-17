package com.LearningPlatform.main.course.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddVideoRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "YouTube URL is required")
    private String youtubeUrl;

    @NotNull(message = "Order index is required")
    @Min(value = 1, message = "Order index must be >= 1")
    private Integer orderIndex;
}