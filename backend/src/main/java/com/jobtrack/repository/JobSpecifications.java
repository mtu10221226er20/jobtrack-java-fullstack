package com.jobtrack.repository;

import com.jobtrack.domain.ExperienceLevel;
import com.jobtrack.domain.Job;
import com.jobtrack.domain.JobStatus;
import com.jobtrack.domain.JobType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Type-safe, null-tolerant search specification used by the job search endpoint.
 */
public final class JobSpecifications {

    private JobSpecifications() {
    }

    public static Specification<Job> search(String query,
                                            String location,
                                            String category,
                                            JobType jobType,
                                            ExperienceLevel experienceLevel,
                                            Integer minSalary,
                                            JobStatus status) {
        return (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (query != null && !query.isBlank()) {
                String like = "%" + query.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), like),
                        cb.like(cb.lower(root.get("description")), like),
                        cb.like(cb.lower(root.get("skills")), like),
                        cb.like(cb.lower(root.get("companyName")), like),
                        cb.like(cb.lower(root.get("category")), like)
                ));
            }
            if (location != null && !location.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("location")),
                        "%" + location.trim().toLowerCase(Locale.ROOT) + "%"));
            }
            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("category")),
                        category.trim().toLowerCase(Locale.ROOT)));
            }
            if (jobType != null) {
                predicates.add(cb.equal(root.get("jobType"), jobType));
            }
            if (experienceLevel != null) {
                predicates.add(cb.equal(root.get("experienceLevel"), experienceLevel));
            }
            if (minSalary != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("salaryMax"), minSalary));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
