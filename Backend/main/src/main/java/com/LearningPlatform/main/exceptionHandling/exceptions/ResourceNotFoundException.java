package com.LearningPlatform.main.exceptionHandling.exceptions;

/**
 * Thrown when a requested entity (course, video, user, enrollment, etc.) does not exist.
 * Mapped to HTTP 404 by {@link com.LearningPlatform.main.exceptionHandling.GlobalExceptionHandler}.
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
