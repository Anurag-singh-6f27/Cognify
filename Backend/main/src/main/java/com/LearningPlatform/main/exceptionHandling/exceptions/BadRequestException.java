package com.LearningPlatform.main.exceptionHandling.exceptions;

/**
 * Thrown for semantically invalid input that bean validation can't catch
 * (e.g. an unparseable YouTube URL, a video with no duration).
 * Mapped to HTTP 400 by {@link com.LearningPlatform.main.exceptionHandling.GlobalExceptionHandler}.
 */
public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) {
        super(message);
    }
}
