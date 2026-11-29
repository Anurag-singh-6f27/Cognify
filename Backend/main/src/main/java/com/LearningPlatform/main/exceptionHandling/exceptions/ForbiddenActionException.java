package com.LearningPlatform.main.exceptionHandling.exceptions;

/**
 * Thrown when an authenticated user tries to act on a resource they don't own or
 * aren't permitted to touch (e.g. a teacher editing another teacher's course).
 * Mapped to HTTP 403 by {@link com.LearningPlatform.main.exceptionHandling.GlobalExceptionHandler}.
 */
public class ForbiddenActionException extends RuntimeException {
    public ForbiddenActionException(String message) {
        super(message);
    }
}
