package com.jobtrack.repository;

import com.jobtrack.domain.SavedJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface SavedJobRepository extends JpaRepository<SavedJob, Long> {

    List<SavedJob> findByUserIdOrderBySavedAtDesc(Long userId);

    Optional<SavedJob> findByJobIdAndUserId(Long jobId, Long userId);

    boolean existsByJobIdAndUserId(Long jobId, Long userId);

    long countByUserId(Long userId);

    @Query("select s.job.id from SavedJob s where s.user.id = :userId and s.job.id in :jobIds")
    List<Long> findSavedJobIds(@Param("userId") Long userId, @Param("jobIds") Collection<Long> jobIds);

    void deleteByJobId(Long jobId);
}
