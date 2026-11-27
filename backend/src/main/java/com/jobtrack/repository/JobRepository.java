package com.jobtrack.repository;

import com.jobtrack.domain.Job;
import com.jobtrack.domain.JobStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long>, JpaSpecificationExecutor<Job> {

    List<Job> findByRecruiterIdOrderByCreatedAtDesc(Long recruiterId);

    long countByRecruiterId(Long recruiterId);

    long countByRecruiterIdAndStatus(Long recruiterId, JobStatus status);

    long countByStatus(JobStatus status);

    @Query("select distinct j.category from Job j where j.status = com.jobtrack.domain.JobStatus.OPEN order by j.category")
    List<String> findDistinctOpenCategories();

    @Query("select distinct j.companyName from Job j where j.companyName is not null order by j.companyName")
    List<String> findDistinctCompanyNames();
}
