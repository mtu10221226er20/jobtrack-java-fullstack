package com.jobtrack.domain;

import java.util.List;

public enum ApplicationStatus {
    APPLIED,
    REVIEWING,
    SHORTLISTED,
    INTERVIEW,
    OFFER,
    REJECTED,
    WITHDRAWN;

    /** Statuses a recruiter is allowed to move an application into. */
    public static List<ApplicationStatus> recruiterEditable() {
        return List.of(REVIEWING, SHORTLISTED, INTERVIEW, OFFER, REJECTED);
    }
}
