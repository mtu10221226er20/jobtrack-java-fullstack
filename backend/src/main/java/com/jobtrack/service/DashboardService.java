package com.jobtrack.service;

import com.jobtrack.domain.ApplicationStatus;
import com.jobtrack.domain.JobStatus;
import com.jobtrack.domain.Role;
import com.jobtrack.domain.User;
import com.jobtrack.exception.ApiException;
import com.jobtrack.repository.ApplicationRepository;
import com.jobtrack.repository.JobRepository;
import com.jobtrack.repository.SavedJobRepository;
import com.jobtrack.repository.UserRepository;
import com.jobtrack.security.UserPrincipal;
import com.jobtrack.web.dto.ApplicationDtos;
import com.jobtrack.web.dto.DashboardDtos;
import com.jobtrack.web.dto.JobDtos;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final SavedJobRepository savedJobRepository;
    private final UserRepository userRepository;
    private final JobService jobService;

    public DashboardService(ApplicationRepository applicationRepository,
                            JobRepository jobRepository,
                            SavedJobRepository savedJobRepository,
                            UserRepository userRepository,
                            JobService jobService) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.savedJobRepository = savedJobRepository;
        this.userRepository = userRepository;
        this.jobService = jobService;
    }

    @Transactional(readOnly = true)
    public DashboardDtos.SeekerDashboard seekerDashboard(UserPrincipal principal) {
        User seeker = userRepository.findById(principal.getId())
                .orElseThrow(() -> ApiException.unauthorized("Account no longer exists."));

        long total = applicationRepository.countByApplicantId(seeker.getId());
        Map<String, Long> byStatus = statusMap(applicationRepository.countGroupedByStatusForApplicant(seeker.getId()));

        return new DashboardDtos.SeekerDashboard(
                total,
                byStatus.getOrDefault(ApplicationStatus.REVIEWING.name(), 0L)
                        + byStatus.getOrDefault(ApplicationStatus.SHORTLISTED.name(), 0L),
                byStatus.getOrDefault(ApplicationStatus.INTERVIEW.name(), 0L),
                byStatus.getOrDefault(ApplicationStatus.OFFER.name(), 0L),
                savedJobRepository.countByUserId(seeker.getId()),
                profileCompletion(seeker),
                byStatus,
                applicationRepository.findTop6ByApplicantIdOrderByAppliedAtDesc(seeker.getId()).stream()
                        .map(ApplicationDtos.ApplicationResponse::from)
                        .toList(),
                jobService.savedJobs(principal));
    }

    @Transactional(readOnly = true)
    public DashboardDtos.RecruiterDashboard recruiterDashboard(UserPrincipal principal) {
        long totalJobs = jobRepository.countByRecruiterId(principal.getId());
        long activeJobs = jobRepository.countByRecruiterIdAndStatus(principal.getId(), JobStatus.OPEN);
        Map<String, Long> byStatus = statusMap(applicationRepository.countGroupedByStatusForRecruiter(principal.getId()));

        return new DashboardDtos.RecruiterDashboard(
                totalJobs,
                activeJobs,
                applicationRepository.countByJobRecruiterId(principal.getId()),
                byStatus.getOrDefault(ApplicationStatus.APPLIED.name(), 0L),
                byStatus.getOrDefault(ApplicationStatus.OFFER.name(), 0L),
                byStatus,
                jobService.recruiterJobs(principal),
                applicationRepository.findTop6ByJobRecruiterIdOrderByAppliedAtDesc(principal.getId()).stream()
                        .map(ApplicationDtos.ApplicationResponse::from)
                        .toList());
    }

    @Transactional(readOnly = true)
    public DashboardDtos.PublicStats publicStats() {
        List<String> companies = jobRepository.findDistinctCompanyNames();
        List<JobDtos.JobResponse> featured = jobService.latestOpenJobs(6);
        return new DashboardDtos.PublicStats(
                jobRepository.countByStatus(JobStatus.OPEN),
                companies.size(),
                userRepository.countByRole(Role.SEEKER),
                applicationRepository.count(),
                jobRepository.findDistinctOpenCategories(),
                featured);
    }

    private Map<String, Long> statusMap(List<Object[]> rows) {
        Map<String, Long> result = new EnumMap<>(ApplicationStatus.class).entrySet().stream()
                .collect(java.util.stream.Collectors.toMap(Map.Entry::getKey, e -> 0L,
                        (a, b) -> a, java.util.LinkedHashMap::new));
        for (Object[] row : rows) {
            result.put(((ApplicationStatus) row[0]).name(), (Long) row[1]);
        }
        return result;
    }

    private int profileCompletion(User user) {
        int filled = 0;
        int total = 7;
        if (user.getFullName() != null && !user.getFullName().isBlank()) filled++;
        if (user.getHeadline() != null && !user.getHeadline().isBlank()) filled++;
        if (user.getLocation() != null && !user.getLocation().isBlank()) filled++;
        if (user.getPhone() != null && !user.getPhone().isBlank()) filled++;
        if (user.getBio() != null && !user.getBio().isBlank()) filled++;
        if (user.getSkills() != null && !user.getSkills().isBlank()) filled++;
        if (user.getExperienceYears() != null) filled++;
        return Math.round((filled * 100f) / total);
    }
}
