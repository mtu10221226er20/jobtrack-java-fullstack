package com.jobtrack.service;

import com.jobtrack.domain.Job;
import com.jobtrack.domain.Role;
import com.jobtrack.domain.SavedJob;
import com.jobtrack.domain.User;
import com.jobtrack.exception.ApiException;
import com.jobtrack.repository.JobRepository;
import com.jobtrack.repository.SavedJobRepository;
import com.jobtrack.repository.UserRepository;
import com.jobtrack.security.UserPrincipal;
import com.jobtrack.web.dto.JobDtos;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SavedJobService {

    private final SavedJobRepository savedJobRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public SavedJobService(SavedJobRepository savedJobRepository,
                           JobRepository jobRepository,
                           UserRepository userRepository) {
        this.savedJobRepository = savedJobRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<JobDtos.JobResponse> list(UserPrincipal principal) {
        return savedJobRepository.findByUserIdOrderBySavedAtDesc(principal.getId()).stream()
                .map(saved -> JobDtos.JobResponse.from(saved.getJob(), 0L, false, true))
                .toList();
    }

    @Transactional
    public JobDtos.JobResponse save(UserPrincipal principal, Long jobId) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> ApiException.unauthorized("Account no longer exists."));
        if (user.getRole() != Role.SEEKER) {
            throw ApiException.forbidden("Only job seeker accounts can save jobs.");
        }
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> ApiException.notFound("Job posting not found."));
        if (savedJobRepository.existsByJobIdAndUserId(jobId, user.getId())) {
            throw ApiException.conflict("This job is already in your saved list.");
        }
        savedJobRepository.save(new SavedJob(job, user));
        return JobDtos.JobResponse.from(job, 0L, false, true);
    }

    @Transactional
    public void remove(UserPrincipal principal, Long jobId) {
        SavedJob saved = savedJobRepository.findByJobIdAndUserId(jobId, principal.getId())
                .orElseThrow(() -> ApiException.notFound("This job is not in your saved list."));
        savedJobRepository.delete(saved);
    }
}
