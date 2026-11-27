package com.jobtrack.web;

import com.jobtrack.domain.ExperienceLevel;
import com.jobtrack.domain.JobType;
import com.jobtrack.security.UserPrincipal;
import com.jobtrack.service.JobSearchFilter;
import com.jobtrack.service.JobService;
import com.jobtrack.web.dto.JobDtos;
import com.jobtrack.web.dto.PageResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Public job catalogue: browsing and searching requires no authentication,
 * but a JWT (when present) enriches the response with applied/saved flags.
 */
@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @GetMapping
    public PageResponse<JobDtos.JobResponse> search(
            @RequestParam(name = "q", required = false) String query,
            @RequestParam(name = "location", required = false) String location,
            @RequestParam(name = "category", required = false) String category,
            @RequestParam(name = "jobType", required = false) JobType jobType,
            @RequestParam(name = "experienceLevel", required = false) ExperienceLevel experienceLevel,
            @RequestParam(name = "minSalary", required = false) Integer minSalary,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "9") int size,
            @RequestParam(name = "sort", defaultValue = "newest") String sort) {
        return jobService.search(
                JobSearchFilter.of(query, location, category, jobType, experienceLevel, minSalary),
                page, size, sort);
    }

    @GetMapping("/categories")
    public List<String> categories() {
        return jobService.openCategories();
    }

    @GetMapping("/{id}")
    public JobDtos.JobResponse getJob(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        return jobService.getJob(id, principal);
    }
}
