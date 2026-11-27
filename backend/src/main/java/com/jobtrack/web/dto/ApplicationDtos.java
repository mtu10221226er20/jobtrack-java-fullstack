package com.jobtrack.web.dto;

import com.jobtrack.domain.Application;
import com.jobtrack.domain.ApplicationStatus;
import com.jobtrack.domain.JobType;
import com.jobtrack.domain.User;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class ApplicationDtos {

    private ApplicationDtos() {
    }

    public record ApplyRequest(
            @Size(max = 4000) String coverLetter,
            @Size(max = 300) String resumeLink
    ) {
    }

    public record StatusUpdateRequest(@NotNull ApplicationStatus status) {
    }

    public record ApplicantSummary(
            Long id,
            String fullName,
            String email,
            String headline,
            String location,
            String skills,
            Integer experienceYears,
            String bio
    ) {
        public static ApplicantSummary from(User user) {
            if (user == null) {
                return null;
            }
            return new ApplicantSummary(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.getHeadline(),
                    user.getLocation(),
                    user.getSkills(),
                    user.getExperienceYears(),
                    user.getBio());
        }
    }

    public record ApplicationResponse(
            Long id,
            Long jobId,
            String jobTitle,
            String companyName,
            String location,
            JobType jobType,
            ApplicationStatus status,
            Instant appliedAt,
            Instant updatedAt,
            String coverLetter,
            String resumeLink,
            ApplicantSummary applicant
    ) {
        public static ApplicationResponse from(Application application) {
            return new ApplicationResponse(
                    application.getId(),
                    application.getJob().getId(),
                    application.getJob().getTitle(),
                    application.getJob().getCompanyName(),
                    application.getJob().getLocation(),
                    application.getJob().getJobType(),
                    application.getStatus(),
                    application.getAppliedAt(),
                    application.getUpdatedAt(),
                    application.getCoverLetter(),
                    application.getResumeLink(),
                    ApplicantSummary.from(application.getApplicant()));
        }
    }
}
