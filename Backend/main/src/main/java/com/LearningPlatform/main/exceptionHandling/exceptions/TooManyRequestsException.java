package com.LearningPlatform.main.exceptionHandling.exceptions;

/**
 * Thrown when a client sends progress events faster than the rate limit allows, or when
 * concurrent updates to the same row keep colliding. Mapped to HTTP 429 by
 * {@link com.LearningPlatform.main.exceptionHandling.GlobalExceptionHandler}; the
 * frontend treats 429 as "retry later with the same seq".
 */
public class TooManyRequestsException extends RuntimeException {
    public TooManyRequestsException(String message) {
        super(message);
    }
}
