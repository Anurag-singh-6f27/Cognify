package com.LearningPlatform.main.auth.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/test")
public class TestController {

    // 🔓 Public endpoint (no token needed)
    @GetMapping("/public")
    public String publicApi() {
        return "Public API is working";
    }

    // 🔒 Requires authentication (JWT)
    @GetMapping("/user")
    public String userApi(Authentication authentication) {
        return "Authenticated user: " + authentication.getName();
    }

    @PreAuthorize("hasRole('TEACHER')")
    @GetMapping("/teacher")
    public String teacherApi(Authentication authentication) {
        return "Teacher access granted to: " + authentication.getName();
    }

    @PreAuthorize("hasRole('STUDENT')")
    @GetMapping("/student")
    public String studentApi(Authentication authentication) {
        return "Student access granted to: " + authentication.getName();
    }
}