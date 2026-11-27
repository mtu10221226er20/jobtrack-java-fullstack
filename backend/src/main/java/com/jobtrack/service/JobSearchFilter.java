package com.jobtrack.service;

import com.jobtrack.domain.ExperienceLevel;
import com.jobtrack.domain.JobType;

public record JobSearchFilter(
        String query,
        String location,
        String category,
        JobType jobType,
        ExperienceLevel experienceLevel,
        Integer minSalary
) {
    public static JobSearchFilter of(String query, String location, String category,
                                     JobType jobType, ExperienceLevel experienceLevel, Integer minSalary) {
        return new JobSearchFilter(query, location, category, jobType, experienceLevel, minSalary);
    }
}
