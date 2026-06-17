package com.LearningPlatform.main.auth.service;

import com.LearningPlatform.main.auth.config.JwtUtil;
import com.LearningPlatform.main.auth.dto.AuthResponse;
import com.LearningPlatform.main.auth.dto.LoginRequest;
import com.LearningPlatform.main.auth.dto.RegisterRequest;
import com.LearningPlatform.main.auth.model.Role;
import com.LearningPlatform.main.auth.model.User;
import com.LearningPlatform.main.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public String register(RegisterRequest request) {
        if (request.getRole() == null) {
            throw new RuntimeException("Role must be selected");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setRole(request.getRole());
        user.setPassword(passwordEncoder.encode(request.getPassword()));


        userRepository.save(user);

        return "User registered successfully";
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = SecurityContextHolder
                .getContext()
                .getAuthentication();


        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        return new AuthResponse(
                jwtUtil.generateToken(user.getEmail(), user.getRole()),
                user.getRole().name(),
                user.getId(),
                user.getName()
        );
    }
}