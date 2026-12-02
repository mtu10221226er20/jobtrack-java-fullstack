package com.jobtrack.web.dto;

import com.jobtrack.domain.ExperienceLevel;
import com.jobtrack.domain.Job;
import com.jobtrack.domain.JobStatus;
import com.jobtrack.domain.JobType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;

public final class JobDtos {

    private JobDtos() {
    }

    public record JobRequest(
            @NotBlank @Size(max = 160) String title,
            @NotBlank @Size(min = 30, max = 6000) String description,
            @NotBlank @Size(max = 160) String location,
            @NotNull JobType jobType,
            @NotNull ExperienceLevel experienceLevel,
            @NotBlank @Size(max = 80) String category,
            @Size(max = 240) String skills,
            @Min(0) Integer salaryMin,
            @Min(0) Integer salaryMax,
            @Size(max = 10) String currency,
            @Min(1) @Max(1000) Integer openings,
            LocalDate closingDate
    ) {
    }

    public record JobResponse(
            Long id,
            String title,
            String description,
            String location,
            JobType jobType,
            ExperienceLevel experienceLevel,
            String category,
            String skills,
            Integer salaryMin,
            Integer salaryMax,
            String currency,
            Integer openings,
            JobStatus status,
            String companyName,
            LocalDate closingDate,
            Instant createdAt,
            Instant updatedAt,
            Long recruiterId,
            String recruiterName,
            long applicantCount,
            boolean applied,
            boolean saved
    ) {
        public static JobResponse from(Job job) {
            return from(job, 0L, false, false);
        }

        public static JobResponse from(Job job, long applicantCount, boolean applied, boolean saved) {
            return new JobResponse(
                    job.getId(),
                    job.getTitle(),
                    job.getDescription(),
                    job.getLocation(),
                    job.getJobType(),
                    job.getExperienceLevel(),
                    job.getCategory(),
                    job.getSkills(),
                    job.getSalaryMin(),
                    job.getSalaryMax(),
                    job.getCurrency(),
                    job.getOpenings(),
                    job.getStatus(),
                    job.getCompanyName(),
                    job.getClosingDate(),
                    job.getCreatedAt(),
                    job.getUpdatedAt(),
                    job.getRecruiter() != null ? job.getRecruiter().getId() : null,
                    job.getRecruiter() != null ? job.getRecruiter().getFullName() : null,
                    applicantCount,
                    applied,
                    saved);
        }
    }
}
