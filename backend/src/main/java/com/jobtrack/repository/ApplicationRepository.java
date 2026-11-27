package com.jobtrack.repository;

import com.jobtrack.domain.Application;
import com.jobtrack.domain.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {

    boolean existsByJobIdAndApplicantId(Long jobId, Long applicantId);

    Optional<Application> findByJobIdAndApplicantId(Long jobId, Long applicantId);

    List<Application> findByApplicantIdOrderByAppliedAtDesc(Long applicantId);

    List<Application> findByJobIdOrderByAppliedAtDesc(Long jobId);

    long countByApplicantId(Long applicantId);

    long countByApplicantIdAndStatus(Long applicantId, ApplicationStatus status);

    long countByJobRecruiterId(Long recruiterId);

    long countByJobRecruiterIdAndStatus(Long recruiterId, ApplicationStatus status);

    @Query("select a.job.id, count(a) from Application a where a.job.recruiter.id = :recruiterId group by a.job.id")
    List<Object[]> countGroupedByJobForRecruiter(@Param("recruiterId") Long recruiterId);

    @Query("select a.status, count(a) from Application a where a.applicant.id = :applicantId group by a.status")
    List<Object[]> countGroupedByStatusForApplicant(@Param("applicantId") Long applicantId);

    @Query("select a.status, count(a) from Application a where a.job.recruiter.id = :recruiterId group by a.status")
    List<Object[]> countGroupedByStatusForRecruiter(@Param("recruiterId") Long recruiterId);

    List<Application> findTop6ByJobRecruiterIdOrderByAppliedAtDesc(Long recruiterId);

    List<Application> findTop6ByApplicantIdOrderByAppliedAtDesc(Long applicantId);

    @Query("select a.job.id from Application a where a.applicant.id = :applicantId and a.job.id in :jobIds")
    List<Long> findAppliedJobIds(@Param("applicantId") Long applicantId, @Param("jobIds") Collection<Long> jobIds);

    long countByJobId(Long jobId);
}
