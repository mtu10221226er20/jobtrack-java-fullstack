package com.jobtrack.web.dto;

import java.util.List;
import java.util.Map;

public final class DashboardDtos {

    private DashboardDtos() {
    }

    public record SeekerDashboard(
            long totalApplications,
            long inReview,
            long interviews,
            long offers,
            long savedJobs,
            int profileCompletion,
            Map<String, Long> byStatus,
            List<ApplicationDtos.ApplicationResponse> recentApplications,
            List<JobDtos.JobResponse> savedJobList
    ) {
    }

    public record RecruiterDashboard(
            long totalJobs,
            long activeJobs,
            long totalApplicants,
            long newApplicants,
            long hires,
            Map<String, Long> byStatus,
            List<JobDtos.JobResponse> jobs,
            List<ApplicationDtos.ApplicationResponse> recentApplications
    ) {
    }

    public record PublicStats(
            long openJobs,
            long companies,
            long seekers,
            long applications,
            List<String> categories,
            List<JobDtos.JobResponse> featuredJobs
    ) {
    }
}
