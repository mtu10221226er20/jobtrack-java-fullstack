package com.jobtrack.web;

import com.jobtrack.service.DashboardService;
import com.jobtrack.web.dto.DashboardDtos;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Anonymous endpoints powering the public landing page.
 */
@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final DashboardService dashboardService;

    public PublicController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/stats")
    public DashboardDtos.PublicStats stats() {
        return dashboardService.publicStats();
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP", "service", "jobtrack-api");
    }
}
