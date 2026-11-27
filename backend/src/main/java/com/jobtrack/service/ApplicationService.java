package com.jobtrack.service;

import com.jobtrack.domain.Application;
import com.jobtrack.domain.ApplicationStatus;
import com.jobtrack.domain.Job;
import com.jobtrack.domain.JobStatus;
import com.jobtrack.domain.User;
import com.jobtrack.exception.ApiException;
import com.jobtrack.repository.ApplicationRepository;
import com.jobtrack.repository.JobRepository;
import com.jobtrack.repository.UserRepository;
import com.jobtrack.security.UserPrincipal;
import com.jobtrack.web.dto.ApplicationDtos;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public ApplicationService(ApplicationRepository applicationRepository,
                              JobRepository jobRepository,
                              UserRepository userRepository) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ApplicationDtos.ApplicationResponse apply(UserPrincipal principal, Long jobId,
                                                     ApplicationDtos.ApplyRequest request) {
        User seeker = userRepository.findById(principal.getId())
                .orElseThrow(() -> ApiException.unauthorized("Account no longer exists."));
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> ApiException.notFound("Job posting not found."));

        if (job.getStatus() != JobStatus.OPEN) {
            throw ApiException.conflict("This job posting is closed and no longer accepts applications.");
        }
        if (job.getRecruiter() != null && job.getRecruiter().getId().equals(seeker.getId())) {
            throw ApiException.badRequest("You cannot apply to a job you posted.");
        }
        if (applicationRepository.existsByJobIdAndApplicantId(jobId, seeker.getId())) {
            throw ApiException.conflict("You have already applied to this job.");
        }

        Application application = new Application();
        application.setJob(job);
        application.setApplicant(seeker);
        application.setStatus(ApplicationStatus.APPLIED);
        application.setCoverLetter(trimToNull(request == null ? null : request.coverLetter()));
        application.setResumeLink(trimToNull(request == null ? null : request.resumeLink()));
        application.setAppliedAt(Instant.now());
        application.setUpdatedAt(Instant.now());

        return ApplicationDtos.ApplicationResponse.from(applicationRepository.save(application));
    }

    @Transactional(readOnly = true)
    public List<ApplicationDtos.ApplicationResponse> myApplications(UserPrincipal principal) {
        return applicationRepository.findByApplicantIdOrderByAppliedAtDesc(principal.getId()).stream()
                .map(ApplicationDtos.ApplicationResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ApplicationDtos.ApplicationResponse myApplicationForJob(UserPrincipal principal, Long jobId) {
        return applicationRepository.findByJobIdAndApplicantId(jobId, principal.getId())
                .map(ApplicationDtos.ApplicationResponse::from)
                .orElseThrow(() -> ApiException.notFound("You have not applied to this job."));
    }

    @Transactional(readOnly = true)
    public List<ApplicationDtos.ApplicationResponse> applicationsForJob(UserPrincipal principal, Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> ApiException.notFound("Job posting not found."));
        if (job.getRecruiter() == null || !job.getRecruiter().getId().equals(principal.getId())) {
            throw ApiException.forbidden("You can only view applicants for your own job postings.");
        }
        return applicationRepository.findByJobIdOrderByAppliedAtDesc(jobId).stream()
                .map(ApplicationDtos.ApplicationResponse::from)
                .toList();
    }

    @Transactional
    public ApplicationDtos.ApplicationResponse updateStatus(UserPrincipal principal, Long applicationId,
                                                            ApplicationStatus status) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> ApiException.notFound("Application not found."));
        Job job = application.getJob();
        if (job.getRecruiter() == null || !job.getRecruiter().getId().equals(principal.getId())) {
            throw ApiException.forbidden("You can only update applications for your own job postings.");
        }
        if (!ApplicationStatus.recruiterEditable().contains(status)) {
            throw ApiException.badRequest("Recruiters can move applications to: " + ApplicationStatus.recruiterEditable());
        }
        application.setStatus(status);
        application.setUpdatedAt(Instant.now());
        return ApplicationDtos.ApplicationResponse.from(applicationRepository.save(application));
    }

    @Transactional
    public void withdraw(UserPrincipal principal, Long applicationId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> ApiException.notFound("Application not found."));
        if (!application.getApplicant().getId().equals(principal.getId())) {
            throw ApiException.forbidden("You can only withdraw your own applications.");
        }
        if (application.getStatus() == ApplicationStatus.WITHDRAWN) {
            throw ApiException.conflict("This application is already withdrawn.");
        }
        application.setStatus(ApplicationStatus.WITHDRAWN);
        application.setUpdatedAt(Instant.now());
        applicationRepository.save(application);
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
