package com.LearningPlatform.main.exceptionHandling.exceptions;

/**
 * Thrown when a request conflicts with existing state (duplicate email,
 * duplicate enrollment, etc.). Mapped to HTTP 409 by
 * {@link com.LearningPlatform.main.exceptionHandling.GlobalExceptionHandler}.
 */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
