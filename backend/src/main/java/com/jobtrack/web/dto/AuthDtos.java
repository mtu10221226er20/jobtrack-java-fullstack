package com.jobtrack.web.dto;

import com.jobtrack.domain.Role;
import com.jobtrack.domain.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @NotBlank @Email @Size(max = 180) String email,
            @NotBlank @Size(min = 8, max = 72) String password,
            @NotNull Role role,
            @Size(max = 160) String companyName,
            @Size(max = 160) String headline,
            @Size(max = 160) String location
    ) {
    }

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {
    }

    public record UserResponse(
            Long id,
            String fullName,
            String email,
            Role role,
            String headline,
            String location,
            String phone,
            String bio,
            String companyName,
            String companyWebsite,
            String skills,
            Integer experienceYears,
            Instant createdAt
    ) {
        public static UserResponse from(User user) {
            return new UserResponse(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.getRole(),
                    user.getHeadline(),
                    user.getLocation(),
                    user.getPhone(),
                    user.getBio(),
                    user.getCompanyName(),
                    user.getCompanyWebsite(),
                    user.getSkills(),
                    user.getExperienceYears(),
                    user.getCreatedAt());
        }
    }

    public record AuthResponse(String token, String tokenType, long expiresInMs, UserResponse user) {
    }

    public record UpdateProfileRequest(
            @Size(max = 120) String fullName,
            @Size(max = 160) String headline,
            @Size(max = 160) String location,
            @Size(max = 40) String phone,
            @Size(max = 2000) String bio,
            @Size(max = 160) String companyName,
            @Size(max = 200) String companyWebsite,
            @Size(max = 240) String skills,
            @Min(0) @Max(60) Integer experienceYears
    ) {
    }
}
