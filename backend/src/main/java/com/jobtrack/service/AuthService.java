package com.jobtrack.service;

import com.jobtrack.domain.Role;
import com.jobtrack.domain.User;
import com.jobtrack.exception.ApiException;
import com.jobtrack.repository.UserRepository;
import com.jobtrack.security.JwtService;
import com.jobtrack.security.UserPrincipal;
import com.jobtrack.web.dto.AuthDtos;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists.");
        }
        if (request.role() == Role.ADMIN) {
            throw ApiException.badRequest("Admin accounts cannot be created through public registration.");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        user.setHeadline(trimToNull(request.headline()));
        user.setLocation(trimToNull(request.location()));
        if (request.role() == Role.RECRUITER) {
            String company = trimToNull(request.companyName());
            user.setCompanyName(company != null ? company : user.getFullName() + " Talent");
        } else {
            user.setCompanyName(null);
        }

        User saved = userRepository.save(user);
        return tokenResponse(saved);
    }

    @Transactional(readOnly = true)
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(normalizeEmail(request.email()), request.password()));
            UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
            User user = userRepository.findById(principal.getId())
                    .orElseThrow(() -> ApiException.unauthorized("Account no longer exists."));
            return tokenResponse(user);
        } catch (BadCredentialsException ex) {
            throw ApiException.unauthorized("Invalid email or password.");
        }
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserResponse currentUser(UserPrincipal principal) {
        return AuthDtos.UserResponse.from(requireUser(principal));
    }

    @Transactional
    public AuthDtos.UserResponse updateProfile(UserPrincipal principal, AuthDtos.UpdateProfileRequest request) {
        User user = requireUser(principal);
        if (request.fullName() != null && !request.fullName().isBlank()) {
            user.setFullName(request.fullName().trim());
        }
        user.setHeadline(trimToNull(request.headline()));
        user.setLocation(trimToNull(request.location()));
        user.setPhone(trimToNull(request.phone()));
        user.setBio(trimToNull(request.bio()));
        user.setSkills(trimToNull(request.skills()));
        user.setExperienceYears(request.experienceYears());
        if (user.getRole() == Role.RECRUITER) {
            user.setCompanyName(trimToNull(request.companyName()));
            user.setCompanyWebsite(trimToNull(request.companyWebsite()));
        }
        return AuthDtos.UserResponse.from(userRepository.save(user));
    }

    private AuthDtos.AuthResponse tokenResponse(User user) {
        UserPrincipal principal = new UserPrincipal(user);
        String token = jwtService.generateToken(principal);
        return new AuthDtos.AuthResponse(token, "Bearer", jwtService.getExpirationMs(),
                AuthDtos.UserResponse.from(user));
    }

    private User requireUser(UserPrincipal principal) {
        if (principal == null) {
            throw ApiException.unauthorized("Authentication required.");
        }
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> ApiException.unauthorized("Account no longer exists."));
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
