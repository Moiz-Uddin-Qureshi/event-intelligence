package com.eventintelligence.controller;

import com.eventintelligence.dto.*;
import com.eventintelligence.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/statistics")
    public ResponseEntity<DashboardStatisticsDTO> getStatistics() {
        return ResponseEntity.ok(dashboardService.getStatistics());
    }

    @GetMapping("/category-statistics")
    public ResponseEntity<List<CategoryStatDTO>> getCategoryStatistics() {
        return ResponseEntity.ok(dashboardService.getCategoryStatistics());
    }

    @GetMapping("/monthly-statistics")
    public ResponseEntity<List<MonthlyStatDTO>> getMonthlyStatistics() {
        return ResponseEntity.ok(dashboardService.getMonthlyStatistics());
    }

    @GetMapping("/city-statistics")
    public ResponseEntity<List<CityStatDTO>> getCityStatistics() {
        return ResponseEntity.ok(dashboardService.getCityStatistics());
    }

    @GetMapping("/location-density")
    public ResponseEntity<List<LocationDensityDTO>> getLocationDensity() {
        return ResponseEntity.ok(dashboardService.getLocationDensity());
    }

    @GetMapping("/heatmap")
    public ResponseEntity<List<Map<String, Object>>> getHeatmapData() {
        return ResponseEntity.ok(dashboardService.getHeatmapData());
    }
}
