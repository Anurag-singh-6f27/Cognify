package com.LearningPlatform.main.auth.util;

import com.LearningPlatform.main.auth.model.User;
import com.LearningPlatform.main.auth.repository.UserRepository;
import com.LearningPlatform.main.exceptionHandling.exceptions.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Resolves the User entity for whoever the JwtFilter authenticated on this request.
 * Pulled out of CourseService/VideoProgressService so the same lookup isn't
 * duplicated (and re-implemented slightly differently) in every service.
 */
@Component
@RequiredArgsConstructor
public class CurrentUserProvider {

    private final UserRepository userRepository;

    public User get() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
