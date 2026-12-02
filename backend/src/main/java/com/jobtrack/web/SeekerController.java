package com.jobtrack.web;

import com.jobtrack.security.UserPrincipal;
import com.jobtrack.service.ApplicationService;
import com.jobtrack.service.DashboardService;
import com.jobtrack.service.JobService;
import com.jobtrack.service.SavedJobService;
import com.jobtrack.web.dto.ApplicationDtos;
import com.jobtrack.web.dto.DashboardDtos;
import com.jobtrack.web.dto.JobDtos;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/seeker")
public class SeekerController {

    private final ApplicationService applicationService;
    private final SavedJobService savedJobService;
    private final DashboardService dashboardService;
    private final JobService jobService;

    public SeekerController(ApplicationService applicationService,
                            SavedJobService savedJobService,
                            DashboardService dashboardService,
                            JobService jobService) {
        this.applicationService = applicationService;
        this.savedJobService = savedJobService;
        this.dashboardService = dashboardService;
        this.jobService = jobService;
    }

    @GetMapping("/dashboard")
    public DashboardDtos.SeekerDashboard dashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return dashboardService.seekerDashboard(principal);
    }

    @GetMapping("/applications")
    public List<ApplicationDtos.ApplicationResponse> applications(@AuthenticationPrincipal UserPrincipal principal) {
        return applicationService.myApplications(principal);
    }

    @GetMapping("/applications/job/{jobId}")
    public ApplicationDtos.ApplicationResponse applicationForJob(@AuthenticationPrincipal UserPrincipal principal,
                                                                @PathVariable Long jobId) {
        return applicationService.myApplicationForJob(principal, jobId);
    }

    @PostMapping("/jobs/{jobId}/applications")
    @ResponseStatus(HttpStatus.CREATED)
    public ApplicationDtos.ApplicationResponse apply(@AuthenticationPrincipal UserPrincipal principal,
                                                    @PathVariable Long jobId,
                                                    @Valid @RequestBody(required = false) ApplicationDtos.ApplyRequest request) {
        return applicationService.apply(principal, jobId, request);
    }

    @DeleteMapping("/applications/{applicationId}")
    public ResponseEntity<Void> withdraw(@AuthenticationPrincipal UserPrincipal principal,
                                         @PathVariable Long applicationId) {
        applicationService.withdraw(principal, applicationId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/saved-jobs")
    public List<JobDtos.JobResponse> savedJobs(@AuthenticationPrincipal UserPrincipal principal) {
        return savedJobService.list(principal);
    }

    @PostMapping("/saved-jobs/{jobId}")
    @ResponseStatus(HttpStatus.CREATED)
    public JobDtos.JobResponse saveJob(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long jobId) {
        return savedJobService.save(principal, jobId);
    }

    @DeleteMapping("/saved-jobs/{jobId}")
    public ResponseEntity<Void> removeSavedJob(@AuthenticationPrincipal UserPrincipal principal,
                                               @PathVariable Long jobId) {
        savedJobService.remove(principal, jobId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/recommended")
    public List<JobDtos.JobResponse> recommended(@AuthenticationPrincipal UserPrincipal principal) {
        return jobService.latestOpenJobs(4);
    }
}
