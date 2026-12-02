package com.jobtrack.web;

import com.jobtrack.domain.ApplicationStatus;
import com.jobtrack.domain.JobStatus;
import com.jobtrack.security.UserPrincipal;
import com.jobtrack.service.ApplicationService;
import com.jobtrack.service.DashboardService;
import com.jobtrack.service.JobService;
import com.jobtrack.web.dto.ApplicationDtos;
import com.jobtrack.web.dto.DashboardDtos;
import com.jobtrack.web.dto.JobDtos;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/recruiter")
public class RecruiterController {

    private final JobService jobService;
    private final ApplicationService applicationService;
    private final DashboardService dashboardService;

    public RecruiterController(JobService jobService,
                               ApplicationService applicationService,
                               DashboardService dashboardService) {
        this.jobService = jobService;
        this.applicationService = applicationService;
        this.dashboardService = dashboardService;
    }

    public record StatusChangeRequest(@NotNull JobStatus status) {
    }

    @GetMapping("/dashboard")
    public DashboardDtos.RecruiterDashboard dashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return dashboardService.recruiterDashboard(principal);
    }

    @GetMapping("/jobs")
    public List<JobDtos.JobResponse> myJobs(@AuthenticationPrincipal UserPrincipal principal) {
        return jobService.recruiterJobs(principal);
    }

    @PostMapping("/jobs")
    @ResponseStatus(HttpStatus.CREATED)
    public JobDtos.JobResponse createJob(@AuthenticationPrincipal UserPrincipal principal,
                                         @Valid @RequestBody JobDtos.JobRequest request) {
        return jobService.create(principal, request);
    }

    @PutMapping("/jobs/{jobId}")
    public JobDtos.JobResponse updateJob(@AuthenticationPrincipal UserPrincipal principal,
                                         @PathVariable Long jobId,
                                         @Valid @RequestBody JobDtos.JobRequest request) {
        return jobService.update(principal, jobId, request);
    }

    @PatchMapping("/jobs/{jobId}/status")
    public JobDtos.JobResponse changeJobStatus(@AuthenticationPrincipal UserPrincipal principal,
                                               @PathVariable Long jobId,
                                               @Valid @RequestBody StatusChangeRequest request) {
        return jobService.changeStatus(principal, jobId, request.status());
    }

    @DeleteMapping("/jobs/{jobId}")
    public ResponseEntity<Void> deleteJob(@AuthenticationPrincipal UserPrincipal principal,
                                          @PathVariable Long jobId) {
        jobService.delete(principal, jobId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/jobs/{jobId}/applications")
    public List<ApplicationDtos.ApplicationResponse> applicants(@AuthenticationPrincipal UserPrincipal principal,
                                                               @PathVariable Long jobId) {
        return applicationService.applicationsForJob(principal, jobId);
    }

    @PatchMapping("/applications/{applicationId}/status")
    public ApplicationDtos.ApplicationResponse updateApplicationStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long applicationId,
            @Valid @RequestBody ApplicationDtos.StatusUpdateRequest request) {
        return applicationService.updateStatus(principal, applicationId, request.status());
    }

    /** All applications across the recruiter's postings, newest first. */
    @GetMapping("/applications")
    public List<ApplicationDtos.ApplicationResponse> allApplications(
            @AuthenticationPrincipal UserPrincipal principal) {
        return jobService.recruiterJobs(principal).stream()
                .flatMap(job -> applicationService.applicationsForJob(principal, job.id()).stream())
                .toList();
    }

    @GetMapping("/statuses")
    public List<ApplicationStatus> editableStatuses() {
        return ApplicationStatus.recruiterEditable();
    }
}
