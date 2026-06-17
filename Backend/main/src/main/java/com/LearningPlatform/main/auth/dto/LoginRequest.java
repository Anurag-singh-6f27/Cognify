package com.LearningPlatform.main.auth.dto;

import lombok.Data;

import jakarta.validation.constraints.*;

@Data
public class LoginRequest {

    @Email(message = "Invalid email")
    @NotBlank(message = "Email is required")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;
}