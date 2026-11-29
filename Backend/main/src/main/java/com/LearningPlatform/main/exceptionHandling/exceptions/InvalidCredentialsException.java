package com.LearningPlatform.main.exceptionHandling.exceptions;

/**
 * Thrown when login credentials are wrong. Deliberately generic ("invalid email or
 * password") so callers can't use it to enumerate registered emails.
 * Mapped to HTTP 401 by {@link com.LearningPlatform.main.exceptionHandling.GlobalExceptionHandler}.
 */
public class InvalidCredentialsException extends RuntimeException {
    public InvalidCredentialsException(String message) {
        super(message);
    }
}
