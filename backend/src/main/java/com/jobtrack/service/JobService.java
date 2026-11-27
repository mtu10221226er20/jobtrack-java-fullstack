package com.jobtrack.service;

import com.jobtrack.domain.Application;
import com.jobtrack.domain.Job;
import com.jobtrack.domain.JobStatus;
import com.jobtrack.domain.Role;
import com.jobtrack.domain.User;
import com.jobtrack.exception.ApiException;
import com.jobtrack.repository.ApplicationRepository;
import com.jobtrack.repository.JobRepository;
import com.jobtrack.repository.JobSpecifications;
import com.jobtrack.repository.SavedJobRepository;
import com.jobtrack.repository.UserRepository;
import com.jobtrack.security.UserPrincipal;
import com.jobtrack.web.dto.JobDtos;
import com.jobtrack.web.dto.PageResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final SavedJobRepository savedJobRepository;
    private final UserRepository userRepository;

    public JobService(JobRepository jobRepository,
                      ApplicationRepository applicationRepository,
                      SavedJobRepository savedJobRepository,
                      UserRepository userRepository) {
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.savedJobRepository = savedJobRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<JobDtos.JobResponse> search(JobSearchFilter filter, int page, int size, String sort) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50), resolveSort(sort));
        Page<Job> results = jobRepository.findAll(
                JobSpecifications.search(filter.query(), filter.location(), filter.category(),
                        filter.jobType(), filter.experienceLevel(), filter.minSalary(), JobStatus.OPEN),
                pageable);
        return PageResponse.from(results.map(JobDtos.JobResponse::from));
    }

    @Transactional(readOnly = true)
    public JobDtos.JobResponse getJob(Long id, UserPrincipal principal) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Job posting not found."));
        long applicantCount = applicationRepository.countByJobId(id);
        boolean applied = principal != null && applicationRepository.existsByJobIdAndApplicantId(id, principal.getId());
        boolean saved = principal != null && savedJobRepository.existsByJobIdAndUserId(id, principal.getId());
        return JobDtos.JobResponse.from(job, applicantCount, applied, saved);
    }

    @Transactional(readOnly = true)
    public List<String> openCategories() {
        return jobRepository.findDistinctOpenCategories();
    }

    @Transactional(readOnly = true)
    public List<JobDtos.JobResponse> latestOpenJobs(int limit) {
        return jobRepository.findAll(
                        JobSpecifications.search(null, null, null, null, null, null, JobStatus.OPEN),
                        PageRequest.of(0, Math.min(Math.max(limit, 1), 24), Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(JobDtos.JobResponse::from)
                .getContent();
    }

    @Transactional(readOnly = true)
    public List<JobDtos.JobResponse> recruiterJobs(UserPrincipal recruiter) {
        List<Job> jobs = jobRepository.findByRecruiterIdOrderByCreatedAtDesc(recruiter.getId());
        Map<Long, Long> counts = new HashMap<>();
        for (Object[] row : applicationRepository.countGroupedByJobForRecruiter(recruiter.getId())) {
            counts.put((Long) row[0], (Long) row[1]);
        }
        return jobs.stream()
                .map(job -> JobDtos.JobResponse.from(job, counts.getOrDefault(job.getId(), 0L), false, false))
                .toList();
    }

    @Transactional
    public JobDtos.JobResponse create(UserPrincipal principal, JobDtos.JobRequest request) {
        User recruiter = userRepository.findById(principal.getId())
                .orElseThrow(() -> ApiException.unauthorized("Account no longer exists."));
        if (recruiter.getRole() != Role.RECRUITER) {
            throw ApiException.forbidden("Only recruiter accounts can publish job postings.");
        }
        validateSalary(request);

        Job job = new Job();
        job.setRecruiter(recruiter);
        applyRequest(job, request);
        job.setCompanyName(resolveCompanyName(recruiter));
        job.setStatus(JobStatus.OPEN);
        job.setCreatedAt(Instant.now());
        job.setUpdatedAt(Instant.now());

        Job saved = jobRepository.save(job);
        return JobDtos.JobResponse.from(saved, 0L, false, false);
    }

    @Transactional
    public JobDtos.JobResponse update(UserPrincipal principal, Long jobId, JobDtos.JobRequest request) {
        Job job = requireOwnedJob(principal, jobId);
        validateSalary(request);
        applyRequest(job, request);
        if (job.getCompanyName() == null || job.getCompanyName().isBlank()) {
            job.setCompanyName(resolveCompanyName(job.getRecruiter()));
        }
        return JobDtos.JobResponse.from(jobRepository.save(job),
                applicationRepository.countByJobId(jobId), false, false);
    }

    @Transactional
    public JobDtos.JobResponse changeStatus(UserPrincipal principal, Long jobId, JobStatus status) {
        Job job = requireOwnedJob(principal, jobId);
        job.setStatus(status);
        return JobDtos.JobResponse.from(jobRepository.save(job),
                applicationRepository.countByJobId(jobId), false, false);
    }

    @Transactional
    public void delete(UserPrincipal principal, Long jobId) {
        Job job = requireOwnedJob(principal, jobId);
        if (applicationRepository.countByJobId(jobId) > 0) {
            throw ApiException.conflict("This job has applications. Close the posting instead of deleting it.");
        }
        savedJobRepository.deleteByJobId(jobId);
        jobRepository.delete(job);
    }

    @Transactional(readOnly = true)
    public List<JobDtos.JobResponse> savedJobs(UserPrincipal principal) {
        return savedJobRepository.findByUserIdOrderBySavedAtDesc(principal.getId()).stream()
                .map(saved -> JobDtos.JobResponse.from(saved.getJob(), 0L, false, true))
                .toList();
    }

    private Job requireOwnedJob(UserPrincipal principal, Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> ApiException.notFound("Job posting not found."));
        if (job.getRecruiter() == null || !job.getRecruiter().getId().equals(principal.getId())) {
            throw ApiException.forbidden("You can only manage job postings that belong to your account.");
        }
        return job;
    }

    private void applyRequest(Job job, JobDtos.JobRequest request) {
        job.setTitle(request.title().trim());
        job.setDescription(request.description().trim());
        job.setLocation(request.location().trim());
        job.setJobType(request.jobType());
        job.setExperienceLevel(request.experienceLevel());
        job.setCategory(request.category().trim());
        job.setSkills(trimToNull(request.skills()));
        job.setSalaryMin(request.salaryMin());
        job.setSalaryMax(request.salaryMax());
        job.setCurrency(request.currency() == null || request.currency().isBlank() ? "USD" : request.currency().trim().toUpperCase());
        job.setOpenings(request.openings() == null ? 1 : request.openings());
        job.setClosingDate(request.closingDate());
        job.setUpdatedAt(Instant.now());
    }

    private void validateSalary(JobDtos.JobRequest request) {
        if (request.salaryMin() != null && request.salaryMax() != null
                && request.salaryMin() > request.salaryMax()) {
            throw ApiException.badRequest("Minimum salary cannot be greater than maximum salary.");
        }
    }

    private String resolveCompanyName(User recruiter) {
        String company = recruiter.getCompanyName();
        if (company == null || company.isBlank()) {
            company = recruiter.getFullName() + " Talent";
        }
        return company;
    }

    private Sort resolveSort(String sort) {
        if (sort == null) {
            return Sort.by(Sort.Direction.DESC, "createdAt");
        }
        return switch (sort.toLowerCase()) {
            case "salary" -> Sort.by(Sort.Direction.DESC, "salaryMax");
            case "oldest" -> Sort.by(Sort.Direction.ASC, "createdAt");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    /** Convenience helper used by the dashboard service. */
    public List<Application> applicationsForJobs(List<Job> jobs) {
        List<Application> applications = new ArrayList<>();
        for (Job job : jobs) {
            applications.addAll(applicationRepository.findByJobIdOrderByAppliedAtDesc(job.getId()));
        }
        return applications;
    }
}
