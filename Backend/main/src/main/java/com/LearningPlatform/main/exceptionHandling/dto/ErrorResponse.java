package com.LearningPlatform.main.exceptionHandling.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

/**
 * Uniform JSON error body returned for every handled failure, so the frontend
 * always parses the same shape regardless of which exception fired.
 */
@Getter
@AllArgsConstructor
public class ErrorResponse {
    private int status;
    private String error;
    private String message;
    private LocalDateTime timestamp;
}
